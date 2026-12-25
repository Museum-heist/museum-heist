import * as THREE from 'three';
import { createBox } from './museum.js';

export function createArchitecture(scene) {

    const architecture = new THREE.Group();
    architecture.name = 'Museum Architecture';
    const collidableObjects = [];

    // Dark architectural material
    const darkMaterial = new THREE.MeshStandardMaterial({
        color: 0x24211e,
        roughness: 0.65,
        metalness: 0.1
    });

    // Decorative gold material
    const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xb58a46,
        roughness: 0.3,
        metalness: 0.85
    });

    // Wall panel material
    const panelMaterial = new THREE.MeshStandardMaterial({
        color: 0x39332e,
        roughness: 0.8,
        metalness: 0.0
    });
    // Column construction
    function createColumn(x, z) {

    const column = new THREE.Group();

    // Main column body
    const body = createBox(
        0.55, 4.4, 0.55,
        darkMaterial,
        0, 2.5, 0
    );

    // Bottom base
    const base = createBox(
        0.7, 0.3, 0.7,
        darkMaterial,
        0, 0.15, 0
    );

    // Top capital
    const capital = createBox(
        0.7, 0.3, 0.7,
        darkMaterial,
        0, 4.85, 0
    );

    // Lower gold band
    const lowerTrim = createBox(
        0.6, 0.06, 0.6,
        goldMaterial,
        0, 0.33, 0
    );

    // Upper gold band
    const upperTrim = createBox(
        0.6, 0.06, 0.6,
        goldMaterial,
        0, 4.67, 0
    );

    column.add(
        body,
        base,
        capital,
        lowerTrim,
        upperTrim
    );

    column.position.set(x, 0, z);

    // Left and right baseboards
[-7.94, 7.94].forEach((x) => {

    const baseboard = createBox(
        0.12, 0.25, 22,
        darkMaterial,
        x, 0.125, 0
    );

    const goldTrim = createBox(
        0.14, 0.025, 22,
        goldMaterial,
        x, 0.2625, 0
    );

    architecture.add(baseboard, goldTrim);
});

// Back wall baseboard
const backBaseboard = createBox(
    16, 0.25, 0.12,
    darkMaterial,
    0, 0.125, -10.94
);

const backGoldTrim = createBox(
    16, 0.025, 0.14,
    goldMaterial,
    0, 0.2625, -10.94
);

architecture.add(backBaseboard, backGoldTrim);

// Ceiling beams
const beamPositions = [-8, -3, 3, 8];

beamPositions.forEach((z) => {

    const beam = createBox(
        16, 0.25, 0.4,
        darkMaterial,
        0, 4.875, z
    );

    const goldStrip = createBox(
        16, 0.025, 0.05,
        goldMaterial,
        0, 4.7375, z
    );

    architecture.add(beam, goldStrip);
});

    architecture.add(column);
    collidableObjects.push(column);
}

    // Generate columns along both walls
    const columnPositions = [-8, -3, 3, 8];

    columnPositions.forEach((z) => {
        createColumn(-7.65, z);
        createColumn(7.65, z);
    });

    // NEW — Decorative wall panels
    const panelPositions = [-5.5, 0, 5.5];

    panelPositions.forEach((z) => {

        const leftPanel = createBox(
            0.08, 3.5, 3.8,
            panelMaterial,
            -7.95, 2.5, z
        );

        const rightPanel = createBox(
            0.08, 3.5, 3.8,
            panelMaterial,
            7.95, 2.5, z
        );

        architecture.add(leftPanel, rightPanel);
    });

    // Keep this at the end
    scene.add(architecture);
    return collidableObjects;

}
