import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
} from 'three';
import { ATLAS_SIDE, GLYPHS } from './atlas';
import { noise, palette } from './palette';

const screenVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const nebulaFragment = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform float uAspect;
  uniform vec2 uPointer;
  ${palette}
  ${noise}
  float fbm(vec2 p) {
    float sum = 0.0;
    float gain = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += gain * noise(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p;
      gain *= 0.5;
    }
    return sum;
  }
  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5) * 1.9;
    p += uPointer * 0.05 + vec2(0.0, -uScroll * 0.32);
    float t = uTime * 0.035;
    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(
      fbm(p + 2.4 * q + vec2(1.7, 9.2) + t * 1.3),
      fbm(p + 2.4 * q + vec2(8.3, 2.8) - t)
    );
    float cloud = fbm(p + 2.6 * r);
    float veil = smoothstep(0.32, 0.80, cloud);
    float thread = pow(1.0 - abs(2.0 * fbm(p * 1.5 + r * 2.2) - 1.0), 9.0);
    vec3 tint = mix(vec3(0.10, 0.22, 0.86), vec3(0.42, 0.18, 0.90), smoothstep(0.32, 0.68, r.x));
    vec3 color = INK * 0.8;
    color += tint * veil * 0.42;
    color += mix(BLUE, VIOLET, r.y) * thread * (0.03 + veil * 0.2);
    float calm = smoothstep(-0.1, 0.72, vUv.x);
    color = mix(INK * 0.9, color, 0.22 + 0.78 * calm);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const compositeFragment = `
  varying vec2 vUv;
  uniform sampler2D uSky;
  uniform float uTime;
  uniform float uDim;
  uniform vec2 uGrid;
  ${palette}
  ${noise}
  void main() {
    vec3 color = mix(INK, texture2D(uSky, vUv).rgb, uDim);
    vec2 cell = vUv * uGrid;
    vec2 id = floor(cell);
    float chance = hash(id);
    vec2 offset = vec2(hash(id + 3.1), hash(id + 7.7)) * 0.7 + 0.15;
    float star = smoothstep(0.07, 0.0, length(fract(cell) - offset));
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + chance * 2.0) + chance * 60.0);
    color += mix(BLUE, PALE, chance) * star * twinkle * step(0.72, chance) * 0.5 * uDim;
    color += (hash(gl_FragCoord.xy + fract(uTime) * 50.0) - 0.5) / 160.0;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const glyphVertex = `
  attribute vec4 seed;
  uniform float uTime;
  uniform float uScroll;
  uniform float uScale;
  uniform float uScramble;
  uniform vec2 uSpan;
  varying float vGlyph;
  varying float vAlpha;
  varying float vTint;
  void main() {
    float depth = mix(-7.0, 4.0, seed.z);
    float reach = (10.0 - depth) / 10.0;
    float y = fract(seed.y + uTime * (0.006 + 0.012 * seed.w) + uScroll * (0.05 + 0.1 * seed.z));
    vec3 place = vec3(
      (seed.x - 0.5) * uSpan.x * reach * 1.15 + sin(uTime * 0.2 + seed.w * 40.0) * 0.12,
      (y - 0.5) * uSpan.y * reach * 1.2,
      depth
    );
    vec4 view = modelViewMatrix * vec4(place, 1.0);
    vGlyph = floor(mod(seed.w * 977.0 + floor(uTime * (0.25 + seed.x) + seed.y * 9.0) * 7.0 + uScramble * 11.0, ${GLYPHS.length}.0));
    float edge = smoothstep(0.0, 0.16, y) * smoothstep(1.0, 0.84, y);
    vAlpha = edge * mix(0.08, 0.26, seed.w) * mix(1.0, 0.45, smoothstep(0.5, 1.0, seed.z));
    vTint = seed.x;
    gl_PointSize = mix(0.11, 0.22, seed.w) * uScale / -view.z;
    gl_Position = projectionMatrix * view;
    vAlpha *= mix(0.32, 1.0, smoothstep(-0.2, 0.4, gl_Position.x / gl_Position.w));
  }
`;

const glyphFragment = `
  uniform sampler2D uAtlas;
  uniform float uDim;
  varying float vGlyph;
  varying float vAlpha;
  varying float vTint;
  ${palette}
  void main() {
    vec2 cell = vec2(mod(vGlyph, ${ATLAS_SIDE}.0), floor(vGlyph / ${ATLAS_SIDE}.0));
    float ink = texture2D(uAtlas, (cell + gl_PointCoord) / ${ATLAS_SIDE}.0).r;
    gl_FragColor = vec4(mix(BLUE, VIOLET, vTint), ink * vAlpha * uDim);
  }
`;

export const createSky = ({ atlas, glyphs }) => {
  const target = new WebGLRenderTarget(320, 200, {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  });
  const nebula = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAspect: { value: 1 },
      uPointer: { value: { x: 0, y: 0 } },
    },
    vertexShader: screenVertex,
    fragmentShader: nebulaFragment,
    depthTest: false,
    depthWrite: false,
  });
  const offscreen = new Scene();
  const flatCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new PlaneGeometry(2, 2);
  const cloud = new Mesh(quad, nebula);
  cloud.frustumCulled = false;
  offscreen.add(cloud);

  const composite = new ShaderMaterial({
    uniforms: {
      uSky: { value: target.texture },
      uTime: { value: 0 },
      uDim: { value: 1 },
      uGrid: { value: { x: 40, y: 25 } },
    },
    vertexShader: screenVertex,
    fragmentShader: compositeFragment,
    depthTest: false,
    depthWrite: false,
  });
  const backdrop = new Mesh(quad, composite);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;

  const seeds = new Float32Array(glyphs * 4).map(() => Math.random());
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(glyphs * 3), 3));
  geometry.setAttribute('seed', new BufferAttribute(seeds, 4));
  const letters = new ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlas },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uScale: { value: 1 },
      uScramble: { value: 0 },
      uDim: { value: 1 },
      uSpan: { value: { x: 1, y: 1 } },
    },
    vertexShader: glyphVertex,
    fragmentShader: glyphFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const drift = new Points(geometry, letters);
  drift.frustumCulled = false;
  drift.renderOrder = -5;

  return {
    objects: [backdrop, drift],
    resize({ width, height, pixels, span }) {
      nebula.uniforms.uAspect.value = width / height;
      composite.uniforms.uGrid.value = { x: width / 46, y: height / 46 };
      letters.uniforms.uScale.value = pixels;
      letters.uniforms.uSpan.value = span;
    },
    scramble(value) {
      letters.uniforms.uScramble.value = value;
    },
    render(renderer, { time, scroll, pointer, dim }) {
      nebula.uniforms.uTime.value = time;
      nebula.uniforms.uScroll.value = scroll;
      nebula.uniforms.uPointer.value = pointer;
      composite.uniforms.uTime.value = time;
      composite.uniforms.uDim.value = dim;
      letters.uniforms.uTime.value = time;
      letters.uniforms.uScroll.value = scroll;
      letters.uniforms.uDim.value = dim;
      renderer.setRenderTarget(target);
      renderer.render(offscreen, flatCamera);
      renderer.setRenderTarget(null);
    },
    dispose() {
      target.dispose();
      nebula.dispose();
    },
  };
};
