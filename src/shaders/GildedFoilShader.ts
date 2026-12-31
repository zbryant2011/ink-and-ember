import * as THREE from 'three';

export interface GildedFoilUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uCardMap: THREE.IUniform<THREE.Texture>;
  uFoilMask: THREE.IUniform<THREE.Texture>;
  uIsFoil: THREE.IUniform<number>;
  uTilt: THREE.IUniform<THREE.Vector2>;
  uTime: THREE.IUniform<number>;
  uGlowIntensity: THREE.IUniform<number>;
  uGlowColor: THREE.IUniform<THREE.Color>;
  uOpacity: THREE.IUniform<number>;
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uCardMap;
  uniform sampler2D uFoilMask;
  uniform float uIsFoil;
  uniform vec2 uTilt;
  uniform float uTime;
  uniform float uGlowIntensity;
  uniform vec3 uGlowColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  vec3 softPrismatic(float angle) {
    // Restrained champagne-gold to subtle teal/rose prism (never harsh rainbow noise)
    vec3 gold = vec3(0.95, 0.78, 0.44);
    vec3 teal = vec3(0.60, 0.84, 0.80);
    vec3 rose = vec3(0.94, 0.71, 0.60);
    float s = fract(angle);
    if (s < 0.33) return mix(gold, teal, s * 3.0);
    if (s < 0.66) return mix(teal, rose, (s - 0.33) * 3.0);
    return mix(rose, gold, (s - 0.66) * 3.0);
  }

  void main() {
    vec4 base = texture2D(uCardMap, vUv);
    float mask = texture2D(uFoilMask, vUv).r;

    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(vec3(0.38, 0.85, 0.46));
    float diff = max(dot(N, L), 0.0);

    // Warm tabletop illumination preserving rich parchment contrast & readable typography
    vec3 light = vec3(0.45, 0.41, 0.37) + diff * vec3(0.98, 0.89, 0.76) * 0.44;
    vec3 color = base.rgb * light;

    // Subtle matte specular sheen even on non-foil cards
    vec3 H = normalize(L + V);
    float subtleSpec = pow(max(dot(N, H), 0.0), 34.0);
    color += vec3(0.96, 0.88, 0.74) * subtleSpec * 0.075;

    // Restrained view-angle gilded gold & soft prismatic sheen strictly masked by uFoilMask
    if (uIsFoil > 0.5) {
      float ndv = max(dot(N, V), 0.0);
      float sweep = vUv.x * 1.15 + vUv.y * 0.55 + uTilt.x * 1.15 + uTilt.y * 0.75 + ndv * 0.65;
      float band = exp(-pow((fract(sweep * 0.55) - 0.5) * 4.4, 2.0));
      vec3 foilTint = mix(vec3(0.96, 0.80, 0.45), softPrismatic(sweep * 0.5 + uTime * 0.03), 0.38);
      float glint = pow(max(dot(N, normalize(L + V + vec3(uTilt.x * 0.7, uTilt.y * 0.6, 0.0))), 0.0), 18.0);
      color += foilTint * mask * (0.16 + band * 0.44 + glint * 0.36);
    }

    // Perimeter progressive telegraph rim glow (drives hover glint & slow-roll escalation)
    if (uGlowIntensity > 0.005) {
      vec2 edgeDist = min(vUv, 1.0 - vUv);
      float border = 1.0 - smoothstep(0.0, 0.14, min(edgeDist.x, edgeDist.y));
      float pulse = 0.82 + 0.18 * sin(uTime * 5.2);
      color += uGlowColor * border * uGlowIntensity * pulse * 0.72;
    }

    gl_FragColor = vec4(color, uOpacity);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createGildedFoilMaterial(
  cardMap: THREE.Texture,
  foilMask: THREE.Texture,
  isFoil: boolean,
): THREE.ShaderMaterial {
  const uniforms: GildedFoilUniforms = {
    uCardMap: { value: cardMap },
    uFoilMask: { value: foilMask },
    uIsFoil: { value: isFoil ? 1.0 : 0.0 },
    uTilt: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0 },
    uGlowIntensity: { value: 0 },
    uGlowColor: { value: new THREE.Color('#E8B858') },
    uOpacity: { value: 1.0 },
  };

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
  });
}
