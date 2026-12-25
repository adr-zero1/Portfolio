export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const externalLink = { target: '_blank', rel: 'noopener noreferrer' };
