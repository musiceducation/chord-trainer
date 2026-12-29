import { useRef } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { easeOutSoft } from '../../lib/motionEase.js';

/** Magic UI Blur Fade, adapted to JSX and the app's easing curves. */
export function BlurFade({
  children,
  className,
  duration = 0.4,
  delay = 0,
  offset = 6,
  direction = 'down',
  inView = false,
  inViewMargin = '-50px',
  blur = '6px',
  ...props
}) {
  const ref = useRef(null);
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin });
  const isInView = !inView || inViewResult;
  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
  const hiddenOffset = direction === 'right' || direction === 'down' ? -offset : offset;
  const variants = {
    hidden: {
      [axis]: hiddenOffset,
      opacity: 0,
      filter: `blur(${blur})`,
    },
    visible: {
      [axis]: 0,
      opacity: 1,
      filter: 'blur(0px)',
    },
  };
  const timing = { delay: 0.04 + delay, duration, ease: easeOutSoft };

  return (
    <AnimatePresence>
      <motion.div
        ref={ref}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        exit="hidden"
        variants={variants}
        transition={timing}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
