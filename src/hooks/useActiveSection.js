import { useEffect, useState } from 'react';

export const useActiveSection = (ids) => {
  const [active, setActive] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          setActive((current) => {
            if (isIntersecting) return target.id;
            return current === target.id ? '' : current;
          });
        });
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    ids.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [ids]);

  return active;
};
