import { useEffect, useState } from 'react';
import { P, multiples, points } from '../lib/curve';
import './CurveField.css';

const TRAIL = 6;
const STEP_MS = 1100;

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const flipY = (y) => P - y;

const CurveField = () => {
  const [step, setStep] = useState(TRAIL);
  const [running, setRunning] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(
      () => setStep((current) => (current + 1) % multiples.length),
      STEP_MS,
    );
    return () => clearInterval(timer);
  }, [running]);

  const trail = multiples.slice(Math.max(0, step - TRAIL), step + 1);
  const current = multiples[step];

  return (
    <figure className="curve">
      <svg
        viewBox={`-4 -4 ${P + 8} ${P + 8}`}
        role="img"
        aria-label={`Points of the elliptic curve y² = x³ + 7 over the field with ${P} elements`}
      >
        {points.map(({ x, y }) => (
          <circle key={`${x}-${y}`} className="curve-point" cx={x} cy={flipY(y)} r="1" />
        ))}
        {trail.slice(1).map((to, i) => (
          <line
            key={`${to.x}-${to.y}`}
            className="curve-hop"
            x1={trail[i].x}
            y1={flipY(trail[i].y)}
            x2={to.x}
            y2={flipY(to.y)}
            opacity={(i + 1) / trail.length}
          />
        ))}
        <circle className="curve-current" cx={current.x} cy={flipY(current.y)} r="2.4" />
      </svg>
      <figcaption>
        <span>y² = x³ + 7 (mod {P})</span>
        <span className="curve-step">
          {step + 1}·G = ({current.x}, {current.y})
        </span>
        <button type="button" onClick={() => setRunning((value) => !value)}>
          {running ? 'Pause' : 'Play'}
        </button>
      </figcaption>
    </figure>
  );
};

export default CurveField;
