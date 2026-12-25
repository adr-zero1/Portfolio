import { interests } from '../data/interests';
import Avalanche from './Avalanche';
import Section from './Section';
import './About.css';

const canHash = Boolean(globalThis.crypto?.subtle);

const About = () => (
  <Section id="about" title="I learn security by rebuilding it">
    <div className="about">
      <div className="about-text reveal">
        <p>
          I’m Hamza, a cybersecurity student at the University of Science and Technology
          Houari Boumediene (USTHB) in Algeria.
        </p>
        <p>
          Reading about a signature scheme tells me how it should behave. Writing the
          arithmetic, the curve and then the attack shows me where it breaks. My two
          cryptography projects work that way: the maths is written by hand and checked
          against a reference, and in the blockchain one I go on to attack the signatures.
        </p>
        <p>
          The rest of my time goes to Linux, networks and code, with the reading list
          further down this page as my way of keeping track.
        </p>
      </div>
      {canHash && (
        <div className="reveal">
          <Avalanche />
        </div>
      )}
    </div>
    <ul className="interests">
      {interests.map(({ title, text }) => (
        <li key={title} className="reveal">
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  </Section>
);

export default About;
