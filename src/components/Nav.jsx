import { useEffect, useRef, useState } from 'react';
import { useActiveSection } from '../hooks/useActiveSection';
import './Nav.css';

const links = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'resources', label: 'Knowledge' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'contact', label: 'Contact' },
];
const ids = links.map(({ id }) => id);

const Nav = () => {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);
  const nav = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const handlePointerDown = (event) => {
      if (!nav.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  return (
    <nav className="nav" aria-label="Main" ref={nav}>
      <div className="container nav-inner">
        <a className="nav-home" href="#top" onClick={() => setOpen(false)}>
          hamza<span>@usthb</span>
        </a>
        <button
          ref={toggle}
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <ul id="nav-links" className={open ? 'nav-links is-open' : 'nav-links'}>
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Nav;
