import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Points,
  RingGeometry,
  ShaderMaterial,
  Shape,
  Vector2,
} from 'three';
import { SIZE, reflector, rotors } from '../lib/enigma';
import { ATLAS_SIDE } from './atlas';
import { palette } from './palette';

const TAU = Math.PI * 2;
const NOTCH = TAU / SIZE;
const WIRE_RADIUS = 0.7;
const HALF = 0.4;
const WIRE_STEPS = 26;
const SIGNAL_POINTS = 420;

const additive = { transparent: true, depthWrite: false, blending: AdditiveBlending };
const mod = (value) => ((value % SIZE) + SIZE) % SIZE;
const nearest = (delta) => mod(delta + SIZE / 2) - SIZE / 2;
const ease = (t) => t * t * (3 - 2 * t);

const metalVertex = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPlace;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-view.xyz);
    vPlace = position;
    gl_Position = projectionMatrix * view;
  }
`;

const metalFragment = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPlace;
  uniform vec2 uLight;
  uniform float uCharge;
  ${palette}
  float softbox(float value, float centre, float width) {
    return smoothstep(width, 0.0, abs(value - centre));
  }
  void main() {
    vec3 n = normalize(vNormal);
    n = dot(n, vView) < 0.0 ? -n : n;
    vec3 mirror = reflect(-vView, n);
    float rim = pow(1.0 - max(dot(n, vView), 0.0), 3.0);
    float top = softbox(mirror.y + uLight.y * 0.2, 0.72, 0.42);
    float side = softbox(mirror.x + uLight.x * 0.3, -0.72, 0.34);
    float kick = softbox(mirror.x - uLight.x * 0.3, 0.80, 0.26);
    float brushed = 0.92 + 0.08 * sin(length(vPlace.yz) * 260.0);
    vec3 color = vec3(0.040, 0.045, 0.068);
    color += vec3(0.30, 0.36, 0.54) * top * brushed * 0.42;
    color += BLUE * side * 0.22 * brushed;
    color += VIOLET * kick * 0.26 * brushed;
    color += mix(BLUE, VIOLET, n.x * 0.5 + 0.5) * rim * 0.34;
    color += mix(BLUE, VIOLET, 0.5) * smoothstep(1.0, 0.74, length(vPlace.yz)) * (0.03 + uCharge * 0.07);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const glassFragment = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPlace;
  uniform vec2 uLight;
  uniform float uCharge;
  ${palette}
  void main() {
    vec3 n = normalize(vNormal);
    float facing = abs(dot(n, normalize(vView)));
    float rim = pow(1.0 - facing, 2.2);
    float streak = smoothstep(0.10, 0.0, abs(n.y - 0.62 - uLight.y * 0.1)) * 0.20;
    vec3 tint = mix(BLUE, VIOLET, smoothstep(-0.8, 0.8, n.x + n.y * 0.5));
    gl_FragColor = vec4(tint, (rim * (0.20 + uCharge * 0.06) + streak) * 0.5 + 0.006);
  }
`;

const ribbonVertex = `
  attribute vec3 heading;
  attribute float side;
  attribute float along;
  attribute float shade;
  uniform float uWidth;
  uniform float uAspect;
  varying float vSide;
  varying float vAlong;
  varying float vShade;
  varying float vDepth;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vec4 here = projectionMatrix * view;
    vec4 next = projectionMatrix * modelViewMatrix * vec4(position + heading * 0.02, 1.0);
    vec2 direction = (next.xy / next.w - here.xy / here.w) * vec2(uAspect, 1.0);
    direction = normalize(direction + vec2(1e-6, 0.0));
    vec2 normal = vec2(-direction.y, direction.x);
    here.xy += normal * vec2(1.0 / uAspect, 1.0) * side * uWidth * projectionMatrix[1][1];
    vSide = side;
    vAlong = along;
    vShade = shade;
    vDepth = view.z;
    gl_Position = here;
  }
`;

