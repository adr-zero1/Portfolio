import CurveField from './CurveField';
import './Hero.css';

const Hero = () => (
  <header id="top" className="hero">
    <div className="container hero-grid">
      <div>
        <p className="hero-prompt">
          guest@usthb:~$ <span>whoami</span>
        </p>
        <h1>
          Abderrahmani <br />
          Hamza
        </h1>
        <p className="hero-role">
          Cybersecurity enthusiast and computer science student at USTHB.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#projects">
            cd ./projects
          </a>
          <a className="button" href="#resources">
            ls ./resources
          </a>
        </div>
      </div>
      <CurveField />
    </div>
  </header>
);

export default Hero;
