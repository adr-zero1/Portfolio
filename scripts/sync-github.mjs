import { readFile, writeFile } from 'node:fs/promises';
import { githubUser, projects, skippedRepositories } from '../src/data/projects.js';

const SNAPSHOT = new URL('../src/data/github.json', import.meta.url);
const API = process.env.GITHUB_API_URL ?? 'https://api.github.com';
const TIMEOUT_MS = 10_000;
const MAX_PAGES = 10;

const notice = (message) =>
  console.log(process.env.GITHUB_ACTIONS ? `::notice::${message}` : message);

const request = async (path) => {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`${API}${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'portfolio-sync',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.headers.get('x-ratelimit-remaining') === '0' && !response.ok) {
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
    throw new Error(`rate limit reached until ${new Date(reset).toISOString()}`);
  }
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
};

const listRepositories = async () => {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = await request(`/users/${githubUser}/repos?type=owner&per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error('unexpected answer for the repository list');
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all.filter(({ private: hidden, fork, size }) => !hidden && !fork && size > 0);
};

const describe = async ({ name, pushed_at: pushed }) => {
  const languages = await request(`/repos/${githubUser}/${encodeURIComponent(name)}/languages`);
  const entries = Object.entries(languages).filter(([, bytes]) => Number.isFinite(bytes));
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  return [
    name,
    {
      updated: new Date(pushed).toISOString().slice(0, 10),
      languages: entries
        .sort(([, a], [, b]) => b - a)
        .map(([language, bytes]) => ({ name: language, share: Math.round((bytes / total) * 100) }))
        .filter(({ share }) => share > 0),
    },
  ];
};

const sync = async () => {
  const repositories = await listRepositories();
  if (repositories.length === 0) throw new Error('the repository list is empty');
  const described = await Promise.all(repositories.map(describe));
  const snapshot = Object.fromEntries(described.sort(([a], [b]) => a.localeCompare(b)));
  const next = `${JSON.stringify(snapshot, null, 2)}\n`;
  const current = await readFile(SNAPSHOT, 'utf8').catch(() => '');
  if (next !== current) await writeFile(SNAPSHOT, next);
  console.log(`${described.length} public repositories read, ${next === current ? 'nothing new' : 'snapshot updated'}.`);

  const shown = new Set(projects.map(({ repository }) => repository));
  Object.keys(snapshot)
    .filter((name) => !shown.has(name) && !skippedRepositories.includes(name))
    .forEach((name) => notice(`${name} is public but not in src/data/projects.js yet.`));
  [...shown]
    .filter((name) => !Object.hasOwn(snapshot, name))
    .forEach((name) => notice(`${name} is not public any more, its links are hidden.`));
};

try {
  await sync();
} catch (error) {
  notice(`GitHub could not be read (${error.message}). The last snapshot is used.`);
}