const wireFragment = `
  varying float vSide;
  varying float vAlong;
  varying float vShade;
  uniform float uCharge;
  uniform float uTime;
  ${palette}
  void main() {
    float across = abs(vSide);
    float core = smoothstep(0.42, 0.10, across);
    float halo = pow(1.0 - across, 3.0) * 0.30;
    vec3 tint = mix(BLUE, VIOLET, vShade);
    float glimmer = smoothstep(0.93, 1.0, sin(vAlong * 5.0 - uTime * 1.6 + vShade * 70.0));
    float ends = smoothstep(0.0, 0.06, vAlong) * smoothstep(1.0, 0.94, vAlong);
    float strength = 0.10 + 0.14 * glimmer;
    gl_FragColor = vec4(tint, (core + halo) * strength * mix(1.0, 0.85, ends));
  }
`;

const signalFragment = `
  varying float vSide;
  varying float vAlong;
  varying float vShade;
  uniform float uFront;
  uniform float uCharge;
  uniform float uTime;
  ${palette}
  void main() {
    if (vAlong > uFront) discard;
    float across = abs(vSide);
    float core = smoothstep(0.24, 0.06, across);
    float halo = pow(1.0 - across, 2.6);
    float head = smoothstep(0.10, 0.0, uFront - vAlong) * step(uFront, 1.0);
    float flow = 0.72 + 0.28 * sin(vAlong * 90.0 - uTime * 11.0);
    vec3 tint = mix(BLUE, VIOLET, vShade);
    vec3 color = mix(tint, vec3(1.0), core * 0.26 + head * 0.2);
    float alpha = (core * flow * 0.8 + halo * 0.24 + head * halo * 0.5) * uCharge;
    gl_FragColor = vec4(color, alpha);
  }
`;

const letterVertex = `
  attribute vec3 middle;
  attribute vec2 corner;
  attribute float glyph;
  attribute float slot;
  varying vec2 vCorner;
  varying float vGlyph;
  varying float vSlot;
  varying float vFacing;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * middle);
    vFacing = smoothstep(0.02, 0.45, dot(n, normalize(-view.xyz)));
    vCorner = corner;
    vGlyph = glyph;
    vSlot = slot;
    gl_Position = projectionMatrix * view;
  }
`;

const letterFragment = `
  varying vec2 vCorner;
  varying float vGlyph;
  varying float vSlot;
  varying float vFacing;
  uniform sampler2D uAtlas;
  uniform vec2 uLit;
  uniform float uCharge;
  ${palette}
  void main() {
    vec2 cell = vec2(mod(vGlyph, ${ATLAS_SIDE}.0), floor(vGlyph / ${ATLAS_SIDE}.0));
    float ink = texture2D(uAtlas, (cell + vCorner) / ${ATLAS_SIDE}.0).r;
    float into = 1.0 - step(0.5, abs(vSlot - uLit.x));
    float back = 1.0 - step(0.5, abs(vSlot - uLit.y));
    vec3 color = vec3(0.62, 0.67, 0.82) * 0.72;
    color = mix(color, BLUE * 1.5 + 0.25, into * uCharge);
    color = mix(color, VIOLET * 1.4 + 0.25, back * uCharge);
    float glow = max(into, back) * uCharge * (1.0 - length(vCorner - 0.5) * 1.8) * 0.5;
    gl_FragColor = vec4(color, max(ink, max(glow, 0.0)) * vFacing);
  }
`;

const contactVertex = `
  attribute float shade;
  uniform float uScale;
  varying float vShade;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vShade = shade;
    gl_PointSize = 0.075 * uScale / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const contactFragment = `
  varying float vShade;
  ${palette}
  void main() {
    float radius = length(gl_PointCoord - 0.5) * 2.0;
    float body = smoothstep(0.55, 0.30, radius) + pow(max(1.0 - radius, 0.0), 2.0) * 0.6;
    gl_FragColor = vec4(mix(mix(BLUE, VIOLET, vShade), vec3(1.0), 0.35), body * 0.34);
  }
