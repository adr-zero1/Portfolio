import { externalLink } from '../lib/env';
import { repositoryOf } from '../lib/github';
import Icon from './Icon';
import ProjectArt from './ProjectArt';
import TiltCard from './TiltCard';

const images = import.meta.glob('../assets/projects/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

const Visual = ({ art, image }) => {
  const source = image && images[`../assets/projects/${image.file}.webp`];
  if (source) {
    return (
      <img
        className="project-image"
        src={source}
        alt={image.alt}
        width="1200"
        height="750"
        loading="lazy"
        decoding="async"
      />
    );
  }
  return <ProjectArt id={art} />;
};

const ProjectCard = ({ project }) => {
  const { repository, title, description, highlights, highlightsLabel, technologies } = project;
  const source = repositoryOf(repository);

  return (
    <TiltCard>
      <Visual art={project.art} image={project.image} />
      <div className="project-text">
        <h3>{title}</h3>
        <p className="project-repo">
          {repository}
          {source && (
            <span className="project-languages">
              {source.languages.map(({ name, share }) => `${name} ${share}%`).join(' ')}
            </span>
          )}
        </p>
        <p>{description}</p>
        {highlights && (
          <>
            <h4>{highlightsLabel}</h4>
            <p>{highlights.join(', ')}</p>
          </>
        )}
        <ul className="project-tech" aria-label="Technologies">
          {technologies.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <div className="project-foot">
          {source ? (
            <a href={source.url} {...externalLink} aria-label={`${title}: code on GitHub`}>
              <Icon name="GitHub" />
              Code
            </a>
          ) : (
            <span>Code not public right now</span>
          )}
          {project.demo && (
            <a href={project.demo} {...externalLink} aria-label={`${title}: live version`}>
              <Icon name="arrow" />
              Live
            </a>
          )}
          {source && <span className="project-date">Updated {source.updated}</span>}
        </div>
      </div>
    </TiltCard>
  );
};

export default ProjectCard;
