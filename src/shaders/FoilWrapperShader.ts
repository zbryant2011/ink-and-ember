import * as THREE from 'three';

export interface FoilWrapperUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uMap: THREE.IUniform<THREE.Texture>;
  uCrinkleMap: THREE.IUniform<THREE.Texture>;
  uPointerTilt: THREE.IUniform<THREE.Vector2>;
  uHoverGlint: THREE.IUniform<number>;
  uTearProgress: THREE.IUniform<number>;
  uIsTearStrip: THREE.IUniform<number>;
  uTime: THREE.IUniform<number>;
  uOpacity: THREE.IUniform<number>;
  uSeamGlowColor: THREE.IUniform<THREE.Color>;
}

const VERT = /* glsl */ `
  uniform float uTearProgress;
  uniform float uIsTearStrip;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec3 nrm = normal;

    // Gentle pillowed puff across pack face for physical silhouette
    if (uIsTearStrip < 0.5) {
      float puffX = sin(uv.x * 3.14159265);
      float puffY = sin(clamp((uv.y - 0.08) / 0.84, 0.0, 1.0) * 3.14159265);
      pos.z += puffX * puffY * 0.032;
    } else {
      // Tear strip curls outward (+X/+Z) and slightly coils downward along tear progress t
      float topDown = 1.0 - uv.y;
      float peeled = smoothstep(0.0, 0.07, uTearProgress - topDown);
      float distPast = max(0.0, uTearProgress - topDown);
      float peelAmt = distPast * 1.65;

      // Tension flutter right along the active ripping seam
      float seamProx = exp(-pow((topDown - uTearProgress) * 18.0, 2.0));
      float flutter = seamProx * sin(uTime * 34.0 + uv.y * 40.0) * 0.009 * step(0.01, uTearProgress);

      pos.x += peeled * (0.04 + peelAmt * 0.34);
      pos.z += peeled * (sin(min(peelAmt * 2.2, 2.6)) * 0.24 + peelAmt * 0.14) + flutter;
      pos.y -= peeled * peelAmt * 0.22;

      nrm = normalize(vec3(nrm.x - peeled * 0.55, nrm.y + peeled * 0.25, nrm.z));
    }

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * nrm);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uCrinkleMap;
  uniform vec2 uPointerTilt;
  uniform float uHoverGlint;
  uniform float uTearProgress;
  uniform float uIsTearStrip;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uSeamGlowColor;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 texel = texture2D(uMap, vUv);

    // Support both RGB tangent-space normal map (Phase 2) and grayscale height map (greybox)
    vec2 cUv = vUv * vec2(2.6, 4.2);
    vec4 cTex = texture2D(uCrinkleMap, cUv);
    float isNormalMap = step(0.18, cTex.b - cTex.r);

    vec3 tangentBump = vec3((cTex.r * 2.0 - 1.0) * 1.4, (cTex.g * 2.0 - 1.0) * 1.4, 0.0);
    float eps = 0.008;
    float hC = cTex.r;
    float hX = texture2D(uCrinkleMap, cUv + vec2(eps, 0.0)).r;
    float hY = texture2D(uCrinkleMap, cUv + vec2(0.0, eps)).r;
    vec3 heightBump = vec3((hC - hX) * 4.5, (hC - hY) * 4.5, 0.0);

    vec3 crinkleBump = mix(heightBump, tangentBump, isNormalMap);

    vec3 N = normalize(vNormalWorld + crinkleBump * 0.28);
    vec3 V = normalize(vViewDir);
    vec3 Lkey = normalize(vec3(0.45, 0.78, 0.52));
    vec3 Lfill = normalize(vec3(-0.6, 0.5, 0.45));

    float diffKey = max(dot(N, Lkey), 0.0);
    float diffFill = max(dot(N, Lfill), 0.0);
    vec3 lightCol = vec3(0.44, 0.39, 0.33) + diffKey * vec3(1.06, 0.96, 0.80) * 0.82 + diffFill * vec3(0.68, 0.78, 0.88) * 0.34;

    // Anisotropic warm gold-leaf sheen sweeping across embossed foil stock
    vec3 H = normalize(Lkey + V + vec3(uPointerTilt.x * 0.55, uPointerTilt.y * 0.45, 0.0));
    float spec = pow(max(dot(N, H), 0.0), 22.0);
    float bandPos = vUv.x * 0.9 + vUv.y * 0.35 + uPointerTilt.x * 0.32 + sin(uTime * 0.9) * 0.04;
    float sheenBand = exp(-pow((bandPos - 0.62) * 4.6, 2.0));
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    vec3 goldLeaf = vec3(0.95, 0.78, 0.44);
    vec3 color = texel.rgb * lightCol;
    color += goldLeaf * (spec * 0.38 + sheenBand * (0.12 + uHoverGlint * 0.28));
    color += goldLeaf * rim * (0.16 + uHoverGlint * 0.24);

    // Subtle warm pulse inviting pointer to top pull-tab on tear strip
    if (uIsTearStrip > 0.5) {
      float topPulse = smoothstep(0.75, 0.98, vUv.y) * (0.28 + 0.18 * sin(uTime * 4.2)) * (1.0 - smoothstep(0.02, 0.16, uTearProgress));
      color += vec3(0.98, 0.68, 0.28) * topPulse;
    }

    // Warm glowing light-bleed peeking through the torn seam
    if (uTearProgress > 0.03) {
      float topDown = 1.0 - vUv.y;
      float opened = smoothstep(0.0, 0.06, uTearProgress - topDown);
      float edgeProx = uIsTearStrip > 0.5
        ? 1.0 - smoothstep(0.0, 0.42, vUv.x)
        : smoothstep(0.76, 1.0, vUv.x);
      float activeHotspot = exp(-pow((topDown - uTearProgress) * 9.0, 2.0));
      float bleed = (opened * 0.55 + activeHotspot * 0.9) * edgeProx * smoothstep(0.03, 0.14, uTearProgress);
      color += uSeamGlowColor * bleed * 0.95;
    }

    gl_FragColor = vec4(color, texel.a * uOpacity);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createFoilWrapperMaterial(
  map: THREE.Texture,
  crinkleMap: THREE.Texture,
  isTearStrip = false,
): THREE.ShaderMaterial {
  const uniforms: FoilWrapperUniforms = {
    uMap: { value: map },
    uCrinkleMap: { value: crinkleMap },
    uPointerTilt: { value: new THREE.Vector2(0, 0) },
    uHoverGlint: { value: 0 },
    uTearProgress: { value: 0 },
    uIsTearStrip: { value: isTearStrip ? 1.0 : 0.0 },
    uTime: { value: 0 },
    uOpacity: { value: 1.0 },
    uSeamGlowColor: { value: new THREE.Color('#F6C564') },
  };

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    side: isTearStrip ? THREE.DoubleSide : THREE.FrontSide,
  });
}
