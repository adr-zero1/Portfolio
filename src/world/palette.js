export const palette = `
  const vec3 INK = vec3(0.043, 0.047, 0.063);
  const vec3 BLUE = vec3(0.30, 0.50, 1.0);
  const vec3 VIOLET = vec3(0.66, 0.46, 1.0);
  const vec3 PALE = vec3(0.86, 0.89, 1.0);
`;

export const noise = `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
`;
