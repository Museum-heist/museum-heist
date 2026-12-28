import * as THREE from 'three';
import { createDiamondMaterial } from './diamondMaterial.js';
import { createBox } from './museum.js';
import {
    createMarbleMaterial,
    createGoldMaterial
} from './materials.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function createDiamondDisplay(scene) {

    const marble = createMarbleMaterial(1, 1);
    const gold = createGoldMaterial();

    const glass = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.02,
        transmission: 0,
        transparent: true,
        opacity: 0.045,
        depthWrite: false,
        side: THREE.FrontSide,
        envMapIntensity: 0.8
    });

    const display = new THREE.Group();

    display.name = 'Diamond Display';

    // Bottom base
    display.add(createBox(
        2.2, 0.15, 2.2,
        marble, 0, 0.075, 0
    ));

    // Main pedestal body
    display.add(createBox(
        1.8, 1.0, 1.8,
        marble, 0, 0.65, 0
    ));

    // Golden trim
    display.add(createBox(
        2.05, 0.05, 2.05,
        gold, 0, 1.175, 0
    ));

    // Top platform
    display.add(createBox(
        2.0, 0.15, 2.0,
        marble, 0, 1.275, 0
    ));


    const glassCase = new THREE.Group();
    glassCase.name = 'Diamond Glass Case';

    // Front glass
    glassCase.add(createBox(
        1.8, 1.2, 0.025,
        glass, 0, 1.95, 0.9
    ));

    // Back glass
    glassCase.add(createBox(
        1.8, 1.2, 0.025,
        glass, 0, 1.95, -0.9
    ));

    // Left glass
    glassCase.add(createBox(
        0.025, 1.2, 1.8,
        glass, -0.9, 1.95, 0
    ));

    // Right glass
    glassCase.add(createBox(
        0.025, 1.2, 1.8,
        glass, 0.9, 1.95, 0
    ));

    // Glass top
    glassCase.add(createBox(
        1.8, 0.025, 1.8,
        glass, 0, 2.55, 0
    ));

    // Prevent opaque glass shadows
    glassCase.traverse((object) => {
        if (object.isMesh) {
            object.castShadow = false;
        }
    });
    const frameThickness = 0.025;

    // Four vertical corner edges
    for (const x of [-0.9, 0.9]) {
        for (const z of [-0.9, 0.9]) {
            glassCase.add(createBox(
                frameThickness, 1.2, frameThickness,
                gold, x, 1.95, z
            ));
        }
    }

    // Top horizontal edges
    for (const side of [-1, 1]) {
        glassCase.add(createBox(
            1.825, frameThickness, frameThickness,
            gold, 0, 2.55, side * 0.9
        ));

        glassCase.add(createBox(
            frameThickness, frameThickness, 1.825,
            gold, side * 0.9, 2.55, 0
        ));
    }

    display.add(glassCase);

    let caseOpen = false;
    let openingProgress = 0;

    const CASE_OPEN_HEIGHT = 1.5;
    const CASE_OPEN_DURATION = 1.8;

    function openCase() {
        caseOpen = true;
    }

    function isCaseOpen() {
        return openingProgress >= 1;
    }

    const jewel = new THREE.Group();
    display.add(jewel);

    const diamondHitbox = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.9, 1.3),
        new THREE.MeshBasicMaterial({
            visible: false,
            side: THREE.DoubleSide
        })
    );

    diamondHitbox.name = 'Diamond Interaction Hitbox';

    jewel.add(diamondHitbox);

    let collected = false;

    function collect() {
        if (!isCaseOpen() || collected || !material) {
            return false;
        }

        collected = true;
        jewel.visible = false;

        return true;
    }

    function isCollected() {
        return collected;
    }
    scene.add(display);

    let material;
    const sparkles = createSparkles();
    const loader = new GLTFLoader();
    loader.load('/models/diamond/scene.gltf', ({ scene: diamond }) => {
        diamond.name = 'Diamond';
        const mesh = diamond.getObjectByProperty('isMesh', true);
        material = createDiamondMaterial(mesh.geometry);
        mesh.material = material;

        const box = new THREE.Box3().setFromObject(diamond);
        const size = box.getSize(new THREE.Vector3());
        diamond.scale.multiplyScalar(1.15 / Math.max(size.x, size.y, size.z));

        box.setFromObject(diamond);
        box.getCenter(diamond.position).negate();
        jewel.position.y = 1.35 + 0.09 + (box.max.y - box.min.y) / 2;
        sparkles.scale.setScalar(1.15 / 0.78);
        jewel.add(diamond, sparkles);
    }, undefined, (error) => {
        console.error('Diamond loading failed:', error);
    });

    function update(deltaTime) {
        // Animate the security glass case
        if (caseOpen && openingProgress < 1) {
            openingProgress = Math.min(
                openingProgress + deltaTime / CASE_OPEN_DURATION,
                1
            );

            // Smooth ease-in-out animation
            const eased =
                openingProgress *
                openingProgress *
                (3 - 2 * openingProgress);

            glassCase.position.y = eased * CASE_OPEN_HEIGHT;
        }

        // Animate the diamond
        if (!material) return;

        material.uniforms.studio.value = scene.environment;

        jewel.rotation.y += deltaTime * 0.24;

        sparkles.material.uniforms.time.value += deltaTime;
    }

    return {
        display,
        jewel,
        diamondHitbox,
        update,
        openCase,
        isCaseOpen,
        collect,
        isCollected
    };
}

// One additive draw for staggered glints around the girdle and crown.
function createSparkles() {
    const points = [];
    for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const radius = i % 2 ? 0.4 : 0.26;
        points.push(radius * Math.cos(angle), i % 2 ? 0.06 : 0.17, radius * Math.sin(angle));
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { time: { value: 0 } },
        vertexShader: /* glsl */ `
            uniform float time;
            varying float flash;

            void main() {
                vec4 eye = modelViewMatrix * vec4(position, 1.0);
                float phase = time * 1.6 + float(gl_VertexID) * 2.4;
                flash = pow(max(0.0, cos(phase)), 24.0);
                gl_PointSize = clamp(130.0 / -eye.z, 8.0, 72.0) * (0.55 + 0.45 * flash);
                gl_Position = projectionMatrix * eye;
            }
        `,
        fragmentShader: /* glsl */ `
            varying float flash;

            void main() {
                vec2 p = abs(gl_PointCoord * 2.0 - 1.0);
                float r = length(p);
                float rays = exp(-48.0 * min(p.x, p.y)) * max(1.0 - r, 0.0);
                float glow = exp(-6.0 * r);
                gl_FragColor = vec4(0.78, 0.93, 1.0, flash * min(1.0, rays + glow));
                #include <colorspace_fragment>
            }
        `
    });
    return new THREE.Points(geometry, material);
}
