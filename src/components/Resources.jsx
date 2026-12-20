import { useRef, useState } from 'react';
import { resources } from '../data/resources';
import './Resources.css';

const KEY_OFFSETS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

const Resources = () => {
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const category = resources[active];

  const handleKeyDown = (event) => {
    const offset = KEY_OFFSETS[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = (active + offset + resources.length) % resources.length;
    setActive(next);
    tabs.current[next].focus();
  };

  return (
    <section id="resources">
      <h2 className="section-title">Knowledge base</h2>
      <div className="resources">
        <div
          className="tabs"
          role="tablist"
          aria-label="Resource categories"
          onKeyDown={handleKeyDown}
        >
          {resources.map(({ id, label }, index) => (
            <button
              key={id}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-controls="resource-panel"
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          id="resource-panel"
          className="resource-panel"
          role="tabpanel"
          aria-labelledby={`tab-${category.id}`}
        >
          <p className="resource-intro">{category.description}</p>
          <ul>
            {category.items.map(({ title, description, link }) => (
              <li key={title}>
                <h3>
                  {link ? (
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {title}
                    </a>
                  ) : (
                    title
                  )}
                </h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Resources;
