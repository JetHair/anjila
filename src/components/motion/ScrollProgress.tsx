import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from 'framer-motion';
import styles from '../../styles/MotionExtras.module.css';

export default function ScrollProgress() {
  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setShowTop(latest > 420);
    });
  }, [scrollY]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.progressTrack} aria-hidden="true">
        <motion.div className={styles.progressBar} style={{ scaleX }} />
      </div>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            className={styles.backToTop}
            aria-label="Back to top"
            initial={{ opacity: 0, y: 16, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.85 }}
            whileHover={{ y: -3, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            ↑
          </motion.button>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
