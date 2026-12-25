import * as THREE from 'three';

export function createLighting(scene) {
    // General environmental lighting
    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        0.4
    );

    scene.add(ambientLight);

    // Main overhead light
    const mainLight = new THREE.PointLight(
        0xffe4c4,
        60,
        25,
        2
    );

    mainLight.position.set(0, 4.5, 0);
    mainLight.castShadow = true;

    scene.add(mainLight);
}