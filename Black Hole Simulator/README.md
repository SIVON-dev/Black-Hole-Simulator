# 3D Black Hole Simulation

An interactive 3D black hole simulation built with Three.js that demonstrates key astrophysical phenomena including event horizons, accretion disks, and gravitational lensing effects.

## Features

### Core Black Hole Components
- **Event Horizon**: A black sphere representing the point of no return
- **Accretion Disk**: A glowing, rotating ring with particle effects and custom shaders
- **Gravitational Lensing**: Distortion effect on the background starfield
- **Spacetime Grid**: Fixed 3D grid that warps around the black hole, showing spacetime curvature
- **Orbiting Stars**: Stars that orbit around the black hole at various distances

### Interactive Controls
- **OrbitControls**: Smooth camera rotation, zoom, and pan
- **Toggle Switches**: Enable/disable accretion disk and lensing effects
- **Quality Settings**: Adjustable rendering quality (low/medium/high)
- **Performance Monitor**: Real-time FPS counter

### Educational Features
- **Info Panel**: Detailed explanations of black hole physics
- **Guided Tour**: Automated camera movements with educational narration
- **Responsive Design**: Works on desktop and mobile devices

## How to Use

### Basic Controls
- **Mouse Drag**: Rotate the camera around the black hole
- **Mouse Wheel**: Zoom in and out
- **Right-click + Drag**: Pan the camera

### UI Controls
- **Accretion Disk Toggle**: Show/hide the glowing ring around the black hole
- **Gravitational Lensing Toggle**: Enable/disable the distortion effect
- **Spacetime Grid Toggle**: Show/hide the warping grid that represents spacetime
- **Quality Selector**: Choose between low, medium, and high quality settings
- **Info Button**: View educational information about black hole physics
- **Guided Tour**: Start an automated tour with educational narration

### Guided Tour
The guided tour takes you through 6 key aspects of the black hole:
1. Introduction to the black hole
2. The event horizon explanation
3. The accretion disk details
4. Gravitational lensing demonstration
5. Spacetime grid explanation
6. Camera control instructions

## Technical Details

### Technologies Used
- **Three.js**: 3D graphics library
- **WebGL**: Hardware-accelerated rendering
- **Custom Shaders**: GLSL shaders for special effects
- **OrbitControls**: Camera manipulation

### Performance Optimization
- **Adaptive Quality**: Automatically adjusts based on device capabilities
- **Efficient Rendering**: Optimized geometry and materials
- **Frame Rate Monitoring**: Real-time performance tracking

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## File Structure
```
├── index.html          # Main HTML file
├── styles.css          # CSS styling and UI components
├── blackhole.js        # Main JavaScript simulation
└── README.md           # This file
```

## Running the Simulation

1. **Download**: Save all files to a local directory
2. **Open**: Double-click `index.html` or open it in a web browser
3. **Enjoy**: The simulation will start automatically

No server or additional setup required - it runs entirely in the browser!

## Physics Accuracy

This simulation provides a visual representation of black hole phenomena:
- The event horizon represents the boundary where escape velocity exceeds the speed of light
- The accretion disk shows where matter spirals into the black hole
- Gravitational lensing demonstrates how the black hole's gravity bends light
- The spacetime grid visualizes Einstein's theory that gravity is the curvature of spacetime
- Orbiting stars follow simplified orbital mechanics

Note: This is an educational visualization, not a full general relativity simulation.

## Customization

You can modify the simulation by editing the JavaScript file:
- Adjust black hole size and appearance
- Change accretion disk colors and effects
- Modify starfield density and distribution
- Add new interactive features

## Credits

Built with Three.js and inspired by real astrophysical observations of black holes like Sagittarius A* and M87*.

## License

This project is open source and available for educational use.
