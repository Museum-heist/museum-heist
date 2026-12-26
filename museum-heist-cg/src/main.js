import './style.css';

import { createScene } from './scene.js';
import { createLighting } from './lighting.js';
import { createMuseum } from './museum.js';
import { createArchitecture } from './architecture.js';
import { createPlayer } from './player.js';
import { createCollisionSystem } from './collision.js';
import { createEnvironment } from './environment.js';
import { createPaintings } from './paintings.js';
import { createSculptures } from './sculptures.js';
import { createDiamondDisplay } from './diamond.js';
import { createBarriers } from './barriers.js';

// Initialize scene
const { scene, camera, renderer } = createScene();
createEnvironment(scene, renderer);

// Build environment
createLighting(scene);

const museumColliders = createMuseum(scene);
const architectureColliders = createArchitecture(scene);
createPaintings(scene);
const sculptureColliders = createSculptures(scene);
const diamond = createDiamondDisplay(scene);
createBarriers(scene);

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

collision.addCollider(diamond.display);

// Register sculpture pedestals
sculptureColliders.forEach((object) => {
    collision.addCollider(object);
});

// Initialize player
const player = createPlayer(
    camera,
    renderer,
    collision
);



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
    diamond.update(deltaTime);

    // Render scene
    renderer.render(scene, camera);
}

animate();
