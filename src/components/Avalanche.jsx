import { useEffect, useRef, useState } from 'react';
import './Avalanche.css';

const START = { before: 'Cybersecurity', after: 'cybersecurity' };

const sha256 = async (text) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

const toBits = (bytes) =>
  [...bytes].flatMap((byte) => Array.from({ length: 8 }, (_, i) => (byte >> (7 - i)) & 1));

const toHex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const compare = async (before, after) => {
  const [old, fresh] = await Promise.all([sha256(before), sha256(after)]);
  const oldBits = toBits(old);
  const cells = toBits(fresh).map((bit, i) => ({ bit, flipped: bit !== oldBits[i] }));
  return {
    before,
    cells,
    hex: toHex(fresh),
    flipped: cells.filter((cell) => cell.flipped).length,
  };
};

const Avalanche = () => {
  const [text, setText] = useState(START.after);
  const [result, setResult] = useState(null);
  const latest = useRef(0);

  const show = async (before, after) => {
    latest.current += 1;
    const ticket = latest.current;
    const next = await compare(before, after);
    if (ticket === latest.current) setResult(next);
  };

  useEffect(() => {
    let cancelled = false;
    compare(START.before, START.after).then((first) => {
      if (!cancelled && latest.current === 0) setResult(first);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (event) => {
    const next = event.target.value;
    show(text, next);
    setText(next);
  };

  const cells = result?.cells ?? Array.from({ length: 256 }, () => ({ bit: 0 }));

  return (
    <div className="avalanche">
      <label htmlFor="avalanche-input">Change one letter and watch the SHA-256 hash</label>
      <input
        id="avalanche-input"
        value={text}
        onChange={handleChange}
        maxLength={60}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      <div className="avalanche-grid" aria-hidden="true">
        {cells.map(({ bit, flipped }, i) => (
          <span key={i} className={`${bit ? 'is-one' : ''} ${flipped ? 'is-flipped' : ''}`} />
        ))}
      </div>
      <p className="avalanche-hash">{result?.hex ?? '0'.repeat(64)}</p>
      <p className="avalanche-count">
        <strong>{result?.flipped ?? 0} of 256 bits</strong> changed since “{result?.before}”.
      </p>
    </div>
  );
};

export default Avalanche;
