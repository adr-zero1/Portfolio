import { contacts } from '../data/contacts';
import Terminal from './Terminal';
import './Contact.css';

const externalProps = { target: '_blank', rel: 'noopener noreferrer' };

const Contact = () => (
  <section id="contact">
    <h2 className="section-title">Reach me</h2>
    <div className="contact">
      <ul className="contact-links">
        {contacts.map(({ platform, value, link }) => (
          <li key={platform}>
            <a href={link} {...(link.startsWith('https:') ? externalProps : {})}>
              <span>{platform}</span>
              {value}
            </a>
          </li>
        ))}
      </ul>
      <Terminal />
    </div>
  </section>
);

export default Contact;
