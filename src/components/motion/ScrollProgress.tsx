import { useEffect, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import styles from "../../styles/MotionExtras.module.css";

interface ScrollProgressProps {
  hideUntilScroll?: boolean;
}

export default function ScrollProgress({
  hideUntilScroll = false,
}: ScrollProgressProps) {
  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [showTop, setShowTop] = useState(false);
  const [showTrack, setShowTrack] = useState(!hideUntilScroll);

  useEffect(() => {
    const update = (latest: number) => {
      setShowTop(latest > 420);
      if (hideUntilScroll) {
        setShowTrack(latest > 80);
      }
    };
    update(scrollY.get());
    return scrollY.on("change", update);
  }, [scrollY, hideUntilScroll]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={styles.progressTrack}
        style={{
          opacity: showTrack ? 1 : 0,
          transition: "opacity 0.25s ease",
        }}
        aria-hidden="true"
      >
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
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            ↑
          </motion.button>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
