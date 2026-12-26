import * as THREE from 'three';
import { createLaserMaterial } from './laserMaterial.js';
import { checkLaserCollision } from './laserCollision.js';

// Create an individual laser beam
function createLaser(start, end) {
    const beam = new THREE.Group();

    const direction = new THREE.Vector3()
        .subVectors(end, start);

    const length = direction.length();

    function createLaserLayer(radius, color, opacity) {
        const geometry = new THREE.CylinderGeometry(
            radius,
            radius,
            length,
            16
        );

        const material = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false
        });

        return new THREE.Mesh(geometry, material);
    }

    // Custom GLSL laser core
    const core = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.008,
            0.008,
            length,
            16
        ),
        createLaserMaterial()
    );

    beam.add(core);
    beam.add(createLaserLayer(0.025, 0xff0000, 0.25));
    beam.add(createLaserLayer(0.055, 0xff0000, 0.07));

    // Update beam transformations
    function setEndpoints(newStart, newEnd) {
        const newDirection = new THREE.Vector3()
            .subVectors(newEnd, newStart);

        const newLength = newDirection.length();

        if (newLength < 0.0001) return;

        beam.position.copy(newStart)
            .add(newEnd)
            .multiplyScalar(0.5);

        beam.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            newDirection.normalize()
        );

        beam.scale.y = newLength / length;
    }

    beam.userData.setEndpoints = setEndpoints;

    setEndpoints(start, end);

    return beam;
}

// Create a physical laser emitter
function createEmitter(position, target) {
    const emitter = new THREE.Group();

    const housingMaterial = new THREE.MeshStandardMaterial({
        color: 0x222222,
        metalness: 0.8,
        roughness: 0.35
    });

    const lensMaterial = new THREE.MeshBasicMaterial({
        color: 0xff2222,
        toneMapped: false
    });

    const housing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.12, 0.16, 16),
        housingMaterial
    );

    const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16),
        lensMaterial
    );

    lens.position.y = 0.09;

    emitter.add(housing, lens);
    emitter.position.copy(position);

    const direction = new THREE.Vector3()
        .subVectors(target, position)
        .normalize();

    emitter.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction
    );

    return emitter;
}

// Create the complete laser security system
export function createLasers(scene) {
    const lasers = new THREE.Group();
    lasers.name = 'Security Lasers';

    const laserPositions = [
        // Entrance columns
        [[-7.3, 0.8, 8], [7.3, 0.8, 8]],
        [[-7.3, 2.2, 8], [7.3, 2.2, 8]],

        // Middle columns
        [[-7.3, 0.4, 3], [7.3, 2.4, 3]],
        [[-7.3, 2.4, 3], [7.3, 0.4, 3]],

        // Rear columns
        [[-7.3, 0.6, -3], [7.3, 0.6, -3]],
        [[-7.3, 1.8, -3], [7.3, 1.8, -3]],

        // Back columns
        [[-7.3, 0.5, -8], [7.3, 2.5, -8]],
        [[-7.3, 2.5, -8], [7.3, 0.5, -8]]
    ];

    const laserUnits = [];

    for (const [start, end] of laserPositions) {
        const startPoint = new THREE.Vector3(...start);
        const endPoint = new THREE.Vector3(...end);

        const beam = createLaser(startPoint, endPoint);

        const startEmitter = createEmitter(
            startPoint, endPoint
        );

        const endEmitter = createEmitter(
            endPoint, startPoint
        );

        lasers.add(beam, startEmitter, endEmitter);

        laserUnits.push({
            beam,
            startEmitter,
            endEmitter,
            startPoint,
            endPoint
        });
    }

    scene.add(lasers);

    // Collect custom shader materials
    const animatedMaterials = [];

    lasers.traverse((object) => {
        if (
            object.isMesh &&
            object.material.isShaderMaterial &&
            object.material.uniforms.time
        ) {
            animatedMaterials.push(object.material);
        }
    });

    let elapsedTime = 0;

    function update(deltaTime) {
        elapsedTime += deltaTime;

        // Animate shader brightness
        for (const material of animatedMaterials) {
            material.uniforms.time.value += deltaTime;
        }

        // Periodic security cycles
        for (let i = 0; i < laserUnits.length; i++) {
            const unit = laserUnits[i];

            const zone = Math.floor(i / 2);

            const cycle = (elapsedTime + zone * 1.5) % 6;

            const isActive = cycle < 3;

            unit.beam.visible = isActive;
        }

        // Animate the first two laser beams
        const offset = Math.sin(elapsedTime * 1.2) * 0.35;

        for (let i = 0; i < 2; i++) {
            const unit = laserUnits[i];

            const start = unit.startPoint.clone();
            const end = unit.endPoint.clone();

            start.y += offset;
            end.y += offset;

            unit.beam.userData.setEndpoints(start, end);

            unit.startEmitter.position.copy(start);
            unit.endEmitter.position.copy(end);
        }
    }

    function detectsPlayer(playerPosition) {
        for (const unit of laserUnits) {

            // Ignore inactive lasers
            if (!unit.beam.visible) continue;

            // Get the current animated endpoints
            const start = unit.startEmitter.position;
            const end = unit.endEmitter.position;

            if (checkLaserCollision(
                playerPosition,
                start,
                end
            )) {
                return true;
            }
        }

        return false;
    }

    return { lasers, update, detectsPlayer };
}