import { useRef } from 'react';
import { prefersReducedMotion } from '../lib/env';
import './TiltCard.css';

const MAX_DEGREES = 5;

const TiltCard = ({ children }) => {
  const frame = useRef(null);

  const handleMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    const { style } = frame.current;
    const box = frame.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    style.setProperty('--light-x', `${x * 100}%`);
    style.setProperty('--light-y', `${y * 100}%`);
    if (prefersReducedMotion()) return;
    style.setProperty('--tilt-x', `${(0.5 - y) * MAX_DEGREES}deg`);
    style.setProperty('--tilt-y', `${(x - 0.5) * MAX_DEGREES}deg`);
  };

  const handleLeave = () => {
    const { style } = frame.current;
    style.setProperty('--tilt-x', '0deg');
    style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div className="tilt" ref={frame} onPointerMove={handleMove} onPointerLeave={handleLeave}>
      <article className="tilt-card">{children}</article>
    </div>
  );
};

export default TiltCard;
