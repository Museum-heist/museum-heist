import * as THREE from 'three';
import { createBox } from './museum.js';

export function createKeypad(scene) {
    const keypad = new THREE.Group();
    keypad.name = 'Security Keypad';

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x20242a,
        metalness: 0.7,
        roughness: 0.35
    });

    const screenMaterial = new THREE.MeshStandardMaterial({
        color: 0x003311,
        emissive: 0x00ff44,
        emissiveIntensity: 0.4
    });

    const buttonMaterial = new THREE.MeshStandardMaterial({
        color: 0x555555,
        metalness: 0.3,
        roughness: 0.5
    });

    // Keypad housing
    const body = createBox(
        0.28, 0.40, 0.08,
        bodyMaterial,
        0, 0, 0
    );

    // Electronic display
    const screen = createBox(
        0.21, 0.07, 0.015,
        screenMaterial,
        0, 0.135, 0.0475
    );

    keypad.add(body, screen);

    // Create twelve buttons
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
            const button = createBox(
                0.05, 0.04, 0.025,
                buttonMaterial,
                (col - 1) * 0.07,
                0.045 - row * 0.06,
                0.0525
            );

            keypad.add(button);
        }
    }

    // Position on the front of the pedestal
    keypad.position.set(0, 0.9, 0.95);

    scene.add(keypad);

    return keypad;
}