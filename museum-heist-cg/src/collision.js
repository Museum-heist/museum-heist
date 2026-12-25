
import * as THREE from 'three';

export function createCollisionSystem() {

    const colliders = [];
    const playerRadius = 0.3;

    // Register a collision object
    function addCollider(object) {

        object.updateWorldMatrix(true, true);

        const box = new THREE.Box3().setFromObject(object);

        colliders.push(box);
    }

    // Check whether a position intersects an obstacle
    function collides(position) {

        const playerBox = new THREE.Box3(
            new THREE.Vector3(
                position.x - playerRadius,
                0.05,
                position.z - playerRadius
            ),
            new THREE.Vector3(
                position.x + playerRadius,
                position.y + 0.1,
                position.z + playerRadius
            )
        );

        return colliders.some((box) => {
            return box.intersectsBox(playerBox);
        });
    }

    return {
        addCollider,
        collides
    };
}
