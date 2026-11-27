// Black Hole Simulation using Three.js
class BlackHoleSimulation {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // Black hole components
        this.eventHorizon = null;
        this.accretionDisk = null;
        this.outerAccretionRing = null;
        this.starfield = null;
        this.lensingEffect = null;
        this.orbitingStars = [];
        this.spacetimeGrid = null;
        this.particleSystem = null;
        
        // Animation
        this.clock = new THREE.Clock();
        this.fpsCounter = { frames: 0, lastTime: 0 };
        
        // Settings
        this.settings = {
            accretionDiskVisible: true,
            lensingVisible: true,
            gridVisible: true,
            quality: 'medium',
            tourActive: false,
            tourStep: 0
        };
        
        // Tour data
        this.tourData = [
            {
                text: "Welcome to the black hole simulation! This is a supermassive black hole, one of the most mysterious objects in the universe.",
                cameraPosition: { x: 0, y: 0, z: 15 },
                cameraLookAt: { x: 0, y: 0, z: 0 }
            },
            {
                text: "The black sphere you see is the event horizon - the point of no return. Once anything crosses this boundary, it cannot escape.",
                cameraPosition: { x: 0, y: 0, z: 8 },
                cameraLookAt: { x: 0, y: 0, z: 0 }
            },
            {
                text: "The glowing ring around the black hole is the accretion disk. Matter spirals into the black hole here, heating up to millions of degrees.",
                cameraPosition: { x: 10, y: 5, z: 10 },
                cameraLookAt: { x: 0, y: 0, z: 0 }
            },
            {
                text: "Notice how the background stars are distorted? This is gravitational lensing - the black hole's gravity bends the path of light.",
                cameraPosition: { x: -10, y: -5, z: 10 },
                cameraLookAt: { x: 0, y: 0, z: 0 }
            },
            {
                text: "The colored grid represents spacetime itself. Notice how it warps around the black hole - this shows Einstein's theory that gravity is the curvature of spacetime.",
                cameraPosition: { x: 0, y: 10, z: 15 },
                cameraLookAt: { x: 0, y: 0, z: 0 }
            },
            {
                text: "You can control the camera with your mouse: drag to rotate, scroll to zoom, and right-click to pan. Explore the black hole!",
                cameraPosition: { x: 0, y: 0, z: 15 },
                cameraLookAt: { x: 0, y: 0, z: 0 }
            }
        ];
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }
    
    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x000000, 50, 200);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 0, 15);
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: document.getElementById('blackhole-canvas'),
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 1);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Create controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 3;
        this.controls.maxDistance = 50;
        this.controls.maxPolarAngle = Math.PI;
        
        // Create black hole components
        this.createEventHorizon();
        this.createAccretionDisk();
        this.createStarfield();
        this.createLensingEffect();
        this.createOrbitingStars();
        this.createSpacetimeGrid();
        this.createParticleEffects();
        
        // Add ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
        this.scene.add(ambientLight);
        
        // Add point light for accretion disk
        const pointLight = new THREE.PointLight(0xff6b35, 2, 50);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
    }
    
    createEventHorizon() {
        // Create a true black hole based on real observations (like EHT M87* image)
        // Use a plane geometry to create a proper shadow effect
        const geometry = new THREE.PlaneGeometry(12, 12, 1024, 1024);
        
        // Custom shader for realistic black hole appearance
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                // Colors based on real black hole observations (EHT M87*)
                shadowColor: { value: new THREE.Color(0x000000) }, // Pure black event horizon
                photonRingColor: { value: new THREE.Color(0xFF8C00) }, // Orange-red photon ring
                accretionColor: { value: new THREE.Color(0xFF4500) },  // Red-orange accretion
                backgroundColor: { value: new THREE.Color(0x2F1B14) },  // Dark reddish background
                // Physical parameters
                schwarzschildRadius: { value: 2.0 }, // Rs = 2GM/c²
                photonSphereRadius: { value: 3.0 },  // 1.5Rs
                iscoRadius: { value: 6.0 },          // Innermost stable circular orbit
                // Additional physical parameters
                gravitationalConstant: { value: 1.0 },
                speedOfLight: { value: 1.0 }
            },
            vertexShader: `
                varying vec3 vPosition;
                varying vec3 vNormal;
                varying vec2 vUv;
                
                void main() {
                    vPosition = position;
                    vNormal = normalize(normalMatrix * normal);
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 shadowColor;
                uniform vec3 photonRingColor;
                uniform vec3 accretionColor;
                uniform vec3 backgroundColor;
                uniform float schwarzschildRadius;
                uniform float photonSphereRadius;
                uniform float iscoRadius;
                uniform float gravitationalConstant;
                uniform float speedOfLight;
                varying vec3 vPosition;
                varying vec3 vNormal;
                varying vec2 vUv;
                
                void main() {
                    // Calculate position on plane
                    float angle = atan(vPosition.z, vPosition.x);
                    float radius = length(vPosition.xy);
                    
                    // REAL BLACK HOLE STRUCTURE (based on EHT M87* observations)
                    // 1. Event Horizon Shadow - perfect black void (no light escapes)
                    float shadowRadius = schwarzschildRadius;
                    float shadowFalloff = smoothstep(shadowRadius - 0.0005, shadowRadius + 0.0005, radius);
                    
                    // 2. Photon Ring - bright orange ring where light orbits (1.5Rs)
                    float photonRingIntensity = 1.0 - smoothstep(photonSphereRadius - 0.001, photonSphereRadius + 0.001, radius);
                    photonRingIntensity = pow(photonRingIntensity, 25.0); // Very sharp, bright ring
                    
                    // 3. ISCO region - innermost stable circular orbit (3Rs)
                    float iscoIntensity = 1.0 - smoothstep(iscoRadius - 0.02, iscoRadius + 0.02, radius);
                    iscoIntensity = pow(iscoIntensity, 5.0);
                    
                    // 4. Gravitational lensing of background accretion disk
                    float lensingIntensity = 1.0 - smoothstep(2.0, 3.5, radius);
                    lensingIntensity = pow(lensingIntensity, 4.0);
                    
                    // RELATIVISTIC EFFECTS (like real black holes)
                    // Doppler beaming - brighter on approaching side (asymmetric appearance)
                    float dopplerBeaming = sin(angle + time * 0.3) * 0.7 + 0.3;
                    photonRingIntensity *= dopplerBeaming;
                    
                    // Gravitational redshift - light gets redder near the black hole
                    float redshift = 1.0 - smoothstep(shadowRadius, photonSphereRadius, radius);
                    
                    // Time dilation effect near event horizon
                    float timeDilation = 1.0 / sqrt(1.0 - schwarzschildRadius / max(radius, schwarzschildRadius + 0.01));
                    float timeEffect = 1.0 / timeDilation;
                    
                    // Create the black hole shadow (like EHT image)
                    vec3 finalColor = shadowColor;
                    
                    // Add the bright photon ring (most distinctive feature of real black holes)
                    finalColor = mix(finalColor, photonRingColor, photonRingIntensity * 0.98);
                    
                    // Add ISCO region (where accretion disk becomes unstable)
                    finalColor = mix(finalColor, accretionColor, iscoIntensity * 0.4);
                    
                    // Add gravitational lensing of background accretion disk
                    finalColor = mix(finalColor, accretionColor, lensingIntensity * 0.3);
                    
                    // Add gravitational redshift effect (redder near black hole)
                    vec3 redshiftedColor = mix(accretionColor, vec3(0.6, 0.0, 0.0), redshift * 0.5);
                    finalColor = mix(finalColor, redshiftedColor, redshift * 0.3);
                    
                    // Add background emission (distant accretion disk)
                    float backgroundIntensity = 1.0 - smoothstep(3.5, 5.5, radius);
                    backgroundIntensity = pow(backgroundIntensity, 5.0);
                    finalColor = mix(finalColor, backgroundColor, backgroundIntensity * 0.2);
                    
                    // Add time dilation effect
                    finalColor *= (0.85 + timeEffect * 0.15);
                    
                    // Add subtle time variation (real black hole variability)
                    float timeVariation = sin(time * 0.4) * 0.015 + 0.985;
                    finalColor *= timeVariation;
                    
                    // Create the true black hole appearance - dark center with bright ring
                    if (radius < shadowRadius) {
                        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); // Transparent center
                    } else {
                        gl_FragColor = vec4(finalColor, 0.998);
                    }
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        this.eventHorizon = new THREE.Mesh(geometry, material);
        this.eventHorizon.position.z = -0.05; // Position very close to accretion disk
        this.scene.add(this.eventHorizon);
    }
    
    createAccretionDisk() {
        // Create a realistic accretion disk based on EHT M87* observations
        const geometry = new THREE.TorusGeometry(4, 0.25, 256, 800);
        
        // Custom shader for realistic accretion disk appearance
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                // Colors based on real black hole observations (EHT M87*)
                innerColor: { value: new THREE.Color(0xFF4500) },  // Red-orange (hot inner region)
                middleColor: { value: new THREE.Color(0xFF8C00) },  // Dark orange (middle region)
                outerColor: { value: new THREE.Color(0x8B4513) },   // Saddle brown (cooler outer region)
                emissionColor: { value: new THREE.Color(0xFF6347) }, // Emission lines
                // Physical parameters
                iscoRadius: { value: 6.0 },      // Innermost stable circular orbit
                innerEdge: { value: 4.0 },       // Inner edge of accretion disk
                outerEdge: { value: 8.0 },       // Outer edge of accretion disk
                // Additional physical parameters
                schwarzschildRadius: { value: 2.0 },
                gravitationalConstant: { value: 1.0 }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vPosition;
                varying vec3 vNormal;
                
                void main() {
                    vUv = uv;
                    vPosition = position;
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 innerColor;
                uniform vec3 middleColor;
                uniform vec3 outerColor;
                uniform vec3 emissionColor;
                uniform float iscoRadius;
                uniform float innerEdge;
                uniform float outerEdge;
                uniform float schwarzschildRadius;
                uniform float gravitationalConstant;
                varying vec2 vUv;
                varying vec3 vPosition;
                varying vec3 vNormal;
                
                void main() {
                    // Calculate radial position from black hole center
                    float radius = length(vPosition.xy);
                    
                    // REALISTIC ACCRETION DISK STRUCTURE (based on EHT observations)
                    // Inner edge at ISCO (Innermost Stable Circular Orbit)
                    float radialPos = (radius - innerEdge) / (outerEdge - innerEdge);
                    radialPos = clamp(radialPos, 0.0, 1.0);
                    
                    // Angular position for rotation effects
                    float angle = atan(vPosition.y, vPosition.x);
                    
                    // RELATIVISTIC KEPLERIAN ROTATION
                    // v ∝ 1/√r for Newtonian, but relativistic corrections near black hole
                    float keplerianSpeed = 1.0 / sqrt(radius);
                    float relativisticFactor = 1.0 / sqrt(1.0 - schwarzschildRadius / max(radius, schwarzschildRadius + 0.01));
                    float relativisticSpeed = keplerianSpeed * relativisticFactor;
                    float keplerianRotation = sin(angle * 8.0 + time * relativisticSpeed * 2.0) * 0.5 + 0.5;
                    
                    // TEMPERATURE GRADIENT (Shakura-Sunyaev model)
                    // T ∝ r^(-3/4) for standard accretion disk model
                    float temperature = pow(1.0 - radialPos, 0.7);
                    temperature = pow(temperature, 3.0); // Sharper gradient for realism
                    
                    // Create realistic intensity profile with relativistic corrections
                    float intensity = 1.0 - abs(radialPos - 0.5) * 2.0;
                    intensity = pow(intensity, 2.0);
                    
                    // RELATIVISTIC EFFECTS (like real black holes)
                    // Doppler beaming - brighter on approaching side (asymmetric appearance)
                    float dopplerBeaming = sin(angle + time * relativisticSpeed * 0.4) * 0.8 + 0.2;
                    intensity *= dopplerBeaming;
                    
                    // Gravitational redshift - redder near black hole
                    float redshift = 1.0 - smoothstep(innerEdge, iscoRadius, radius);
                    
                    // Time dilation effect
                    float timeDilation = 1.0 / sqrt(1.0 - schwarzschildRadius / max(radius, schwarzschildRadius + 0.01));
                    float timeEffect = 1.0 / timeDilation;
                    
                    // Add realistic turbulence (magnetohydrodynamic effects)
                    float turbulence = sin(radius * 15.0 + time * 2.0) * 0.1 + 0.9;
                    intensity *= turbulence;
                    
                    // Color mixing based on temperature (realistic blackbody radiation)
                    vec3 finalColor = mix(outerColor, middleColor, temperature * 0.9);
                    finalColor = mix(finalColor, innerColor, temperature * temperature);
                    
                    // Add emission lines (characteristic of real accretion disks)
                    float emission = sin(angle * 12.0 + time * 3.0) * 0.2 + 0.8;
                    finalColor = mix(finalColor, emissionColor, emission * 0.1);
                    
                    // Sharp inner edge at ISCO (physically accurate)
                    float innerEdgeFalloff = smoothstep(0.0, 0.05, radialPos);
                    intensity *= innerEdgeFalloff;
                    
                    // Realistic outer falloff
                    float outerFalloff = 1.0 - smoothstep(0.9, 1.0, radialPos);
                    intensity *= outerFalloff;
                    
                    // Add gravitational redshift effect (redder near black hole)
                    vec3 redshiftedColor = mix(finalColor, vec3(0.7, 0.0, 0.0), redshift * 0.4);
                    finalColor = mix(finalColor, redshiftedColor, redshift * 0.5);
                    
                    // Add time dilation effect
                    finalColor *= (0.9 + timeEffect * 0.1);
                    
                    gl_FragColor = vec4(finalColor, intensity * 0.95);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        
        this.accretionDisk = new THREE.Mesh(geometry, material);
        this.accretionDisk.rotation.x = Math.PI / 2;
        this.scene.add(this.accretionDisk);
        
        // Add additional outer ring for more dramatic effect
        this.createOuterAccretionRing();
    }
    
    createOuterAccretionRing() {
        // Create an outer, more diffuse accretion ring (like real observations)
        const geometry = new THREE.TorusGeometry(6, 0.8, 64, 300);
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                // Colors based on cooler outer regions
                outerColor: { value: new THREE.Color(0x8B4513) },  // Saddle brown
                emissionColor: { value: new THREE.Color(0xFF6347) }, // Tomato (emission)
                backgroundColor: { value: new THREE.Color(0x654321) } // Dark brown
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    vUv = uv;
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 outerColor;
                uniform vec3 emissionColor;
                uniform vec3 backgroundColor;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    float angle = atan(vPosition.z, vPosition.x);
                    float radius = length(vPosition.xy);
                    
                    // Slower Keplerian rotation for outer regions
                    float rotation = sin(angle * 6.0 + time * 1.0) * 0.5 + 0.5;
                    
                    // Radial intensity (cooler outer regions)
                    float radialPos = (radius - 5.2) / 1.6;
                    float intensity = 1.0 - abs(radialPos - 0.5) * 2.0;
                    intensity = pow(intensity, 2.5);
                    
                    // Color mixing (cooler temperatures)
                    vec3 finalColor = mix(backgroundColor, outerColor, rotation);
                    finalColor = mix(finalColor, emissionColor, sin(time * 1.8) * 0.25 + 0.25);
                    
                    // Add realistic turbulence
                    float turbulence = sin(angle * 18.0 + time * 3.0) * 0.15 + 0.85;
                    finalColor *= turbulence;
                    
                    gl_FragColor = vec4(finalColor, intensity * 0.25);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        
        const outerRing = new THREE.Mesh(geometry, material);
        outerRing.rotation.x = Math.PI / 2;
        this.scene.add(outerRing);
        
        // Store reference for animation
        this.outerAccretionRing = outerRing;
    }
    
    createStarfield() {
        // Create bewildering background starfield - distant reality beyond the void
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 3000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            
            // Random positions in a large sphere
            const radius = 50 + Math.random() * 200;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            
            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);
            
            // Bewildering star colors (warm to cool)
            const color = new THREE.Color();
            color.setHSL(0.05 + Math.random() * 0.15, 0.3, 0.6 + Math.random() * 0.4);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 0.8,
            vertexColors: true,
            transparent: true,
            opacity: 0.9
        });
        
        this.starfield = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.starfield);
    }
    
    createLensingEffect() {
        // Create bewildering gravitational lensing effect - reality warping around the void
        const lensingGeometry = new THREE.PlaneGeometry(200, 200);
        const lensingMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                blackHolePosition: { value: new THREE.Vector3(0, 0, 0) },
                cameraPosition: { value: this.camera.position }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vWorldPosition;
                
                void main() {
                    vUv = uv;
                    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 blackHolePosition;
                uniform vec3 cameraPosition;
                varying vec2 vUv;
                varying vec3 vWorldPosition;
                
                void main() {
                    vec3 toBlackHole = blackHolePosition - vWorldPosition;
                    float distance = length(toBlackHole);
                    
                    // BEWILDERING LENSING EFFECT - REALITY WARPING AROUND THE VOID
                    float lensingStrength = 1.0 / (1.0 + distance * 0.05);
                    lensingStrength = clamp(lensingStrength, 0.0, 0.95);
                    
                    // Create extreme distortion effect
                    vec2 distortion = normalize(toBlackHole.xy) * lensingStrength * 0.3;
                    vec2 distortedUv = vUv + distortion;
                    
                    // Create bewildering background
                    vec3 background = vec3(0.05, 0.02, 0.1);
                    
                    // Add extreme starfield distortion
                    background += vec3(0.2) * sin(distortedUv.x * 150.0 + time * 0.5) * sin(distortedUv.y * 150.0 + time * 0.5);
                    
                    // Add gravitational lensing rings
                    float ringEffect = sin(length(distortedUv - vec2(0.5)) * 50.0 + time) * 0.1;
                    background += vec3(0.1, 0.05, 0.2) * ringEffect;
                    
                    // Add bewildering color shift near black hole
                    vec3 colorShift = mix(vec3(0.1, 0.05, 0.2), vec3(0.3, 0.0, 0.1), lensingStrength);
                    background = mix(background, colorShift, lensingStrength * 0.5);
                    
                    gl_FragColor = vec4(background, lensingStrength * 0.4);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        this.lensingEffect = new THREE.Mesh(lensingGeometry, lensingMaterial);
        this.lensingEffect.position.z = -50;
        this.scene.add(this.lensingEffect);
    }
    
    createOrbitingStars() {
        // Create stars that orbit around the black hole
        const starCount = 20;
        
        for (let i = 0; i < starCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 8, 8);
            const material = new THREE.MeshBasicMaterial({ 
                color: new THREE.Color().setHSL(0.6 + Math.random() * 0.2, 0.8, 0.8)
            });
            
            const star = new THREE.Mesh(geometry, material);
            
            // Random orbital parameters
            const radius = 6 + Math.random() * 8;
            const speed = 0.5 + Math.random() * 1.0;
            const angle = Math.random() * Math.PI * 2;
            const inclination = Math.random() * Math.PI * 2;
            
            star.userData = {
                radius: radius,
                speed: speed,
                angle: angle,
                inclination: inclination,
                time: Math.random() * Math.PI * 2
            };
            
            this.orbitingStars.push(star);
            this.scene.add(star);
        }
    }
    
    createSpacetimeGrid() {
        // Create a physically accurate spacetime grid representing gravitational curvature
        const gridGroup = new THREE.Group();
        
        // Grid parameters for comprehensive coverage
        const gridSize = 150;
        const gridSpacing = 3;
        const gridSegments = Math.floor(gridSize / gridSpacing);
        
        // Create a more sophisticated grid structure that better represents spacetime
        // Focus on creating a radial grid pattern that naturally shows gravitational effects
        
        // 1. Radial grid lines (concentric circles around black hole)
        for (let radius = 5; radius <= gridSize; radius += gridSpacing * 2) {
            this.createRadialGridLine(gridGroup, radius, 64);
        }
        
        // 2. Angular grid lines (spokes from center)
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 16) {
            this.createAngularGridLine(gridGroup, angle, gridSize);
        }
        
        // 3. Vertical grid lines (showing spacetime stretching)
        for (let x = -gridSize; x <= gridSize; x += gridSpacing * 2) {
            for (let z = -gridSize; z <= gridSize; z += gridSpacing * 2) {
                if (Math.abs(x) > 10 || Math.abs(z) > 10) { // Avoid too many lines near center
                    this.createVerticalGridLine(gridGroup, x, z, gridSize);
                }
            }
        }
        
        this.spacetimeGrid = gridGroup;
        this.scene.add(this.spacetimeGrid);
    }
    
    createRadialGridLine(group, radius, segments) {
        // Create a circular grid line that warps around the black hole
        const positions = [];
        const colors = [];
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            
            // Calculate position on circle
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);
            const y = 0;
            
            // Calculate distance from black hole center
            const distance = Math.sqrt(x * x + y * y + z * z);
            
            // Apply physically accurate gravitational warping
            const warpedPosition = this.calculateAccurateWarping(x, y, z, distance);
            
            positions.push(warpedPosition.x, warpedPosition.y, warpedPosition.z);
            
            // Color based on gravitational field strength
            const fieldStrength = this.calculateGravitationalField(distance);
            const baseColor = [0.7, 0.85, 1.0]; // Light blue
            const intensity = Math.max(0.1, Math.min(1.0, fieldStrength * 2.0));
            
            colors.push(
                baseColor[0] * intensity,
                baseColor[1] * intensity,
                baseColor[2] * intensity
            );
        }
        
        // Create line geometry
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        
        const material = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });
        
        const line = new THREE.Line(geometry, material);
        group.add(line);
    }
    
    createAngularGridLine(group, angle, maxRadius) {
        // Create a radial line from center that warps around the black hole
        const segments = 50;
        const positions = [];
        const colors = [];
        
        for (let i = 0; i <= segments; i++) {
            const radius = (i / segments) * maxRadius;
            
            // Calculate position along radial line
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);
            const y = 0;
            
            // Calculate distance from black hole center
            const distance = Math.sqrt(x * x + y * y + z * z);
            
            // Apply physically accurate gravitational warping
            const warpedPosition = this.calculateAccurateWarping(x, y, z, distance);
            
            positions.push(warpedPosition.x, warpedPosition.y, warpedPosition.z);
            
            // Color based on gravitational field strength
            const fieldStrength = this.calculateGravitationalField(distance);
            const baseColor = [0.6, 0.8, 1.0]; // Slightly different blue
            const intensity = Math.max(0.1, Math.min(1.0, fieldStrength * 1.5));
            
            colors.push(
                baseColor[0] * intensity,
                baseColor[1] * intensity,
                baseColor[2] * intensity
            );
        }
        
        // Create line geometry
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        
        const material = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        });
        
        const line = new THREE.Line(geometry, material);
        group.add(line);
    }
    
    createVerticalGridLine(group, x, z, height) {
        // Create vertical lines showing spacetime stretching
        const segments = 20;
        const positions = [];
        const colors = [];
        
        for (let i = 0; i <= segments; i++) {
            const y = (i / segments - 0.5) * height;
            
            // Calculate distance from black hole center
            const distance = Math.sqrt(x * x + y * y + z * z);
            
            // Apply physically accurate gravitational warping
            const warpedPosition = this.calculateAccurateWarping(x, y, z, distance);
            
            positions.push(warpedPosition.x, warpedPosition.y, warpedPosition.z);
            
            // Color based on gravitational field strength
            const fieldStrength = this.calculateGravitationalField(distance);
            const baseColor = [0.5, 0.75, 1.0]; // Different blue for vertical lines
            const intensity = Math.max(0.05, Math.min(0.8, fieldStrength * 1.0));
            
            colors.push(
                baseColor[0] * intensity,
                baseColor[1] * intensity,
                baseColor[2] * intensity
            );
        }
        
        // Create line geometry
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        
        const material = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.2,
            blending: THREE.AdditiveBlending
        });
        
        const line = new THREE.Line(geometry, material);
        group.add(line);
    }
    
    calculateAccurateWarping(x, y, z, distance) {
        // Calculate physically accurate gravitational warping based on Schwarzschild metric
        const schwarzschildRadius = 2.0; // Rs = 2GM/c²
        const gravitationalConstant = 1.0;
        
        if (distance <= schwarzschildRadius) {
            // Inside event horizon - extreme warping
            const pullStrength = 0.95;
            return {
                x: x * (1 - pullStrength),
                y: y * (1 - pullStrength),
                z: z * (1 - pullStrength)
            };
        }
        
        // Calculate gravitational field strength using inverse square law
        const fieldStrength = gravitationalConstant / (distance * distance);
        
        // Direction vector from black hole to point
        const directionX = x / distance;
        const directionY = y / distance;
        const directionZ = z / distance;
        
        // Apply relativistic warping effects
        // 1. Radial stretching (time dilation effect)
        const radialStretch = Math.sqrt(1 - schwarzschildRadius / distance);
        const radialWarp = (1 - radialStretch) * 0.3;
        
        // 2. Angular deflection (gravitational lensing)
        const angularDeflection = fieldStrength * 0.2;
        
        // 3. Vertical compression (spacetime curvature)
        const verticalCompression = fieldStrength * 0.1;
        
        // Combine effects
        const totalWarp = Math.min(0.6, radialWarp + angularDeflection);
        
        return {
            x: x - directionX * totalWarp * distance * 0.4,
            y: y * (1 - verticalCompression),
            z: z - directionZ * totalWarp * distance * 0.4
        };
    }
    
    calculateGravitationalField(distance) {
        // Calculate gravitational field strength for coloring
        const schwarzschildRadius = 2.0;
        
        if (distance <= schwarzschildRadius) {
            return 1.0; // Maximum field strength at event horizon
        }
        
        // Inverse square law with relativistic corrections
        const fieldStrength = 1.0 / (distance * distance);
        
        // Add relativistic enhancement near event horizon
        const relativisticFactor = 1.0 / Math.sqrt(1 - schwarzschildRadius / distance);
        
        return Math.min(1.0, fieldStrength * relativisticFactor * 0.5);
    }
    
    createParticleEffects() {
        // Create bewildering particle effects - matter spiraling into the bottomless pit
        const particleCount = 200;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Create particles in a bewildering accretion disk distribution
            const radius = 4 + Math.random() * 4.0; // Between ISCO and outer edge
            const theta = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 0.3; // Thicker disk for bewildering effect
            
            positions[i3] = radius * Math.cos(theta);
            positions[i3 + 1] = height;
            positions[i3 + 2] = radius * Math.sin(theta);
            
            // Bewildering particle colors based on temperature
            let color;
            const temperature = Math.random();
            if (temperature > 0.8) {
                color = new THREE.Color(0xFFFFFF); // Extremely hot - pure white (inner regions)
            } else if (temperature > 0.5) {
                color = new THREE.Color(0xFFD700); // Hot - bright gold (middle regions)
            } else {
                color = new THREE.Color(0xFF4500); // Warm - orange red (outer regions)
            }
            
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            sizes[i] = Math.random() * 0.3 + 0.1;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.PointsMaterial({
            size: 0.2,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);
    }
    
    updateParticleSystem(time) {
        if (!this.particleSystem) return;
        
        const positions = this.particleSystem.geometry.attributes.position.array;
        const particleCount = positions.length / 3;
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Get current position
            const x = positions[i3];
            const y = positions[i3 + 1];
            const z = positions[i3 + 2];
            
            // Calculate distance from black hole
            const distance = Math.sqrt(x * x + z * z);
            
            // RELATIVISTIC KEPLERIAN ORBITAL MOTION
            const angle = Math.atan2(z, x);
            const orbitalSpeed = 1.0 / Math.sqrt(distance + 0.1); // Kepler's law: v ∝ 1/√r
            
            // Add relativistic corrections near the black hole
            const schwarzschildRadius = 2.0;
            const relativisticFactor = 1.0 / Math.sqrt(1.0 - schwarzschildRadius / Math.max(distance, schwarzschildRadius + 0.01));
            const relativisticSpeed = orbitalSpeed * relativisticFactor;
            
            const newAngle = angle + 0.01 * relativisticSpeed;
            
            // REALISTIC ACCRETION SPIRAL (Shakura-Sunyaev model)
            // Very slow inward motion with realistic viscosity
            const accretionRate = 0.001; // Very slow accretion
            const newDistance = Math.max(3.0, distance - accretionRate);
            
            // Update positions (maintain thin disk)
            positions[i3] = newDistance * Math.cos(newAngle);
            positions[i3 + 1] = y * 0.998; // Keep particles in very thin disk
            positions[i3 + 2] = newDistance * Math.sin(newAngle);
            
            // Reset particles that get too close to the black hole (at ISCO)
            if (newDistance < 3.0) {
                const resetRadius = 6 + Math.random() * 1.5; // Reset to outer regions
                const resetTheta = Math.random() * Math.PI * 2;
                const resetHeight = (Math.random() - 0.5) * 0.15; // Maintain thin disk
                
                positions[i3] = resetRadius * Math.cos(resetTheta);
                positions[i3 + 1] = resetHeight;
                positions[i3 + 2] = resetRadius * Math.sin(resetTheta);
            }
        }
        
        this.particleSystem.geometry.attributes.position.needsUpdate = true;
    }
    

    

    
    setupEventListeners() {
        // UI Controls
        document.getElementById('accretion-toggle').addEventListener('change', (e) => {
            this.settings.accretionDiskVisible = e.target.checked;
            this.accretionDisk.visible = this.settings.accretionDiskVisible;
        });
        
        document.getElementById('lensing-toggle').addEventListener('change', (e) => {
            this.settings.lensingVisible = e.target.checked;
            this.lensingEffect.visible = this.settings.lensingVisible;
        });
        
        document.getElementById('grid-toggle').addEventListener('change', (e) => {
            this.settings.gridVisible = e.target.checked;
            this.spacetimeGrid.visible = this.settings.gridVisible;
        });
        
        document.getElementById('quality-select').addEventListener('change', (e) => {
            this.settings.quality = e.target.value;
            this.updateQuality();
        });
        
        // Info panel
        document.getElementById('info-btn').addEventListener('click', () => {
            document.getElementById('info-panel').classList.remove('hidden');
        });
        
        document.getElementById('close-info').addEventListener('click', () => {
            document.getElementById('info-panel').classList.add('hidden');
        });
        
        // Tour controls
        document.getElementById('tour-btn').addEventListener('click', () => {
            this.startTour();
        });
        
        document.getElementById('tour-next').addEventListener('click', () => {
            this.nextTourStep();
        });
        
        document.getElementById('tour-prev').addEventListener('click', () => {
            this.prevTourStep();
        });
        
        document.getElementById('close-tour').addEventListener('click', () => {
            this.endTour();
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });
        
        // Close panels when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#info-panel') && !e.target.closest('#info-btn')) {
                document.getElementById('info-panel').classList.add('hidden');
            }
            if (!e.target.closest('#tour-panel') && !e.target.closest('#tour-btn')) {
                document.getElementById('tour-panel').classList.add('hidden');
            }
        });
    }
    
    updateQuality() {
        const quality = this.settings.quality;
        
        switch (quality) {
            case 'low':
                this.renderer.setPixelRatio(1);
                this.accretionDisk.geometry.dispose();
                this.accretionDisk.geometry = new THREE.TorusGeometry(4, 0.5, 8, 50);
                break;
            case 'medium':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                this.accretionDisk.geometry.dispose();
                this.accretionDisk.geometry = new THREE.TorusGeometry(4, 0.5, 16, 100);
                break;
            case 'high':
                this.renderer.setPixelRatio(window.devicePixelRatio);
                this.accretionDisk.geometry.dispose();
                this.accretionDisk.geometry = new THREE.TorusGeometry(4, 0.5, 32, 200);
                break;
        }
    }
    
    startTour() {
        this.settings.tourActive = true;
        this.settings.tourStep = 0;
        document.getElementById('tour-panel').classList.remove('hidden');
        this.updateTour();
    }
    
    endTour() {
        this.settings.tourActive = false;
        document.getElementById('tour-panel').classList.add('hidden');
        this.controls.enabled = true;
    }
    
    nextTourStep() {
        if (this.settings.tourStep < this.tourData.length - 1) {
            this.settings.tourStep++;
            this.updateTour();
        }
    }
    
    prevTourStep() {
        if (this.settings.tourStep > 0) {
            this.settings.tourStep--;
            this.updateTour();
        }
    }
    
    updateTour() {
        const tourStep = this.tourData[this.settings.tourStep];
        document.getElementById('tour-text').textContent = tourStep.text;
        
        // Animate camera to tour position
        this.controls.enabled = false;
        
        const targetPosition = new THREE.Vector3(
            tourStep.cameraPosition.x,
            tourStep.cameraPosition.y,
            tourStep.cameraPosition.z
        );
        
        const targetLookAt = new THREE.Vector3(
            tourStep.cameraLookAt.x,
            tourStep.cameraLookAt.y,
            tourStep.cameraLookAt.z
        );
        
        // Smooth camera transition
        const duration = 2000; // 2 seconds
        const startPosition = this.camera.position.clone();
        const startTime = Date.now();
        
        const animateCamera = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            const easedProgress = easeInOutCubic(progress);
            
            this.camera.position.lerpVectors(startPosition, targetPosition, easedProgress);
            this.controls.target.lerp(targetLookAt, easedProgress);
            
            if (progress < 1) {
                requestAnimationFrame(animateCamera);
            } else {
                this.controls.enabled = true;
            }
        };
        
        animateCamera();
    }
    
    updateOrbitingStars(time) {
        this.orbitingStars.forEach(star => {
            const data = star.userData;
            data.time += data.speed * 0.01;
            
            // Calculate orbital position
            const x = Math.cos(data.time) * data.radius;
            const z = Math.sin(data.time) * data.radius;
            const y = Math.sin(data.inclination) * data.radius * 0.3;
            
            star.position.set(x, y, z);
            
            // Add slight rotation to the star itself
            star.rotation.x += 0.01;
            star.rotation.y += 0.01;
        });
    }
    
    updateFPS() {
        this.fpsCounter.frames++;
        const currentTime = performance.now();
        
        if (currentTime - this.fpsCounter.lastTime >= 1000) {
            const fps = Math.round((this.fpsCounter.frames * 1000) / (currentTime - this.fpsCounter.lastTime));
            document.getElementById('fps-counter').textContent = `FPS: ${fps}`;
            this.fpsCounter.frames = 0;
            this.fpsCounter.lastTime = currentTime;
        }
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const deltaTime = this.clock.getDelta();
        const elapsedTime = this.clock.getElapsedTime();
        
        // Update accretion disk shader
        if (this.accretionDisk && this.accretionDisk.material.uniforms) {
            this.accretionDisk.material.uniforms.time.value = elapsedTime;
        }
        
        // Update outer accretion ring shader
        if (this.outerAccretionRing && this.outerAccretionRing.material.uniforms) {
            this.outerAccretionRing.material.uniforms.time.value = elapsedTime;
        }
        
        // Update event horizon shader
        if (this.eventHorizon && this.eventHorizon.material.uniforms) {
            this.eventHorizon.material.uniforms.time.value = elapsedTime;
        }
        
        // Update lensing effect
        if (this.lensingEffect && this.lensingEffect.material.uniforms) {
            this.lensingEffect.material.uniforms.time.value = elapsedTime;
            this.lensingEffect.material.uniforms.cameraPosition.value = this.camera.position;
        }
        
        // Update orbiting stars
        this.updateOrbitingStars(elapsedTime);
        
        // Update particle system
        this.updateParticleSystem(elapsedTime);
        
        // Update controls
        this.controls.update();
        
        // Update FPS counter
        this.updateFPS();
        
        // Render scene
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the simulation when the page loads
window.addEventListener('load', () => {
    new BlackHoleSimulation();
});
