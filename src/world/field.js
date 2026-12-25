import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  LineSegments,
  MaxEquation,
  OneFactor,
  Points,
  ShaderMaterial,
  Vector2,
  Vector4,
} from 'three';
import { palette } from './palette';
import { SEA, book, curveTorus, fingerprint, globe, key, linkedRings, prompt, sea } from './shapes';

const swell = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPulse;
  float lift(vec3 p) {
    float y = sin(p.x * 0.55 + uTime * 0.55) * 0.20;
    y += sin(p.z * 0.42 - uTime * 0.75 + p.x * 0.24) * 0.32;
    y += sin(p.x * 1.3 - p.z * 0.9 + uTime * 0.9) * 0.08;
    vec2 away = p.xz - uPointer;
    float near = dot(away, away);
    y += exp(-near * 0.35) * 0.42;
    float ring = length(p.xz - vec2(1.8, 0.0)) - uPulse * 16.0;
    y += exp(-ring * ring * 1.4) * 0.45 * (1.0 - uPulse);
    return y;
  }
`;

const pointVertex = `
  attribute vec3 destination;
  attribute vec4 seed;
  uniform float uScale;
  uniform float uMix;
  uniform vec2 uSea;
  uniform vec2 uGain;
  uniform vec4 uFrom;
  uniform vec4 uTo;
  uniform float uSpin;
  uniform float uTilt;
  uniform vec2 uCalm;
  varying float vTint;
  varying float vAlpha;
  ${swell}
  vec3 emblem(vec3 p, vec4 frame) {
    float c = cos(uSpin);
    float s = sin(uSpin);
    p.xz = mat2(c, -s, s, c) * p.xz;
    c = cos(uTilt);
    s = sin(uTilt);
    p.yz = mat2(c, s, -s, c) * p.yz;
    return p * frame.w + frame.xyz;
  }
  void main() {
    float wave = lift(position);
    float seaWeight = mix(uSea.x, uSea.y, uMix);
    vec3 a = uSea.x > 0.5 ? position + vec3(0.0, wave, 0.0) : emblem(position, uFrom);
    vec3 b = uSea.y > 0.5 ? destination : emblem(destination, uTo);
    float m = clamp(uMix * 1.7 - seed.x * 0.7, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 place = mix(a, b, m);
    float loose = sin(3.14159 * m);
    vec3 scatter = seed.yzw - 0.5;
    float swirl = uTime * 0.5 + seed.y * 6.283;
    place += (scatter * 2.6 + vec3(cos(swirl), sin(swirl * 1.3), sin(swirl)) * 0.35) * loose;
    place += vec3(cos(swirl), sin(swirl * 0.9), 0.0) * 0.006;
    vec4 view = modelViewMatrix * vec4(place, 1.0);
    gl_Position = projectionMatrix * view;
    float distance = -view.z;
    float far = smoothstep(33.0, 9.0, distance);
    float crest = smoothstep(-0.35, 0.75, wave);
    float lane = fract(position.z * 0.045 + uTime * 0.07 * (0.5 + seed.y) + seed.z);
    float packet = smoothstep(0.985, 1.0, lane) * step(0.9, seed.w);
    float seaAlpha = far * (0.12 + 0.46 * crest * crest + packet * 0.6);
    float shine = 0.16 + 0.44 * seed.z * seed.z;
    float shapeAlpha = shine * mix(uGain.x, uGain.y, m);
    vAlpha = mix(shapeAlpha, seaAlpha, seaWeight * (1.0 - loose));
    vAlpha *= mix(uCalm.x, 1.0, smoothstep(uCalm.y - 0.45, uCalm.y + 0.2, gl_Position.x / gl_Position.w));
    vTint = mix(seed.y * 0.55 + smoothstep(-1.4, 1.4, place.y - uTo.y) * 0.5, crest, seaWeight);
    float size = mix(0.024 + 0.024 * seed.w * seed.w, 0.040 + packet * 0.06, seaWeight);
    gl_PointSize = max(size * uScale / distance, 1.0);
  }
`;

const pointFragment = `
  varying float vTint;
  varying float vAlpha;
  ${palette}
  void main() {
    float radius = length(gl_PointCoord - 0.5) * 2.0;
    float body = smoothstep(1.0, 0.25, radius);
    vec3 color = mix(BLUE, VIOLET, clamp(vTint, 0.0, 1.0));
    gl_FragColor = vec4(color * body * min(vAlpha, 1.0), 1.0);
  }
`;

const meshVertex = `
  uniform float uFade;
  varying float vTint;
  varying float vAlpha;
  ${swell}
  void main() {
    float wave = lift(position);
    vec4 view = modelViewMatrix * vec4(position + vec3(0.0, wave, 0.0), 1.0);
    gl_Position = projectionMatrix * view;
    float crest = smoothstep(-0.35, 0.75, wave);
    vAlpha = smoothstep(30.0, 8.0, -view.z) * (0.04 + 0.13 * crest * crest) * uFade;
    vAlpha *= mix(0.45, 1.0, smoothstep(-0.7, 0.1, gl_Position.x / gl_Position.w));
    vTint = crest;
  }
`;

const meshFragment = `
  varying float vTint;
  varying float vAlpha;
  ${palette}
  void main() {
    gl_FragColor = vec4(mix(BLUE, VIOLET, vTint), vAlpha);
  }
`;

const additive = { transparent: true, depthWrite: false, blending: AdditiveBlending };
const brightest = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendEquation: MaxEquation,
  blendSrc: OneFactor,
  blendDst: OneFactor,
};

export const createField = ({ count, prime }) => {
  const shapes = [
    sea(count),
    fingerprint(count),
    linkedRings(count),
    globe(count),
    curveTorus(count, prime),
    book(count),
    prompt(count),
    key(count),
  ].map((data) => new BufferAttribute(data, 3));

  const shared = {
    uTime: { value: 0 },
    uPointer: { value: new Vector2(0, -40) },
    uPulse: { value: 1 },
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', shapes[0]);
  geometry.setAttribute('destination', shapes[1]);
  geometry.setAttribute(
    'seed',
    new BufferAttribute(new Float32Array(count * 4).map(() => Math.random()), 4),
  );
  const material = new ShaderMaterial({
    uniforms: {
      ...shared,
      uScale: { value: 1 },
      uMix: { value: 0 },
      uSea: { value: new Vector2(1, 0) },
      uGain: { value: new Vector2(1, 1) },
      uFrom: { value: new Vector4(0, 0, 0, 1) },
      uTo: { value: new Vector4(0, 0, 0, 1) },
      uSpin: { value: 0 },
      uTilt: { value: 0 },
      uCalm: { value: new Vector2(0.28, 0.1) },
    },
    vertexShader: pointVertex,
    fragmentShader: pointFragment,
    ...brightest,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;

  const rows = Math.floor(count / SEA.columns);
  const index = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < SEA.columns; column += 1) {
      const at = row * SEA.columns + column;
      if (column + 1 < SEA.columns) index.push(at, at + 1);
      if (row + 1 < rows && column % 2 === 0) index.push(at, at + SEA.columns);
    }
  }
  const meshGeometry = new BufferGeometry();
  meshGeometry.setAttribute('position', shapes[0]);
  meshGeometry.setIndex(index);
  const meshMaterial = new ShaderMaterial({
    uniforms: { ...shared, uFade: { value: 1 } },
    vertexShader: meshVertex,
    fragmentShader: meshFragment,
    ...additive,
  });
  const mesh = new LineSegments(meshGeometry, meshMaterial);
  mesh.frustumCulled = false;

  const { uniforms } = material;
  let shown = 0;
  const lastPair = shapes.length - 2;

  return {
    objects: [mesh, points],
    stages: shapes.length,
    resize({ pixels, span, compact }) {
      uniforms.uScale.value = pixels;
      uniforms.uCalm.value.set(compact ? 0.5 : 0.28, compact ? -0.4 : 0.1);
      const size = compact ? span.y * 0.2 : Math.min(span.y * 0.35, span.x * 0.2);
      const x = compact ? span.x * 0.1 : span.x * 0.235;
      const y = compact ? span.y * 0.24 : span.y * 0.03;
      uniforms.uFrom.value.set(x, y, 0, size);
      uniforms.uTo.value.set(x, y, 0, size);
    },
    lighten(share) {
      geometry.setDrawRange(0, Math.floor(count * share));
    },
    update({ time, stage, gain, pointer, pulse }) {
      const pair = Math.min(Math.floor(stage), lastPair);
      if (pair !== shown) {
        geometry.setAttribute('position', shapes[pair]);
        geometry.setAttribute('destination', shapes[pair + 1]);
        uniforms.uSea.value.set(pair === 0 ? 1 : 0, 0);
        shown = pair;
      }
      uniforms.uMix.value = stage - pair;
      uniforms.uGain.value.set(gain, gain);
      uniforms.uSpin.value = Math.sin(time * 0.28) * 0.55 + pointer.x * 0.3;
      uniforms.uTilt.value = 0.16 - pointer.y * 0.18;
      shared.uTime.value = time;
      shared.uPulse.value = pulse;
      shared.uPointer.value.set(pointer.x * 5.2, pointer.active ? 1.5 - pointer.y * 4 : -40);
      meshMaterial.uniforms.uFade.value = Math.max(0, 1 - stage * 2.4);
      mesh.visible = stage < 0.42;
    },
  };
};
