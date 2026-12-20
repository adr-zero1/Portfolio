import { contacts } from '../data/contacts';
import { projects } from '../data/projects';
import { skills } from '../data/skills';

const commands = {
  help: () => ['Commands: whoami, projects, skills, contact, clear'],
  whoami: () => ['Abderrahmani Hamza, computer science student at USTHB.'],
  projects: () => projects.map(({ name, link }) => `${name}  ${link}`),
  skills: () => skills.map(({ group, items }) => `${group}: ${items.join(', ')}`),
  contact: () => contacts.map(({ platform, value }) => `${platform}: ${value}`),
  sudo: () => ['guest is not in the sudoers file. This incident will be reported.'],
};

// Returns plain text lines. The caller renders them as text, never as HTML.
export const runCommand = (input) => {
  const [name] = input.trim().toLowerCase().split(/\s+/);
  if (!name) return [];
  // Own properties only, so "constructor" or "__proto__" stay unknown commands.
  if (!Object.hasOwn(commands, name)) {
    return [`command not found: ${name}. Type "help" to see what works.`];
  }
  return commands[name]();
};
