import * as THREE from 'three';

export function createLaserMaterial() {
    return new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            laserColor: {
                value: new THREE.Color(0xff5555)
            }
        },

        vertexShader: `
            varying vec2 vUv;

            void main() {
                vUv = uv;

                gl_Position = projectionMatrix
                    * modelViewMatrix
                    * vec4(position, 1.0);
            }
        `,

        fragmentShader: `
            uniform float time;
            uniform vec3 laserColor;

            varying vec2 vUv;

            void main() {
                float pulse = 0.55 + 0.45 *
                     sin(vUv.y * 18.0 - time * 4.0);

                gl_FragColor = vec4(
                    laserColor * pulse,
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