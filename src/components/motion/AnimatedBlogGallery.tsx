import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import blogStyles from "../../styles/Blog.module.css";
import extraStyles from "../../styles/MotionExtras.module.css";
import { SpotlightBlogCard, type BlogCardItem } from "./AnimatedShowcase";

interface AnimatedBlogGalleryProps {
  posts: BlogCardItem[];
  allTags: string[];
  allYears: number[];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function AnimatedBlogGallery({
  posts,
  allTags,
  allYears,
}: AnimatedBlogGalleryProps) {
  const [activeTag, setActiveTag] = useState<string>("all");
  const [activeYear, setActiveYear] = useState<string>("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialTag = params.get("tag");
    if (initialTag && allTags.includes(initialTag)) {
      setActiveTag(initialTag);
    }
  }, [allTags]);

  const selectTag = (tag: string) => {
    setActiveTag(tag);
    const url = new URL(window.location.href);
    if (tag === "all") url.searchParams.delete("tag");
    else url.searchParams.set("tag", tag);
    window.history.replaceState({}, "", url);
  };

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const matchesTag = activeTag === "all" || p.tags.includes(activeTag);
      const matchesYear = activeYear === "all" || String(p.year) === activeYear;
      return matchesTag && matchesYear;
    });
  }, [posts, activeTag, activeYear]);

  const filterChoices = ["all", ...allTags];

  if (posts.length === 0) {
    return (
      <div className={blogStyles.emptyState}>
        New essays and studio notes are coming soon.
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={blogStyles.controls}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
      >
        <div
          className={blogStyles.filterGroup}
          role="group"
          aria-label="Filter posts by topic"
        >
          {filterChoices.map((tag) => {
            const isSelected = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                data-filter-tag={tag}
                aria-pressed={isSelected}
                onClick={() => selectTag(tag)}
                className={`${extraStyles.filterBtnMotion} ${
                  isSelected ? extraStyles.filterBtnActive : ""
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeBlogFilterPill"
                    className={extraStyles.filterPillBg}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                {tag === "all" ? "All" : tag}
              </button>
            );
          })}
        </div>

        <div className={blogStyles.metaControls}>
          {allYears.length > 1 && (
            <>
              <label htmlFor="blog-year-filter" className="sr-only">
                Filter by year
              </label>
              <select
                id="blog-year-filter"
                className={blogStyles.yearSelect}
                value={activeYear}
                onChange={(e) => setActiveYear(e.target.value)}
              >
                <option value="all">All Years</option>
                {allYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr}
                  </option>
                ))}
              </select>
            </>
          )}

          <AnimatePresence mode="wait">
            <motion.span
              key={filtered.length}
              className={blogStyles.countLabel}
              aria-live="polite"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
            >
              {filtered.length} {filtered.length === 1 ? "post" : "posts"}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.div layout className={blogStyles.blogGrid}>
        <AnimatePresence mode="popLayout">
          {filtered.map((post, idx) => (
            <motion.div
              key={post.slug}
              layout
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{
                layout: { type: "spring", stiffness: 300, damping: 28 },
                opacity: { duration: 0.35, ease: EASE },
                y: {
                  duration: 0.45,
                  delay: Math.min(idx * 0.04, 0.25),
                  ease: EASE,
                },
              }}
            >
              <SpotlightBlogCard item={post} priority={idx < 3} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {filtered.length === 0 && (
          <motion.div
            className={blogStyles.emptyState}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            No posts match this filter combination. Try selecting a different
            topic or year.
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
