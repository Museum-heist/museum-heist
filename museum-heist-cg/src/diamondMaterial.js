import * as THREE from 'three';

// The brilliant cut is convex. Keep the tiny bevels on the visible mesh,
// but use only the main planes for ray intersections inside the stone.
function getFacetPlanes(geometry) {
    const positions = geometry.attributes.position;
    const indices = geometry.index;
    const triangle = new THREE.Triangle();
    const normal = new THREE.Vector3();
    const planes = new Map();

    for (let i = 0; i < indices.count; i += 3) {
        triangle.setFromAttributeAndIndices(
            positions, indices.getX(i), indices.getX(i + 1), indices.getX(i + 2)
        );
        // Model-space area threshold for the original unit-radius GLTF.
        if (triangle.getArea() < 0.001) continue;

        triangle.getNormal(normal);
        const plane = new THREE.Vector4(...normal, normal.dot(triangle.a));
        const key = plane.toArray().map(x => Math.round(x * 1000)).join(',');
        planes.set(key, plane);
    }

    return [...planes.values()];
}

export function createDiamondMaterial(geometry) {
    const planes = getFacetPlanes(geometry);
    return new THREE.ShaderMaterial({
        defines: { FACETS: planes.length },
        uniforms: {
            facets: { value: planes },
            studio: { value: null }
        },
        vertexShader: /* glsl */ `
            varying vec3 localPoint;
            varying vec3 incident;
            varying vec3 facetNormal;

            void main() {
                localPoint = position;
                vec4 world = modelMatrix * vec4(position, 1.0);
                incident = world.xyz - cameraPosition;
                facetNormal = mat3(modelMatrix) * normal;
                gl_Position = projectionMatrix * viewMatrix * world;
            }
        `,
        fragmentShader: /* glsl */ `
            uniform mat4 modelMatrix;
            uniform vec4 facets[FACETS];
            uniform samplerCube studio;
            varying vec3 localPoint;
            varying vec3 incident;
            varying vec3 facetNormal;

            vec3 radiance(vec3 dir) {
                vec3 hdr = textureLod(studio, dir, 0.0).rgb;
                // Narrow reflections of the overhead light and cool display strips.
                float key = pow(max(dir.y, 0.0), 90.0);
                float strip = smoothstep(0.975, 1.0, abs(dir.x)) +
                              smoothstep(0.985, 1.0, abs(dir.z));
                return 0.85 * hdr + vec3(8.0, 7.6, 7.0) * key
                     + vec3(2.4, 3.3, 4.0) * strip + vec3(0.008, 0.018, 0.035);
            }

            vec3 traceGem(vec3 ray, mat3 rotation) {
                vec3 point = localPoint;
                for (int bounce = 0; bounce < 5; ++bounce) {
                    float nearest = 1e5;
                    vec3 outward = vec3(0.0);
                    for (int i = 0; i < FACETS; ++i) {
                        vec4 plane = facets[i];
                        float speed = dot(ray, plane.xyz);
                        if (speed <= 0.0001) continue;
                        float t = (plane.w - dot(point, plane.xyz)) / speed;
                        if (t > 0.0001 && t < nearest) {
                            nearest = t;
                            outward = plane.xyz;
                        }
                    }
                    if (nearest == 1e5) break;
                    point += ray * nearest;
                    vec3 exitRay = refract(ray, -outward, 2.417);
                    if (dot(exitRay, exitRay) > 0.0) {
                        // Share the bounce path, splitting wavelengths at the exit.
                        vec3 tangent = ray - dot(ray, outward) * outward;
                        vec3 red = normalize(exitRay - 0.027 * tangent);
                        vec3 blue = normalize(exitRay + 0.035 * tangent);
                        return vec3(radiance(rotation * red).r,
                                    radiance(rotation * exitRay).g,
                                    radiance(rotation * blue).b);
                    }
                    ray = reflect(ray, outward);
                }
                return 0.35 * radiance(rotation * ray);
            }

            void main() {
                vec3 viewRay = normalize(incident);
                vec3 n = normalize(facetNormal);
                mat3 rotation = mat3(modelMatrix) / length(modelMatrix[0].xyz);
                vec3 inside = transpose(rotation) * refract(viewRay, n, 1.0 / 2.417);
                vec3 transmitted = traceGem(inside, rotation);
                vec3 reflected = radiance(reflect(viewRay, n));
                float fresnel = 0.172 + 0.828 * pow(1.0 - clamp(dot(-viewRay, n), 0.0, 1.0), 5.0);
                gl_FragColor = vec4(mix(transmitted * vec3(0.88, 0.97, 1.0), reflected, fresnel), 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    });
}
