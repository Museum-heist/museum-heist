import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();

function loadTexture(path, repeatX = 1, repeatY = 1, isColor = false) {

    const texture = textureLoader.load(path);

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(repeatX, repeatY);

    if (isColor) {
        texture.colorSpace = THREE.SRGBColorSpace;
    }

    return texture;
}

export function createMarbleMaterial(repeatX = 1, repeatY = 1) {

    return new THREE.MeshStandardMaterial({

        map: loadTexture(
            '/textures/marble/color.jpg',
            repeatX, repeatY, true
        ),

        normalMap: loadTexture(
            '/textures/marble/normal.jpg',
            repeatX, repeatY
        ),

        roughnessMap: loadTexture(
            '/textures/marble/roughness.jpg',
            repeatX, repeatY
        ),

        normalScale: new THREE.Vector2(0.3, 0.3),

        roughness: 1.0,
        metalness: 0,
        envMapIntensity: 0.35

    });
}

export function createWallMaterial(repeatX = 1, repeatY = 1) {

    return new THREE.MeshStandardMaterial({

        map: loadTexture(
            '/textures/wall/color.jpg',
            repeatX, repeatY, true
        ),

        normalMap: loadTexture(
            '/textures/wall/normal.jpg',
            repeatX, repeatY
        ),

        roughnessMap: loadTexture(
            '/textures/wall/roughness.jpg',
            repeatX, repeatY
        ),

        normalScale: new THREE.Vector2(0.5, 0.5),

        roughness: 0.9,
        metalness: 0

    });
    
}

export function createGoldMaterial() {

    return new THREE.MeshStandardMaterial({

        color: 0xb58a46,
        metalness: 1.0,
        roughness: 0.3,
        envMapIntensity: 1.5

    });
}