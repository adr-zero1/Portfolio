// Points of y² = x³ + 7 over F_p: the secp256k1 equation on a tiny field.
// Illustration only, not for real cryptography.
export const P = 163;
const B = 7;

const mod = (n) => ((n % P) + P) % P;

const inverse = (n) => {
  let result = 1;
  let base = mod(n);
  for (let e = P - 2; e > 0; e >>= 1) {
    if (e & 1) result = mod(result * base);
    base = mod(base * base);
  }
  return result;
};

// `null` is the point at infinity.
export const add = (a, b) => {
  if (!a) return b;
  if (!b) return a;
  if (a.x === b.x && mod(a.y + b.y) === 0) return null;
  const slope =
    a.x === b.x
      ? mod(3 * a.x * a.x * inverse(2 * a.y))
      : mod((b.y - a.y) * inverse(b.x - a.x));
  const x = mod(slope * slope - a.x - b.x);
  return { x, y: mod(slope * (a.x - x) - a.y) };
};

export const points = [];
for (let x = 0; x < P; x += 1) {
  for (let y = 0; y < P; y += 1) {
    if (mod(y * y) === mod(x * x * x + B)) points.push({ x, y });
  }
}

// [G, 2G, 3G, ...] up to the last multiple before infinity.
const multiplesOf = (g) => {
  const walk = [];
  for (let q = g; q; q = add(q, g)) walk.push(q);
  return walk;
};

// Use the generator that visits the most points.
export const multiples = points
  .map(multiplesOf)
  .reduce((best, walk) => (walk.length > best.length ? walk : best), []);
