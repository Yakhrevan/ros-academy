import { useCallback, useEffect, useState } from 'react';
import { routeFromHash, routeToHash } from './routes';
import type { AcademyRoute } from './routes';

export function useAcademyNavigation() {
  const [route, setRoute] = useState<AcademyRoute>(() => routeFromHash(window.location.hash));

  useEffect(() => {
    const sync = () => {
      const next = routeFromHash(window.location.hash);
      setRoute((current) => routeToHash(current) === routeToHash(next) ? current : next);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const navigate = useCallback((next: AcademyRoute) => {
    const hash = routeToHash(next);
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(routeFromHash(hash));
  }, []);

  return { route, navigate };
}
