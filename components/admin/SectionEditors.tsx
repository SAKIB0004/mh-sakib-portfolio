'use client'

import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import type { StorageMode } from '@/lib/content'
import type {
  Achievement,
  Certification,
  Education,
  Experience,
  ExperienceGroup,
  ExperiencePoint,
  InspirationItem,
  PortfolioContent,
  Project,
  Publication,
  SkillGroup,
} from '@/types/content'
import {
  CommaListInput,
  Field,
  ItemCard,
  moveItem,
  SectionHeader,
  SelectInput,
  slugify,
  StringListEditor,
  TextArea,
  TextInput,
  uniqueId,
} from './FieldPrimitives'
import ResumeUploader from './ResumeUploader'

export type SectionId =
  | 'site'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'research'
  | 'education'
  | 'achievements'
  | 'certifications'
  | 'inspirations'
  | 'opportunities'

interface EditorProps {
  content: PortfolioContent
  onChange: (next: PortfolioContent) => void
}

/* ==========================================================================
   1. Site & Hero
   ========================================================================== */
interface SiteHeroEditorProps extends EditorProps {
  mode: StorageMode
  onSessionExpired?: () => void
}

export function SiteHeroEditor({
  content,
  onChange,
  mode,
  onSessionExpired,
}: SiteHeroEditorProps) {
  const { site, hero } = content
  const setSite = (patch: Partial<typeof site>) =>
    onChange({ ...content, site: { ...site, ...patch } })
  const setSocialLabel = (key: keyof typeof site.socialLabels, val: string) =>
    setSite({ socialLabels: { ...site.socialLabels, [key]: val } })
  const setHero = (patch: Partial<typeof hero>) =>
    onChange({ ...content, hero: { ...hero, ...patch } })

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Site, Hero & Contact"
        description="Controls the Hero, D1 Contact CTA & dialog, Resume PDF in public/, and the Deep Pine Ink Footer."
      />

      <div className="rounded-md border border-line bg-ink-raised p-5 space-y-4">
        <h3 className="font-display text-small font-semibold text-bone">Core identity</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <TextInput value={site.name} onChange={(v) => setSite({ name: v })} />
          </Field>
          <Field label="Role / Title">
            <TextInput value={site.title} onChange={(v) => setSite({ title: v })} />
          </Field>
          <Field label="Email">
            <TextInput type="email" value={site.email} onChange={(v) => setSite({ email: v })} />
          </Field>
          <Field label="Location">
            <TextInput value={site.location} onChange={(v) => setSite({ location: v })} />
          </Field>
          <Field label="Site URL" className="sm:col-span-2">
            <TextInput value={site.url} onChange={(v) => setSite({ url: v })} />
          </Field>
        </div>

        <Field label="Hero tagline">
          <TextArea rows={2} value={site.tagline} onChange={(v) => setSite({ tagline: v })} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Availability status badge"
            hint="Shown in D1 Contact pill"
          >
            <TextInput
              value={site.availabilityText}
              onChange={(v) => setSite({ availabilityText: v })}
            />
          </Field>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-small text-bone">
              <input
                type="checkbox"
                checked={site.availableForWork}
                onChange={(e) => setSite({ availableForWork: e.target.checked })}
                className="h-4 w-4 accent-signal"
              />
              <span>Show availability badge in Contact</span>
            </label>
          </div>
        </div>
      </div>

      <ResumeUploader
        resumeUrl={site.resumeUrl}
        onResumeUrlChange={(url) => setSite({ resumeUrl: url })}
        mode={mode}
        onSessionExpired={onSessionExpired}
      />

      <div className="rounded-md border border-line bg-ink-raised p-5 space-y-4">
        <h3 className="font-display text-small font-semibold text-bone">Hero display &amp; stats</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hero CTA label">
            <TextInput value={hero.ctaLabel} onChange={(v) => setHero({ ctaLabel: v })} />
          </Field>
          <Field label="Handle">
            <TextInput value={site.handle} onChange={(v) => setSite({ handle: v })} />
          </Field>
        </div>

        <StringListEditor
          label="Hero Name Lines (stacked display lines)"
          items={hero.nameLines}
          onChange={(nameLines) => setHero({ nameLines })}
          addLabel="Add line"
        />

        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold text-bone">Hero stat facts</span>
            <button
              type="button"
              onClick={() => setHero({ facts: [...hero.facts, { value: '', label: '' }] })}
              className="inline-flex items-center gap-1 rounded px-2 py-1 font-display text-xs font-medium text-signal hover:bg-signal/10"
            >
              <Plus size={13} aria-hidden /> Add stat
            </button>
          </div>
          {hero.facts.map((fact, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
              <TextInput
                placeholder="700+"
                value={fact.value}
                onChange={(v) => {
                  const next = [...hero.facts]
                  next[i] = { ...next[i], value: v }
                  setHero({ facts: next })
                }}
              />
              <TextInput
                placeholder="problems solved"
                value={fact.label}
                onChange={(v) => {
                  const next = [...hero.facts]
                  next[i] = { ...next[i], label: v }
                  setHero({ facts: next })
                }}
              />
              <button
                type="button"
                aria-label="Remove stat"
                onClick={() => setHero({ facts: hero.facts.filter((_, idx) => idx !== i) })}
                className="flex h-10 w-10 items-center justify-center rounded border border-line text-dim hover:text-spidey"
              >
                <Trash2 size={14} aria-hidden />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-md border border-line bg-ink-raised p-5 space-y-4">
        <div>
          <h3 className="font-display text-small font-semibold text-bone">
            Social profiles (Navbar &amp; Pine Ink Footer)
          </h3>
          <p className="mt-0.5 text-xs text-dim">
            Leave any URL blank to hide that profile from the footer and navbar.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="GitHub URL">
            <TextInput value={site.github} onChange={(v) => setSite({ github: v })} />
          </Field>
          <Field label="GitHub display handle">
            <TextInput
              value={site.socialLabels.github}
              onChange={(v) => setSocialLabel('github', v)}
            />
          </Field>
          <Field label="LinkedIn URL">
            <TextInput value={site.linkedin} onChange={(v) => setSite({ linkedin: v })} />
          </Field>
          <Field label="LinkedIn display handle">
            <TextInput
              value={site.socialLabels.linkedin}
              onChange={(v) => setSocialLabel('linkedin', v)}
            />
          </Field>
          <Field label="Kaggle URL">
            <TextInput value={site.kaggle} onChange={(v) => setSite({ kaggle: v })} />
          </Field>
          <Field label="Kaggle display handle">
            <TextInput
              value={site.socialLabels.kaggle}
              onChange={(v) => setSocialLabel('kaggle', v)}
            />
          </Field>
          <Field label="Codeforces URL">
            <TextInput value={site.codeforces} onChange={(v) => setSite({ codeforces: v })} />
          </Field>
          <Field label="Codeforces display rank">
            <TextInput
              value={site.socialLabels.codeforces}
              onChange={(v) => setSocialLabel('codeforces', v)}
            />
          </Field>
          <Field label="CodeChef URL">
            <TextInput value={site.codechef} onChange={(v) => setSite({ codechef: v })} />
          </Field>
          <Field label="CodeChef display rating">
            <TextInput
              value={site.socialLabels.codechef}
              onChange={(v) => setSocialLabel('codechef', v)}
            />
          </Field>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   2. About
   ========================================================================== */
export function AboutEditor({ content, onChange }: EditorProps) {
  const { about } = content
  const setAbout = (patch: Partial<typeof about>) =>
    onChange({ ...content, about: { ...about, ...patch } })

  return (
    <div className="space-y-6">
      <SectionHeader
        title="About"
        description="Engineering profile heading, bio paragraphs, strengths, and day-to-day focus."
      />

      <div className="rounded-md border border-line bg-ink-raised p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Section title">
            <TextInput value={about.title} onChange={(v) => setAbout({ title: v })} />
          </Field>
          <CommaListInput
            label="Day-to-day focus"
            values={about.dayToDay}
            onChange={(dayToDay) => setAbout({ dayToDay })}
          />
        </div>
        <Field label="Intro line">
          <TextArea rows={2} value={about.intro} onChange={(v) => setAbout({ intro: v })} />
        </Field>
        <StringListEditor
          label="Bio paragraphs (first renders as lead)"
          items={about.paragraphs}
          onChange={(paragraphs) =>
            onChange({
              ...content,
              site: { ...content.site, bio: paragraphs.join(' ') },
              about: { ...about, paragraphs },
            })
          }
          multiline
          addLabel="Add paragraph"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-small font-semibold text-bone">Strength highlights</h3>
          <button
            type="button"
            onClick={() =>
              setAbout({ strengths: [...about.strengths, { term: 'New strength', desc: '' }] })
            }
            className="inline-flex items-center gap-1 rounded border border-signal bg-signal/10 px-2.5 py-1 font-display text-xs font-semibold text-signal hover:bg-signal hover:text-white"
          >
            <Plus size={13} aria-hidden /> Add strength
          </button>
        </div>

        {about.strengths.map((s, i) => (
          <ItemCard
            key={i}
            title={s.term}
            subtitle={s.desc}
            index={i}
            total={about.strengths.length}
            onMoveUp={() => setAbout({ strengths: moveItem(about.strengths, i, -1) })}
            onMoveDown={() => setAbout({ strengths: moveItem(about.strengths, i, 1) })}
            onDelete={() =>
              setAbout({ strengths: about.strengths.filter((_, idx) => idx !== i) })
            }
          >
            <Field label="Title">
              <TextInput
                value={s.term}
                onChange={(v) => {
                  const next = [...about.strengths]
                  next[i] = { ...next[i], term: v }
                  setAbout({ strengths: next })
                }}
              />
            </Field>
            <Field label="Description">
              <TextArea
                rows={2}
                value={s.desc}
                onChange={(v) => {
                  const next = [...about.strengths]
                  next[i] = { ...next[i], desc: v }
                  setAbout({ strengths: next })
                }}
              />
            </Field>
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   3. Skills
   ========================================================================== */
export function SkillsEditor({ content, onChange }: EditorProps) {
  const groups = content.skillGroups
  const setGroups = (skillGroups: SkillGroup[]) => onChange({ ...content, skillGroups })

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Skills"
        description="Manage stack categories and technologies. Items matching public/icons/ show brand logos automatically."
        onAdd={() => setGroups([...groups, { category: 'New category', items: [] }])}
        addLabel="Add category"
      />
      <div className="space-y-3">
        {groups.map((g, i) => (
          <ItemCard
            key={i}
            title={g.category}
            subtitle={g.items.join(', ')}
            badge={`${g.items.length}`}
            index={i}
            total={groups.length}
            onMoveUp={() => setGroups(moveItem(groups, i, -1))}
            onMoveDown={() => setGroups(moveItem(groups, i, 1))}
            onDelete={() => setGroups(groups.filter((_, idx) => idx !== i))}
          >
            <Field label="Category name">
              <TextInput
                value={g.category}
                onChange={(v) => {
                  const next = [...groups]
                  next[i] = { ...next[i], category: v }
                  setGroups(next)
                }}
              />
            </Field>
            <CommaListInput
              label="Technologies"
              values={g.items}
              onChange={(items) => {
                const next = [...groups]
                next[i] = { ...next[i], items }
                setGroups(next)
              }}
            />
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   4. Experience
   ========================================================================== */
function serializePoints(points?: ExperiencePoint[]): string[] {
  return (points ?? []).map((p) => (typeof p === 'string' ? p : `${p.label}: ${p.text}`))
}

function parsePoints(lines: string[]): ExperiencePoint[] {
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(':')
      if (idx > 0 && idx < 40 && !line.slice(0, idx).includes('.')) {
        return { label: line.slice(0, idx).trim(), text: line.slice(idx + 1).trim() }
      }
      return line
    })
}

export function ExperienceEditor({ content, onChange }: EditorProps) {
  const items = content.experience
  const setItems = (experience: Experience[]) => onChange({ ...content, experience })
  const update = (i: number, patch: Partial<Experience>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Experience"
        description='Reverse-chronological roles. Prefix a bullet with "Label: text" to emphasize the label.'
        onAdd={() =>
          setItems([
            {
              id: uniqueId('role'),
              role: 'New Role',
              organization: '',
              duration: '',
              summary: '',
              responsibilities: [],
              technologies: [],
            },
            ...items,
          ])
        }
        addLabel="Add role"
      />
      <div className="space-y-3">
        {items.map((job, i) => (
          <ItemCard
            key={job.id}
            title={job.role}
            subtitle={`${job.organization} · ${job.duration}`}
            badge={job.type}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Role">
                <TextInput value={job.role} onChange={(v) => update(i, { role: v })} />
              </Field>
              <Field label="Organization">
                <TextInput
                  value={job.organization}
                  onChange={(v) => update(i, { organization: v })}
                />
              </Field>
              <Field label="Duration">
                <TextInput
                  placeholder="October 2026 – Present"
                  value={job.duration}
                  onChange={(v) => update(i, { duration: v })}
                />
              </Field>
              <Field label="Employment type" hint="optional">
                <TextInput
                  placeholder="Full-time / Internship / Part-time"
                  value={job.type ?? ''}
                  onChange={(v) => update(i, { type: v || undefined })}
                />
              </Field>
              <Field label="Location" hint="optional">
                <TextInput
                  placeholder="Dhaka, Bangladesh"
                  value={job.location ?? ''}
                  onChange={(v) => update(i, { location: v || undefined })}
                />
              </Field>
              <Field label="Project" hint="optional">
                <TextInput
                  value={job.project ?? ''}
                  onChange={(v) => update(i, { project: v || undefined })}
                />
              </Field>
            </div>

            <Field label="Summary" hint="optional">
              <TextArea
                rows={2}
                value={job.summary ?? ''}
                onChange={(v) => update(i, { summary: v || undefined })}
              />
            </Field>

            <StringListEditor
              label='Responsibilities (use "Label: text" for bold prefix)'
              items={serializePoints(job.responsibilities)}
              onChange={(lines) =>
                update(i, {
                  responsibilities: lines.length > 0 ? parsePoints(lines) : undefined,
                })
              }
              multiline
              addLabel="Add bullet"
            />

            {/* Grouped bullets (e.g., multiple products within a role) */}
            <div className="space-y-3 border-t border-line pt-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-semibold text-bone">
                  Grouped bullet sections (optional)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update(i, {
                      groups: [...(job.groups ?? []), { title: 'New group', points: [''] }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded px-2 py-1 font-display text-xs font-medium text-signal hover:bg-signal/10"
                >
                  <Plus size={13} aria-hidden /> Add group
                </button>
              </div>
              {(job.groups ?? []).map((grp: ExperienceGroup, gi: number) => (
                <div key={gi} className="space-y-3 rounded border border-line bg-ink p-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <TextInput
                        placeholder="Group title"
                        value={grp.title}
                        onChange={(v) => {
                          const groups = [...(job.groups ?? [])]
                          groups[gi] = { ...groups[gi], title: v }
                          update(i, { groups })
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      aria-label="Remove group"
                      onClick={() => {
                        const groups = (job.groups ?? []).filter((_, idx) => idx !== gi)
                        update(i, { groups: groups.length > 0 ? groups : undefined })
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded border border-line text-dim hover:text-spidey"
                    >
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </div>
                  <StringListEditor
                    label="Group points"
                    items={serializePoints(grp.points)}
                    onChange={(lines) => {
                      const groups = [...(job.groups ?? [])]
                      groups[gi] = { ...groups[gi], points: parsePoints(lines) }
                      update(i, { groups })
                    }}
                    multiline
                    addLabel="Add point"
                  />
                </div>
              ))}
            </div>

            <CommaListInput
              label="Technologies"
              values={job.technologies ?? []}
              onChange={(tech) => update(i, { technologies: tech.length > 0 ? tech : undefined })}
            />
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   5. Projects
   ========================================================================== */
export function ProjectsEditor({ content, onChange }: EditorProps) {
  const items = content.projects
  const setItems = (projects: Project[]) => onChange({ ...content, projects })
  const update = (i: number, patch: Partial<Project>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Projects"
        description="Powers the Deep Pine Ink Projects Exhibition (Featured / All tabs) and /projects/[id] case study pages. The top 3 features and status badge appear in the live preview card."
        onAdd={() =>
          setItems([
            {
              id: uniqueId('project'),
              title: 'New Project — Short Subtitle',
              description: '',
              problem: '',
              contribution: '',
              features: [''],
              tech: [],
              github: 'https://github.com/SAKIB0004/',
              category: 'fullstack',
              featured: true,
              status: 'Featured',
            },
            ...items,
          ])
        }
        addLabel="Add project"
      />
      <div className="space-y-3">
        {items.map((p, i) => (
          <ItemCard
            key={p.id}
            title={p.title}
            subtitle={`/projects/${p.id} · ${p.category.toUpperCase()}${p.status ? ` · ${p.status}` : ''}`}
            badge={p.featured ? 'Featured' : 'All only'}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 text-xs">
              <span className="font-mono text-dim">/projects/{p.id}</span>
              <a
                href={`/projects/${p.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-display font-medium text-signal hover:text-bone"
              >
                <span>Open case study</span>
                <ExternalLink size={12} aria-hidden />
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" hint='Use "Name — Subtitle"'>
                <TextInput value={p.title} onChange={(v) => update(i, { title: v })} />
              </Field>
              <Field label="URL Slug (id)">
                <TextInput value={p.id} onChange={(v) => update(i, { id: slugify(v, p.id) })} />
              </Field>
              <Field label="Category">
                <SelectInput
                  value={p.category}
                  onChange={(v) => update(i, { category: v as Project['category'] })}
                >
                  <option value="nlp">NLP / LLMs</option>
                  <option value="cv">Computer Vision</option>
                  <option value="ml">Machine Learning</option>
                  <option value="fullstack">Full Stack</option>
                  <option value="research">Research</option>
                </SelectInput>
              </Field>
              <Field label="Status badge" hint="Shown on exhibition preview card">
                <TextInput
                  placeholder="Featured, Production, Research…"
                  value={p.status ?? ''}
                  onChange={(v) => update(i, { status: v || undefined })}
                />
              </Field>
              <div className="flex items-center sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-small text-bone">
                  <input
                    type="checkbox"
                    checked={p.featured}
                    onChange={(e) =>
                      update(i, {
                        featured: e.target.checked,
                        status:
                          !p.status || p.status === 'Featured' || p.status === 'Additional Project'
                            ? e.target.checked
                              ? 'Featured'
                              : 'Additional Project'
                            : p.status,
                      })
                    }
                    className="h-4 w-4 accent-signal"
                  />
                  <span>Include in Featured tab on homepage</span>
                </label>
              </div>
              <Field label="GitHub URL" hint="optional">
                <TextInput value={p.github} onChange={(v) => update(i, { github: v })} />
              </Field>
              <Field label="Live Demo URL" hint="optional">
                <TextInput
                  value={p.demo ?? ''}
                  onChange={(v) => update(i, { demo: v || undefined })}
                />
              </Field>
              <Field label="Hugging Face Space URL" hint="optional" className="sm:col-span-2">
                <TextInput
                  placeholder="https://huggingface.co/spaces/…"
                  value={p.hfSpace ?? ''}
                  onChange={(v) => update(i, { hfSpace: v || undefined })}
                />
              </Field>
            </div>

            <Field label="Summary description">
              <TextArea
                rows={2}
                value={p.description}
                onChange={(v) => update(i, { description: v })}
              />
            </Field>
            <Field label="The problem">
              <TextArea rows={2} value={p.problem} onChange={(v) => update(i, { problem: v })} />
            </Field>
            <Field label="My contribution">
              <TextArea
                rows={2}
                value={p.contribution}
                onChange={(v) => update(i, { contribution: v })}
              />
            </Field>
            <StringListEditor
              label="Key features"
              items={p.features}
              onChange={(features) => update(i, { features })}
              addLabel="Add feature"
            />
            <CommaListInput
              label="Tech stack"
              values={p.tech}
              onChange={(tech) => update(i, { tech })}
            />
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   6. Research / Publications
   ========================================================================== */
export function ResearchEditor({ content, onChange }: EditorProps) {
  const items = content.publications
  const setItems = (publications: Publication[]) => onChange({ ...content, publications })
  const update = (i: number, patch: Partial<Publication>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Research & Publications"
        description="Papers, conferences, and ongoing manuscripts."
        onAdd={() =>
          setItems([
            {
              id: uniqueId('paper'),
              title: 'New Research Paper',
              status: 'In Preparation',
              abstract: '',
              authors: [content.site.name],
              tech: [],
            },
            ...items,
          ])
        }
        addLabel="Add paper"
      />
      <div className="space-y-3">
        {items.map((pub, i) => (
          <ItemCard
            key={pub.id}
            title={pub.title}
            subtitle={pub.venue || pub.status}
            badge={pub.status}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <Field label="Paper title">
              <TextInput value={pub.title} onChange={(v) => update(i, { title: v })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <TextInput
                  placeholder="Accepted — ICIDA 2025 / In Preparation"
                  value={pub.status}
                  onChange={(v) => update(i, { status: v })}
                />
              </Field>
              <Field label="Venue" hint="optional">
                <TextInput
                  value={pub.venue ?? ''}
                  onChange={(v) => update(i, { venue: v || undefined })}
                />
              </Field>
              <Field label="DOI" hint="optional">
                <TextInput
                  value={pub.doi ?? ''}
                  onChange={(v) => update(i, { doi: v || undefined })}
                />
              </Field>
              <Field label="Paper URL" hint="optional">
                <TextInput
                  value={pub.link ?? ''}
                  onChange={(v) => update(i, { link: v || undefined })}
                />
              </Field>
            </div>
            <Field label="Abstract">
              <TextArea
                rows={4}
                value={pub.abstract}
                onChange={(v) => update(i, { abstract: v })}
              />
            </Field>
            <CommaListInput
              label="Authors"
              values={pub.authors}
              onChange={(authors) => update(i, { authors })}
            />
            <CommaListInput
              label="Methods / Technologies"
              values={pub.tech}
              onChange={(tech) => update(i, { tech })}
            />
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   7. Education
   ========================================================================== */
export function EducationEditor({ content, onChange }: EditorProps) {
  const items = content.education
  const setItems = (education: Education[]) => onChange({ ...content, education })
  const update = (i: number, patch: Partial<Education>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Education"
        description="Degrees and academic milestones shown as a timeline."
        onAdd={() =>
          setItems([
            {
              id: uniqueId('edu'),
              degree: 'New Degree',
              major: '',
              institution: '',
              duration: '',
              location: '',
              gpa: '',
            },
            ...items,
          ])
        }
        addLabel="Add degree"
      />
      <div className="space-y-3">
        {items.map((edu, i) => (
          <ItemCard
            key={edu.id}
            title={edu.degree}
            subtitle={`${edu.institution} · ${edu.duration}`}
            badge={edu.gpa}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Degree">
                <TextInput value={edu.degree} onChange={(v) => update(i, { degree: v })} />
              </Field>
              <Field label="Major">
                <TextInput value={edu.major} onChange={(v) => update(i, { major: v })} />
              </Field>
              <Field label="Institution">
                <TextInput
                  value={edu.institution}
                  onChange={(v) => update(i, { institution: v })}
                />
              </Field>
              <Field label="Duration">
                <TextInput value={edu.duration} onChange={(v) => update(i, { duration: v })} />
              </Field>
              <Field label="Location">
                <TextInput value={edu.location} onChange={(v) => update(i, { location: v })} />
              </Field>
              <Field label="GPA / CGPA" hint="optional">
                <TextInput
                  value={edu.gpa ?? ''}
                  onChange={(v) => update(i, { gpa: v || undefined })}
                />
              </Field>
            </div>
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   8. Achievements
   ========================================================================== */
export function AchievementsEditor({ content, onChange }: EditorProps) {
  const items = content.achievements
  const setItems = (achievements: Achievement[]) => onChange({ ...content, achievements })
  const update = (i: number, patch: Partial<Achievement>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Achievements"
        description="Scholarships, competitive rankings, and awards."
        onAdd={() =>
          setItems([
            {
              id: uniqueId('achievement'),
              title: 'New Achievement',
              organization: '',
              year: String(new Date().getFullYear()),
              description: '',
              type: 'award',
            },
            ...items,
          ])
        }
        addLabel="Add achievement"
      />
      <div className="space-y-3">
        {items.map((a, i) => (
          <ItemCard
            key={a.id}
            title={a.title}
            subtitle={`${a.organization || ''} · ${a.year}`}
            badge={a.type}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <TextInput value={a.title} onChange={(v) => update(i, { title: v })} />
              </Field>
              <Field label="Organization" hint="optional">
                <TextInput
                  value={a.organization ?? ''}
                  onChange={(v) => update(i, { organization: v || undefined })}
                />
              </Field>
              <Field label="Year">
                <TextInput value={a.year} onChange={(v) => update(i, { year: v })} />
              </Field>
              <Field label="Type">
                <SelectInput
                  value={a.type}
                  onChange={(v) => update(i, { type: v as Achievement['type'] })}
                >
                  <option value="award">Award</option>
                  <option value="scholarship">Scholarship</option>
                  <option value="competition">Competition</option>
                  <option value="academic">Academic</option>
                </SelectInput>
              </Field>
              <Field label="External Link" hint="optional">
                <TextInput
                  value={a.link ?? ''}
                  onChange={(v) => update(i, { link: v || undefined })}
                />
              </Field>
            </div>
            <Field label="Description">
              <TextArea
                rows={2}
                value={a.description}
                onChange={(v) => update(i, { description: v })}
              />
            </Field>
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   9. Certifications
   ========================================================================== */
export function CertificationsEditor({ content, onChange }: EditorProps) {
  const items = content.certifications
  const setItems = (certifications: Certification[]) => onChange({ ...content, certifications })
  const update = (i: number, patch: Partial<Certification>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Certifications"
        description="Checked Featured items appear on the homepage in their listed order; all items appear on /certifications."
        onAdd={() =>
          setItems([
            {
              id: uniqueId('cert'),
              title: 'New Certification',
              organization: 'Coursera',
              issuer: '',
              issueDate: new Date().toISOString().slice(0, 10),
              description: '',
              image: '/certificates/',
              skills: [],
              featured: false,
            },
            ...items,
          ])
        }
        addLabel="Add certification"
      />
      <div className="space-y-3">
        {items.map((c, i) => (
          <ItemCard
            key={c.id}
            title={c.title}
            subtitle={`${c.issuer || c.organization || ''} · ${c.issueDate}`}
            badge={c.featured ? 'Featured' : undefined}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <TextInput value={c.title} onChange={(v) => update(i, { title: v })} />
              </Field>
              <Field label="Issue date" hint="YYYY-MM-DD">
                <TextInput value={c.issueDate} onChange={(v) => update(i, { issueDate: v })} />
              </Field>
              <Field label="Issuer">
                <TextInput
                  value={c.issuer ?? ''}
                  onChange={(v) => update(i, { issuer: v || undefined })}
                />
              </Field>
              <Field label="Platform / Organization">
                <TextInput
                  value={c.organization ?? ''}
                  onChange={(v) => update(i, { organization: v || undefined })}
                />
              </Field>
              <Field label="Image path" hint="e.g. /certificates/file.png">
                <TextInput value={c.image} onChange={(v) => update(i, { image: v })} />
              </Field>
              <Field label="Credential ID" hint="optional">
                <TextInput
                  value={c.credentialId ?? ''}
                  onChange={(v) => update(i, { credentialId: v || undefined })}
                />
              </Field>
              <Field label="Verify URL" hint="optional">
                <TextInput
                  value={c.verifyUrl ?? ''}
                  onChange={(v) => update(i, { verifyUrl: v || undefined })}
                />
              </Field>
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-small text-bone">
                  <input
                    type="checkbox"
                    checked={Boolean(c.featured)}
                    onChange={(e) => update(i, { featured: e.target.checked })}
                    className="h-4 w-4 accent-signal"
                  />
                  <span>Featured on homepage</span>
                </label>
              </div>
            </div>
            <Field label="Description">
              <TextArea
                rows={2}
                value={c.description}
                onChange={(v) => update(i, { description: v })}
              />
            </Field>
            <CommaListInput
              label="Skills covered"
              values={c.skills}
              onChange={(skills) => update(i, { skills })}
            />
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   10. Inspiration
   ========================================================================== */
export function InspirationEditor({ content, onChange }: EditorProps) {
  const items = content.inspirations
  const setItems = (inspirations: InspirationItem[]) => onChange({ ...content, inspirations })
  const update = (i: number, patch: Partial<InspirationItem>) => {
    const next = [...items]
    next[i] = { ...next[i], ...patch }
    setItems(next)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Inspiration"
        description="Films and shows displayed in the 3D coverflow gallery."
        onAdd={() =>
          setItems([
            ...items,
            { id: uniqueId('film'), title: 'New Film', poster: '/inspirations/' },
          ])
        }
        addLabel="Add film"
      />
      <div className="space-y-3">
        {items.map((item, i) => (
          <ItemCard
            key={item.id}
            title={item.title}
            subtitle={item.poster}
            index={i}
            total={items.length}
            onMoveUp={() => setItems(moveItem(items, i, -1))}
            onMoveDown={() => setItems(moveItem(items, i, 1))}
            onDelete={() => setItems(items.filter((_, idx) => idx !== i))}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <TextInput value={item.title} onChange={(v) => update(i, { title: v })} />
              </Field>
              <Field label="Poster image path" hint="e.g. /inspirations/poster.webp">
                <TextInput value={item.poster} onChange={(v) => update(i, { poster: v })} />
              </Field>
            </div>
          </ItemCard>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   11. Opportunities
   ========================================================================== */
export function OpportunitiesEditor({ content, onChange }: EditorProps) {
  const { opportunities } = content
  const setOpp = (patch: Partial<typeof opportunities>) =>
    onChange({ ...content, opportunities: { ...opportunities, ...patch } })

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Opportunities"
        description="Target roles and availability note."
        onAdd={() =>
          setOpp({
            roles: [...opportunities.roles, { title: 'New Role Focus', desc: '', tags: [] }],
          })
        }
        addLabel="Add role focus"
      />

      <div className="rounded-md border border-line bg-ink-raised p-5 space-y-4">
        <Field label="Section title">
          <TextInput value={opportunities.title} onChange={(v) => setOpp({ title: v })} />
        </Field>
        <Field label="Intro">
          <TextArea rows={2} value={opportunities.intro} onChange={(v) => setOpp({ intro: v })} />
        </Field>
        <Field label="Closing note">
          <TextArea
            rows={2}
            value={opportunities.closingNote}
            onChange={(v) => setOpp({ closingNote: v })}
          />
        </Field>
      </div>

      <div className="space-y-3">
        {opportunities.roles.map((r, i) => (
          <ItemCard
            key={i}
            title={r.title}
            subtitle={r.tags.join(', ')}
            index={i}
            total={opportunities.roles.length}
            onMoveUp={() => setOpp({ roles: moveItem(opportunities.roles, i, -1) })}
            onMoveDown={() => setOpp({ roles: moveItem(opportunities.roles, i, 1) })}
            onDelete={() =>
              setOpp({ roles: opportunities.roles.filter((_, idx) => idx !== i) })
            }
          >
            <Field label="Role title">
              <TextInput
                value={r.title}
                onChange={(v) => {
                  const roles = [...opportunities.roles]
                  roles[i] = { ...roles[i], title: v }
                  setOpp({ roles })
                }}
              />
            </Field>
            <Field label="Description">
              <TextArea
                rows={3}
                value={r.desc}
                onChange={(v) => {
                  const roles = [...opportunities.roles]
                  roles[i] = { ...roles[i], desc: v }
                  setOpp({ roles })
                }}
              />
            </Field>
            <CommaListInput
              label="Focus tags"
              values={r.tags}
              onChange={(tags) => {
                const roles = [...opportunities.roles]
                roles[i] = { ...roles[i], tags }
                setOpp({ roles })
              }}
            />
          </ItemCard>
        ))}
      </div>
    </div>
  )
}
