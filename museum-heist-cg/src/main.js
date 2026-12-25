import * as THREE from 'three';
import './style.css';

import { createScene } from './scene.js';
import { createLighting } from './lighting.js';
import { createMuseum } from './museum.js';
import { createArchitecture } from './architecture.js';
import { createPlayer } from './player.js';
import { createCollisionSystem } from './collision.js';

// Initialize scene
const { scene, camera, renderer } = createScene();


// Build environment
createLighting(scene);

const museumColliders = createMuseum(scene);
const architectureColliders = createArchitecture(scene);

// Initialize collision system
const collision = createCollisionSystem();

// Register museum walls
museumColliders.forEach((object) => {
    collision.addCollider(object);
});

// Register architectural columns
architectureColliders.forEach((object) => {
    collision.addCollider(object);
});

// Initialize player
const player = createPlayer(
    camera,
    renderer,
    collision
);

// Development helpers
const gridHelper = new THREE.GridHelper(
    22, 22, 0x888888, 0x444444
);

gridHelper.position.y = 0.01;
scene.add(gridHelper);

const axesHelper = new THREE.AxesHelper(3);
scene.add(axesHelper);

// Frame timing
let previousTime = performance.now();

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();

    const deltaTime = Math.min(
        (currentTime - previousTime) / 1000,
        0.05
    );

    previousTime = currentTime;

    // Update player
    player.update(deltaTime);

    // Render scene
    renderer.render(scene, camera);
}

animate();
