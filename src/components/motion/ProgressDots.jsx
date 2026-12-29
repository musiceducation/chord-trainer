import { motion } from 'motion/react';
import { easeOutSoft } from '../../lib/motionEase.js';

export function ProgressDots({ total, filled, success = false, tone = 'identify' }) {
  const fill = success
    ? 'linear-gradient(90deg, #7ADCC8, #4FB8A0)'
    : tone === 'ear'
      ? 'linear-gradient(90deg, #7ADCC8, #4FB8A0)'
      : 'linear-gradient(90deg, #7AA2F7, #BB9AF7)';
  const glow = tone === 'ear' || success
    ? '0 0 12px rgba(122,220,200,0.5)'
    : '0 0 12px rgba(122,162,247,0.5)';

  return (
    <div className="mt-5 flex items-center gap-2.5">
      {[...Array(total)].map((_, i) => {
        const on = i < filled;
        return (
          <motion.div
            key={i}
            className="rounded-full progress-dot"
            initial={false}
            animate={{ width: on ? 28 : 8 }}
            transition={{ duration: 0.45, ease: easeOutSoft }}
            style={{
              background: on ? fill : 'rgba(255,255,255,0.08)',
              boxShadow: on ? glow : 'none',
            }}
          />
        );
      })}
    </div>
  );
}
