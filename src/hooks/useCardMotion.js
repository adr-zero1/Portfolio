import { useCallback, useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/env';

const TIMING = { duration: 420, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' };
const ENTER = { opacity: 0, transform: 'translateY(24px) scale(0.97)' };
const REST = { opacity: 1, transform: 'none' };

const positionsIn = (list) => {
  const origin = list.getBoundingClientRect();
  return new Map(
    [...list.children].map((card) => {
      const { left, top } = card.getBoundingClientRect();
      return [card.dataset.id, { x: left - origin.left, y: top - origin.top }];
    }),
  );
};

export const useCardMotion = (key) => {
  const list = useRef(null);
  const before = useRef(null);

  const remember = useCallback(() => {
    before.current = prefersReducedMotion() ? null : positionsIn(list.current);
  }, []);

  useLayoutEffect(() => {
    const from = before.current;
    if (!from) return;
    before.current = null;
    const cards = [...list.current.children];
    cards.forEach((card) => card.getAnimations().forEach((animation) => animation.cancel()));
    const to = positionsIn(list.current);
    cards.forEach((card) => {
      const old = from.get(card.dataset.id);
      const now = to.get(card.dataset.id);
      if (old && old.x === now.x && old.y === now.y) return;
      const start = old
        ? { opacity: 1, transform: `translate(${old.x - now.x}px, ${old.y - now.y}px)` }
        : ENTER;
      card.animate([start, REST], TIMING);
    });
  }, [key]);

  return { list, remember };
};
