import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createBox } from './museum.js';
import {
    createMarbleMaterial,
    createGoldMaterial
} from './materials.js';

export const pedestalHeight = 1.2;
export const sculptureHeight = 1.35;

// Trajan's model already faces +X. The other three face +Z.
export const sculptureDisplays = [
    { model: 'marcus-aurelius', x: -5.5, z: -4, rotation: Math.PI / 2 },
    { model: 'alexander_the_great', x: 5.5, z: -4, rotation: -Math.PI / 2 },
    { model: 'trajan', x: -5.5, z: 4, rotation: 0 },
    { model: 'nefertiti', x: 5.5, z: 4, rotation: -Math.PI / 2 }
];

export function createSculptures(scene) {

    const marble = createMarbleMaterial(1, 1);
    const gold = createGoldMaterial();
    const loader = new GLTFLoader();

    const colliders = [];

    const platformWidth = 1.1;

    for (const { model, x, z, rotation } of sculptureDisplays) {

        const pedestal = new THREE.Group();

        // Bottom base
        pedestal.add(createBox(
            platformWidth, 0.15, platformWidth,
            marble, 0, 0.075, 0
        ));

        // Main body
        pedestal.add(createBox(
            0.9, 0.9, 0.9,
            marble, 0, 0.6, 0
        ));

        // Golden trim
        pedestal.add(createBox(
            1.08, 0.06, 1.08,
            gold, 0, 1.08, 0
        ));

        // Top platform
        pedestal.add(createBox(
            platformWidth, 0.09, platformWidth,
            marble, 0, pedestalHeight - 0.045, 0
        ));

        pedestal.position.set(x, 0, z);

        scene.add(pedestal);
        colliders.push(pedestal);

        // Load sculpture
        loader.load(`/models/${model}/scene.gltf`, (gltf) => {

            const sculpture = gltf.scene;

            sculpture.rotation.y += rotation;

            // Measure the rotated vertices so tilted meshes sit flush on the marble.
            const box = new THREE.Box3().setFromObject(sculpture, true);
            const size = box.getSize(new THREE.Vector3());
            const scale = Math.min(
                sculptureHeight / size.y,
                (platformWidth - 0.1) / Math.max(size.x, size.z)
            );

            sculpture.scale.multiplyScalar(scale);
            box.setFromObject(sculpture, true);
            const center = box.getCenter(new THREE.Vector3());

            sculpture.position.x += x - center.x;
            sculpture.position.y += pedestalHeight - box.min.y;
            sculpture.position.z += z - center.z;

            sculpture.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            scene.add(sculpture);

        }, undefined, (error) => {
            console.error('Sculpture loading failed:', error);
        });
    }

    return colliders;
}
