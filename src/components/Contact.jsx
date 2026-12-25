import { useEffect, useState } from 'react';
import { contacts } from '../data/contacts';
import { topics } from '../data/topics';
import { externalLink } from '../lib/env';
import { email, mailFor } from '../lib/mail';
import Icon from './Icon';
import './Contact.css';

const profiles = contacts.filter((contact) => contact !== email);
const canCopy = Boolean(navigator.clipboard);

const Contact = ({ topic, onChoose }) => {
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!status) return undefined;
    const timer = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email.value);
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
  };

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact-call reveal">
          <h2 id="contact-title">Something to build, cut or break? Write to me.</h2>
          <p className="contact-lead">
            Pick a subject and your email app opens with a short outline to fill in.
          </p>
          <div className="contact-topics" role="group" aria-label="Subject of your message">
            {topics.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={topic === id}
                onClick={() => onChoose(topic === id ? null : id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="contact-actions">
            <a className="button button-primary" href={mailFor(topic)}>
              Send an email
            </a>
            {canCopy && (
              <button type="button" className="button" onClick={copy}>
                <span role="status">{status || 'Copy the address'}</span>
              </button>
            )}
          </div>
        </div>
        <ul className="contact-links reveal">
          {[email, ...profiles].map(({ platform, value, link }) => (
            <li key={platform}>
              <a href={link} {...(platform === 'Email' ? {} : externalLink)}>
                <Icon name={platform} />
                <span>
                  {platform}
                  <span>{value}</span>
                </span>
                <Icon name="arrow" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Contact;
