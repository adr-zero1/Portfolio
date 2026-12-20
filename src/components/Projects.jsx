import { projects } from '../data/projects';
import './Projects.css';

const Projects = () => (
  <section id="projects">
    <h2 className="section-title">Projects</h2>
    <div className="projects">
      {projects.map((project) => (
        <article key={project.name} className="project">
          <div>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              View the {project.language} code on GitHub
            </a>
          </div>
          <div className="project-topics">
            <h4>{project.topicsLabel}</h4>
            <ul>
              {project.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default Projects;
