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
import { GameState, createGameState } from './gameState.js';
import { createGameUI } from './gameUI.js';
import { MissionObjective, createMission } from './mission.js';
import { createInteractionSystem } from './interaction.js';
import { createKeypad } from './keypad.js';
import { createKeypadUI } from './keypadUI.js';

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
const keypad = createKeypad(scene);
createBarriers(scene);
const lasers = createLasers(scene);
const securityCameras = createSecurityCameras(scene);
const securityAlarm = createSecurityAlarm();
const game = createGameState();
const gameUI = createGameUI(() => {
    player.controls.lock();
});
const crosshair = document.createElement('div');
crosshair.id = 'crosshair';
document.body.appendChild(crosshair);
const interactionPrompt = document.createElement('div');

interactionPrompt.id = 'interaction-prompt';
interactionPrompt.hidden = true;

interactionPrompt.innerHTML = `
    <span class="interaction-key">E</span>
    <span id="interaction-label"></span>
`;

document.body.appendChild(interactionPrompt);

const interactionLabel = interactionPrompt.querySelector(
    '#interaction-label'
);
const mission = createMission();
const missionHUD = document.createElement('div');

missionHUD.id = 'mission-hud';

missionHUD.innerHTML = `
    <div class="hud-label">CURRENT OBJECTIVE</div>
    <div id="hud-objective"></div>
    <div id="hud-diamond">DIAMOND NOT SECURED</div>
`;

document.body.appendChild(missionHUD);

const hudObjective = missionHUD.querySelector(
    '#hud-objective'
);

const hudDiamond = missionHUD.querySelector(
    '#hud-diamond'
);
const interaction = createInteractionSystem(camera);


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


const keypadUI = createKeypadUI({
    onSuccess: () => {
        const completed = mission.completeObjective(
            MissionObjective.UNLOCK_CASE
        );

        if (completed) {
            diamond.openCase();

            console.log('Security display case unlocked');

            setTimeout(() => {
                if (keypadUI.isOpen()) {
                    keypadUI.close();
                }
            }, 1000);
        }
    },

    onClose: () => {
        crosshair.hidden = false;
    }
});

interaction.register(keypad, () => {
    if (
        mission.getObjective() !== MissionObjective.UNLOCK_CASE ||
        keypadUI.isOpen()
    ) {
        return;
    }

    keypadUI.open();
    crosshair.hidden = true;
    player.controls.unlock();
}, {
    label: 'Access security keypad',
    isAvailable: () =>
        mission.getObjective() === MissionObjective.UNLOCK_CASE &&
        !keypadUI.isOpen()
});

interaction.register(diamond.diamondHitbox, () => {
    if (
        mission.getObjective() !== MissionObjective.COLLECT_DIAMOND ||
        !diamond.isCaseOpen() ||
        diamond.isCollected()
    ) {
        return;
    }

    if (diamond.collect()) {
        mission.completeObjective(
            MissionObjective.COLLECT_DIAMOND
        );

        game.setState(GameState.DIAMOND_COLLECTED);

        console.log('DIAMOND SUCCESSFULLY COLLECTED');
    }
}, {
    label: 'Collect diamond',
    isAvailable: () =>
        mission.getObjective() === MissionObjective.COLLECT_DIAMOND &&
        diamond.isCaseOpen() &&
        !diamond.isCollected()
});



player.controls.addEventListener('lock', () => {
    // Prevent pointer lock while keypad is open
    if (keypadUI.isOpen()) {
        player.controls.unlock();
        return;
    }

    const state = game.getState();

    if (
        state === GameState.FAILED ||
        state === GameState.WON
    ) {
        player.controls.unlock();
        return;
    }

    if (state === GameState.READY) {
        gameUI.hideStart();

        game.setState(GameState.PLAYING);

        console.log(
            `CURRENT OBJECTIVE: ${mission.getObjectiveText()}`
        );
    }
});


// Player interaction
document.addEventListener('keydown', (event) => {
    if (
        event.code === 'KeyE' &&
        !event.repeat &&
        game.isPlaying() &&
        player.controls.isLocked
    ) {
        interaction.interact();
    }
});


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

    if (
        game.isPlaying() &&
        !keypadUI.isOpen() &&
        player.controls.isLocked
    ) {
        player.update(deltaTime);
    }

    lasers.update(deltaTime);
    securityCameras.update(deltaTime);

    const detectedByLaser =
        game.isPlaying() &&
        player.controls.isLocked &&
        lasers.detectsPlayer(camera.position);
        if (detectedByLaser && !wasDetectedByLaser) {
            securityAlarm.trigger('Laser detected player');
        }

    wasDetectedByLaser = detectedByLaser;
    const detectedByCamera =
        game.isPlaying() &&
        player.controls.isLocked &&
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

    // Handle mission failure
    if (game.isPlaying() && securityAlarm.isActive()) {
        game.setState(GameState.FAILED);
        player.controls.unlock();

        gameUI.showFailure(securityAlarm.getReason());
    }

    // Check first mission objective
    if (
        game.isPlaying() &&
        player.controls.isLocked &&
        mission.getObjective() === MissionObjective.INFILTRATE
    ) {
        const dx = camera.position.x - diamond.display.position.x;
        const dz = camera.position.z - diamond.display.position.z;

        const distance = Math.hypot(dx, dz);

        if (distance <= 2.8) {
            mission.completeObjective(
                MissionObjective.INFILTRATE
            );
        }
    }

    // Check escape objective
    if (
        game.getState() === GameState.DIAMOND_COLLECTED &&
        player.controls.isLocked &&
        mission.getObjective() === MissionObjective.ESCAPE &&
        !securityAlarm.isActive()
    ) {
        const insideEscapeZone =
            Math.abs(camera.position.x) <= 1.5 &&
            camera.position.z >= 9.5;

        if (insideEscapeZone) {
            mission.completeObjective(
                MissionObjective.ESCAPE
            );

            game.setState(GameState.WON);

            player.controls.unlock();

            crosshair.hidden = true;

            gameUI.showVictory();

            console.log('MISSION SUCCESSFUL');
        }
    }

    hudObjective.textContent = mission.getObjectiveText();

    hudDiamond.textContent = diamond.isCollected()
        ? '◆ DIAMOND SECURED'
        : '◇ DIAMOND NOT SECURED';

    hudDiamond.classList.toggle(
        'secured',
        diamond.isCollected()
    );

    missionHUD.hidden = !game.isPlaying();

    diamond.update(deltaTime);
    // Update contextual interaction prompt
    const target =
        game.isPlaying() &&
        player.controls.isLocked &&
        !keypadUI.isOpen()
            ? interaction.getTarget()
            : null;

    interactionPrompt.hidden = !target?.label;

    if (target?.label) {
        interactionLabel.textContent = target.label;
    }

    renderer.render(scene, camera);
}

animate();
