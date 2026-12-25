import { services } from '../data/services';
import Icon from './Icon';
import Section from './Section';
import ServiceArt from './ServiceArt';
import TiltCard from './TiltCard';
import './Services.css';

const Services = ({ onChoose }) => (
  <Section
    id="services"
    title="What I do"
    lead="Security is what I study. Web applications and videos are what I can make for you."
  >
    <div className="services">
      {services.map(({ id, title, description, capabilities, note, action, topic }) => (
        <div key={id} className={`service service-${id} reveal`}>
          <TiltCard>
            <ServiceArt id={id} />
            <h3>{title}</h3>
            <p>{description}</p>
            <ul className="service-list">
              {capabilities.map((capability) => (
                <li key={capability}>{capability}</li>
              ))}
            </ul>
            {note && <p className="service-note">{note}</p>}
            <a href="#contact" className="service-action" onClick={() => onChoose(topic)}>
              {action}
              <Icon name="forward" />
            </a>
          </TiltCard>
        </div>
      ))}
    </div>
    <div className="services-call reveal">
      <p>
        Have a project in mind? <span>Let’s build something together.</span>
      </p>
      <a className="button button-primary" href="#contact">
        Get in touch
      </a>
    </div>
  </Section>
);

export default Services;
