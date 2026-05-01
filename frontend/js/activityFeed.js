// Activity Feed Component
// Displays real-time campus activities
// Shows student movements and events in chronological order

class ActivityFeed {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`Container with id '${containerId}' not found`);
        }

        this.activities = [];
        this.maxActivities = 50;
        this.updateInterval = null;
        this.isPaused = false;
        this.lastActivityCount = 0;

        this.init();
    }

    // Initialize activity feed
    init() {
        this.setupEventListeners();
        this.startLiveUpdates();
    }

    // Setup event listeners
    setupEventListeners() {
        // Pause/Resume button is handled by main dashboard
        // This component just needs to respond to pause/resume state
    }

    // Add new activity to feed
    addActivity(activity) {
        // Add timestamp if not present
        if (!activity.timestamp) {
            activity.timestamp = new Date();
        }

        // Add to beginning of array
        this.activities.unshift(activity);

        // Limit number of activities
        if (this.activities.length > this.maxActivities) {
            this.activities = this.activities.slice(0, this.maxActivities);
        }

        this.renderFeed();
        
        // Notify campus map of new activity
        if (window.campusMap) {
            window.campusMap.processActivity(activity);
        }
    }

    // Render activity feed
    renderFeed() {
        if (!this.container) return;

        // Clear placeholder if exists
        const placeholder = this.container.querySelector('.feed-placeholder');
        if (placeholder) {
            placeholder.remove();
        }

        // Only show new activities
        const newActivities = this.activities.slice(0, this.lastActivityCount);
        
        newActivities.forEach(activity => {
            const activityElement = this.createActivityElement(activity);
            this.container.appendChild(activityElement);
        });

        // Limit visible activities
        const visibleItems = this.container.querySelectorAll('.feed-item');
        if (visibleItems.length > this.maxActivities) {
            for (let i = this.maxActivities; i < visibleItems.length; i++) {
                visibleItems[i].remove();
            }
        }

        this.lastActivityCount = this.activities.length;
    }

    // Create individual activity element
    createActivityElement(activity) {
        const element = document.createElement('div');
        element.className = 'feed-item';

        const timeAgo = this.getTimeAgo(activity.timestamp);
        const icon = this.getActivityIcon(activity.activity_type);
        const description = activity.description || `${activity.activity_type || 'Activity'}`;

        element.innerHTML = `
            <div class="feed-item-description">${description}</div>
            <div class="feed-item-time">${timeAgo}</div>
        `;

        return element;
    }

    // Get activity icon based on type
    getActivityIcon(type) {
        const icons = {
            'Entered Building': '🏢',
            'Studying': '📚',
            'Lab Session': '🔬',
            'Cafeteria Visit': '🍽️',
            'Assignment Submission': '📝',
            'Meeting': '👥',
            'Library Visit': '📖',
            'default': '📍'
        };
        return icons[type] || icons.default;
    }

    // Get time ago string
    getTimeAgo(timestamp) {
        const now = new Date();
        const activityTime = new Date(timestamp);
        const diffMs = now - activityTime;
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    }

    // Load activities from API
    async loadActivities() {
        try {
            const activities = await api.getActivities();
            
            // Check for new activities
            if (activities.length > this.activities.length) {
                // Add only new activities
                const newActivities = activities.slice(0, activities.length - this.activities.length);
                newActivities.reverse().forEach(activity => {
                    this.addActivity(activity);
                });
            }
            
            return activities;
        } catch (error) {
            console.error('Failed to load activities:', error);
            this.showError('Failed to load activities');
        }
    }

    // Start live updates
    startLiveUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }

        // Load initial data
        this.loadActivities();

        // Update every 10 seconds for more responsive feel
        this.updateInterval = setInterval(() => {
            if (!this.isPaused) {
                this.loadActivities();
            }
        }, 10000);
    }

    // Pause updates
    pause() {
        this.isPaused = true;
    }

    // Resume updates
    resume() {
        this.isPaused = false;
        this.loadActivities();
    }

    // Clear feed
    clearFeed() {
        this.activities = [];
        this.lastActivityCount = 0;
        
        if (this.container) {
            this.container.innerHTML = `
                <div class="feed-placeholder">
                    <div class="loading-spinner"></div>
                    <p>Loading activities...</p>
                </div>
            `;
        }
    }

    // Show error message
    showError(message) {
        if (this.container) {
            this.container.innerHTML = `
                <div class="feed-error">
                    <p>${message}</p>
                </div>
            `;
        }
    }

    // Handle data updated event (from dashboard)
    dataUpdated(data) {
        if (data && data.activities) {
            this.activities = data.activities;
            this.renderFeed();
        }
    }

    // Get feed statistics
    getStatistics() {
        return {
            totalActivities: this.activities.length,
            isPaused: this.isPaused,
            lastUpdate: new Date()
        };
    }

    // Cleanup
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ActivityFeed;
}
