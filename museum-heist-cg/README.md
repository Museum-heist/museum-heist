# Museum Heist — Laser Escape

A first-person interactive 3D stealth game developed as a Computer Graphics course project using Three.js and WebGL.

## Project Overview

The player enters a museum protected by security cameras, laser barriers and a locked diamond display case.

The objective is to navigate the museum, avoid security systems, unlock the display case, collect the diamond and safely return to the entrance.

## Features

- Interactive 3D museum environment
- First-person camera and player movement
- Collision detection
- Dynamic lighting and shadows
- Textured architectural surfaces
- Imported 3D sculptures and exhibits
- Custom diamond shader and sparkle effects
- Laser security barriers
- Security cameras and alarm system
- Interactive security keypad
- Animated diamond display case
- Sequential mission objectives
- Heads-up display (HUD)
- Mission briefing, failure and victory screens
- Illuminated exit sign

## Technologies

- JavaScript (ES Modules)
- Three.js 0.187.0
- WebGL
- Vite 8.4.0
- HTML5
- CSS3
- GLSL shaders
- glTF 3D models

## Installation

Ensure that a compatible version of Node.js and npm is installed.

Install the project dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Production Build

Generate the production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Controls

| Control | Action |
| --- | --- |
| W | Move forward |
| A | Move left |
| S | Move backward |
| D | Move right |
| Mouse | Look around |
| E | Interact with objects |
| ESC | Release the mouse cursor |

## Mission Objectives

1. Enter the museum and reach the diamond exhibition.
2. Avoid laser barriers and security cameras.
3. Unlock the diamond display case using the keypad.
4. Collect the diamond.
5. Return to the museum entrance to complete the mission.

## Computer Graphics Concepts

The project demonstrates several computer graphics concepts:

- Three-dimensional scene construction
- Perspective projection
- Geometric transformations
- Texture mapping
- Material properties
- Lighting and shadow rendering
- Custom shader programming
- Real-time animation
- Raycasting and object interaction
- Collision detection
- First-person camera control
- Real-time rendering

## Project Structure

- `src/` — Game logic, rendering, materials, controls and interaction modules
- `public/` — External models, textures and static assets
- `index.html` — Application entry point
- `package.json` — Dependencies and project scripts
- `ASSET_CREDITS.md` — External asset attribution

## Asset Attribution

External models, textures and other resources are documented in [ASSET_CREDITS.md](ASSET_CREDITS.md).

## Academic Purpose

This project was developed for educational purposes as part of a Computer Graphics course.
