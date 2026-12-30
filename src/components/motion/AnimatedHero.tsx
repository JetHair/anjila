import { useRef, type MouseEvent } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "framer-motion";
import homeStyles from "../../styles/Home.module.css";
import extraStyles from "../../styles/MotionExtras.module.css";

interface AnimatedHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  bgUrl: string;
  projectsHref: string;
  aboutHref: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function AnimatedHero({
  eyebrow,
  title,
  subtitle,
  bgUrl,
  projectsHref,
  aboutHref,
}: AnimatedHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  const words = title.trim().split(/\s+/);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    el.dataset.cursorActive = "true";
  };

  const handleMouseLeave = () => {
    const el = heroRef.current;
    if (!el) return;
    el.dataset.cursorActive = "false";
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={heroRef}
        className={homeStyles.hero}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <motion.div
          className={homeStyles.heroBackground}
          style={{
            backgroundImage: `url('${bgUrl}')`,
            y: bgY,
            scale: bgScale,
          }}
          initial={{ scale: 1.09, opacity: 0.82 }}
          animate={{ scale: 1.03, opacity: 1 }}
          transition={{ duration: 1.35, ease: EASE }}
          aria-hidden="true"
        />
        <div className={homeStyles.heroColorMask} aria-hidden="true">
          <motion.div
            className={homeStyles.heroBackgroundColor}
            style={{
              backgroundImage: `url('${bgUrl}')`,
              y: bgY,
              scale: bgScale,
            }}
            initial={{ scale: 1.09 }}
            animate={{ scale: 1.03 }}
            transition={{ duration: 1.35, ease: EASE }}
          />
        </div>
        <div className={homeStyles.heroScrim} aria-hidden="true" />

        <motion.div
          className={homeStyles.contentWrapper}
          style={{ y: contentY, opacity: contentOpacity }}
        >
          <motion.p
            className={homeStyles.eyebrow}
            initial={{ opacity: 0, y: 14, letterSpacing: "0.32em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.24em" }}
            transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
          >
            {eyebrow}
          </motion.p>

          <h1 className={homeStyles.heroTitle}>
            {words.map((word, idx) => (
              <span key={`${word}-${idx}`} className={extraStyles.wordWrap}>
                <motion.span
                  className={extraStyles.wordInner}
                  initial={{ y: "108%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.18 + idx * 0.09,
                    ease: EASE,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className={homeStyles.heroSubtitle}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
          >
            {subtitle}
          </motion.p>

          <motion.div
            className={homeStyles.ctaGroup}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.58, ease: EASE }}
          >
            <motion.a
              href={projectsHref}
              className={homeStyles.ctaPrimary}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
            >
              Explore Projects <span aria-hidden="true">→</span>
            </motion.a>
            <motion.a
              href={aboutHref}
              className={homeStyles.ctaSecondary}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
            >
              About the Practice
            </motion.a>
          </motion.div>
        </motion.div>

        <motion.div
          className={extraStyles.scrollCue}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.95 }}
          aria-hidden="true"
        >
          <span>Scroll</span>
          <div className={extraStyles.scrollLineWrap}>
            <motion.div
              className={extraStyles.scrollLine}
              animate={{ y: ["-100%", "200%"] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
