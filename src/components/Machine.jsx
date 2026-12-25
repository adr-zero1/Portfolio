import { useEffect, useMemo, useRef, useState } from 'react';
import { encipher, inGroups, letterOf, lettersOnly } from '../lib/enigma';
import { prefersReducedMotion } from '../lib/env';
import EnigmaDiagram from './EnigmaDiagram';
import './Machine.css';

const DEMO = 'cybersecurity';
const KEY_MS = 1250;
const MAX_LENGTH = 40;

const wants3d = () => !navigator.connection?.saveData;

const Machine = ({ portrait }) => {
  const canvas = useRef(null);
  const area = useRef(null);
  const world = useRef(null);
  const [mode, setMode] = useState(() => (wants3d() ? 'loading' : 'flat'));
  const [running, setRunning] = useState(() => !prefersReducedMotion());
  const [demo, setDemo] = useState(true);
  const [text, setText] = useState(() => (prefersReducedMotion() ? DEMO : DEMO[0]));
  const result = useMemo(() => encipher(text), [text]);

  useEffect(() => {
    if (!wants3d()) return undefined;
    let cancelled = false;
    const load = async () => {
      const { createWorld } = await import('../world');
      if (cancelled) return;
      const created = await createWorld({
        canvas: canvas.current,
        area: area.current,
        framed: Boolean(portrait),
        still: prefersReducedMotion(),
        onLost: () => setMode('flat'),
      });
      if (cancelled) {
        created.dispose();
        return;
      }
      world.current = created;
      setMode('3d');
    };
    load().catch(() => {
      if (!cancelled) setMode('flat');
    });
    return () => {
      cancelled = true;
      world.current?.dispose();
      world.current = null;
    };
  }, [portrait]);

  useEffect(() => {
    if (mode === '3d') world.current?.setRunning(running);
  }, [mode, running]);

  useEffect(() => {
    if (mode === '3d') world.current?.press(result);
  }, [mode, result]);

  useEffect(() => {
    if (!demo || !running || mode === 'loading') return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setText((current) => DEMO.slice(0, (current.length % DEMO.length) + 1));
    }, KEY_MS);
    return () => clearInterval(timer);
  }, [demo, running, mode]);

  const takeOver = () => {
    if (!demo) return;
    setDemo(false);
    setText('');
  };

  const windows = result.positions.map(letterOf).join(' ');

  return (
    <figure className="machine">
      {mode !== 'flat' && (
        <canvas
          ref={canvas}
          className={mode === '3d' ? 'world is-ready' : 'world'}
          aria-hidden="true"
        />
      )}
      <div className="machine-area" ref={area}>
        {mode === 'flat' && !portrait && (
          <EnigmaDiagram positions={result.positions} hops={result.hops} />
        )}
        {portrait && (
          <img
            className="machine-portrait"
            src={portrait}
            alt="Abderrahmani Hamza"
            width="640"
            height="640"
            fetchPriority="high"
          />
        )}
      </div>
      <figcaption className="console">
        <label htmlFor="enigma-input">
          {portrait
            ? 'A working Enigma. Type and watch the rotors turn.'
            : 'A working Enigma. Type and follow the current.'}
        </label>
        <div className="console-row">
          <input
            id="enigma-input"
            value={text}
            onFocus={takeOver}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_LENGTH}
            placeholder="Your message"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <button type="button" onClick={() => setRunning((value) => !value)}>
            {running ? 'Pause' : 'Play'}
          </button>
        </div>
        <div className="console-row">
          <output htmlFor="enigma-input" aria-live={demo ? 'off' : 'polite'}>
            {lettersOnly(text) ? inGroups(result.cipher) : 'Ciphertext appears here'}
          </output>
          <span className="console-rotors" aria-label={`Rotor positions ${windows}`}>
            {windows}
          </span>
        </div>
      </figcaption>
    </figure>
  );
};

export default Machine;
