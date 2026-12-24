'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react'
import MaskReveal from '@/components/motion/MaskReveal'
import HeatField from '@/components/ui/HeatField'
import { categoryLabels } from '@/data'
import { ease } from '@/lib/motion'
import { demoUrl, splitTitle } from '@/lib/projects'
import type { Project } from '@/types'

type FilterMode = 'featured' | 'all'

export default function ProjectsExhibition({ items }: { items: Project[] }) {
  const featured = items.filter((p) => p.featured)
  const hasAdditional = featured.length > 0 && featured.length < items.length
  const [filter, setFilter] = useState<FilterMode>(hasAdditional ? 'featured' : 'all')

  const visibleProjects = filter === 'featured' && featured.length > 0 ? featured : items
  const [activeId, setActiveId] = useState<string>(visibleProjects[0]?.id ?? '')
  const reduced = useReducedMotion()

  const activeProject =
    visibleProjects.find((p) => p.id === activeId) ?? visibleProjects[0] ?? null

  const handleFilterChange = (next: FilterMode) => {
    setFilter(next)
    const nextList = next === 'featured' && featured.length > 0 ? featured : items
    if (!nextList.some((p) => p.id === activeId) && nextList[0]) {
      setActiveId(nextList[0].id)
    }
  }

  if (!activeProject) return null

  const activeSplit = splitTitle(activeProject.title)
  const activeDemo = demoUrl(activeProject)

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative mt-section scroll-mt-[4.5rem] overflow-hidden bg-bone text-ink"
    >
      {/* Quiet emerald/copper top horizon wash matching Footer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(58% 48% at 15% 0%, rgb(var(--signal) / 0.24) 0%, transparent 72%), radial-gradient(45% 45% at 88% 0%, rgb(var(--tertiary) / 0.14) 0%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-page px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        {/* Top exhibition header */}
        <div className="flex flex-col gap-5 border-b border-ink/15 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-body text-small italic text-heat-5">
              Selected Engineering Work
            </p>
            <MaskReveal
              as="h2"
              id="projects-title"
              className="mt-1.5 font-display text-title font-semibold stretch-condensed text-ink"
            >
              Featured projects
            </MaskReveal>
            <p className="mt-3 max-w-[54ch] font-body text-small text-ink/75">
              Agentic and retrieval systems, computer vision with explainability, and applied NLP —
              each built end to end.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasAdditional && (
              <div
                role="tablist"
                aria-label="Filter projects"
                className="inline-flex rounded-[6px] border border-ink/15 bg-ink/[0.05] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'featured'}
                  onClick={() => handleFilterChange('featured')}
                  className={`min-h-[36px] cursor-pointer rounded-[4px] px-3.5 py-1.5 font-display text-xs font-semibold transition-colors duration-200 ${
                    filter === 'featured'
                      ? 'bg-signal text-white'
                      : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  Featured ({featured.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'all'}
                  onClick={() => handleFilterChange('all')}
                  className={`min-h-[36px] cursor-pointer rounded-[4px] px-3.5 py-1.5 font-display text-xs font-semibold transition-colors duration-200 ${
                    filter === 'all'
                      ? 'bg-signal text-white'
                      : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  All ({items.length})
                </button>
              </div>
            )}
            <span className="hidden font-mono text-xs text-ink/55 lg:inline">
              Hover or select to inspect
            </span>
          </div>
        </div>

        {/* 12-column interactive exhibition stage */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 cols: Numbered interactive project rows */}
          <div className="divide-y divide-ink/15 border-b border-ink/15 lg:col-span-7">
            {visibleProjects.map((project, idx) => {
              const { name, subtitle } = splitTitle(project.title)
              const isActive = project.id === activeProject.id
              const num = String(idx + 1).padStart(2, '0')
              const demo = demoUrl(project)

              const renderRowInner = (asHeading: boolean) => (
                <>
                  {/* Active vertical emerald indicator bar */}
                  <span
                    aria-hidden
                    className={`absolute inset-y-2 left-0 w-[3px] rounded-full transition-opacity duration-200 ${
                      isActive ? 'bg-heat-2 opacity-100' : 'bg-heat-2 opacity-0'
                    }`}
                  />

                  <span className="flex min-w-0 items-baseline gap-4">
                    <span
                      className={`shrink-0 font-mono text-xs tabular transition-colors ${
                        isActive ? 'text-heat-2' : 'text-ink/45'
                      }`}
                    >
                      {num}
                    </span>
                    <span className="min-w-0">
                      {asHeading ? (
                        <h3
                          className={`font-display text-heading font-semibold stretch-condensed transition-colors duration-200 ${
                            isActive ? 'text-heat-2' : 'text-ink group-hover:text-heat-2'
                          }`}
                        >
                          {name}
                        </h3>
                      ) : (
                        <span
                          className={`block font-display text-heading font-semibold stretch-condensed transition-colors duration-200 ${
                            isActive ? 'text-heat-2' : 'text-ink group-hover:text-heat-2'
                          }`}
                        >
                          {name}
                        </span>
                      )}
                      {subtitle && (
                        <span className="mt-0.5 block truncate font-body text-small text-ink/60">
                          {subtitle}
                        </span>
                      )}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-3">
                    <span className="hidden rounded border border-ink/15 px-2.5 py-1 font-mono text-[11px] text-ink/70 sm:inline-block">
                      {categoryLabels[project.category]}
                    </span>
                    <ArrowUpRight
                      size={18}
                      aria-hidden
                      className={`transition-transform duration-200 ${
                        isActive
                          ? 'translate-x-0.5 -translate-y-0.5 text-heat-2'
                          : 'text-ink/45 group-hover:text-heat-2'
                      }`}
                    />
                  </span>
                </>
              )

              const rowClass = `group relative w-full cursor-pointer items-center justify-between gap-4 py-5 pl-4 pr-3 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heat-2 ${
                isActive
                  ? 'bg-ink/[0.06] text-ink'
                  : 'text-ink/75 hover:bg-ink/[0.03] hover:text-ink'
              }`

              return (
                <div key={project.id} className="relative">
                  {/* Desktop (lg+): hover/focus updates preview; click opens full case study */}
                  <Link
                    href={`/projects/${project.id}`}
                    onMouseEnter={() => setActiveId(project.id)}
                    onFocus={() => setActiveId(project.id)}
                    className={`hidden lg:flex ${rowClass}`}
                  >
                    {renderRowInner(true)}
                  </Link>

                  {/* Mobile / Tablet (<lg): click expands inline preview */}
                  <button
                    type="button"
                    onClick={() => setActiveId(project.id)}
                    aria-expanded={isActive}
                    className={`flex lg:hidden ${rowClass}`}
                  >
                    {renderRowInner(false)}
                  </button>

                  {/* Mobile / Tablet inline detail expansion (<lg) */}
                  {isActive && (
                    <div className="border-t border-ink/10 bg-ink/[0.04] px-4 pb-5 pt-4 lg:hidden">
                      <p className="font-body text-small leading-relaxed text-ink/80">
                        {project.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.tech.slice(0, 6).map((t) => (
                          <span
                            key={t}
                            className="rounded border border-ink/15 bg-ink/[0.05] px-2 py-0.5 font-mono text-[11px] text-heat-5"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <Link
                          href={`/projects/${project.id}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] bg-signal px-4 py-2 font-display text-xs font-semibold text-white transition-colors hover:bg-heat-2 hover:text-bone"
                        >
                          <span>Read case study</span>
                          <ArrowUpRight size={14} aria-hidden />
                        </Link>
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 font-display text-xs font-medium text-ink/75 hover:text-heat-2"
                          >
                            <Github size={14} aria-hidden />
                            <span>GitHub</span>
                          </a>
                        )}
                        {demo && (
                          <a
                            href={demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 font-display text-xs font-medium text-ink/75 hover:text-heat-2"
                          >
                            <ExternalLink size={14} aria-hidden />
                            <span>Live demo</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Right 5 cols (Desktop): Sticky Live Exhibition Preview Card */}
          <div className="hidden lg:sticky lg:top-28 lg:col-span-5 lg:block lg:self-start">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={activeProject.id}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: ease.out }}
                className="flex flex-col overflow-hidden rounded-[8px] border border-ink/15 bg-ink/[0.045]"
              >
                {/* Generative saliency accent strip */}
                <div className="relative h-28 w-full overflow-hidden border-b border-ink/15">
                  <HeatField seed={activeProject.id} className="h-full w-full opacity-90" />
                  <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
                    <span className="rounded bg-bone/85 px-2.5 py-1 font-mono text-[11px] font-semibold text-heat-2 backdrop-blur-sm">
                      {categoryLabels[activeProject.category]}
                    </span>
                    {activeProject.status && (
                      <span className="rounded bg-bone/85 px-2.5 py-1 font-mono text-[11px] text-heat-5 backdrop-blur-sm">
                        {activeProject.status}
                      </span>
                    )}
                  </div>
                </div>

                {/* Preview Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-heading font-semibold stretch-condensed text-ink">
                      {activeSplit.name}
                    </h3>
                    {activeSplit.subtitle && (
                      <p className="mt-1 font-body text-small italic text-heat-5">
                        {activeSplit.subtitle}
                      </p>
                    )}

                    <p className="mt-4 font-body text-small leading-relaxed text-ink/80">
                      {activeProject.description}
                    </p>

                    {activeProject.features.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-xs text-ink/75">
                        {activeProject.features.slice(0, 3).map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span
                              aria-hidden
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-heat-2"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Stack badges */}
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {activeProject.tech.slice(0, 8).map((t) => (
                        <span
                          key={t}
                          className="rounded border border-ink/15 bg-ink/[0.04] px-2.5 py-1 font-mono text-[11px] text-heat-5"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Preview Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-5">
                    <Link
                      href={`/projects/${activeProject.id}`}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-[4px] bg-signal px-4 py-2 font-display text-small font-semibold text-white transition-colors duration-200 hover:bg-heat-2 hover:text-bone"
                    >
                      <span>Case study</span>
                      <ArrowUpRight size={16} aria-hidden />
                    </Link>

                    <div className="flex items-center gap-4">
                      {activeProject.github && (
                        <a
                          href={activeProject.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 font-display text-small text-ink/75 transition-colors hover:text-heat-2"
                        >
                          <Github size={15} aria-hidden />
                          <span>GitHub</span>
                          <span className="sr-only">
                            {' '}
                            repository for {activeProject.title} (opens in a new tab)
                          </span>
                        </a>
                      )}
                      {activeDemo && (
                        <a
                          href={activeDemo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 font-display text-small text-ink/75 transition-colors hover:text-heat-2"
                        >
                          <ExternalLink size={15} aria-hidden />
                          <span>Demo</span>
                          <span className="sr-only">
                            {' '}
                            for {activeProject.title} (opens in a new tab)
                          </span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
