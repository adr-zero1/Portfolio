import { skills } from '../data/skills';
import Icon from './Icon';
import Section from './Section';
import './Skills.css';

const Skills = () => (
  <Section id="skills" title="What I work with">
    <div className="skills">
      {skills.map(({ id, group, items }) => (
        <div key={id} className="skill-group reveal">
          <h3>
            <Icon name={id} />
            {group}
          </h3>
          <dl>
            {items.map(({ name, note }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{note}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  </Section>
);

export default Skills;
