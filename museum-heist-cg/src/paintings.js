import * as THREE from 'three';
import { createGoldMaterial } from './materials.js';
import { createBox } from './museum.js';

const textureLoader = new THREE.TextureLoader();

export function createPaintings(scene) {

    const goldMaterial = createGoldMaterial();

    function createPainting(path, x, z, rotation) {

        textureLoader.load(path, (texture) => {

            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = 4;

            const aspectRatio =
                texture.image.width / texture.image.height;

            const height = Math.min(2, 2.6 / aspectRatio);
            const width = height * aspectRatio;
            const border = 0.09;

            const group = new THREE.Group();

            const material = new THREE.MeshStandardMaterial({
                map: texture,
                roughness: 0.85,
                metalness: 0
            });

            // Painting surface
            const painting = new THREE.Mesh(
                new THREE.PlaneGeometry(width, height),
                material
            );

            painting.receiveShadow = true;
            group.add(painting);

            // Top and bottom frame
            for (const side of [-1, 1]) {

                group.add(createBox(
                    width + border * 2,
                    border,
                    0.08,
                    goldMaterial,
                    0,
                    side * (height / 2 + border / 2),
                    0.02
                ));
            }

            // Left and right frame
            for (const side of [-1, 1]) {

                group.add(createBox(
                    border,
                    height,
                    0.08,
                    goldMaterial,
                    side * (width / 2 + border / 2),
                    0,
                    0.02
                ));
            }

            group.position.set(x, 2.5, z);
            group.rotation.y = rotation;

            scene.add(group);
        });
    }

    // Left wall
    createPainting('/paintings/painting-01.jpeg',
        -7.85, 0, Math.PI / 2);

    createPainting('/paintings/painting-02.jpeg',
        -7.85, -5.5, Math.PI / 2);

    createPainting('/paintings/painting-03.jpeg',
        -7.85, 5.5, Math.PI / 2);

    // Right wall
    createPainting('/paintings/painting-04.jpeg',
        7.85, 0, -Math.PI / 2);

    createPainting('/paintings/painting-05.jpeg',
        7.85, -5.5, -Math.PI / 2);

    createPainting('/paintings/painting-06.jpeg',
        7.85, 5.5, -Math.PI / 2);
}