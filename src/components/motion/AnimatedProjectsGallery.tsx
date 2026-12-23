import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import projectsStyles from '../../styles/Projects.module.css';
import extraStyles from '../../styles/MotionExtras.module.css';
import {
  SpotlightProjectCard,
  type ProjectCardItem,
} from './AnimatedShowcase';

interface AnimatedProjectsGalleryProps {
  projects: ProjectCardItem[];
  allTags: string[];
  allYears: number[];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function AnimatedProjectsGallery({
  projects,
  allTags,
  allYears,
}: AnimatedProjectsGalleryProps) {
  const [activeTag, setActiveTag] = useState<string>('all');
  const [activeYear, setActiveYear] = useState<string>('all');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialTag = params.get('tag');
    if (initialTag && allTags.includes(initialTag)) {
      setActiveTag(initialTag);
    }
  }, [allTags]);

  const selectTag = (tag: string) => {
    setActiveTag(tag);
    const url = new URL(window.location.href);
    if (tag === 'all') url.searchParams.delete('tag');
    else url.searchParams.set('tag', tag);
    window.history.replaceState({}, '', url);
  };

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesTag = activeTag === 'all' || p.tags.includes(activeTag);
      const matchesYear =
        activeYear === 'all' || String(p.year) === activeYear;
      return matchesTag && matchesYear;
    });
  }, [projects, activeTag, activeYear]);

  const filterChoices = ['all', ...allTags];

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={projectsStyles.controls}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
      >
        <div
          className={projectsStyles.filterGroup}
          role="group"
          aria-label="Filter projects by category"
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
                  isSelected ? extraStyles.filterBtnActive : ''
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeFilterPill"
                    className={extraStyles.filterPillBg}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                {tag === 'all' ? 'All' : tag}
              </button>
            );
          })}
        </div>

        <div className={projectsStyles.metaControls}>
          <label htmlFor="project-year-filter" className="sr-only">
            Filter by year
          </label>
          <select
            id="project-year-filter"
            className={projectsStyles.yearSelect}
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

          <AnimatePresence mode="wait">
            <motion.span
              key={filtered.length}
              className={projectsStyles.countLabel}
              aria-live="polite"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
            >
              {filtered.length}{' '}
              {filtered.length === 1 ? 'project' : 'projects'}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.div layout className={projectsStyles.projectsGrid}>
        <AnimatePresence mode="popLayout">
          {filtered.map((project, idx) => (
            <motion.div
              key={project.slug}
              layout
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{
                layout: { type: 'spring', stiffness: 300, damping: 28 },
                opacity: { duration: 0.35, ease: EASE },
                y: { duration: 0.45, delay: Math.min(idx * 0.04, 0.25), ease: EASE },
              }}
            >
              <SpotlightProjectCard item={project} priority={idx < 3} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {filtered.length === 0 && (
          <motion.div
            className={projectsStyles.emptyState}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            No projects match this filter combination. Try selecting a different
            category or year.
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
