import * as THREE from 'three';

export function createLaserMaterial() {
    return new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            laserColor: {
                value: new THREE.Color(0xff5555)
            },
            highlightColor: {
                value: new THREE.Color(0xff9977)
            }
        },

        vertexShader: `
            uniform float time;

            varying vec2 vUv;

            void main() {
                vUv = uv;

                vec3 deformedPosition = position;

                // Animated radial vertex deformation
                float deformation = 1.0 + 0.08 *
                    sin(uv.y * 18.0 - time * 4.0);

                deformedPosition.x *= deformation;
                deformedPosition.z *= deformation;

                gl_Position = projectionMatrix
                    * modelViewMatrix
                    * vec4(deformedPosition, 1.0);
            }
        `,

        fragmentShader: `
            uniform float time;
            uniform vec3 laserColor;
            uniform vec3 highlightColor;

            varying vec2 vUv;

            void main() {
                float wave = 0.5 + 0.5 *
                    sin(vUv.y * 18.0 - time * 4.0);

                float pulse = 0.55 + 0.45 * wave;

                vec3 animatedColor = mix(
                    laserColor,
                    highlightColor,
                    wave
                );

                gl_FragColor = vec4(
                    animatedColor * pulse,
                    1.0
                );
            }
        `,

        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    });
}