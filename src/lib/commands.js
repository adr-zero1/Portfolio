import { contacts } from '../data/contacts';
import { interests } from '../data/interests';
import { projects } from '../data/projects';
import { categories, resources } from '../data/resources';
import { services } from '../data/services';
import { skills } from '../data/skills';
import { P, multiples } from './curve';
import { encipher, inGroups } from './enigma';
import { repositoryOf } from './github';

const line = (text, href) => ({ text, href });
const entry = (term, text) => ({ term, text });

const whoami = () => [line('Abderrahmani Hamza, cybersecurity student at USTHB.')];

const curvePoint = ([value = '1']) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > multiples.length) {
    return [line(`usage: curve <n>, with n between 1 and ${multiples.length}`)];
  }
  const { x, y } = multiples[n - 1];
  return [line(`${n}·G = (${x}, ${y}) on y² = x³ + 7 (mod ${P})`)];
};

const enigma = (words) => {
  const { cipher } = encipher(words.join(''));
  return [line(cipher ? inGroups(cipher) : 'usage: enigma <message>, then run it again on the result')];
};

const findResources = (words) => {
  const query = words.join(' ');
  if (!query) {
    return [
      ...categories.map(({ id, label }) =>
        line(`${label}: ${resources.filter(({ tags }) => tags.includes(id)).length}`),
      ),
      line('Search with: resources <word>'),
    ];
  }
  const found = resources.filter(({ title, description }) =>
    `${title} ${description}`.toLowerCase().includes(query),
  );
  return found.length
    ? found.map(({ title, link }) => line(title, link))
    : [line(`Nothing about "${query}" in the knowledge base.`)];
};

const commands = {
  help: {
    summary: 'list the commands',
    run: () =>
      Object.entries(commands)
        .filter(([, { summary }]) => summary)
        .map(([name, { summary }]) => entry(name, summary)),
  },
  about: {
    summary: 'who I am and what I care about',
    run: () => [
      ...whoami(),
      line(`Interests: ${interests.map(({ title }) => title).join(', ')}.`),
    ],
  },
  whoami: { summary: 'the short version', run: whoami },
  services: {
    summary: 'what I can do for you',
    run: () => [...services.map(({ title }) => line(title)), line('Write to me', '#contact')],
  },
  skills: {
    summary: 'languages, web, security, systems, video',
    run: () =>
      skills.map(({ group, items }) =>
        line(`${group}: ${items.map(({ name }) => name).join(', ')}`),
      ),
  },
  projects: {
    summary: 'my code on GitHub',
    run: () =>
      projects.map(({ repository }) => line(repository, repositoryOf(repository)?.url)),
  },
  resources: { summary: 'search the knowledge base', run: findResources },
  curve: { summary: 'compute n·G on a small elliptic curve', run: curvePoint },
  enigma: { summary: 'encipher a message, or decipher one', run: enigma },
  contact: {
    summary: 'email, LinkedIn, GitHub',
    run: () =>
      contacts.map(({ platform, value, link }) => line(`${platform}: ${value}`, link)),
  },
  clear: { summary: 'empty the screen', run: () => [] },
  sudo: {
    run: () => [line('guest is not in the sudoers file. This incident will be reported.')],
  },
};

const names = Object.keys(commands).filter((name) => commands[name].summary);

const distance = (a, b) => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return row[b.length];
};

const closest = (input) =>
  names
    .map((name) => ({ name, gap: distance(input, name) }))
    .filter(({ gap }) => gap <= 2)
    .sort((a, b) => a.gap - b.gap)[0]?.name;

export const complete = (input) => {
  const typed = input.toLowerCase();
  if (!typed) return '';
  return names.find((name) => name.startsWith(typed) && name !== typed) ?? '';
};

export const runCommand = (input) => {
  const [name, ...args] = input.trim().toLowerCase().split(/\s+/);
  if (!name) return [];
  if (!Object.hasOwn(commands, name)) {
    const guess = closest(name);
    return [
      line(`command not found: ${name}`),
      line(guess ? `Did you mean "${guess}"?` : 'Type "help" to see what works.'),
    ];
  }
  return commands[name].run(args);
};
