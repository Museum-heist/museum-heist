import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

export function createEnvironment(scene, renderer) {

    const pmremGenerator = new THREE.PMREMGenerator(renderer);

    pmremGenerator.compileEquirectangularShader();

    const loader = new HDRLoader();

    loader.load('/hdri/studio.hdr', (texture) => {

        const environmentMap =
            pmremGenerator.fromEquirectangular(texture);

        scene.environment = environmentMap.texture;
        scene.environmentIntensity = 0.2;

        texture.dispose();
        pmremGenerator.dispose();

    });
}