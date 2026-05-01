// Campus Map Component
// Interactive 2D campus visualization
// Shows building activity and student movement

class CampusMap {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.buildings = [];
        this.studentDots = [];
        this.isAnimating = false;
        this.animationFrame = null;
        
        this.init();
    }

    // Initialize campus map
    init() {
        if (!this.container) {
            throw new Error(`Container with id '${containerId}' not found`);
        }

        this.setupBuildings();
        this.setupEventListeners();
        this.startAnimation();
    }

    // Setup building references
    setupBuildings() {
        const buildingElements = this.container.querySelectorAll('.building');
        buildingElements.forEach(element => {
            const buildingName = element.dataset.building;
            this.buildings.push({
                element,
                name: buildingName,
                isActive: false
            });
        });
    }

    // Setup event listeners
    setupEventListeners() {
        // Building hover effects
        this.buildings.forEach(building => {
            building.element.addEventListener('mouseenter', () => {
                this.highlightBuilding(building.name);
            });

            building.element.addEventListener('mouseleave', () => {
                this.unhighlightBuilding(building.name);
            });

            building.element.addEventListener('click', () => {
                this.showBuildingInfo(building.name);
            });
        });

        // Reset view button
        const resetBtn = document.getElementById('reset-map');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetView();
            });
        }
    }

    // Start animation loop
    startAnimation() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.animate();
    }

    // Animation loop
    animate() {
        if (!this.isAnimating) return;

        this.animationFrame = requestAnimationFrame(() => this.animate());

        // Animate student dots
        this.animateStudentDots();
        
        // Update building indicators
        this.updateBuildingIndicators();
    }

    // Animate student dots movement
    animateStudentDots() {
        this.studentDots.forEach(dot => {
            if (dot.targetPosition) {
                // Move towards target
                const currentPos = { x: dot.x, y: dot.y };
                const targetPos = dot.targetPosition;
                const speed = 0.02;

                dot.x += (targetPos.x - currentPos.x) * speed;
                dot.y += (targetPos.y - currentPos.y) * speed;

                // Update DOM element
                if (dot.element) {
                    dot.element.style.left = `${dot.x}%`;
                    dot.element.style.top = `${dot.y}%`;
                }

                // Check if reached target
                const distance = Math.sqrt(
                    Math.pow(targetPos.x - dot.x, 2) + 
                    Math.pow(targetPos.y - dot.y, 2)
                );

                if (distance < 2) {
                    dot.targetPosition = null;
                    setTimeout(() => {
                        this.removeStudentDot(dot);
                    }, 1000);
                }
            } else {
                // Idle floating
                dot.y += Math.sin(Date.now() * 0.001 + dot.id) * 0.1;
                if (dot.element) {
                    dot.element.style.top = `${dot.y}%`;
                }
            }
        });
    }

    // Update building indicators
    updateBuildingIndicators() {
        this.buildings.forEach(building => {
            const indicator = building.element.querySelector('.building-indicator');
            if (indicator) {
                if (building.isActive) {
                    indicator.style.opacity = '1';
                } else {
                    indicator.style.opacity = '0';
                }
            }
        });
    }

    // Create student dot
    createStudentDot(startPosition, targetBuilding) {
        const dot = {
            id: Date.now() + Math.random(),
            x: startPosition.x,
            y: startPosition.y,
            targetPosition: null,
            element: null
        };

        // Create DOM element
        const dotElement = document.createElement('div');
        dotElement.className = 'student-dot';
        dotElement.style.left = `${dot.x}%`;
        dotElement.style.top = `${dot.y}%`;
        
        const dotsContainer = this.container.querySelector('.student-dots');
        if (dotsContainer) {
            dotsContainer.appendChild(dotElement);
            dot.element = dotElement;
        }

        // Set target position
        if (targetBuilding) {
            const building = this.buildings.find(b => b.name === targetBuilding);
            if (building) {
                const rect = building.element.getBoundingClientRect();
                const containerRect = this.container.getBoundingClientRect();
                
                dot.targetPosition = {
                    x: ((rect.left - containerRect.left) / containerRect.width) * 100,
                    y: ((rect.top - containerRect.top) / containerRect.height) * 100
                };
            }
        }

        this.studentDots.push(dot);
        return dot;
    }

    // Remove student dot
    removeStudentDot(dot) {
        const index = this.studentDots.indexOf(dot);
        if (index > -1) {
            this.studentDots.splice(index, 1);
            if (dot.element && dot.element.parentNode) {
                dot.element.parentNode.removeChild(dot.element);
            }
        }
    }

    // Highlight building
    highlightBuilding(buildingName) {
        const building = this.buildings.find(b => b.name === buildingName);
        if (building) {
            building.element.style.transform = 'translate(-50%, -50%) scale(1.2)';
            building.element.style.filter = 'drop-shadow(0 0 20px rgba(0, 255, 136, 0.8))';
        }
    }

    // Unhighlight building
    unhighlightBuilding(buildingName) {
        const building = this.buildings.find(b => b.name === buildingName);
        if (building) {
            building.element.style.transform = 'translate(-50%, -50%) scale(1)';
            building.element.style.filter = '';
        }
    }

    // Activate building (when activity occurs)
    activateBuilding(buildingName) {
        const building = this.buildings.find(b => b.name === buildingName);
        if (building) {
            building.isActive = true;
            
            // Create student dot moving to this building
            const randomStart = {
                x: 10 + Math.random() * 80,
                y: 10 + Math.random() * 80
            };
            this.createStudentDot(randomStart, buildingName);

            // Deactivate after 3 seconds
            setTimeout(() => {
                building.isActive = false;
            }, 3000);
        }
    }

    // Show building information
    showBuildingInfo(buildingName) {
        // This could show a tooltip or modal with building details
        console.log(`Building info: ${buildingName}`);
    }

    // Reset view
    resetView() {
        // Clear all student dots
        this.studentDots.forEach(dot => {
            if (dot.element && dot.element.parentNode) {
                dot.element.parentNode.removeChild(dot.element);
            }
        });
        this.studentDots = [];

        // Deactivate all buildings
        this.buildings.forEach(building => {
            building.isActive = false;
        });
    }

    // Stop animation
    stopAnimation() {
        this.isAnimating = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }

    // Process activity from feed
    processActivity(activity) {
        const buildingName = this.extractBuildingFromActivity(activity.description);
        if (buildingName) {
            this.activateBuilding(buildingName);
        }
    }

    // Extract building name from activity description
    extractBuildingFromActivity(description) {
        const buildings = ['Library', 'Engineering Block', 'Cafeteria', 'Admin Block', 'Lab Complex'];
        return buildings.find(name => description?.toLowerCase().includes(name.toLowerCase()));
    }

    // Cleanup
    destroy() {
        this.stopAnimation();
        this.resetView();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CampusMap;
}
