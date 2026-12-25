import * as THREE from 'three';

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
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x555555,
        roughness: 0.8,
        metalness: 0.0
    });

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
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x55504b,
        roughness: 0.9,
        metalness: 0.0
    });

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