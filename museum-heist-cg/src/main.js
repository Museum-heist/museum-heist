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
import { createLasers } from './lasers.js';
import { createSecurityCameras } from './securityCameras.js';
import { createSecurityAlarm } from './securityAlarm.js';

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
const lasers = createLasers(scene);
const securityCameras = createSecurityCameras(scene);
const securityAlarm = createSecurityAlarm();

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
let wasDetectedByLaser = false;
let wasDetectedByCamera = false;
let cameraDetectionTime = 0;

const CAMERA_ALERT_DELAY = 1.5;

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();

    const deltaTime = Math.min(
        (currentTime - previousTime) / 1000,
        0.05
    );

    previousTime = currentTime;

    player.update(deltaTime);
    lasers.update(deltaTime);
    securityCameras.update(deltaTime);

    const detectedByLaser = lasers.detectsPlayer(camera.position);

    if (detectedByLaser && !wasDetectedByLaser) {
        securityAlarm.trigger('Laser detected player');
    }

    wasDetectedByLaser = detectedByLaser;
    const detectedByCamera =
    securityCameras.detectsPlayer(camera.position);

    if (detectedByCamera) {
        cameraDetectionTime += deltaTime;
    } else {
        cameraDetectionTime = 0;
    }

    const cameraAlert =
        cameraDetectionTime >= CAMERA_ALERT_DELAY;

    if (cameraAlert && !wasDetectedByCamera) {
        securityAlarm.trigger('CCTV detected player');
    }

    wasDetectedByCamera = cameraAlert;

    diamond.update(deltaTime);

    renderer.render(scene, camera);
}

animate();

animate();