`;

const flashVertex = `
  attribute float glyph;
  attribute float shade;
  uniform float uScale;
  uniform float uSize;
  varying float vGlyph;
  varying float vShade;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vGlyph = glyph;
    vShade = shade;
    gl_PointSize = uSize * uScale / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const flashFragment = `
  uniform sampler2D uAtlas;
  uniform vec2 uShow;
  varying float vGlyph;
  varying float vShade;
  ${palette}
  void main() {
    float show = vShade < 0.5 ? uShow.x : uShow.y;
    vec2 cell = vec2(mod(vGlyph, ${ATLAS_SIDE}.0), floor(vGlyph / ${ATLAS_SIDE}.0));
    vec2 inner = (gl_PointCoord - 0.5) * 1.5 + 0.5;
    float inside = step(0.0, inner.x) * step(inner.x, 1.0) * step(0.0, inner.y) * step(inner.y, 1.0);
    float ink = texture2D(uAtlas, (cell + clamp(inner, 0.01, 0.99)) / ${ATLAS_SIDE}.0).r * inside;
    float halo = pow(max(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0), 2.0) * 0.42;
    vec3 tint = mix(BLUE, VIOLET, vShade);
    gl_FragColor = vec4(mix(tint, vec3(1.0), ink * 0.35), (ink * 0.85 + halo * 0.5) * show);
  }
`;

const ringPoint = (x, angle, radius) => [x, Math.cos(angle) * radius, Math.sin(angle) * radius];

const wirePoint = (from, to, x0, x1, t) => {
  const turn = nearest(to - from);
  const middle = ease(Math.min(1, Math.max(0, (t - 0.08) / 0.84)));
  const pinch = 1 - 0.42 * Math.sin(Math.PI * middle) * (0.35 + (0.65 * Math.abs(turn)) / 13);
  return ringPoint(x0 + (x1 - x0) * t, (from + turn * middle) * NOTCH, WIRE_RADIUS * pinch);
};

const loopPoint = (from, to, x, t) => {
  const turn = nearest(to - from);
  const depth = 0.16 + (0.4 * Math.abs(turn)) / 13;
  const radius = WIRE_RADIUS * (1 - 0.3 * Math.sin(Math.PI * t));
  return ringPoint(x - Math.sin(Math.PI * t) * depth, (from + turn * ease(t)) * NOTCH, radius);
};

const sample = (count, make) => Array.from({ length: count }, (_, i) => make(i / (count - 1)));

const ribbonGeometry = (paths) => {
  const position = [];
  const heading = [];
  const side = [];
  const along = [];
  const shade = [];
  const index = [];
  paths.forEach(({ points, tint }) => {
    points.forEach((point, i) => {
      const before = points[Math.max(0, i - 1)];
      const after = points[Math.min(points.length - 1, i + 1)];
      const start = position.length / 3;
      [-1, 1].forEach((edge) => {
        position.push(...point);
        heading.push(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
        side.push(edge);
        along.push(i / (points.length - 1));
        shade.push(tint);
      });
      if (i < points.length - 1) {
        index.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
      }
    });
  });
  const geometry = new BufferGeometry();
  const set = (name, data, width) =>
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(data), width));
  set('position', position, 3);
  set('heading', heading, 3);
  set('side', side, 1);
  set('along', along, 1);
  set('shade', shade, 1);
  geometry.setIndex(index);
  return geometry;
};

const profile = (pairs) =>
  pairs.flatMap(([radius, x], i) => {
    const [nextRadius, nextX] = pairs[(i + 1) % pairs.length];
    const length = Math.hypot(nextRadius - radius, nextX - x);
    const inset = Math.min(0.002 / length, 0.2);
    return [
      new Vector2(radius + (nextRadius - radius) * inset, x + (nextX - x) * inset),
      new Vector2(nextRadius - (nextRadius - radius) * inset, nextX - (nextX - x) * inset),
    ];
  });

