import { readFile, writeFile } from 'fs/promises'
import path from 'path'
import { defaultContent } from '@/data'
import type { PortfolioContent } from '@/types/content'

export const CONTENT_TAG = 'portfolio-content'
const REPO_FILE_PATH = 'data/content.json'
const LOCAL_FILE_PATH = path.join(process.cwd(), 'data', 'content.json')

export type StorageMode = 'github' | 'local'

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim()
  const repo = process.env.GITHUB_REPO?.trim()
  const branch = process.env.GITHUB_BRANCH?.trim() || 'main'
  if (!token || !repo || !repo.includes('/')) return null
  return { token, repo, branch }
}

export function getStorageMode(): StorageMode {
  return getGitHubConfig() ? 'github' : 'local'
}

export function validateContent(
  input: unknown
): { ok: true; data: PortfolioContent } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Content must be a JSON object.' }
  }
  const c = input as Partial<PortfolioContent>
  if (!c.site || typeof c.site !== 'object' || !c.site.name?.trim() || !c.site.email?.trim()) {
    return { ok: false, error: 'Site name and email are required.' }
  }
  if (!c.hero || !Array.isArray(c.hero.nameLines) || !Array.isArray(c.hero.facts)) {
    return { ok: false, error: 'Hero configuration is invalid.' }
  }
  if (!c.about || !Array.isArray(c.about.paragraphs) || !Array.isArray(c.about.strengths)) {
    return { ok: false, error: 'About configuration is invalid.' }
  }
  if (!c.opportunities || !Array.isArray(c.opportunities.roles)) {
    return { ok: false, error: 'Opportunities configuration is invalid.' }
  }
  const arrayKeys = [
    'skillGroups',
    'experience',
    'projects',
    'publications',
    'education',
    'achievements',
    'certifications',
    'inspirations',
  ] as const
  for (const key of arrayKeys) {
    if (!Array.isArray(c[key])) {
      return { ok: false, error: `Section "${key}" must be an array.` }
    }
  }
  return { ok: true, data: c as PortfolioContent }
}

async function readLocalContent(): Promise<PortfolioContent> {
  try {
    const raw = await readFile(LOCAL_FILE_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    const validated = validateContent(parsed)
    return validated.ok ? validated.data : defaultContent
  } catch {
    return defaultContent
  }
}

/**
 * Load live portfolio content on the server.
 * - When GITHUB_TOKEN + GITHUB_REPO are set: reads from GitHub Contents API with
 *   Next.js cache tag `portfolio-content` (instantly invalidated on Admin save).
 * - Otherwise: reads `data/content.json` from local disk (falls back to bundled JSON).
 */
export async function getContent(): Promise<PortfolioContent> {
  const gh = getGitHubConfig()
  if (gh) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${gh.repo}/contents/${REPO_FILE_PATH}?ref=${encodeURIComponent(gh.branch)}`,
        {
          headers: {
            Accept: 'application/vnd.github.raw+json',
            Authorization: `Bearer ${gh.token}`,
            'X-GitHub-Api-Version': '2022-11-28',
          },
          next: { tags: [CONTENT_TAG], revalidate: 60 },
        }
      )
      if (res.ok) {
        const parsed = await res.json()
        const validated = validateContent(parsed)
        if (validated.ok) return validated.data
      }
    } catch {
      // Fall through cleanly to local/bundled snapshot if GitHub API is unreachable.
    }
  }

  return readLocalContent()
}

/**
 * Persist updated portfolio content.
 * - GitHub CMS mode: commits `data/content.json` directly to the configured repo/branch.
 * - Local dev mode: writes `data/content.json` directly to disk.
 */
export async function saveContent(
  data: PortfolioContent,
  commitMessage?: string
): Promise<{ mode: StorageMode; commitUrl?: string }> {
  const serialized = `${JSON.stringify(data, null, 2)}\n`
  const gh = getGitHubConfig()

  if (gh) {
    const url = `https://api.github.com/repos/${gh.repo}/contents/${REPO_FILE_PATH}`
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${gh.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    }

    // Fetch latest SHA so GitHub accepts the commit
    const metaRes = await fetch(`${url}?ref=${encodeURIComponent(gh.branch)}`, {
      headers,
      cache: 'no-store',
    })
    let sha: string | undefined
    if (metaRes.ok) {
      const meta = (await metaRes.json()) as { sha?: string }
      sha = meta.sha
    } else if (metaRes.status !== 404) {
      const errText = await metaRes.text()
      throw new Error(`GitHub read failed (${metaRes.status}): ${errText.slice(0, 180)}`)
    }

    const message = commitMessage?.trim() || 'chore(cms): update portfolio content'
    const putRes = await fetch(url, {
      method: 'PUT',
      headers,
      cache: 'no-store',
      body: JSON.stringify({
        message,
        content: Buffer.from(serialized, 'utf8').toString('base64'),
        branch: gh.branch,
        ...(sha ? { sha } : {}),
      }),
    })

    if (!putRes.ok) {
      const errText = await putRes.text()
      throw new Error(`GitHub commit failed (${putRes.status}): ${errText.slice(0, 220)}`)
    }

    const result = (await putRes.json()) as { commit?: { html_url?: string } }

    // Keep local disk synced when running outside Vercel's read-only filesystem
    if (!process.env.VERCEL) {
      try {
        await writeFile(LOCAL_FILE_PATH, serialized, 'utf8')
      } catch {
        // Ignore if disk is read-only
      }
    }

    return { mode: 'github', commitUrl: result.commit?.html_url }
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Vercel filesystem is read-only. Set GITHUB_TOKEN and GITHUB_REPO in Vercel Environment Variables to enable saving.'
    )
  }

  await writeFile(LOCAL_FILE_PATH, serialized, 'utf8')
  return { mode: 'local' }
}
