import * as THREE from 'three';
import {
    createMarbleMaterial,
    createWallMaterial
} from './materials.js';

export function createMuseum(scene) {
    const width = 16;
    const depth = 22;
    const height = 5;

    // Floor geometry
    const floorGeometry = new THREE.PlaneGeometry(
        width,
        depth
    );

    // Temporary floor material
    const floorMaterial = createMarbleMaterial(8, 11);

    // Create floor mesh
    const floor = new THREE.Mesh(
        floorGeometry,
        floorMaterial
    );

    // Rotate the plane to make it horizontal
    floor.rotation.x = -Math.PI / 2;

    floor.position.y = 0;
    floor.receiveShadow = true;

    scene.add(floor);

        // Wall dimensions
    const wallThickness = 0.25;

    // Temporary wall material
    const wallMaterial = createWallMaterial(8, 2.5);

    // Back wall
    const backWall = createBox(
        width + wallThickness * 2,
        height,
        wallThickness,
        wallMaterial,
        0,
        height / 2,
        -depth / 2 - wallThickness / 2
    );

    scene.add(backWall);

    // Left wall
    const leftWall = createBox(
        wallThickness,
        height,
        depth,
        wallMaterial,
        -width / 2 - wallThickness / 2,
        height / 2,
        0
    );

    scene.add(leftWall);

    // Right wall
    const rightWall = createBox(
        wallThickness,
        height,
        depth,
        wallMaterial,
        width / 2 + wallThickness / 2,
        height / 2,
        0
    );

    scene.add(rightWall);

        // Entrance dimensions
    const entranceWidth = 3;
    const entranceHeight = 3;

    const sideWidth = (width - entranceWidth) / 2;

    const frontZ = depth / 2 + wallThickness / 2;

    // Front-left wall
    const frontLeftWall = createBox(
        sideWidth + wallThickness,
        height,
        wallThickness,
        wallMaterial,
        -(entranceWidth / 2 + (sideWidth + wallThickness) / 2),
        height / 2,
        frontZ
    );

    scene.add(frontLeftWall);

    // Front-right wall
    const frontRightWall = createBox(
        sideWidth + wallThickness,
        height,
        wallThickness,
        wallMaterial,
        entranceWidth / 2 + (sideWidth + wallThickness) / 2,
        height / 2,
        frontZ
    );

    scene.add(frontRightWall);

    // Wall above the entrance
    const lintelHeight = height - entranceHeight;

    const entranceLintel = createBox(
        entranceWidth,
        lintelHeight,
        wallThickness,
        wallMaterial,
        0,
        entranceHeight + lintelHeight / 2,
        frontZ
    );

    scene.add(entranceLintel);

    // Illuminated EXIT sign
    const exitCanvas = document.createElement('canvas');
    exitCanvas.width = 512;
    exitCanvas.height = 160;

    const ctx = exitCanvas.getContext('2d');

    ctx.fillStyle = '#08783e';
    ctx.fillRect(0, 0, 512, 160);

    // White border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 136);

    // EXIT text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 100px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', 256, 80);

    const exitTexture = new THREE.CanvasTexture(exitCanvas);
    exitTexture.colorSpace = THREE.SRGBColorSpace;

    const exitMaterial = new THREE.MeshBasicMaterial({
        map: exitTexture,
        toneMapped: false
    });

    // Sign housing
    const exitHousing = createBox(
        1.5, 0.48, 0.12,
        new THREE.MeshStandardMaterial({
            color: 0x151515,
            metalness: 0.5,
            roughness: 0.4
        }),
        0, 3.4, 10.92
    );

    scene.add(exitHousing);

    // Illuminated sign surface
    const exitSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.4375),
        exitMaterial
    );

    exitSign.position.set(0, 3.4, 10.85);
    exitSign.rotation.y = Math.PI;

    scene.add(exitSign);

    // Subtle green illumination
    const exitLight = new THREE.PointLight(
        0x22ff66,
        1.2,
        2.5
    );

    exitLight.position.set(0, 3.4, 10.65);

    scene.add(exitLight);

    // Ceiling material
    const ceilingMaterial = new THREE.MeshStandardMaterial({
        color: 0x303030,
        roughness: 0.9,
        metalness: 0.0
    });

    // Ceiling
    const ceiling = createBox(
        width + wallThickness * 2,
        wallThickness,
        depth + wallThickness * 2,
        ceilingMaterial,
        0,
        height + wallThickness / 2,
        0
    );

    scene.add(ceiling);
    return [
        backWall,
        leftWall,
        rightWall,
        frontLeftWall,
        frontRightWall,
        entranceLintel
    ];
}


export function createBox(
    width,
    height,
    depth,
    material,
    x,
    y,
    z
) {
    const geometry = new THREE.BoxGeometry(
        width,
        height,
        depth
    );

    const mesh = new THREE.Mesh(
        geometry,
        material
    );

    mesh.position.set(x, y, z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    return mesh;
}