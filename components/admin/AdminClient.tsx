'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  Film,
  FlaskConical,
  FolderKanban,
  GitCommitHorizontal,
  GraduationCap,
  LogOut,
  RotateCcw,
  Save,
  Sparkles,
  Trophy,
  Upload,
  User,
  type LucideIcon,
} from 'lucide-react'
import type { StorageMode } from '@/lib/content'
import type { PortfolioContent } from '@/types/content'
import PinLogin from './PinLogin'
import {
  AboutEditor,
  AchievementsEditor,
  CertificationsEditor,
  EducationEditor,
  ExperienceEditor,
  InspirationEditor,
  OpportunitiesEditor,
  ProjectsEditor,
  ResearchEditor,
  SiteHeroEditor,
  SkillsEditor,
  type SectionId,
} from './SectionEditors'

interface AdminClientProps {
  initialAuthenticated: boolean
  pinConfigured: boolean
  initialMode: StorageMode
  initialContent: PortfolioContent | null
}

const SECTION_LIVE_HREF: Record<SectionId, string> = {
  site: '/',
  about: '/#about',
  skills: '/#skills',
  experience: '/#experience',
  projects: '/#projects',
  research: '/#research',
  education: '/#education',
  achievements: '/#achievements',
  certifications: '/certifications',
  inspirations: '/#inspiration',
  opportunities: '/#looking-for',
}

const NAV_ITEMS: {
  id: SectionId
  label: string
  icon: LucideIcon
  count?: (c: PortfolioContent) => number
}[] = [
  { id: 'site', label: 'Site, Hero & Contact', icon: Sparkles },
  { id: 'about', label: 'About', icon: User },
  { id: 'skills', label: 'Skills', icon: Cpu, count: (c) => c.skillGroups.length },
  { id: 'experience', label: 'Experience', icon: BriefcaseBusiness, count: (c) => c.experience.length },
  { id: 'projects', label: 'Projects', icon: FolderKanban, count: (c) => c.projects.length },
  { id: 'research', label: 'Research', icon: FlaskConical, count: (c) => c.publications.length },
  { id: 'education', label: 'Education', icon: GraduationCap, count: (c) => c.education.length },
  { id: 'achievements', label: 'Achievements', icon: Trophy, count: (c) => c.achievements.length },
  { id: 'certifications', label: 'Certifications', icon: Award, count: (c) => c.certifications.length },
  { id: 'inspirations', label: 'Inspiration', icon: Film, count: (c) => c.inspirations.length },
  { id: 'opportunities', label: 'Opportunities', icon: Compass, count: (c) => c.opportunities.roles.length },
]

