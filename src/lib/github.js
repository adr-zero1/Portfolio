import snapshot from '../data/github.json';
import { githubUser } from '../data/projects';

export const profileUrl = `https://github.com/${githubUser}`;

const month = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const repositoryOf = (name) => {
  if (!Object.hasOwn(snapshot, name)) return null;
  const { updated, languages } = snapshot[name];
  return {
    url: `${profileUrl}/${name}`,
    updated: month.format(new Date(updated)),
    languages: languages.slice(0, 2).filter(({ share }) => share >= 3),
  };
};
