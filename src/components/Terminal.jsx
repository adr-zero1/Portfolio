import { useEffect, useRef, useState } from 'react';
import { complete, runCommand } from '../lib/commands';
import { externalLink } from '../lib/env';
import Section from './Section';
import './Terminal.css';

const PROMPT = 'guest@usthb:~$';
const MAX_ENTRIES = 30;
const SUGGESTIONS = ['help', 'services', 'projects', 'skills', 'enigma hello', 'contact', 'clear'];

const Output = ({ text, href }) => {
  if (!href) return text;
  return (
    <a href={href} {...(href.startsWith('https:') ? externalLink : {})}>
      {text}
    </a>
  );
};

const Terminal = () => {
  const [entries, setEntries] = useState([
    { id: 0, input: 'help', output: runCommand('help') },
  ]);
  const [value, setValue] = useState('');
  const [past, setPast] = useState([]);
  const [cursor, setCursor] = useState(0);
  const nextId = useRef(1);
  const body = useRef(null);
  const field = useRef(null);

  const suggestion = complete(value);

  useEffect(() => {
    body.current.scrollTop = body.current.scrollHeight;
  }, [entries]);

  const execute = (raw) => {
    const input = raw.trim();
    setValue('');
    if (!input) return;
    const history = [...past, input].slice(-MAX_ENTRIES);
    setPast(history);
    setCursor(history.length);
    if (input.toLowerCase() === 'clear') {
      setEntries([]);
      return;
    }
    const entry = { id: nextId.current, input, output: runCommand(input) };
    nextId.current += 1;
    setEntries((current) => [...current, entry].slice(-MAX_ENTRIES));
  };

  const recall = (offset) => {
    const next = Math.min(past.length, Math.max(0, cursor + offset));
    setCursor(next);
    setValue(past[next] ?? '');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Tab' && !event.shiftKey && suggestion) {
      event.preventDefault();
      setValue(suggestion);
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      recall(event.key === 'ArrowUp' ? -1 : 1);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    execute(value);
  };

  const focusField = () => {
    if (!window.getSelection()?.toString()) field.current.focus({ preventScroll: true });
  };

  return (
    <Section
      id="terminal"
      title="Or ask the shell"
      lead="The same portfolio, one command at a time. Tab completes, the arrows recall."
    >
      <div className="terminal reveal">
        <div className="terminal-title">guest@usthb</div>
        <div className="terminal-body" ref={body} onClick={focusField}>
          <div role="log" aria-label="Terminal output">
            {entries.map(({ id, input, output }) => (
              <div key={id} className="terminal-entry">
                <p>
                  <span className="terminal-prompt">{PROMPT}</span> {input}
                </p>
                {output.map(({ term, text, href }, i) => (
                  <p
                    key={i}
                    className={term ? 'terminal-output has-term' : 'terminal-output'}
                    style={{ animationDelay: `${Math.min(i, 12) * 70}ms` }}
                  >
                    {term && <span>{term} </span>}
                    <Output text={text} href={href} />
                  </p>
                ))}
              </div>
            ))}
          </div>
          <form onSubmit={handleSubmit}>
            <label className="terminal-prompt" htmlFor="terminal-input">
              {PROMPT}
            </label>
            <span className="terminal-field">
              <span className="terminal-ghost" aria-hidden="true">
                <span>{value}</span>
                {suggestion.slice(value.length)}
              </span>
              <input
                ref={field}
                id="terminal-input"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={80}
                placeholder="type a command"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
            </span>
          </form>
        </div>
        <div className="terminal-chips" role="group" aria-label="Suggested commands">
          {SUGGESTIONS.map((command) => (
            <button key={command} type="button" onClick={() => execute(command)}>
              {command}
            </button>
          ))}
        </div>
      </div>
    </Section>
  );
};

export default Terminal;
