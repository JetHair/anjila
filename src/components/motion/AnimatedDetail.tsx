import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import projectStyles from "../../styles/ProjectDetail.module.css";
import artworkStyles from "../../styles/ArtworkDetail.module.css";
import blogStyles from "../../styles/BlogDetail.module.css";
import extraStyles from "../../styles/MotionExtras.module.css";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface LightboxSlide {
  src: string;
  caption: string;
}

export interface ProjectSectionItem {
  heading: string;
  text: string;
  layout: "full-width" | "text-left" | "text-right";
  imgSrc: string;
  width?: number;
  height?: number;
}

export interface PagerTarget {
  href: string;
  title: string;
}

function MotionLightbox({
  slides,
  activeIndex,
  direction,
  onClose,
  onStep,
}: {
  slides: LightboxSlide[];
  activeIndex: number | null;
  direction: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && slides.length > 1) onStep(-1);
      else if (e.key === "ArrowRight" && slides.length > 1) onStep(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, slides.length, onClose, onStep]);

  const current = activeIndex !== null ? slides[activeIndex] : null;

  return (
    <AnimatePresence>
      {current && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          className={extraStyles.lightboxOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.button
            type="button"
            className={extraStyles.lightboxClose}
            aria-label="Close image viewer"
            onClick={onClose}
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
          >
            ×
          </motion.button>

          {slides.length > 1 && (
            <>
              <motion.button
                type="button"
                className={`${extraStyles.lightboxNav} ${extraStyles.lightboxPrev}`}
                aria-label="Previous image"
                onClick={() => onStep(-1)}
                whileHover={{ scale: 1.08, x: -2 }}
                whileTap={{ scale: 0.92 }}
              >
                ‹
              </motion.button>
              <motion.button
                type="button"
                className={`${extraStyles.lightboxNav} ${extraStyles.lightboxNext}`}
                aria-label="Next image"
                onClick={() => onStep(1)}
                whileHover={{ scale: 1.08, x: 2 }}
                whileTap={{ scale: 0.92 }}
              >
                ›
              </motion.button>
            </>
          )}

          <AnimatePresence mode="wait" custom={direction}>
            <motion.figure
              key={current.src}
              custom={direction}
              className={extraStyles.lightboxFigure}
              initial={{ opacity: 0, x: direction * 48, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -48, scale: 0.95 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <img
                src={current.src}
                alt={current.caption}
                className={extraStyles.lightboxImg}
              />
              <figcaption className={extraStyles.lightboxCaptionBar}>
                <span>{current.caption}</span>
                {slides.length > 1 && (
                  <span className={extraStyles.lightboxCounter}>
                    {activeIndex + 1} / {slides.length}
                  </span>
                )}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface AnimatedProjectDetailProps {
  backHref: string;
  title: string;
  formattedDate: string;
  description: string;
  tags: string[];
  coverSrc: string;
  coverWidth?: number;
  coverHeight?: number;
  sections: ProjectSectionItem[];
  prevProject: PagerTarget | null;
  nextProject: PagerTarget | null;
}

export function AnimatedProjectDetail({
  backHref,
  title,
  formattedDate,
  description,
  tags,
  coverSrc,
  coverWidth,
  coverHeight,
  sections,
  prevProject,
  nextProject,
}: AnimatedProjectDetailProps) {
  const slides: LightboxSlide[] = [];
  if (coverSrc) {
    slides.push({ src: coverSrc, caption: title });
  }
  const sectionSlideIndices = sections.map((sec, idx) => {
    if (!sec.imgSrc) return -1;
    const slideIdx = slides.length;
    slides.push({
      src: sec.imgSrc,
      caption: sec.heading
        ? `${title} — ${sec.heading}`
        : `${title} — View ${idx + 1}`,
    });
    return slideIdx;
  });

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);

  const openSlide = (idx: number) => {
    setDirection(0);
    setLightboxIdx(idx);
  };

  const stepSlide = useCallback(
    (delta: number) => {
      setDirection(delta);
      setLightboxIdx((prev) =>
        prev === null ? null : (prev + delta + slides.length) % slides.length,
      );
    },
    [slides.length],
  );

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);

  const getLayoutClass = (
    layout: string,
    hasImage: boolean,
    hasText: boolean,
  ) => {
    if (!hasImage || !hasText) return projectStyles.fullWidth;
    if (layout === "text-left") return projectStyles.textLeft;
    if (layout === "text-right") return projectStyles.textRight;
    return projectStyles.fullWidth;
  };

  return (
    <MotionConfig reducedMotion="user">
      <article className={projectStyles.detailContainer}>
        <motion.a
          href={backHref}
          className={projectStyles.backLink}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -4 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <span aria-hidden="true">←</span> Back to Projects
        </motion.a>

        <motion.header
          className={projectStyles.header}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
        >
          <h1 className={projectStyles.title}>{title}</h1>
          <div className={projectStyles.metaBar}>
            <span className={projectStyles.metaItem}>
              <span className={projectStyles.metaLabel}>Date</span>
              <span>{formattedDate}</span>
            </span>
            {description && (
              <span className={projectStyles.metaItem}>
                <span className={projectStyles.metaLabel}>
                  Location / Scope
                </span>
                <span>{description}</span>
              </span>
            )}
            {tags.length > 0 && (
              <div className={projectStyles.tagRow}>
                {tags.map((tag) => (
                  <span key={tag} className={projectStyles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.header>

        {coverSrc && (
          <>
            <motion.button
              type="button"
              className={projectStyles.coverButton}
              data-lightbox-trigger
              onClick={() => openSlide(0)}
              aria-label={`View ${title} cover image full screen`}
              initial={{ opacity: 0, y: 24, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ scale: 1.008 }}
              transition={{ duration: 0.8, delay: 0.14, ease: EASE }}
            >
              <img
                src={coverSrc}
                alt={`${title} — cover view`}
                className={projectStyles.coverImage}
                width={coverWidth}
                height={coverHeight}
                fetchPriority="high"
              />
            </motion.button>
            <p className={projectStyles.zoomHint}>
              Click any image to inspect full screen
            </p>
          </>
        )}

        {sections.length > 0 && (
          <div className={projectStyles.sections}>
            {sections.map((section, index) => {
              const hasImage = Boolean(section.imgSrc);
              const hasText = Boolean(
                section.heading?.trim() || section.text?.trim(),
              );
              const layoutClass = getLayoutClass(
                section.layout || "full-width",
                hasImage,
                hasText,
              );
              const caption = section.heading
                ? `${title} — ${section.heading}`
                : `${title} — View ${index + 1}`;
              const slideIdx = sectionSlideIndices[index];

              return (
                <motion.section
                  key={`${section.heading}-${index}`}
                  className={`${projectStyles.section} ${layoutClass}`}
                  initial={{ opacity: 0, y: 34 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.72, ease: EASE }}
                >
                  {hasImage && (
                    <div className={projectStyles.sectionMedia}>
                      <motion.button
                        type="button"
                        className={projectStyles.sectionImageBtn}
                        data-lightbox-trigger
                        onClick={() => openSlide(slideIdx)}
                        aria-label={`Inspect ${caption} full screen`}
                        whileHover={{ y: -4, scale: 1.012 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{
                          type: "spring",
                          stiffness: 320,
                          damping: 24,
                        }}
                      >
                        <img
                          src={section.imgSrc}
                          alt={caption}
                          className={projectStyles.sectionImage}
                          width={section.width}
                          height={section.height}
                          loading="lazy"
                          decoding="async"
                        />
                      </motion.button>
                    </div>
                  )}

                  {hasText && (
                    <div className={projectStyles.sectionBody}>
                      {section.heading && (
                        <h2 className={projectStyles.sectionHeading}>
                          {section.heading}
                        </h2>
                      )}
                      {section.text && (
                        <p className={projectStyles.sectionText}>
                          {section.text}
                        </p>
                      )}
                    </div>
                  )}
                </motion.section>
              );
            })}
          </div>
        )}

        <nav className={projectStyles.pager} aria-label="Project navigation">
          {prevProject ? (
            <motion.a
              href={prevProject.href}
              className={projectStyles.pagerLink}
              whileHover={{ x: -4 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
            >
              <span className={projectStyles.pagerLabel}>
                ← Previous Project
              </span>
              <span className={projectStyles.pagerTitle}>
                {prevProject.title}
              </span>
            </motion.a>
          ) : (
            <div />
          )}

          {nextProject && (
            <motion.a
              href={nextProject.href}
              className={`${projectStyles.pagerLink} ${projectStyles.pagerNext}`}
              whileHover={{ x: 4 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
            >
              <span className={projectStyles.pagerLabel}>Next Project →</span>
              <span className={projectStyles.pagerTitle}>
                {nextProject.title}
              </span>
            </motion.a>
          )}
        </nav>
      </article>

      <MotionLightbox
        slides={slides}
        activeIndex={lightboxIdx}
        direction={direction}
        onClose={closeLightbox}
        onStep={stepSlide}
      />
    </MotionConfig>
  );
}

interface AnimatedArtworkDetailProps {
  backHref: string;
  title: string;
  formattedDate: string;
  tags: string[];
  description: string;
  imageSrc: string;
  width?: number;
  height?: number;
  prevArtwork: PagerTarget | null;
  nextArtwork: PagerTarget | null;
}

export function AnimatedArtworkDetail({
  backHref,
  title,
  formattedDate,
  tags,
  description,
  imageSrc,
  width,
  height,
  prevArtwork,
  nextArtwork,
}: AnimatedArtworkDetailProps) {
  const slides: LightboxSlide[] = imageSrc
    ? [{ src: imageSrc, caption: `${title} — ${formattedDate}` }]
    : [];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const noopStep = useCallback(() => {}, []);

  return (
    <MotionConfig reducedMotion="user">
      <article className={artworkStyles.detailContainer}>
        <motion.a
          href={backHref}
          className={artworkStyles.backLink}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -4 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <span aria-hidden="true">←</span> Back to Artworks
        </motion.a>

        <motion.header
          className={artworkStyles.header}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
        >
          <h1 className={artworkStyles.title}>{title}</h1>
          <p className={artworkStyles.meta}>
            {formattedDate}
            {tags.length > 0 ? ` • ${tags.join(" / ")}` : ""}
          </p>
        </motion.header>

        <motion.button
          type="button"
          className={artworkStyles.imageButton}
          data-lightbox-trigger
          onClick={() => setLightboxIdx(0)}
          aria-label={`View ${title} full screen`}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.78, delay: 0.14, ease: EASE }}
        >
          <img
            src={imageSrc}
            alt={title}
            className={artworkStyles.image}
            width={width}
            height={height}
            fetchPriority="high"
          />
        </motion.button>
        <p className={artworkStyles.zoomHint}>
          Click artwork to inspect full screen
        </p>

        {description && (
          <motion.div
            className={artworkStyles.description}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <p>{description}</p>
          </motion.div>
        )}

        <nav className={artworkStyles.pager} aria-label="Artwork navigation">
          {prevArtwork ? (
            <motion.a
              href={prevArtwork.href}
              className={artworkStyles.pagerLink}
              whileHover={{ x: -4 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
            >
              <span className={artworkStyles.pagerLabel}>
                ← Previous Artwork
              </span>
              <span className={artworkStyles.pagerTitle}>
                {prevArtwork.title}
              </span>
            </motion.a>
          ) : (
            <div />
          )}

          {nextArtwork && (
            <motion.a
              href={nextArtwork.href}
              className={`${artworkStyles.pagerLink} ${artworkStyles.pagerNext}`}
              whileHover={{ x: 4 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
            >
              <span className={artworkStyles.pagerLabel}>Next Artwork →</span>
              <span className={artworkStyles.pagerTitle}>
                {nextArtwork.title}
              </span>
            </motion.a>
          )}
        </nav>
      </article>

      <MotionLightbox
        slides={slides}
        activeIndex={lightboxIdx}
        direction={0}
        onClose={closeLightbox}
        onStep={noopStep}
      />
    </MotionConfig>
  );
}

interface AnimatedBlogDetailProps {
  backHref: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  formattedDate: string;
  readingTime: string;
  tags: string[];
  coverSrc: string;
  coverWidth?: number;
  coverHeight?: number;
  prevPost: PagerTarget | null;
  nextPost: PagerTarget | null;
  children?: ReactNode;
}

export function AnimatedBlogDetail({
  backHref,
  title,
  excerpt,
  publishedAt,
  formattedDate,
  readingTime,
  tags,
  coverSrc,
  coverWidth,
  coverHeight,
  prevPost,
  nextPost,
  children,
}: AnimatedBlogDetailProps) {
  const slides: LightboxSlide[] = coverSrc
    ? [{ src: coverSrc, caption: title }]
    : [];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const noopStep = useCallback(() => {}, []);

  return (
    <MotionConfig reducedMotion="user">
      <article className={blogStyles.detailContainer}>
        <motion.a
          href={backHref}
          className={blogStyles.backLink}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -4 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <span aria-hidden="true">←</span> Back to Blog
        </motion.a>

        <motion.header
          className={blogStyles.header}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
        >
          <div className={blogStyles.metaBar}>
            <time dateTime={publishedAt}>{formattedDate}</time>
            <span className={blogStyles.metaDot} aria-hidden="true">
              •
            </span>
            <span>{readingTime}</span>
          </div>
          <h1 className={blogStyles.title}>{title}</h1>
          {excerpt && <p className={blogStyles.excerpt}>{excerpt}</p>}
          {tags.length > 0 && (
            <div className={blogStyles.tagRow}>
              {tags.map((tag) => (
                <span key={tag} className={blogStyles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </motion.header>

        {coverSrc && (
          <>
            <motion.button
              type="button"
              className={blogStyles.coverButton}
              data-lightbox-trigger
              onClick={() => setLightboxIdx(0)}
              aria-label={`View ${title} cover photo full screen`}
              initial={{ opacity: 0, y: 24, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ scale: 1.008 }}
              transition={{ duration: 0.8, delay: 0.14, ease: EASE }}
            >
              <img
                src={coverSrc}
                alt={title}
                className={blogStyles.coverImage}
                width={coverWidth}
                height={coverHeight}
                fetchPriority="high"
              />
            </motion.button>
            <p className={blogStyles.zoomHint}>
              Click cover photo to inspect full screen
            </p>
          </>
        )}

        <motion.div
          className={blogStyles.prose}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
        >
          {children}
        </motion.div>

        {(prevPost || nextPost) && (
          <nav className={blogStyles.pager} aria-label="Blog post navigation">
            {prevPost ? (
              <motion.a
                href={prevPost.href}
                className={blogStyles.pagerLink}
                whileHover={{ x: -4 }}
                transition={{ type: "spring", stiffness: 360, damping: 26 }}
              >
                <span className={blogStyles.pagerLabel}>← Newer Post</span>
                <span className={blogStyles.pagerTitle}>{prevPost.title}</span>
              </motion.a>
            ) : (
              <div />
            )}

            {nextPost && (
              <motion.a
                href={nextPost.href}
                className={`${blogStyles.pagerLink} ${blogStyles.pagerNext}`}
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 360, damping: 26 }}
              >
                <span className={blogStyles.pagerLabel}>Older Post →</span>
                <span className={blogStyles.pagerTitle}>{nextPost.title}</span>
              </motion.a>
            )}
          </nav>
        )}
      </article>

      <MotionLightbox
        slides={slides}
        activeIndex={lightboxIdx}
        direction={0}
        onClose={closeLightbox}
        onStep={noopStep}
      />
    </MotionConfig>
  );
}
