import type { MouseEvent } from "react";
import { useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import homeStyles from "../../styles/Home.module.css";
import projectCardStyles from "../../styles/ProjectCard.module.css";
import artworkCardStyles from "../../styles/ArtworkCard.module.css";
import blogCardStyles from "../../styles/BlogCard.module.css";
import extraStyles from "../../styles/MotionExtras.module.css";
import type { BlogCardItem } from "../../data/blog";

export type { BlogCardItem };

export interface ProjectCardItem {
  slug: string;
  href: string;
  title: string;
  description: string;
  year: number;
  formattedDate: string;
  tags: string[];
  imageSrc: string;
  width?: number;
  height?: number;
}

export interface ArtworkCardItem {
  slug: string;
  href: string;
  title: string;
  year: number;
  formattedDate: string;
  tags: string[];
  imageSrc: string;
  width?: number;
  height?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SpotlightProjectCard({
  item,
  priority = false,
}: {
  item: ProjectCardItem;
  priority?: boolean;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.div
      className={extraStyles.cardMotionWrap}
      onMouseMove={onMove}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <div
        className={extraStyles.cardSpotlight}
        style={{
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(112, 87, 63, 0.11), transparent 65%)`,
        }}
        aria-hidden="true"
      />
      <a href={item.href} className={homeStyles.cardLink}>
        <article className={projectCardStyles.card}>
          <div className={projectCardStyles.imageContainer}>
            <img
              src={item.imageSrc}
              alt={item.title}
              className={projectCardStyles.image}
              width={item.width}
              height={item.height}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
            />
            <span className={projectCardStyles.yearBadge}>
              {item.formattedDate}
            </span>
          </div>
          <div className={projectCardStyles.info}>
            <h3 className={projectCardStyles.title}>{item.title}</h3>
            {item.description && (
              <p className={projectCardStyles.description}>
                {item.description}
              </p>
            )}
            {item.tags.length > 0 && (
              <div className={projectCardStyles.tagRow}>
                {item.tags.map((tag) => (
                  <span key={tag} className={projectCardStyles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>
      </a>
    </motion.div>
  );
}

export function SpotlightArtworkCard({ item }: { item: ArtworkCardItem }) {
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.div
      className={extraStyles.cardMotionWrap}
      onMouseMove={onMove}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <div
        className={extraStyles.cardSpotlight}
        style={{
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(112, 87, 63, 0.11), transparent 65%)`,
        }}
        aria-hidden="true"
      />
      <a href={item.href} className={artworkCardStyles.cardLink}>
        <article className={artworkCardStyles.card}>
          <div className={artworkCardStyles.imageContainer}>
            <img
              src={item.imageSrc}
              alt={item.title}
              className={artworkCardStyles.image}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className={artworkCardStyles.overlay}>
            <h3 className={artworkCardStyles.title}>{item.title}</h3>
            <p className={artworkCardStyles.meta}>
              {item.formattedDate}
              {item.tags.length > 0 ? ` • ${item.tags.join(" / ")}` : ""}
            </p>
          </div>
        </article>
      </a>
    </motion.div>
  );
}

export function SpotlightBlogCard({
  item,
  priority = false,
}: {
  item: BlogCardItem;
  priority?: boolean;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.div
      className={extraStyles.cardMotionWrap}
      onMouseMove={onMove}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <div
        className={extraStyles.cardSpotlight}
        style={{
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(112, 87, 63, 0.11), transparent 65%)`,
        }}
        aria-hidden="true"
      />
      <a href={item.href} className={homeStyles.cardLink}>
        <article className={blogCardStyles.card}>
          {item.imageSrc && (
            <div className={blogCardStyles.imageContainer}>
              <img
                src={item.imageSrc}
                alt={item.title}
                className={blogCardStyles.image}
                width={item.width}
                height={item.height}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
              />
            </div>
          )}
          <div className={blogCardStyles.info}>
            <p className={blogCardStyles.metaRow}>
              <time dateTime={item.publishedAt}>{item.formattedDate}</time>
              <span className={blogCardStyles.metaDot} aria-hidden="true">
                •
              </span>
              <span>{item.readingTime}</span>
            </p>
            <h3 className={blogCardStyles.title}>{item.title}</h3>
            {item.excerpt && (
              <p className={blogCardStyles.excerpt}>{item.excerpt}</p>
            )}
            <div className={blogCardStyles.footer}>
              {item.tags.length > 0 && (
                <div className={blogCardStyles.tagRow}>
                  {item.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className={blogCardStyles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <span className={blogCardStyles.readMore}>
                Read <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>
        </article>
      </a>
    </motion.div>
  );
}

interface HomeShowcaseProps {
  featuredProjects: ProjectCardItem[];
  totalProjectCount: number;
  projectsHref: string;
  artworks: ArtworkCardItem[];
  artworksHref: string;
  blogPosts?: BlogCardItem[];
  totalBlogCount?: number;
  blogHref?: string;
  statement: string;
  aboutHref: string;
}

export function AnimatedHomeShowcase({
  featuredProjects,
  totalProjectCount,
  projectsHref,
  artworks,
  artworksHref,
  blogPosts = [],
  totalBlogCount = 0,
  blogHref = "/blog/",
  statement,
  aboutHref,
}: HomeShowcaseProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        className={homeStyles.section}
        aria-labelledby="selected-works-heading"
      >
        <motion.div
          className={homeStyles.sectionHeader}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div>
            <p className={homeStyles.sectionEyebrow}>Selected Works</p>
            <h2
              id="selected-works-heading"
              className={homeStyles.sectionHeading}
            >
              Featured Projects
            </h2>
          </div>
          <motion.a
            href={projectsHref}
            className={homeStyles.viewAllLink}
            whileHover={{ x: 4 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
          >
            View all {totalProjectCount} projects{" "}
            <span aria-hidden="true">→</span>
          </motion.a>
        </motion.div>

        <div className={homeStyles.featuredGrid}>
          {featuredProjects.map((project, idx) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.7,
                delay: (idx % 2) * 0.12,
                ease: EASE,
              }}
            >
              <SpotlightProjectCard item={project} priority={idx < 2} />
            </motion.div>
          ))}
        </div>
      </section>

      {artworks.length > 0 && (
        <section
          className={homeStyles.artworksBand}
          aria-labelledby="artworks-preview-heading"
        >
          <div className={homeStyles.artworksInner}>
            <motion.div
              className={homeStyles.sectionHeader}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <div>
                <p className={homeStyles.sectionEyebrow}>Studio Studies</p>
                <h2
                  id="artworks-preview-heading"
                  className={homeStyles.sectionHeading}
                >
                  Artworks
                </h2>
              </div>
              <motion.a
                href={artworksHref}
                className={homeStyles.viewAllLink}
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 400, damping: 24 }}
              >
                Explore Artworks <span aria-hidden="true">→</span>
              </motion.a>
            </motion.div>

            <div className={homeStyles.artworksGrid}>
              {artworks.map((artwork, idx) => (
                <motion.div
                  key={artwork.slug}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.7, delay: idx * 0.12, ease: EASE }}
                >
                  <SpotlightArtworkCard item={artwork} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {blogPosts.length > 0 && (
        <section
          className={homeStyles.section}
          aria-labelledby="blog-preview-heading"
        >
          <motion.div
            className={homeStyles.sectionHeader}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div>
              <p className={homeStyles.sectionEyebrow}>Journal & Notes</p>
              <h2
                id="blog-preview-heading"
                className={homeStyles.sectionHeading}
              >
                Latest from the Blog
              </h2>
            </div>
            <motion.a
              href={blogHref}
              className={homeStyles.viewAllLink}
              whileHover={{ x: 4 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
            >
              {totalBlogCount > blogPosts.length
                ? `View all ${totalBlogCount} posts`
                : "Read the Blog"}{" "}
              <span aria-hidden="true">→</span>
            </motion.a>
          </motion.div>

          <div className={homeStyles.blogGrid}>
            {blogPosts.map((post, idx) => (
              <motion.div
                key={post.slug}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.7,
                  delay: (idx % 3) * 0.1,
                  ease: EASE,
                }}
              >
                <SpotlightBlogCard item={post} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <motion.section
        className={homeStyles.statementSection}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <motion.div
          className={extraStyles.hairline}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: EASE }}
          aria-hidden="true"
        />
        <p className={homeStyles.sectionEyebrow}>Philosophy</p>
        <p className={homeStyles.statementText}>{statement}</p>
        <motion.a
          href={aboutHref}
          className={homeStyles.statementCta}
          whileHover={{ y: -3, scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 24 }}
        >
          About & Contact <span aria-hidden="true">→</span>
        </motion.a>
      </motion.section>
    </MotionConfig>
  );
}

export function AnimatedArtworksArchive({
  artworks,
  gridClass,
}: {
  artworks: ArtworkCardItem[];
  gridClass: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={gridClass}>
        {artworks.map((artwork, idx) => (
          <motion.div
            key={artwork.slug}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 + idx * 0.12, ease: EASE }}
          >
            <SpotlightArtworkCard item={artwork} />
          </motion.div>
        ))}
      </div>
    </MotionConfig>
  );
}
