import { useEffect, useRef, useState } from 'react';
import { runCommand } from '../lib/commands';

const PROMPT = 'guest@usthb:~$';
const MAX_ENTRIES = 30;

const Terminal = () => {
  const [entries, setEntries] = useState([
    { id: 0, input: 'help', output: runCommand('help') },
  ]);
  const [value, setValue] = useState('');
  const nextId = useRef(1);
  const body = useRef(null);

  useEffect(() => {
    body.current.scrollTop = body.current.scrollHeight;
  }, [entries]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const input = value.trim();
    setValue('');
    if (!input) return;
    if (input.toLowerCase() === 'clear') {
      setEntries([]);
      return;
    }
    const entry = { id: nextId.current, input, output: runCommand(input) };
    nextId.current += 1;
    setEntries((current) => [...current, entry].slice(-MAX_ENTRIES));
  };

  return (
    <div className="terminal">
      <div className="terminal-title">contact@hamza:~</div>
      <div className="terminal-body" ref={body}>
        <div role="log" aria-label="Terminal output">
          {entries.map(({ id, input, output }) => (
            <div key={id} className="terminal-entry">
              <p>
                <span className="terminal-prompt">{PROMPT}</span> {input}
              </p>
              {output.map((line) => (
                <p key={line} className="terminal-output">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
        <form onSubmit={handleSubmit}>
          <label className="terminal-prompt" htmlFor="terminal-input">
            {PROMPT}
          </label>
          <input
            id="terminal-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={80}
            placeholder="type a command"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
};

export default Terminal;