const latheAlongX = (pairs, segments) =>
  new LatheGeometry(profile(pairs), segments).rotateZ(-Math.PI / 2);

const bandGeometry = (inner, outer, x0, x1, bevel) =>
  latheAlongX(
    [
      [inner, x1],
      [outer - bevel, x1],
      [outer, x1 - bevel],
      [outer, x0 + bevel],
      [outer - bevel, x0],
      [inner, x0],
    ],
    104,
  );

const thumbwheelGeometry = (outer) => {
  const outline = new Shape();
  const steps = SIZE * 8;
  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * TAU;
    const radius = outer + 0.032 * Math.tanh(2.4 * Math.cos(angle * SIZE));
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) outline.moveTo(x, y);
    else outline.lineTo(x, y);
  }
  const hole = new Shape();
  hole.absarc(0, 0, 0.83, 0, TAU, true);
  outline.holes.push(hole);
  return new ExtrudeGeometry(outline, {
    depth: 0.055,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 72,
  }).rotateY(Math.PI / 2);
};

const letterGeometry = (outer, x, faceX) => {
  const position = [];
  const middle = [];
  const corner = [];
  const glyph = [];
  const slot = [];
  const index = [];
  const quad = (i, corners, normal) => {
    const start = position.length / 3;
    corners.forEach(([point, uv]) => {
      position.push(...point);
      corner.push(...uv);
      middle.push(...normal);
      glyph.push(i);
      slot.push(i);
    });
    index.push(start, start + 1, start + 2, start, start + 2, start + 3);
  };
  const half = 0.095;
  for (let i = 0; i < SIZE; i += 1) {
    const angle = i * NOTCH;
    const spread = half / outer;
    const at = (dx, turn) => ringPoint(x + dx, angle + turn, outer + 0.006);
    quad(
      i,
      [
        [at(-half, -spread), [0, 0]],
        [at(half, -spread), [1, 0]],
        [at(half, spread), [1, 1]],
        [at(-half, spread), [0, 1]],
      ],
      [0, Math.cos(angle), Math.sin(angle)],
    );
    const plate = outer - 0.11;
    const small = 0.075;
    const face = (radial, turn) => ringPoint(faceX, angle + turn / plate, plate + radial);
    quad(
      i,
      [
        [face(small, small), [0, 0]],
        [face(small, -small), [1, 0]],
        [face(-small, -small), [1, 1]],
        [face(-small, small), [0, 1]],
      ],
      [1, 0, 0],
    );
  }
  const geometry = new BufferGeometry();
  const set = (name, data, width) =>
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(data), width));
  set('position', position, 3);
  set('middle', middle, 3);
  set('corner', corner, 2);
  set('glyph', glyph, 1);
  set('slot', slot, 1);
  geometry.setIndex(index);
  return geometry;
};

