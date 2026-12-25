import { contacts } from '../data/contacts';
import { topics } from '../data/topics';

export const email = contacts.find(({ platform }) => platform === 'Email');

export const mailFor = (id) => {
  const topic = topics.find((candidate) => candidate.id === id);
  if (!topic) return email.link;
  const body = topic.body.replaceAll('\n', '\r\n');
  return `${email.link}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(body)}`;
};
