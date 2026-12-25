import { useEffect, useRef, useState } from 'react';
import { categories, resources } from '../data/resources';
import { externalLink } from '../lib/env';
import Icon from './Icon';
import Section from './Section';
import './Knowledge.css';

const filters = [
  { id: 'all', label: 'Everything', count: resources.length },
  ...categories.map(({ id, label }) => ({
    id,
    label,
    count: resources.filter(({ tags }) => tags.includes(id)).length,
  })),
];
const labelOf = Object.fromEntries(categories.map(({ id, label }) => [id, label]));

const haystack = ({ title, description, language = '', tags }) =>
  [title, description, language, ...tags.map((tag) => labelOf[tag])].join(' ').toLowerCase();

const hostOf = (link) => new URL(link).hostname.replace(/^www\./, '');

const isTyping = ({ tagName, isContentEditable }) =>
  isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tagName);

const Knowledge = () => {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const search = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      search.current.focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = resources.filter(
    (resource) =>
      (filter === 'all' || resource.tags.includes(filter)) &&
      words.every((word) => haystack(resource).includes(word)),
  );

  const reset = () => {
    setQuery('');
    setFilter('all');
    search.current.focus();
  };

  return (
    <Section
      id="resources"
      title="Knowledge base"
      lead="Courses, books and labs I keep within reach, sorted by topic."
    >
      <div className="knowledge">
        <div className="knowledge-side reveal">
          <div className="knowledge-search">
            <Icon name="search" />
            <input
              ref={search}
              type="search"
              aria-label="Search the knowledge base"
              placeholder="Search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setQuery('');
              }}
              maxLength={60}
              autoComplete="off"
              spellCheck={false}
            />
            <kbd aria-hidden="true">/</kbd>
          </div>
          <div className="knowledge-filters" role="group" aria-label="Filter by topic">
            {filters.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
                <span>{count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="knowledge-results">
          <p className="knowledge-count" role="status">
            {shown.length} {shown.length === 1 ? 'resource' : 'resources'}
          </p>
          <ul>
            {shown.map(({ title, description, link, language, tags }) => (
              <li key={title}>
                <h3>
                  {link ? (
                    <a href={link} {...externalLink}>
                      {title}
                    </a>
                  ) : (
                    title
                  )}
                </h3>
                <p>{description}</p>
                <p className="knowledge-meta">
                  <span>{link ? hostOf(link) : 'Book'}</span>
                  <span>{language ?? tags.map((tag) => labelOf[tag]).join(', ')}</span>
                </p>
              </li>
            ))}
          </ul>
          {shown.length === 0 && (
            <div className="knowledge-empty">
              <p>Nothing matches that search in this topic.</p>
              <button type="button" className="button" onClick={reset}>
                Show everything
              </button>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
};

export default Knowledge;
