import { contacts } from '../data/contacts';
import { externalLink } from '../lib/env';
import Icon from './Icon';
import Machine from './Machine';
import './Hero.css';

const [portrait] = Object.values(
  import.meta.glob('../assets/portrait.{webp,avif,jpg,jpeg,png}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
);

const profiles = contacts.filter(({ platform }) => platform !== 'Email');

const Hero = () => (
  <header id="top" className="hero">
    <div className="container hero-grid">
      <div className="hero-copy">
        <h1>
          <span>
            <span>Abderrahmani</span>
          </span>{' '}
          <span>
            <span>Hamza</span>
          </span>
        </h1>
        <p className="hero-role">Cybersecurity Student at USTHB</p>
        <p className="hero-intro">
          Exploring where cybersecurity, cryptography and software engineering meet. I
          build, experiment and keep learning how to make digital systems more secure. I also
          make web applications and edit videos.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#contact">
            Contact Me
          </a>
          <a className="button" href="#projects">
            Explore My Work
          </a>
        </div>
        <ul className="hero-profiles">
          {profiles.map(({ platform, link }) => (
            <li key={platform}>
              <a href={link} {...externalLink}>
                <Icon name={platform} />
                {platform}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Machine portrait={portrait} />
    </div>
  </header>
);

export default Hero;
