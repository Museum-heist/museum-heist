import * as THREE from 'three';

export function createInteractionSystem(camera) {
    const raycaster = new THREE.Raycaster();
    const screenCenter = new THREE.Vector2(0, 0);

    const interactableObjects = [];

    raycaster.far = 3;

    function register(object, action, options = {}) {
        interactableObjects.push({
            object,
            action,
            label: options.label ?? '',
            isAvailable: options.isAvailable ?? (() => true)
        });
    }

    function getTarget() {
        camera.updateMatrixWorld();

        raycaster.setFromCamera(screenCenter, camera);

        const objects = interactableObjects
            .filter(item => item.isAvailable())
            .map(item => item.object);

        const intersections = raycaster.intersectObjects(
            objects,
            true
        );

        if (intersections.length === 0) {
            return null;
        }

        let hitObject = intersections[0].object;

        while (hitObject) {
            const target = interactableObjects.find(
                item => item.object === hitObject
            );

            if (target) return target;

            hitObject = hitObject.parent;
        }

        return null;
    }

    function interact() {
        const target = getTarget();

        if (target && target.isAvailable()) {
            target.action();
        }
    }

    return {
        register,
        getTarget,
        interact
    };
}