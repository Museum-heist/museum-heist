
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

export function createPlayer(camera, renderer, collision) {
    // First-person camera controls
    const controls = new PointerLockControls(
        camera,
        renderer.domElement
    );

    const speed = 4;
    const eyeHeight = 1.7;

    // Keyboard state
    const keys = {
        forward: false,
        backward: false,
        left: false,
        right: false
    };

   // Pointer lock recovery
    let lastUnlockTime = -Infinity;

    controls.addEventListener('unlock', () => {
        lastUnlockTime = performance.now();
    });

    renderer.domElement.addEventListener('click', async () => {
        if (controls.isLocked) return;

        // Prevent immediate pointer lock reacquisition
        if (performance.now() - lastUnlockTime < 1500) {
            return;
        }

        try {
            await renderer.domElement.requestPointerLock();
        } catch (error) {
            console.warn('Pointer lock unavailable:', error.message);
        }
    });

    function handleKey(event, pressed) {
        switch (event.code) {
            case 'KeyW':
                keys.forward = pressed;
                break;

            case 'KeyS':
                keys.backward = pressed;
                break;

            case 'KeyA':
                keys.left = pressed;
                break;

            case 'KeyD':
                keys.right = pressed;
                break;
        }
    }

    document.addEventListener('keydown', (event) => {
        handleKey(event, true);
    });

    document.addEventListener('keyup', (event) => {
        handleKey(event, false);
    });

    function resetKeys() {
        Object.keys(keys).forEach((key) => {
            keys[key] = false;
        });
    }

    controls.addEventListener('unlock', resetKeys);
    window.addEventListener('blur', resetKeys);

    const direction = new THREE.Vector2();

    // Update player movement every frame
    function update(deltaTime) {

        if (!controls.isLocked) return;

        direction.set(
            Number(keys.right) - Number(keys.left),
            Number(keys.forward) - Number(keys.backward)
        );

        direction.normalize();

        
        // Store the previous position
        const previousPosition = camera.position.clone();

        // Calculate the intended movement
        controls.moveRight(
            direction.x * speed * deltaTime
        );

        controls.moveForward(
            direction.y * speed * deltaTime
        );

        const targetPosition = camera.position.clone();

        // Restore the original position
        camera.position.copy(previousPosition);

        // Test movement along the X-axis
        camera.position.x = targetPosition.x;

        if (collision.collides(camera.position)) {
            camera.position.x = previousPosition.x;
        }

        // Test movement along the Z-axis
        camera.position.z = targetPosition.z;

        if (collision.collides(camera.position)) {
            camera.position.z = previousPosition.z;
        }

        // Keep the player inside the museum for now
        camera.position.x = THREE.MathUtils.clamp(
            camera.position.x, -7.7, 7.7
        );

        camera.position.z = THREE.MathUtils.clamp(
            camera.position.z, -10.7, 10.7
        );

        // Maintain player eye height
        camera.position.y = eyeHeight;
    }

    return { controls, update };
}

