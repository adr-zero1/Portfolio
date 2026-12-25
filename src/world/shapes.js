const TAU = Math.PI * 2;
const random = (low = 0, high = 1) => low + Math.random() * (high - low);

const collect = (count, make) => {
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) data.set(make(i), i * 3);
  return data;
};

const accept = (candidate) => {
  for (let tries = 0; tries < 400; tries += 1) {
    const point = candidate();
    if (point) return point;
  }
  return [0, 0, 0];
};

export const SEA = { columns: 180, near: 5, far: -24, level: -2.15 };

export const sea = (count) => {
  const rows = Math.floor(count / SEA.columns);
  return collect(count, (i) => {
    const column = i % SEA.columns;
    const depth = Math.min(Math.floor(i / SEA.columns), rows - 1) / (rows - 1);
    const reach = 5.5 + depth * 13;
    return [
      ((column / (SEA.columns - 1)) * 2 - 1) * reach,
      SEA.level,
      SEA.near + (SEA.far - SEA.near) * depth ** 1.25,
    ];
  });
};

export const fingerprint = (count) => {
  const warp = (x, y) =>
    Math.sin(x * 3.1 + 1.2) * 0.05 + Math.sin(y * 4.3 + x * 1.7) * 0.045;
  return collect(count, () =>
    accept(() => {
      const x = random(-0.8, 0.8);
      const y = random(-1.05, 1.05);
      const rim = (x / 0.78) ** 2 + (y / 1.03) ** 2;
      if (rim > 1) return null;
      const below = Math.max(0, -0.12 - y);
      const phase =
        Math.hypot(x * (1.32 - below * 0.75), (y - 0.1) * (y > 0.1 ? 0.95 : 0.72)) +
        warp(x, y) +
        below * 0.24;
      const ridge = Math.abs(((phase * 16) % 1) - 0.5);
      if (ridge > 0.15) return null;
      if (Math.sin(x * 23 + y * 9) * Math.sin(y * 19 - x * 13) > 0.78) return null;
      return [x, y, Math.sqrt(1 - rim) * 0.42 - ridge * 0.1 - 0.15];
    }),
  );
};

export const linkedRings = (count) =>
  collect(count, (i) => {
    const u = random(0, TAU);
    const v = random(0, TAU);
    const tube = 0.055;
    const long = 0.98 * Math.cos(u);
    const short = 0.56 * Math.sin(u);
    const slope = Math.hypot(0.98 * Math.sin(u), 0.56 * Math.cos(u));
    const out = (tube * Math.cos(v)) / slope;
    const a = long + out * 0.56 * Math.cos(u);
    const b = short + out * 0.98 * Math.sin(u);
    const c = tube * Math.sin(v);
    const [x, y, z] = [
      [a, b, c],
      [c, a, b],
      [b, c, a],
    ][i % 3];
    return [
      (x - z) * Math.SQRT1_2,
      (2 * y - x - z) / Math.sqrt(6),
      (x + y + z) / Math.sqrt(3),
    ];
  });

const onSphere = (i, total) => {
  const y = 1 - (2 * (i + 0.5)) / total;
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  const radius = Math.sqrt(1 - y * y);
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
};

export const globe = (count) => {
  const hubs = Array.from({ length: 34 }, (_, i) => onSphere(i, 34));
  const routes = Array.from({ length: 62 }, () => {
    const from = hubs[Math.floor(random(0, hubs.length))];
    const nearby = hubs
      .filter((hub) => hub !== from)
      .sort((a, b) => Math.hypot(...a.map((v, k) => v - from[k])) - Math.hypot(...b.map((v, k) => v - from[k])));
    return [from, nearby[Math.floor(random(0, 9))]];
  });
  const shell = Math.floor(count * 0.34);
  const links = Math.floor(count * 0.86);
  return collect(count, (i) => {
    if (i < shell) return onSphere(i, shell).map((v) => v * 0.93);
    if (i < links) {
      const [a, b] = routes[i % routes.length];
      const t = random();
      const point = a.map((v, k) => v + (b[k] - v) * t);
      const scale = (0.95 + Math.sin(Math.PI * t) * 0.2) / Math.hypot(...point);
      return point.map((v) => v * scale);
    }
    const hub = hubs[i % hubs.length];
    const spread = 0.045 * Math.cbrt(random());
    const angle = random(0, TAU);
    const lift = random(-1, 1);
    const flat = Math.sqrt(1 - lift * lift);
    return [
      hub[0] * 0.95 + Math.cos(angle) * flat * spread,
      hub[1] * 0.95 + lift * spread,
      hub[2] * 0.95 + Math.sin(angle) * flat * spread,
    ];
  });
};

