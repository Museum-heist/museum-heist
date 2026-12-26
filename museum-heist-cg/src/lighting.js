import * as THREE from 'three';
import { pedestalHeight, sculptureDisplays, sculptureHeight } from './sculptures.js';

export function createLighting(scene) {

    // Ambient lighting
    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        0.15
    );

    scene.add(ambientLight);

    // Wall exhibition spotlights
    const panelPositions = [-5.5, 0, 5.5];

    for (const side of [-1, 1]) {
        for (const z of panelPositions) {

            const spotlight = new THREE.SpotLight(
                0xffd6a0,
                85,
                12,
                Math.PI / 6,
                0.5,
                2
            );

            spotlight.position.set(side * 5.5, 4.7, z);
            spotlight.target.position.set(side * 7.9, 2.5, z);

            scene.add(spotlight);
            scene.add(spotlight.target);
        }
    }

    // Light each bust from the aisle, slightly off axis to give the face depth.
    for (const { x, z } of sculptureDisplays) {
        const light = new THREE.SpotLight(
            0xffe4c4,
            35,
            8,
            Math.PI / 9,
            0.55,
            2
        );

        light.position.set(x - Math.sign(x) * 2.2, 4.7, z - Math.sign(z) * 0.75);
        light.target.position.set(x, pedestalHeight + sculptureHeight * 0.6, z);

        light.castShadow = true;
        light.shadow.mapSize.set(1024, 1024);
        light.shadow.normalBias = 0.008;
        light.shadow.bias = -0.0001;

        scene.add(light, light.target);
    }

    // The cone fits inside the marble top, with a soft edge around the gem.
    const key = new THREE.SpotLight(0xfff6eb, 22, 5, Math.PI / 13, 0.72, 2);
    key.position.set(0, 4.7, 0);
    key.target.position.set(0, 1.65, 0);
    scene.add(key, key.target);
}
