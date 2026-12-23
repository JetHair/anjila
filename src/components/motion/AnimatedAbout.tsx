import { MotionConfig, motion } from 'framer-motion';
import styles from '../../styles/About.module.css';
import extraStyles from '../../styles/MotionExtras.module.css';

interface LinkItem {
  label: string;
  url: string;
  handle?: string;
}

interface AnimatedAboutProps {
  siteTitle: string;
  heading: string;
  tagline: string;
  location: string;
  email: string;
  portraitSrc: string;
  paragraphs: string[];
  disciplines: string[];
  tools: string[];
  links: LinkItem[];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function AnimatedAbout({
  siteTitle,
  heading,
  tagline,
  location,
  email,
  portraitSrc,
  paragraphs,
  disciplines,
  tools,
  links,
}: AnimatedAboutProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.aboutSection}>
        <motion.header
          className={styles.header}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: EASE }}
        >
          <p className={styles.eyebrow}>{location || 'Architect & Designer'}</p>
          <h1 className={styles.aboutTitle}>{heading}</h1>
          <motion.div
            className={extraStyles.hairline}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
            aria-hidden="true"
          />
          {tagline && <p className={styles.tagline}>{tagline}</p>}
        </motion.header>

        <div
          className={`${styles.introGrid} ${
            portraitSrc ? styles.introGridWithPhoto : ''
          }`}
        >
          {portraitSrc && (
            <motion.div
              className={styles.portraitWrap}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.15, ease: EASE }}
            >
              <img
                src={portraitSrc}
                alt={siteTitle}
                className={styles.aboutImage}
              />
            </motion.div>
          )}

          {paragraphs.length > 0 && (
            <div className={styles.aboutContent}>
              {paragraphs.map((para, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.18 + idx * 0.1,
                    ease: EASE,
                  }}
                >
                  {para}
                </motion.p>
              ))}
            </div>
          )}
        </div>

        {(disciplines.length > 0 || tools.length > 0) && (
          <div className={styles.detailsGrid}>
            {disciplines.length > 0 && (
              <motion.div
                className={styles.panel}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: EASE }}
              >
                <h2 className={styles.panelTitle}>Focus & Disciplines</h2>
                <ul className={styles.bulletList}>
                  {disciplines.map((item, idx) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      whileHover={{ x: 4 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.05,
                        ease: EASE,
                      }}
                    >
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}

            {tools.length > 0 && (
              <motion.div
                className={styles.panel}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
              >
                <h2 className={styles.panelTitle}>Design Tools</h2>
                <div className={styles.chipList}>
                  {tools.map((tool, idx) => (
                    <motion.span
                      key={tool}
                      className={styles.chip}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      whileHover={{ y: -3, scale: 1.04 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 22,
                        delay: idx * 0.04,
                      }}
                    >
                      {tool}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}

        <motion.div
          className={styles.contactCard}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: EASE }}
        >
          <div>
            <h2 className={styles.contactHeading}>Inquiries & Collaboration</h2>
            <p className={styles.contactText}>
              Available for residential architecture, interior design
              commissions, and creative collaborations
              {location ? ` based in ${location}` : ''}.
            </p>
            {email && (
              <motion.a
                href={`mailto:${email}`}
                className={styles.emailBtn}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              >
                {email} <span aria-hidden="true">→</span>
              </motion.a>
            )}
          </div>

          {links.length > 0 && (
            <div className={styles.linksList}>
              {links.map((link, idx) => (
                <motion.a
                  key={`${link.label}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkCard}
                  initial={{ opacity: 0, x: 14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ x: 6, scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{
                    type: 'spring',
                    stiffness: 360,
                    damping: 24,
                    delay: idx * 0.06,
                  }}
                >
                  <span className={styles.linkLabel}>{link.label}</span>
                  <span className={styles.linkHandle}>
                    {link.handle || link.url} ↗
                  </span>
                </motion.a>
              ))}
            </div>
          )}
        </motion.div>
      </section>
    </MotionConfig>
  );
}
