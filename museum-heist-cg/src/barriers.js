import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sculptureDisplays } from './sculptures.js';

export function createBarriers(scene) {
    const loader = new GLTFLoader();

    loader.load('/models/rope_barrier/scene.gltf', ({ scene: model }) => {
        // The rope runs along local X. Preserve its proportions at 1 m tall.
        const box = new THREE.Box3().setFromObject(model, true);
        model.scale.multiplyScalar(1 / (box.max.y - box.min.y));
        box.setFromObject(model, true);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z));

        model.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        // Rotate around the centered base, sharing geometry and materials.
        function placeBarrier(x, z, rotation) {
            const barrier = new THREE.Group();
            barrier.name = 'Rope Barrier';
            barrier.add(model.clone());
            barrier.position.set(x, 0, z);
            barrier.rotation.y = rotation;
            scene.add(barrier);
        }

        // Both sculpture rows face the central aisle.
        for (const { x, z } of sculptureDisplays) {
            placeBarrier(x - Math.sign(x) * 1.1, z, Math.PI / 2);
        }

        // Each 2.19 m span includes both posts. Leave the corners open for access.
        const diamondOffset = 1.75;
        for (const side of [-1, 1]) {
            placeBarrier(0, side * diamondOffset, 0);
            placeBarrier(side * diamondOffset, 0, Math.PI / 2);
        }
    }, undefined, (error) => {
        console.error('Barrier loading failed:', error);
    });
}
