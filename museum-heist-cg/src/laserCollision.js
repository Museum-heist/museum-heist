import * as THREE from 'three';

export function checkLaserCollision(
    playerPosition,
    start,
    end
) {
    const playerRadius = 0.3;
    const laserRadius = 0.025;

    // Combined collision tolerance
    const radius = playerRadius + laserRadius;

    // Create the player's collision volume
    const playerBox = new THREE.Box3(
        new THREE.Vector3(
            playerPosition.x - radius,
            0.05 - laserRadius,
            playerPosition.z - radius
        ),
        new THREE.Vector3(
            playerPosition.x + radius,
            playerPosition.y + 0.1 + laserRadius,
            playerPosition.z + radius
        )
    );

    // Calculate laser direction and length
    const direction = new THREE.Vector3()
        .subVectors(end, start);

    const length = direction.length();

    if (length < 0.0001) return false;

    direction.normalize();

    // Create a ray along the laser beam
    const ray = new THREE.Ray(start, direction);

    const intersection = ray.intersectBox(
        playerBox,
        new THREE.Vector3()
    );

    if (intersection === null) return false;

    // Ensure the intersection is within the beam
    return intersection.distanceTo(start) <= length;
}