export const createMachine = ({ atlas, framed }) => {
  const light = { value: new Vector2() };
  const time = { value: 0 };
  const charge = { value: 0 };
  const aspect = { value: 1 };
  const scale = { value: 1 };
  const map = { value: atlas };
  const lit = [0, 1, 2].map(() => ({ value: new Vector2(-9, -9) }));

  const metal = new ShaderMaterial({
    uniforms: { uLight: light, uCharge: charge },
    vertexShader: metalVertex,
    fragmentShader: metalFragment,
    side: DoubleSide,
  });
  const glass = new ShaderMaterial({
    uniforms: { uLight: light, uCharge: charge },
    vertexShader: metalVertex,
    fragmentShader: glassFragment,
    side: DoubleSide,
    ...additive,
  });
  const ribbon = (fragmentShader, width, extra = {}) =>
    new ShaderMaterial({
      uniforms: {
        uWidth: { value: width },
        uAspect: aspect,
        uCharge: charge,
        uTime: time,
        ...extra,
      },
      vertexShader: ribbonVertex,
      fragmentShader,
      side: DoubleSide,
      ...additive,
    });
  const wire = ribbon(wireFragment, 0.024);
  const contact = new ShaderMaterial({
    uniforms: { uScale: scale },
    vertexShader: contactVertex,
    fragmentShader: contactFragment,
    ...additive,
  });

  const engine = new Group();
  const wheels = [-1.05, 0.05, 1.15].map((home, i) => ({
    home,
    group: new Group(),
    angle: 0,
    target: 0,
    outer: framed ? 1 + (2 - i) * 0.2 : 1,
    index: i,
  }));

  const contactDots = (faces) => {
    const place = [];
    const tint = [];
    faces.forEach((x) => {
      for (let i = 0; i < SIZE; i += 1) {
        place.push(...ringPoint(x, i * NOTCH, WIRE_RADIUS));
        tint.push(i / SIZE);
      }
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(place), 3));
    geometry.setAttribute('shade', new BufferAttribute(new Float32Array(tint), 1));
    return new Points(geometry, contact);
  };

  wheels.forEach(({ group, outer, index }) => {
    const { forward } = rotors[index];
    const paths = forward.map((to, from) => ({
      tint: from / SIZE,
      points: sample(WIRE_STEPS, (t) => wirePoint(from, to, HALF, -HALF, t)),
    }));
    const drum = new CylinderGeometry(0.79, 0.79, HALF * 2, 72, 1, true).rotateZ(Math.PI / 2);
    group.add(
      new Mesh(bandGeometry(0.8, outer, -0.02, 0.24, 0.018), metal),
      new Mesh(thumbwheelGeometry(outer + 0.06), metal),
      new Mesh(bandGeometry(0.76, 0.82, -HALF - 0.015, -HALF + 0.03, 0.008), metal),
      new Mesh(bandGeometry(0.76, 0.82, HALF - 0.03, HALF + 0.015, 0.008), metal),
      new Mesh(drum, glass),
      new Mesh(ribbonGeometry(paths), wire),
      contactDots([-HALF, HALF]),
      new Mesh(
        letterGeometry(outer, 0.11, 0.247),
        new ShaderMaterial({
          uniforms: { uAtlas: map, uLit: lit[index], uCharge: charge },
          vertexShader: letterVertex,
          fragmentShader: letterFragment,
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
        }),
      ),
    );
    group.children[1].position.x = -0.13;
    engine.add(group);
  });

  const mirrorHome = -2.0;
  const mirrorFace = 0.3;
  const mirror = new Group();
  const pairs = reflector.map((to, from) => [from, to]).filter(([from, to]) => from < to);
  const mirrorOuter = framed ? 1.58 : 0.94;
  mirror.add(
    new Mesh(bandGeometry(0.8, mirrorOuter, -0.05, 0.12, 0.018), metal),
    new Mesh(bandGeometry(0.76, 0.82, mirrorFace - 0.04, mirrorFace + 0.01, 0.008), metal),
    new Mesh(
      ribbonGeometry(
        pairs.map(([from, to]) => ({
          tint: 0.35 + (0.65 * from) / SIZE,
          points: sample(34, (t) => loopPoint(from, to, mirrorFace, t)),
        })),
      ),
      wire,
    ),
    contactDots([mirrorFace]),
  );
  engine.add(mirror);

  const entryFace = 0;
  const entryHome = 1.95;
  const entry = new Group();
  entry.add(
    new Mesh(bandGeometry(0.62, 0.8, entryFace, entryFace + 0.07, 0.012), metal),
    contactDots([entryFace - 0.004, entryFace + 0.075]),
  );
  entry.visible = !framed;
  engine.add(entry);

  if (!framed) {
    const shaft = new CylinderGeometry(0.05, 0.05, 4.5, 24, 1, true).rotateZ(Math.PI / 2);
    const hub = new Mesh(shaft, metal);
    engine.add(hub);
  }

  const signalMaterial = ribbon(signalFragment, 0.085, { uFront: { value: 0 } });
  const signalGeometry = ribbonGeometry([
    { tint: 0, points: Array.from({ length: SIGNAL_POINTS }, () => [0, 0, 0]) },
  ]);
  ['position', 'heading', 'along', 'shade'].forEach((name) =>
    signalGeometry.getAttribute(name).setUsage(DynamicDrawUsage),
  );
  const signal = new Mesh(signalGeometry, signalMaterial);
  signal.frustumCulled = false;
  signal.visible = false;
  engine.add(signal);

  const flashGeometry = new BufferGeometry();
  flashGeometry.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
  flashGeometry.setAttribute('glyph', new BufferAttribute(new Float32Array(2), 1));
  flashGeometry.setAttribute('shade', new BufferAttribute(new Float32Array([0, 1]), 1));
  const flash = new ShaderMaterial({
    uniforms: {
      uAtlas: map,
      uScale: scale,
      uSize: { value: 0.8 },
      uShow: { value: new Vector2() },
    },
    vertexShader: flashVertex,
    fragmentShader: flashFragment,
    depthTest: false,
    ...additive,
  });
  const lamps = new Points(flashGeometry, flash);
  lamps.frustumCulled = false;
  lamps.renderOrder = 5;
  engine.add(lamps);

  const floor = new Mesh(
    new RingGeometry(0, 1, 48),
    new ShaderMaterial({
      uniforms: { uCharge: charge },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform float uCharge;
        ${palette}
        void main() {
          float glow = pow(max(1.0 - length(vUv - 0.5) * 2.0, 0.0), 2.0);
          gl_FragColor = vec4(mix(BLUE, VIOLET, vUv.x), glow * (0.08 + uCharge * 0.05));
        }
      `,
      ...additive,
      depthTest: false,
    }),
  );
  floor.renderOrder = -2;

  let hops = null;
  const rest = framed ? 0.42 : 1;
  let spread = rest;
  let fired = 10;
  let settled = true;

  const positionWheels = () => {
    wheels.forEach(({ group, home }) => {
      group.position.x = home * spread;
    });
    mirror.position.x = mirrorHome * spread;
    entry.position.x = entryHome * spread;
  };

  const drawSignal = () => {
    if (!hops) return;
    const [left, middle, right] = wheels.map(({ home }) => home * spread);
    const door = entryHome * spread + 0.075;
    const glassX = mirrorHome * spread + mirrorFace;
    const straight = (contact, x0, x1) => (t) =>
      ringPoint(x0 + (x1 - x0) * t, contact * NOTCH, WIRE_RADIUS);
    const wired = (i, x0, x1) => (t) => wirePoint(hops[i], hops[i + 1], x0, x1, t);
    const legs = [
      [22, 0, straight(hops[0], door + 0.42, right + HALF)],
      [44, 0, wired(0, right + HALF, right - HALF)],
      [10, 0, straight(hops[1], right - HALF, middle + HALF)],
      [44, 0.12, wired(1, middle + HALF, middle - HALF)],
      [10, 0.2, straight(hops[2], middle - HALF, left + HALF)],
      [44, 0.3, wired(2, left + HALF, left - HALF)],
      [10, 0.4, straight(hops[3], left - HALF, glassX)],
      [52, 0.6, (t) => loopPoint(hops[3], hops[4], glassX, t)],
      [10, 0.9, straight(hops[4], glassX, left - HALF)],
      [44, 1, wired(4, left - HALF, left + HALF)],
      [10, 1, straight(hops[5], left + HALF, middle - HALF)],
      [44, 1, wired(5, middle - HALF, middle + HALF)],
      [10, 1, straight(hops[6], middle + HALF, right - HALF)],
      [44, 1, wired(6, right - HALF, right + HALF)],
      [22, 1, straight(hops[7], right + HALF, door + 0.42)],
    ];
    const line = legs.flatMap(([count, tint, make]) =>
      sample(count, make).map((point) => ({ point, tint })),
    );
    const position = signalGeometry.getAttribute('position');
    const heading = signalGeometry.getAttribute('heading');
    const shade = signalGeometry.getAttribute('shade');
    const along = signalGeometry.getAttribute('along');
    for (let i = 0; i < SIGNAL_POINTS; i += 1) {
      const at = Math.min(i, line.length - 1);
      const { point, tint } = line[at];
      const before = line[Math.max(0, at - 2)].point;
      const after = line[Math.min(line.length - 1, at + 2)].point;
      for (let edge = 0; edge < 2; edge += 1) {
        const slot = i * 2 + edge;
        position.setXYZ(slot, ...point);
        heading.setXYZ(slot, after[0] - before[0], after[1] - before[1], after[2] - before[2]);
        shade.setX(slot, tint);
        along.setX(slot, at / (line.length - 1));
      }
    }
    [position, heading, shade, along].forEach((attribute) => {
      attribute.needsUpdate = true;
    });
    const place = flashGeometry.getAttribute('position');
    if (framed) {
      place.setXYZ(0, 0.4, 1.12, -1.36);
      place.setXYZ(1, 0.4, -1.12, -1.36);
    } else {
      place.setXYZ(0, door + 0.12, 1.12, 0.2);
      place.setXYZ(1, door + 0.12, -1.16, 0.2);
    }
    place.needsUpdate = true;
  };

  positionWheels();

  return {
    engine,
    floor,
    resize({ ratio, pixels }) {
      aspect.value = ratio;
      scale.value = pixels;
    },
    press(result, instant) {
      const { positions } = result;
      wheels.forEach((wheel, i) => {
        const current = Math.round(-wheel.target / NOTCH);
        wheel.target -= nearest(positions[i] - current) * NOTCH;
        if (instant) wheel.angle = wheel.target;
      });
      hops = result.hops;
      signal.visible = Boolean(hops);
      if (hops) {
        const glyph = flashGeometry.getAttribute('glyph');
        glyph.setX(0, hops[0]);
        glyph.setX(1, hops[7]);
        glyph.needsUpdate = true;
        [2, 1, 0].forEach((wheel, i) => {
          lit[wheel].value.set(
            mod(hops[i] + positions[wheel]),
            mod(hops[7 - i] + positions[wheel]),
          );
        });
        drawSignal();
      }
      fired = instant ? 0.95 : -0.16;
      settled = false;
    },
    update({ now, delta, pointer, open, still }) {
      time.value = now;
      light.value.set(pointer.x, pointer.y);
      fired += delta;
      wheels.forEach((wheel) => {
        wheel.angle += (wheel.target - wheel.angle) * (still ? 1 : 1 - Math.exp(-delta * 16));
        wheel.group.rotation.x = wheel.angle;
      });
      const nextSpread = rest + open * 0.75;
      if (Math.abs(nextSpread - spread) > 0.001 || !settled) {
        spread = nextSpread;
        settled = true;
        positionWheels();
        drawSignal();
      }
      const front = hops ? Math.max(0, fired / 0.62) : 0;
      signalMaterial.uniforms.uFront.value = front;
      const glow = hops ? Math.min(1, Math.max(0, fired * 6)) * (still ? 1 : 0.45 + 0.55 * Math.exp(-Math.max(0, fired - 0.8) * 1.5)) : 0;
      charge.value = glow;
      const inward = hops ? Math.min(1, Math.max(0, (fired + 0.16) * 9)) : 0;
      const outward = hops ? Math.min(1, Math.max(0, (fired - 0.58) * 9)) : 0;
      flash.uniforms.uShow.value.set(inward * 0.75 * glow + inward * 0.12, outward);
    },
  };
};