export default function AdminClient({
  initialAuthenticated,
  pinConfigured,
  initialMode,
  initialContent,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated)
  const [mode, setMode] = useState<StorageMode>(initialMode)
  const [content, setContent] = useState<PortfolioContent | null>(initialContent)
  const [savedSnapshot, setSavedSnapshot] = useState<string>(
    initialContent ? JSON.stringify(initialContent) : ''
  )
  const [active, setActive] = useState<SectionId>('site')
  const [commitMessage, setCommitMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingContent, setLoadingContent] = useState(false)
  const [status, setStatus] = useState<{
    kind: 'success' | 'error'
    text: string
    commitUrl?: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const dirty = content ? JSON.stringify(content) !== savedSnapshot : false

  const loadContent = useCallback(async () => {
    setLoadingContent(true)
    setStatus(null)
    try {
      const res = await fetch('/api/admin/content', { cache: 'no-store' })
      if (res.status === 401) {
        setAuthenticated(false)
        setContent(null)
        return
      }
      const data = (await res.json()) as {
        content?: PortfolioContent
        mode?: StorageMode
        error?: string
      }
      if (!res.ok || !data.content) {
        setStatus({ kind: 'error', text: data.error || 'Could not load content.' })
        return
      }
      setContent(data.content)
      setSavedSnapshot(JSON.stringify(data.content))
      if (data.mode) setMode(data.mode)
    } catch {
      setStatus({ kind: 'error', text: 'Network error while loading content.' })
    } finally {
      setLoadingContent(false)
    }
  }, [])

  const handleSave = useCallback(async () => {
    if (!content || saving) return
    setSaving(true)
    setStatus(null)
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          commitMessage: commitMessage.trim() || undefined,
        }),
      })
      if (res.status === 401) {
        setAuthenticated(false)
        return
      }
      const data = (await res.json()) as {
        ok?: boolean
        mode?: StorageMode
        commitUrl?: string
        error?: string
      }
      if (!res.ok || !data.ok) {
        setStatus({ kind: 'error', text: data.error || 'Failed to save changes.' })
        return
      }
      setSavedSnapshot(JSON.stringify(content))
      setCommitMessage('')
      setStatus({
        kind: 'success',
        text:
          data.mode === 'github'
            ? 'Committed to GitHub and revalidated live portfolio.'
            : 'Saved to data/content.json locally.',
        commitUrl: data.commitUrl,
      })
    } catch {
      setStatus({ kind: 'error', text: 'Network error while saving changes.' })
    } finally {
      setSaving(false)
    }
  }, [content, commitMessage, saving])

  // Warn before closing tab with unsaved edits
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const handleDiscard = () => {
    if (!savedSnapshot) return
    try {
      setContent(JSON.parse(savedSnapshot) as PortfolioContent)
      setCommitMessage('')
      setStatus({ kind: 'success', text: 'Reverted unsaved changes.' })
    } catch {
      // Ignore parse failure
    }
  }

  // Ctrl+S / Cmd+S shortcut to save
  useEffect(() => {
    if (!authenticated) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void handleSave()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [authenticated, handleSave])

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' })
    setAuthenticated(false)
    setContent(null)
    setStatus(null)
  }

  const handleExport = () => {
    if (!content) return
    const blob = new Blob([`${JSON.stringify(content, null, 2)}\n`], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'portfolio-content.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as PortfolioContent
      if (!parsed.site?.name || !Array.isArray(parsed.projects)) {
        setStatus({ kind: 'error', text: 'Invalid portfolio JSON structure.' })
        return
      }
      setContent(parsed)
      setStatus({
        kind: 'success',
        text: 'Imported JSON into editor. Click Save & Publish to apply.',
      })
    } catch {
      setStatus({ kind: 'error', text: 'Could not parse uploaded JSON file.' })
    }
  }

  if (!authenticated) {
    return (
      <PinLogin
        pinConfigured={pinConfigured}
        mode={mode}
        onAuthenticated={() => {
          setAuthenticated(true)
          void loadContent()
        }}
      />
    )
  }

  return (
    <div className="min-h-[100svh] bg-ink text-bone">
      {/* Top sticky toolbar */}
      <header className="sticky top-0 z-30 border-b border-line bg-ink-raised/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded-[5px] bg-bone font-display text-[10px] font-extrabold leading-none tracking-tight text-ink">
              <span>MHS</span>
              <span aria-hidden className="mt-0.5 h-[2px] w-4 rounded-full bg-signal" />
            </span>
            <span className="font-display text-lg font-bold uppercase tracking-tight stretch-condensed text-bone">
              Admin Studio
            </span>
            <span className="rounded border border-line bg-ink px-2 py-0.5 font-display text-xs font-medium text-dim">
              {mode === 'github' ? 'GitHub CMS' : 'Local JSON'}
            </span>
            {dirty && (
              <span className="inline-flex items-center gap-1.5 font-display text-xs font-medium text-tertiary">
                <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden />
                Unsaved
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === 'github' && (
              <div className="relative hidden md:block">
                <GitCommitHorizontal
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-dim"
                />
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="Commit message (optional)"
                  aria-label="Optional commit message"
                  className="h-10 w-56 rounded-[4px] border border-line bg-ink pl-8 pr-2.5 text-xs text-bone placeholder:text-dim/80 focus:border-signal"
                />
              </div>
            )}

            {dirty && (
              <button
                type="button"
                onClick={handleDiscard}
                title="Discard unsaved changes"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 font-display text-xs font-medium text-dim transition-colors duration-200 hover:border-tertiary hover:text-tertiary"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Discard</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={!content}
              title="Download content.json backup"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 font-display text-xs font-medium text-dim transition-colors duration-200 hover:border-bone hover:text-bone disabled:opacity-50"
            >
              <Download size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import content.json"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 font-display text-xs font-medium text-dim transition-colors duration-200 hover:border-bone hover:text-bone"
            >
              <Upload size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />

            <Link
              href={SECTION_LIVE_HREF[active]}
              target="_blank"
              title="Open this section on the live site"
              className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 font-display text-xs font-medium text-dim transition-colors duration-200 hover:border-bone hover:text-bone"
            >
              <span className="hidden sm:inline">Preview section</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !content}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[4px] bg-signal px-4 font-display text-xs font-semibold text-white transition-colors duration-200 hover:bg-bone disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={14} aria-hidden="true" />
              {saving ? 'Saving…' : mode === 'github' ? 'Save & Publish' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Lock admin"
              aria-label="Lock admin"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 font-display text-xs font-medium text-dim transition-colors duration-200 hover:border-spidey/50 hover:text-spidey"
            >
              <LogOut size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
        {mode === 'github' && dirty && (
          <div className="border-t border-line px-4 py-2 md:hidden">
            <input
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Optional GitHub commit message"
              aria-label="Optional GitHub commit message"
              className="h-9 w-full rounded-[4px] border border-line bg-ink px-3 text-xs text-bone placeholder:text-dim/80 focus:border-signal"
            />
          </div>
        )}
      </header>

      {/* Save / Error feedback banner */}
      {status && (
        <div
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`border-b px-4 py-2.5 text-small sm:px-6 lg:px-8 ${
            status.kind === 'error'
              ? 'border-spidey/30 bg-spidey/10 text-spidey'
              : 'border-signal/30 bg-signal/10 text-bone'
          }`}
        >
          <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              {status.kind === 'success' && (
                <CheckCircle2 size={16} aria-hidden className="text-signal" />
              )}
              {status.text}
            </span>
            {status.commitUrl && (
              <a
                href={status.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-display text-xs font-semibold text-signal underline underline-offset-4"
              >
                View commit <ExternalLink size={12} aria-hidden />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Workspace body */}
      <div className="mx-auto grid max-w-page gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-8">
        {/* Sidebar / Mobile horizontal tabs */}
        <nav aria-label="Portfolio sections" className="lg:sticky lg:top-20 lg:self-start">
          <ul className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = active === item.id
              const count = content && item.count ? item.count(content) : null
              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActive(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[4px] px-3 py-2 font-display text-small font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-signal/10 text-signal'
                        : 'text-dim hover:bg-ink-raised hover:text-bone'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon size={15} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {count !== null && (
                      <span className="tabular text-xs opacity-70">{count}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Active section editor */}
        <main id="main" className="min-w-0 pb-16">
          {loadingContent || !content ? (
            <div className="rounded-md border border-line bg-ink-raised p-8 text-small text-dim">
              Loading portfolio content…
            </div>
          ) : (
            <>
              {active === 'site' && (
                <SiteHeroEditor
                  content={content}
                  onChange={setContent}
                  mode={mode}
                  onSessionExpired={() => {
                    setAuthenticated(false)
                    setContent(null)
                  }}
                />
              )}
              {active === 'about' && <AboutEditor content={content} onChange={setContent} />}
              {active === 'skills' && <SkillsEditor content={content} onChange={setContent} />}
              {active === 'experience' && (
                <ExperienceEditor content={content} onChange={setContent} />
              )}
              {active === 'projects' && <ProjectsEditor content={content} onChange={setContent} />}
              {active === 'research' && <ResearchEditor content={content} onChange={setContent} />}
              {active === 'education' && (
                <EducationEditor content={content} onChange={setContent} />
              )}
              {active === 'achievements' && (
                <AchievementsEditor content={content} onChange={setContent} />
              )}
              {active === 'certifications' && (
                <CertificationsEditor content={content} onChange={setContent} />
              )}
              {active === 'inspirations' && (
                <InspirationEditor content={content} onChange={setContent} />
              )}
              {active === 'opportunities' && (
                <OpportunitiesEditor content={content} onChange={setContent} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