export const curvePoints = (p) => {
  const roots = new Map();
  for (let y = 0; y <= (p - 1) / 2; y += 1) roots.set((y * y) % p, y);
  const points = [];
  for (let x = 0; x < p; x += 1) {
    const y = roots.get((((x * x) % p) * x + 7) % p);
    if (y !== undefined) {
      points.push([x, y]);
      if (y > 0) points.push([x, p - y]);
    }
  }
  return points;
};

const lean = ([x, y, z], angle) => [
  x,
  y * Math.cos(angle) - z * Math.sin(angle),
  y * Math.sin(angle) + z * Math.cos(angle),
];

export const curveTorus = (count, p) => {
  const points = curvePoints(p);
  return collect(count, (i) => {
    const [x, y] = points[i % points.length];
    const u = (TAU * x) / p;
    const v = (TAU * y) / p;
    const reach = 0.7 + 0.31 * Math.cos(v);
    return lean([reach * Math.cos(u), 0.31 * Math.sin(v), reach * Math.sin(u)], 0.62);
  });
};

export const book = (count) => {
  const lines = 15;
  const tall = 0.74;
  const arch = (s) => 0.34 * Math.sin(Math.PI * s ** 0.55) * (1 - s * 0.3);
  return collect(count, (i) => {
    const part = i / count;
    const side = i % 2 === 0 ? 1 : -1;
    let point;
    if (part < 0.6) {
      const row = Math.floor(random(0, lines));
      const s = random(0.12, row % 5 === 4 ? 0.55 : 0.92);
      point = [side * s * 1.1, tall * 0.86 - (row / (lines - 1)) * tall * 1.72, arch(s)];
    } else if (part < 0.7) {
      const s = random();
      const outer = Math.random() < 0.45;
      point = outer
        ? [side * 1.1, random(-tall, tall), arch(1)]
        : [side * s * 1.1, Math.random() < 0.5 ? tall : -tall, arch(s)];
    } else if (part < 0.86) {
      const layer = 1 + Math.floor(random(0, 6));
      const s = random();
      const drop = layer * 0.04;
      point =
        Math.random() < 0.4
          ? [side * (1.1 + layer * 0.006), random(-tall, tall), arch(1) - drop]
          : [side * s * 1.1, -tall, arch(s) * (1 - layer * 0.08) - drop];
    } else {
      const row = Math.floor(random(0, lines));
      const edge = Math.random() < 0.3;
      const s = edge ? 1 : random(0.1, 0.92);
      const angle = 1.15 + 0.5 * (1 - s);
      const y = edge ? random(-tall, tall) : tall * 0.86 - (row / (lines - 1)) * tall * 1.72;
      point = [Math.cos(angle) * s * 1.02, y, Math.sin(angle) * s * 1.02];
    }
    return lean([point[0], point[1], point[2] - 0.18], -0.72);
  });
};

const inSlab = (x1, y1, x2, y2, thickness) => {
  const t = random();
  const length = Math.hypot(x2 - x1, y2 - y1);
  const across = random(-thickness, thickness);
  return [
    x1 + (x2 - x1) * t - ((y2 - y1) / length) * across,
    y1 + (y2 - y1) * t + ((x2 - x1) / length) * across,
    random(-0.13, 0.13),
  ];
};

export const prompt = (count) =>
  collect(count, (i) => {
    const part = i % 10;
    if (part < 3) return inSlab(-0.92, 0.62, -0.22, 0, 0.1);
    if (part < 6) return inSlab(-0.22, 0, -0.92, -0.62, 0.1);
    return inSlab(0.08, -0.6, 0.95, -0.6, 0.1);
  });

export const key = (count) =>
  collect(count, (i) => {
    const part = i / count;
    let point;
    if (part < 0.46) {
      const u = random(0, TAU);
      const v = random(0, TAU);
      const reach = 0.36 + 0.095 * Math.cos(v);
      point = [-0.68 + reach * Math.cos(u), reach * Math.sin(u), 0.095 * Math.sin(v)];
    } else if (part < 0.76) {
      const v = random(0, TAU);
      point = [random(-0.26, 1.02), 0.075 * Math.cos(v), 0.075 * Math.sin(v)];
    } else {
      const tooth = Math.floor(random(0, 3));
      const left = [0.52, 0.71, 0.9][tooth];
      const drop = [0.25, 0.38, 0.3][tooth];
      point = [left + random(0, 0.11), -random(0.05, drop), random(-0.055, 0.055)];
    }
    const [x, y, z] = point;
    const turn = 0.62;
    return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), z];
  });
