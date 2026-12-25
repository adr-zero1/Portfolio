const paths = {
  programming: 'M9 8l-5 4 5 4M15 8l5 4-5 4',
  security: 'M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6zM9 12l2.2 2.2L15.2 10',
  systems: 'M12 4.5v5M12 9.5L5.5 15M12 9.5l6.5 5.5M12 6a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM5 19a2 2 0 100-4 2 2 0 000 4zM19 19a2 2 0 100-4 2 2 0 000 4z',
  tools: 'M4 5h16v14H4zM7.5 9.5l2.5 2.5-2.5 2.5M12.5 15h4',
  arrow: 'M7 17L17 7M9 7h8v8',
  forward: 'M5 12h14M13 6l6 6-6 6',
  web: 'M3.5 5h17v14h-17zM3.5 9.5h17M7 7.3h.01M10 7.3h.01',
  video: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l4.5 4.5',
  GitHub:
    'M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 00-6.2 0C6.5 2.9 5.4 3.2 5.4 3.2a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 004 9.6c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
  LinkedIn: 'M4 4h16v16H4zM8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 00-4 0',
  Email: 'M3.5 6h17v12h-17zM4 7l8 6 8-6',
};

const Icon = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={paths[name]} />
  </svg>
);

export default Icon;
