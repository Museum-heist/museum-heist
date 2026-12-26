import * as THREE from 'three';
import { createBox } from './museum.js';

const DETECTION_RANGE = 6;
const DETECTION_ANGLE = THREE.MathUtils.degToRad(17.5);

function createCamera() {
    const camera = new THREE.Group();

    const housingMaterial = new THREE.MeshStandardMaterial({
        color: 0x555960,
        metalness: 0.4,
        roughness: 0.45
    });

    const lensMaterial = new THREE.MeshStandardMaterial({
        color: 0x142b3d,
        metalness: 0.8,
        roughness: 0.1
    });

    const ledMaterial = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        toneMapped: false
    });

    // Main camera housing
    const body = createBox(
        0.28, 0.25, 0.55,
        housingMaterial,
        0, 0, 0
    );

    // Camera lens
    const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.09, 0.09, 0.08, 32
        ),
        lensMaterial
    );

    lens.rotation.x = Math.PI / 2;
    lens.position.z = -0.30;

    // Red security indicator
    const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 16, 16),
        ledMaterial
    );

    led.position.set(0.105, -0.085, -0.28);

    camera.add(body, lens, led);

    // Surveillance field of view
    const coneRadius =
        Math.tan(DETECTION_ANGLE) * DETECTION_RANGE;

    const coneGeometry = new THREE.ConeGeometry(
        coneRadius,
        DETECTION_RANGE,
        48,
        1,
        true
    );

    const coneMaterial = new THREE.MeshBasicMaterial({
        color: 0xff2222,
        transparent: true,
        opacity: 0.055,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false
    });

    const detectionCone = new THREE.Mesh(
        coneGeometry,
        coneMaterial
    );

    // Align cone with the camera lens
    detectionCone.rotation.x = Math.PI / 2;

    detectionCone.position.z =
        -0.34 - DETECTION_RANGE / 2;

    camera.add(detectionCone);

    return camera;
}


export function createSecurityCameras(scene) {
    const cameras = new THREE.Group();
    cameras.name = 'Security Cameras';

    const cameraUnits = [];

    const mountMaterial = new THREE.MeshStandardMaterial({
        color: 0x303030,
        metalness: 0.8,
        roughness: 0.4
    });

    const positions = [
        { x: -7.4, z: 9.5 },
        { x:  7.4, z: 9.5 },
        { x: -7.4, z: -9.5 },
        { x:  7.4, z: -9.5 }
    ];

    for (const { x, z } of positions) {
        const camera = createCamera();

        const side = Math.sign(x);

        camera.position.set(x, 4.3, z);

        // Face diagonally towards the interior
        const target = new THREE.Vector3(
            x - side * 5,
            1.7,
            z - Math.sign(z) * 5
        );

        const direction = target.sub(camera.position)
            .normalize();

        camera.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 0, -1),
            direction
        );

        // Wall mounting plate
        const wallPlate = createBox(
            0.08, 0.32, 0.28,
            mountMaterial,
            side * 7.96, 4.3, z
        );

        // Horizontal support arm
        const supportArm = createBox(
            0.56, 0.08, 0.08,
            mountMaterial,
            side * 7.68, 4.3, z
        );

        cameras.add(camera, wallPlate, supportArm);

        cameraUnits.push({
            camera,
            baseRotation: camera.quaternion.clone()
        });
    }

    scene.add(cameras);

    let elapsedTime = 0;

    const rotationAxis = new THREE.Vector3(0, 1, 0);
    const scanRotation = new THREE.Quaternion();

    // Animate camera rotation
    function update(deltaTime) {
        elapsedTime += deltaTime;

        for (let i = 0; i < cameraUnits.length; i++) {
            const unit = cameraUnits[i];

            const angle = Math.sin(
                elapsedTime * 0.45 + i * Math.PI / 2
            ) * Math.PI / 6;

            scanRotation.setFromAxisAngle(
                rotationAxis,
                angle
            );

            unit.camera.quaternion
                .copy(unit.baseRotation)
                .premultiply(scanRotation);
        }
    }

    // Detect the player inside a surveillance cone
    function detectsPlayer(playerPosition) {
        const cameraPosition = new THREE.Vector3();
        const cameraDirection = new THREE.Vector3();
        const playerDirection = new THREE.Vector3();

        for (const unit of cameraUnits) {
            const camera = unit.camera;

            // Current lens position
            cameraPosition.set(0, 0, -0.34);
            camera.localToWorld(cameraPosition);

            // Current viewing direction
            cameraDirection.set(0, 0, -1);

            cameraDirection.transformDirection(
                camera.matrixWorld
            );

            // Direction towards the player
            playerDirection.subVectors(
                playerPosition,
                cameraPosition
            );

            const distance = playerDirection.length();

            if (distance > DETECTION_RANGE) continue;

            playerDirection.normalize();

            const dot = cameraDirection.dot(
                playerDirection
            );

            if (dot >= Math.cos(DETECTION_ANGLE)) {
                return true;
            }
        }

        return false;
    }

    return { cameras, update, detectsPlayer };
}