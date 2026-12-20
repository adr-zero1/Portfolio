import { skills } from '../data/skills';
import './Skills.css';

const Skills = () => (
  <section id="skills">
    <h2 className="section-title">Tech stack &amp; skills</h2>
    <dl className="skills">
      {skills.map(({ group, items }) => (
        <div key={group}>
          <dt>{group}</dt>
          {items.map((item) => (
            <dd key={item}>{item}</dd>
          ))}
        </div>
      ))}
    </dl>
  </section>
);

export default Skills;
