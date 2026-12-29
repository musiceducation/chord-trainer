import { useEffect, useState } from 'react';
import Aurora from './Aurora.jsx';
import { prefersReducedMotion } from '../../lib/reducedMotion.js';

const TAB_STOPS = {
  ear: ['#7ADCC8', '#7AA2F7', '#BB9AF7'],
  listen: ['#7ADCC8', '#7AA2F7', '#BB9AF7'],
  lookup: ['#F0D080', '#7AA2F7', '#BB9AF7'],
  stats: ['#F0D080', '#BB9AF7', '#7AA2F7'],
};

/** React Bits Aurora behind the existing dark shell, in the app palette. */
export function AppAurora({ tab }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(!prefersReducedMotion());
  }, []);

  if (!enabled) return null;

  return (
    <div className="absolute inset-0 pointer-events-none app-aurora" aria-hidden="true">
      <Aurora
        colorStops={TAB_STOPS[tab] || ['#7AA2F7', '#BB9AF7', '#7ADCC8']}
        amplitude={0.65}
        blend={0.42}
        speed={0.35}
        height={0.38}
        glow={0.45}
        brightness={0.72}
        opacity={0.38}
        mouseInteraction={false}
        intro
      />
    </div>
  );
}
