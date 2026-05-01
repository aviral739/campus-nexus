// 3D Campus Map using Three.js
// Live Digital Twin Campus Visualization
// Realistic University Campus Environment

class CampusMap3D {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`Container with id '${containerId}' not found`);
        }

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.buildings = [];
        this.buildingLabels = [];
        this.students = [];
        this.trees = [];
        this.lights = [];
        this.particles = [];
        this.birds = [];
        this.animationId = null;
        this.isAnimating = true;
        this.time = 0;
        this.clock = new THREE.Clock();

        this.init();
    }

    // Initialize Three.js scene
    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.createTerrain();
        this.createCampusLayout();
        this.createEnvironment();
        this.setupControls();
        this.startAnimation();
        this.startDataUpdates();
    }

    // Setup Three.js scene
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        this.scene.fog = new THREE.Fog(0x87CEEB, 100, 500);
    }

    // Setup camera
    setupCamera() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
        this.camera.position.set(200, 100, 200);
        this.camera.lookAt(0, 0, 0);
    }

    // Setup renderer
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.setClearColor(0x87CEEB, 1);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        this.container.appendChild(this.renderer.domElement);
    }

    // Setup realistic lighting
    setupLighting() {
        // Ambient light for overall illumination
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        // Main sunlight
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
        sunLight.position.set(100, 200, 50);
        sunLight.castShadow = true;
        sunLight.shadow.camera.left = -200;
        sunLight.shadow.camera.right = 200;
        sunLight.shadow.camera.top = 200;
        sunLight.shadow.camera.bottom = -200;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.bias = -0.0001;
        this.scene.add(sunLight);

        // Warm fill light
        const fillLight = new THREE.DirectionalLight(0xffd4a3, 0.3);
        fillLight.position.set(-50, 100, -100);
        this.scene.add(fillLight);
    }

    // Create realistic terrain
    createTerrain() {
        // Main ground plane
        const groundGeometry = new THREE.PlaneGeometry(600, 600);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x3a5f3a });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Create pathways
        this.createPathways();
    }

    // Create campus pathways
    createPathways() {
        const pathwayMaterial = new THREE.MeshLambertMaterial({ color: 0x555555 });
        
        // Main pathway from entrance to center
        const mainPath = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 200),
            pathwayMaterial
        );
        mainPath.rotation.x = -Math.PI / 2;
        mainPath.position.set(0, 0.1, 0);
        this.scene.add(mainPath);

        // Cross pathways
        const crossPath1 = new THREE.Mesh(
            new THREE.PlaneGeometry(150, 6),
            pathwayMaterial
        );
        crossPath1.rotation.x = -Math.PI / 2;
        crossPath1.position.set(-75, 0.1, -50);
        this.scene.add(crossPath1);

        const crossPath2 = new THREE.Mesh(
            new THREE.PlaneGeometry(150, 6),
            pathwayMaterial
        );
        crossPath2.rotation.x = -Math.PI / 2;
        crossPath2.position.set(75, 0.1, -50);
        this.scene.add(crossPath2);
    }

    // Create campus layout with buildings
    createCampusLayout() {
        this.createEngineeringBlock();
        this.createLibrary();
        this.createCafeteria();
        this.createAdminBlock();
        this.createLabComplex();
    }

    // Create Engineering Block
    createEngineeringBlock() {
        const building = new THREE.Group();
        
        // Main structure
        const mainGeometry = new THREE.BoxGeometry(80, 40, 60);
        const mainMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x8b7355,
            roughness: 0.8
        });
        const main = new THREE.Mesh(mainGeometry, mainMaterial);
        main.position.y = 20;
        main.castShadow = true;
        main.receiveShadow = true;
        building.add(main);

        // Windows grid
        this.createWindowGrid(main, 80, 40, 60);

        // Roof
        const roofGeometry = new THREE.BoxGeometry(85, 2, 65);
        const roofMaterial = new THREE.MeshPhongMaterial({ color: 0x654321 });
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.y = 41;
        roof.castShadow = true;
        building.add(roof);

        building.position.set(-120, 0, -80);
        building.userData = { name: 'Engineering Block', type: 'engineering' };
        
        this.scene.add(building);
        this.buildings.push(building);
        this.createBuildingLabel('Engineering Block', building.position, 43);
    }

    // Create Library
    createLibrary() {
        const building = new THREE.Group();
        
        // Modern glass structure
        const mainGeometry = new THREE.BoxGeometry(60, 30, 80);
        const mainMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x4a5568,
            emissive: 0x1a365d,
            emissiveIntensity: 0.2,
            roughness: 0.3
        });
        const main = new THREE.Mesh(mainGeometry, mainMaterial);
        main.position.y = 15;
        main.castShadow = true;
        main.receiveShadow = true;
        building.add(main);

        // Glass panels
        const glassGeometry = new THREE.BoxGeometry(58, 25, 78);
        const glassMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x63b3ed,
            transparent: true,
            opacity: 0.3,
            roughness: 0.1
        });
        const glass = new THREE.Mesh(glassGeometry, glassMaterial);
        glass.position.y = 15;
        building.add(glass);

        // Interior glow
        const glowLight = new THREE.PointLight(0x63b3ed, 0.5, 50);
        glowLight.position.set(0, 15, 0);
        building.add(glowLight);

        building.position.set(0, 0, -120);
        building.userData = { name: 'Library', type: 'library' };
        
        this.scene.add(building);
        this.buildings.push(building);
        this.createBuildingLabel('Library', building.position, 33);
    }

    // Create Cafeteria
    createCafeteria() {
        const building = new THREE.Group();
        
        // Main building
        const mainGeometry = new THREE.BoxGeometry(50, 15, 40);
        const mainMaterial = new THREE.MeshPhongMaterial({ color: 0xd97706 });
        const main = new THREE.Mesh(mainGeometry, mainMaterial);
        main.position.y = 7.5;
        main.castShadow = true;
        main.receiveShadow = true;
        building.add(main);

        // Warm lights
        const warmLight = new THREE.PointLight(0xff9966, 0.8, 30);
        warmLight.position.set(0, 10, 0);
        building.add(warmLight);

        // Outdoor tables
        this.createOutdoorTables(building.position);

        building.position.set(80, 0, 60);
        building.userData = { name: 'Cafeteria', type: 'cafeteria' };
        
        this.scene.add(building);
        this.buildings.push(building);
        this.createBuildingLabel('Cafeteria', building.position, 18);
    }

    // Create Admin Block
    createAdminBlock() {
        const building = new THREE.Group();
        
        // Office style building
        const mainGeometry = new THREE.BoxGeometry(40, 35, 50);
        const mainMaterial = new THREE.MeshPhongMaterial({ color: 0x6b7280 });
        const main = new THREE.Mesh(mainGeometry, mainMaterial);
        main.position.y = 17.5;
        main.castShadow = true;
        main.receiveShadow = true;
        building.add(main);

        // Windows
        this.createWindowGrid(main, 40, 35, 50);

        building.position.set(-80, 0, 80);
        building.userData = { name: 'Admin Block', type: 'admin' };
        
        this.scene.add(building);
        this.buildings.push(building);
        this.createBuildingLabel('Admin Block', building.position, 38);
    }

    // Create Lab Complex
    createLabComplex() {
        const building = new THREE.Group();
        
        // Technical building
        const mainGeometry = new THREE.BoxGeometry(70, 25, 70);
        const mainMaterial = new THREE.MeshPhongMaterial({ color: 0x1e40af });
        const main = new THREE.Mesh(mainGeometry, mainMaterial);
        main.position.y = 12.5;
        main.castShadow = true;
        main.receiveShadow = true;
        building.add(main);

        // Glowing accents
        const accentLight = new THREE.PointLight(0x00ff88, 0.6, 40);
        accentLight.position.set(0, 12.5, 0);
        building.add(accentLight);

        building.position.set(120, 0, -60);
        building.userData = { name: 'Lab Complex', type: 'lab' };
        
        this.scene.add(building);
        this.buildings.push(building);
        this.createBuildingLabel('Lab Complex', building.position, 28);
    }

    // Create window grid on buildings
    createWindowGrid(building, width, height, depth) {
        const windowMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x87ceeb,
            emissive: 0x4682b4,
            emissiveIntensity: 0.3
        });

        // Front windows
        for (let x = -width/2 + 10; x < width/2; x += 15) {
            for (let y = 5; y < height - 5; y += 8) {
                const window = new THREE.Mesh(
                    new THREE.BoxGeometry(8, 6, 1),
                    windowMaterial
                );
                window.position.set(x, y, depth/2 + 0.5);
                building.add(window);
            }
        }
    }

    // Create outdoor tables for cafeteria
    createOutdoorTables(buildingPos) {
        for (let i = 0; i < 4; i++) {
            const tableGeometry = new THREE.CylinderGeometry(3, 3, 0.5, 8);
            const tableMaterial = new THREE.MeshPhongMaterial({ color: 0x8b4513 });
            const table = new THREE.Mesh(tableGeometry, tableMaterial);
            
            const angle = (Math.PI * 2 * i) / 4;
            table.position.set(
                buildingPos.x + Math.cos(angle) * 25,
                0.25,
                buildingPos.z + Math.sin(angle) * 25
            );
            table.castShadow = true;
            this.scene.add(table);
        }
    }

    // Create campus environment
    createEnvironment() {
        this.createTrees();
        this.createStreetLights();
        this.createBenches();
        this.createBirds();
        this.createFloatingParticles();
    }

    // Create trees around campus
    createTrees() {
        const treePositions = [
            { x: -150, z: -150 }, { x: 150, z: -150 },
            { x: -150, z: 150 }, { x: 150, z: 150 },
            { x: -200, z: 0 }, { x: 200, z: 0 },
            { x: 0, z: -200 }, { x: 0, z: 200 }
        ];

        treePositions.forEach(pos => {
            const tree = this.createTree();
            tree.position.set(pos.x, 0, pos.z);
            this.trees.push(tree);
            this.scene.add(tree);
        });
    }

    // Create individual tree
    createTree() {
        const tree = new THREE.Group();

        // Trunk
        const trunkGeometry = new THREE.CylinderGeometry(2, 3, 15, 8);
        const trunkMaterial = new THREE.MeshPhongMaterial({ color: 0x8b4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 7.5;
        trunk.castShadow = true;
        tree.add(trunk);

        // Foliage (multiple spheres for natural look)
        const foliageMaterial = new THREE.MeshPhongMaterial({ color: 0x228b22 });
        
        const foliage1 = new THREE.Mesh(
            new THREE.SphereGeometry(8, 8, 6),
            foliageMaterial
        );
        foliage1.position.y = 18;
        foliage1.castShadow = true;
        tree.add(foliage1);

        const foliage2 = new THREE.Mesh(
            new THREE.SphereGeometry(6, 8, 6),
            foliageMaterial
        );
        foliage2.position.set(5, 20, 0);
        foliage2.castShadow = true;
        tree.add(foliage2);

        const foliage3 = new THREE.Mesh(
            new THREE.SphereGeometry(6, 8, 6),
            foliageMaterial
        );
        foliage3.position.set(-5, 20, 0);
        foliage3.castShadow = true;
        tree.add(foliage3);

        tree.userData = { windOffset: Math.random() * Math.PI * 2 };
        return tree;
    }

    // Create street lights
    createStreetLights() {
        const lightPositions = [
            { x: -100, z: 0 }, { x: 100, z: 0 },
            { x: 0, z: -100 }, { x: 0, z: 100 },
            { x: -50, z: -50 }, { x: 50, z: -50 },
            { x: -50, z: 50 }, { x: 50, z: 50 }
        ];

        lightPositions.forEach(pos => {
            const streetLight = this.createStreetLight();
            streetLight.position.set(pos.x, 0, pos.z);
            this.scene.add(streetLight);
        });
    }

    // Create individual street light
    createStreetLight() {
        const light = new THREE.Group();

        // Pole
        const poleGeometry = new THREE.CylinderGeometry(0.5, 0.5, 12, 8);
        const poleMaterial = new THREE.MeshPhongMaterial({ color: 0x444444 });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.y = 6;
        pole.castShadow = true;
        light.add(pole);

        // Light fixture
        const fixtureGeometry = new THREE.BoxGeometry(2, 1, 2);
        const fixtureMaterial = new THREE.MeshPhongMaterial({ color: 0x666666 });
        const fixture = new THREE.Mesh(fixtureGeometry, fixtureMaterial);
        fixture.position.y = 11;
        light.add(fixture);

        // Light source
        const lightSource = new THREE.PointLight(0xffe4b5, 0.8, 30);
        lightSource.position.y = 11;
        lightSource.castShadow = true;
        light.add(lightSource);

        return light;
    }

    // Create benches
    createBenches() {
        const benchPositions = [
            { x: -80, z: -40 }, { x: 80, z: -40 },
            { x: -80, z: 40 }, { x: 80, z: 40 },
            { x: 0, z: -80 }, { x: 0, z: 80 }
        ];

        benchPositions.forEach(pos => {
            const bench = this.createBench();
            bench.position.set(pos.x, 0, pos.z);
            this.scene.add(bench);
        });
    }

    // Create individual bench
    createBench() {
        const bench = new THREE.Group();

        // Seat
        const seatGeometry = new THREE.BoxGeometry(8, 0.5, 2);
        const seatMaterial = new THREE.MeshPhongMaterial({ color: 0x8b4513 });
        const seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.y = 1.5;
        seat.castShadow = true;
        bench.add(seat);

        // Back
        const backGeometry = new THREE.BoxGeometry(8, 3, 0.5);
        const backMaterial = new THREE.MeshPhongMaterial({ color: 0x654321 });
        const back = new THREE.Mesh(backGeometry, backMaterial);
        back.position.set(0, 2.5, -0.75);
        back.castShadow = true;
        bench.add(back);

        return bench;
    }

    // Create flying birds
    createBirds() {
        for (let i = 0; i < 8; i++) {
            const bird = this.createBird();
            bird.userData = {
                flightRadius: 150 + Math.random() * 100,
                flightSpeed: 0.0005 + Math.random() * 0.001,
                flightHeight: 50 + Math.random() * 30,
                phase: Math.random() * Math.PI * 2
            };
            this.birds.push(bird);
            this.scene.add(bird);
        }
    }

    // Create individual bird
    createBird() {
        const bird = new THREE.Group();

        // Body
        const bodyGeometry = new THREE.SphereGeometry(1, 6, 4);
        const bodyMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        bird.add(body);

        // Wings
        const wingGeometry = new THREE.BoxGeometry(4, 0.2, 1);
        const wingMaterial = new THREE.MeshPhongMaterial({ color: 0x555555 });
        
        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        leftWing.position.set(-1, 0, 0);
        bird.add(leftWing);

        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        rightWing.position.set(1, 0, 0);
        bird.add(rightWing);

        return bird;
    }

    // Create floating particles
    createFloatingParticles() {
        for (let i = 0; i < 50; i++) {
            const geometry = new THREE.SphereGeometry(0.3, 4, 4);
            const material = new THREE.MeshBasicMaterial({ 
                color: 0xffffff,
                transparent: true,
                opacity: 0.6
            });
            const particle = new THREE.Mesh(geometry, material);
            
            particle.position.set(
                (Math.random() - 0.5) * 400,
                Math.random() * 50 + 10,
                (Math.random() - 0.5) * 400
            );
            
            particle.userData = { 
                speed: 0.001 + Math.random() * 0.002,
                amplitude: 5 + Math.random() * 10,
                phase: Math.random() * Math.PI * 2
            };
            
            this.particles.push(particle);
            this.scene.add(particle);
        }
    }

    // Create building label
    createBuildingLabel(text, position, buildingHeight) {
        const labelDiv = document.createElement('div');
        labelDiv.className = 'building-label';
        labelDiv.textContent = text;
        labelDiv.style.position = 'absolute';
        labelDiv.style.color = '#ffffff';
        labelDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        labelDiv.style.padding = '4px 8px';
        labelDiv.style.borderRadius = '4px';
        labelDiv.style.fontSize = '0.7rem';
        labelDiv.style.fontWeight = '500';
        labelDiv.style.border = '1px solid rgba(255, 255, 255, 0.3)';
        labelDiv.style.backdropFilter = 'blur(5px)';
        labelDiv.style.textTransform = 'uppercase';
        labelDiv.style.letterSpacing = '1px';
        labelDiv.style.pointerEvents = 'none';
        labelDiv.style.transform = 'translate(-50%, -50%)';
        labelDiv.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.3)';

        this.container.appendChild(labelDiv);
        this.buildingLabels.push({
            element: labelDiv,
            position: new THREE.Vector3(position.x, buildingHeight + 10, position.z)
        });
    }

    // Setup smooth orbital controls
    setupControls() {
        // Import OrbitControls if available, otherwise create simple controls
        if (typeof THREE.OrbitControls !== 'undefined') {
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.minDistance = 100;
            this.controls.maxDistance = 400;
            this.controls.maxPolarAngle = Math.PI / 2.2;
            this.controls.autoRotate = true;
            this.controls.autoRotateSpeed = 0.5;
        } else {
            // Fallback simple controls
            this.setupSimpleControls();
        }
    }

    // Simple mouse controls fallback
    setupSimpleControls() {
        let mouseDown = false;
        let mouseX = 0;
        let mouseY = 0;

        this.container.addEventListener('mousedown', (e) => {
            mouseDown = true;
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        this.container.addEventListener('mouseup', () => {
            mouseDown = false;
        });

        this.container.addEventListener('mousemove', (e) => {
            if (!mouseDown) return;

            const deltaX = e.clientX - mouseX;
            const deltaY = e.clientY - mouseY;

            // Rotate camera around center
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(this.camera.position);
            spherical.theta -= deltaX * 0.01;
            spherical.phi += deltaY * 0.01;
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));

            this.camera.position.setFromSpherical(spherical);
            this.camera.lookAt(0, 0, 0);

            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        // Zoom with mouse wheel
        this.container.addEventListener('wheel', (e) => {
            const scale = e.deltaY > 0 ? 1.1 : 0.9;
            this.camera.position.multiplyScalar(scale);
        });
    }

    // Update building labels positions
    updateLabels() {
        this.buildingLabels.forEach(label => {
            const vector = label.position.clone();
            vector.project(this.camera);

            const x = (vector.x * 0.5 + 0.5) * this.container.clientWidth;
            const y = (vector.y * -0.5 + 0.5) * this.container.clientHeight;

            label.element.style.left = `${x}px`;
            label.element.style.top = `${y}px`;
            label.element.style.display = vector.z < 1 ? 'none' : 'block';
        });
    }

    // Enhanced animation loop with realistic movements
    animate() {
        if (!this.isAnimating) return;

        this.animationId = requestAnimationFrame(() => this.animate());
        this.time += this.clock.getDelta();

        // Update controls if available
        if (this.controls) {
            this.controls.update();
        }

        // Animate environment
        this.animateEnvironment();

        // Animate students
        this.animateStudents();

        // Update labels
        this.updateLabels();

        this.renderer.render(this.scene, this.camera);
    }

    // Animate environment elements
    animateEnvironment() {
        // Animate trees with wind effect
        this.trees.forEach(tree => {
            const windOffset = tree.userData.windOffset;
            const windStrength = Math.sin(this.time * 2 + windOffset) * 0.02;
            tree.rotation.z = windStrength;
        });

        // Animate birds
        this.birds.forEach(bird => {
            const userData = bird.userData;
            const angle = this.time * userData.flightSpeed + userData.phase;
            
            bird.position.x = Math.cos(angle) * userData.flightRadius;
            bird.position.z = Math.sin(angle) * userData.flightRadius;
            bird.position.y = userData.flightHeight + Math.sin(this.time * 3 + userData.phase) * 10;
            
            // Bird rotation
            bird.rotation.y = angle + Math.PI / 2;
        });

        // Animate floating particles
        this.particles.forEach(particle => {
            const userData = particle.userData;
            particle.position.y += Math.sin(this.time * userData.speed + userData.phase) * userData.amplitude * 0.01;
            particle.material.opacity = 0.3 + Math.sin(this.time * 2 + userData.phase) * 0.3;
        });
    }

    // Create humanoid student avatars
    createStudentAvatar(student, index) {
        const avatar = new THREE.Group();

        // Body (capsule shape)
        const bodyGeometry = new THREE.CapsuleGeometry(1, 3, 4, 8);
        const bodyMaterial = new THREE.MeshPhongMaterial({ color: 0x4169e1 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 2;
        body.castShadow = true;
        avatar.add(body);

        // Head
        const headGeometry = new THREE.SphereGeometry(0.8, 8, 6);
        const headMaterial = new THREE.MeshPhongMaterial({ color: 0xfdbcb4 });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 4.5;
        head.castShadow = true;
        avatar.add(head);

        // Store student data
        avatar.userData = {
            student,
            id: index,
            targetPosition: null,
            currentPath: null,
            walkingSpeed: 15, // units per second
            isWalking: false
        };

        return avatar;
    }

    // Animate student movement along paths
    animateStudents() {
        this.students.forEach(student => {
            if (student.userData.targetPosition) {
                this.walkStudentToTarget(student);
            } else {
                // Idle breathing animation
                const breathe = Math.sin(this.time * 2 + student.userData.id) * 0.05;
                student.scale.set(1 + breathe, 1 + breathe, 1 + breathe);
            }
        });
    }

    // Walk student towards target position
    walkStudentToTarget(student) {
        const userData = student.userData;
        const currentPos = student.position;
        const targetPos = userData.targetPosition;
        
        const distance = currentPos.distanceTo(targetPos);
        
        if (distance > 2) {
            // Calculate direction and move
            const direction = new THREE.Vector3().subVectors(targetPos, currentPos).normalize();
            const moveDistance = userData.walkingSpeed * this.clock.getDelta();
            
            currentPos.add(direction.multiplyScalar(moveDistance));
            
            // Face movement direction
            student.lookAt(targetPos);
            
            // Walking animation
            const walkCycle = Math.sin(this.time * 8 + userData.id) * 0.1;
            student.position.y = walkCycle;
            
            userData.isWalking = true;
        } else {
            // Reached target
            userData.targetPosition = null;
            userData.isWalking = false;
            student.position.y = 0;
        }
    }

    // Start live data updates
    startDataUpdates() {
        // Fetch activities every 10 seconds
        setInterval(async () => {
            try {
                const activities = await api.getActivities();
                if (activities.length > 0) {
                    const latestActivity = activities[0];
                    this.processActivity(latestActivity);
                }
            } catch (error) {
                console.error('Failed to fetch activities:', error);
            }
        }, 10000);

        // Create initial students
        this.createInitialStudents();
    }

    // Process activity and trigger visual effects
    processActivity(activity) {
        const buildingName = this.extractBuildingName(activity.description);
        if (buildingName) {
            this.highlightBuilding(buildingName);
            this.moveStudentToBuilding(buildingName, activity.description);
        }
    }

    // Extract building name from activity description
    extractBuildingName(description) {
        const buildings = ['Engineering Block', 'Library', 'Cafeteria', 'Admin Block', 'Lab Complex'];
        return buildings.find(name => description?.includes(name));
    }

    // Create initial student avatars
    async createInitialStudents() {
        try {
            const students = await api.getStudents();
            students.forEach((student, index) => {
                const avatar = this.createStudentAvatar(student, index);
                
                // Random starting position near campus entrance
                avatar.position.set(
                    (Math.random() - 0.5) * 100,
                    0,
                    180 + Math.random() * 20
                );
                
                this.scene.add(avatar);
                this.students.push(avatar);
            });
        } catch (error) {
            console.error('Failed to create student avatars:', error);
        }
    }

    // Move student to specific building
    moveStudentToBuilding(buildingName, activityDescription) {
        const building = this.buildings.find(b => b.userData.name === buildingName);
        if (building && this.students.length > 0) {
            // Pick random student
            const student = this.students[Math.floor(Math.random() * this.students.length)];
            
            // Set target position near building
            const targetPosition = new THREE.Vector3(
                building.position.x + (Math.random() - 0.5) * 30,
                0,
                building.position.z + (Math.random() - 0.5) * 30
            );
            
            student.userData.targetPosition = targetPosition;
            
            // Show floating activity label
            this.showActivityLabel(buildingName, activityDescription);
        }
    }

    // Show floating activity label above building
    showActivityLabel(buildingName, description) {
        const building = this.buildings.find(b => b.userData.name === buildingName);
        if (!building) return;

        const labelDiv = document.createElement('div');
        labelDiv.className = 'activity-label';
        labelDiv.textContent = description;
        labelDiv.style.position = 'absolute';
        labelDiv.style.color = '#00ff88';
        labelDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        labelDiv.style.padding = '8px 12px';
        labelDiv.style.borderRadius = '8px';
        labelDiv.style.fontSize = '0.9rem';
        labelDiv.style.fontWeight = '500';
        labelDiv.style.border = '1px solid #00ff88';
        labelDiv.style.backdropFilter = 'blur(10px)';
        labelDiv.style.pointerEvents = 'none';
        labelDiv.style.transform = 'translate(-50%, -50%)';
        labelDiv.style.boxShadow = '0 4px 20px rgba(0, 255, 136, 0.4)';
        labelDiv.style.animation = 'fadeInOut 4s ease-in-out';
        labelDiv.style.zIndex = '100';

        this.container.appendChild(labelDiv);

        // Position label above building
        const updateLabelPosition = () => {
            const worldPos = new THREE.Vector3(
                building.position.x,
                building.position.y + 50,
                building.position.z
            );
            worldPos.project(this.camera);

            const x = (worldPos.x * 0.5 + 0.5) * this.container.clientWidth;
            const y = (worldPos.y * -0.5 + 0.5) * this.container.clientHeight;

            labelDiv.style.left = `${x}px`;
            labelDiv.style.top = `${y}px`;
        };

        // Update position for a few seconds then remove
        const interval = setInterval(updateLabelPosition, 16);
        updateLabelPosition();

        setTimeout(() => {
            clearInterval(interval);
            if (labelDiv.parentNode) {
                labelDiv.parentNode.removeChild(labelDiv);
            }
        }, 4000);
    }

    // Highlight building when activity occurs
    highlightBuilding(buildingName) {
        const building = this.buildings.find(b => b.userData.name === buildingName);
        if (building) {
            // Create highlight effect
            const originalEmissive = building.children[0].material.emissiveIntensity || 0;
            const targetEmissive = 0.5;
            
            // Fade in highlight
            const fadeIn = setInterval(() => {
                building.children.forEach(child => {
                    if (child.material.emissiveIntensity !== undefined) {
                        child.material.emissiveIntensity = Math.min(
                            child.material.emissiveIntensity + 0.05,
                            targetEmissive
                        );
                    }
                });
            }, 16);

            // Fade out after 2 seconds
            setTimeout(() => {
                clearInterval(fadeIn);
                const fadeOut = setInterval(() => {
                    building.children.forEach(child => {
                        if (child.material.emissiveIntensity !== undefined) {
                            child.material.emissiveIntensity = Math.max(
                                child.material.emissiveIntensity - 0.05,
                                originalEmissive
                            );
                        }
                    });
                }, 16);

                setTimeout(() => clearInterval(fadeOut), 1000);
            }, 2000);
        }
    }

    // Start animation
    startAnimation() {
        this.isAnimating = true;
        this.animate();
    }

    // Stop animation
    stopAnimation() {
        this.isAnimating = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    // Reset camera view
    resetCamera() {
        if (this.controls) {
            this.controls.reset();
        } else {
            this.camera.position.set(200, 100, 200);
            this.camera.lookAt(0, 0, 0);
        }
    }

    // Handle window resize
    onWindowResize() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    // Cleanup
    destroy() {
        this.stopAnimation();
        
        // Remove labels
        this.buildingLabels.forEach(label => {
            if (label.element && label.element.parentNode) {
                label.element.parentNode.removeChild(label.element);
            }
        });

        if (this.renderer) {
            this.container.removeChild(this.renderer.domElement);
            this.renderer.dispose();
        }
    }
}

// Initialize map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('resize', () => {
        if (window.campusMap) {
            window.campusMap.onWindowResize();
        }
    });

    // Setup map controls
    const resetBtn = document.getElementById('reset-camera');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (window.campusMap) {
                window.campusMap.resetCamera();
            }
        });
    }

    const toggleBtn = document.getElementById('toggle-orbit');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            if (window.campusMap) {
                window.campusMap.toggleAutoOrbit();
                toggleBtn.textContent = window.campusMap.autoOrbit ? 'Stop Orbit' : 'Auto Orbit';
            }
        });
    }
});

// Add CSS animation for activity labels
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
    }
`;
document.head.appendChild(style);
