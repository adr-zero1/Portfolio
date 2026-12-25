import { useState } from 'react';
import { projectCategories, projects } from '../data/projects';
import { useCardMotion } from '../hooks/useCardMotion';
import { externalLink } from '../lib/env';
import { profileUrl } from '../lib/github';
import Icon from './Icon';
import ProjectCard from './ProjectCard';
import Section from './Section';
import './Projects.css';

const filters = [{ id: 'all', label: 'All' }, ...projectCategories].map((filter) => ({
  ...filter,
  count: projects.filter(({ categories }) => filter.id === 'all' || categories.includes(filter.id))
    .length,
}));

const Projects = () => {
  const [filter, setFilter] = useState('all');
  const { list, remember } = useCardMotion(filter);
  const shown = projects.filter(
    ({ categories }) => filter === 'all' || categories.includes(filter),
  );

  const choose = (id) => {
    remember();
    setFilter(id);
  };

  return (
    <Section
      id="projects"
      title="Things I have built"
      lead="Chosen from my public repositories. Each one links to its code."
    >
      <div className="project-filters" role="group" aria-label="Filter projects by category">
        {filters
          .filter(({ count }) => count > 0)
          .map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => choose(id)}
            >
              {label}
              <span>{count}</span>
            </button>
          ))}
      </div>
      <p className="visually-hidden" role="status">
        {shown.length} {shown.length === 1 ? 'project' : 'projects'} shown
      </p>
      <ul className="projects" ref={list}>
        {shown.map((project) => (
          <li
            key={project.repository}
            className={project.featured ? 'project is-featured' : 'project'}
            data-id={project.repository}
          >
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
      <a className="projects-more" href={profileUrl} {...externalLink}>
        See everything on GitHub
        <Icon name="arrow" />
      </a>
    </Section>
  );
};

export default Projects;
