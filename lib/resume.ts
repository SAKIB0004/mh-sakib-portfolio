import { readdir, unlink, writeFile } from 'fs/promises'
import path from 'path'
import type { StorageMode } from './content'

export const DEFAULT_RESUME_FILENAME = 'Mahmudul_Haque_Sakib_CV.pdf'
export const MAX_RESUME_BYTES = 4 * 1024 * 1024 // 4 MB (safely below Vercel 4.5 MB body limit)

const SAFE_ROOT_PDF_RE = /^\/([A-Za-z0-9._-]+\.pdf)$/i

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim()
  const repo = process.env.GITHUB_REPO?.trim()
  const branch = process.env.GITHUB_BRANCH?.trim() || 'main'
  if (!token || !repo || !repo.includes('/')) return null
  return { token, repo, branch }
}

/**
 * Resolve a safe filename inside `public/` to overwrite.
 * Prefers the current local `/file.pdf` from `resumeUrl` if valid;
 * otherwise falls back to an existing root `.pdf` in `public/` or the default filename.
 */
export async function resolveResumeFilename(currentResumeUrl?: string): Promise<string> {
  const trimmed = currentResumeUrl?.trim() ?? ''
  const match = trimmed.match(SAFE_ROOT_PDF_RE)
  if (match && !match[1].includes('..')) {
    return match[1]
  }

  // Fallback: detect any existing PDF directly inside public/
  try {
    const entries = await readdir(path.join(process.cwd(), 'public'))
    const existingPdf = entries.find((name) => /^[A-Za-z0-9._-]+\.pdf$/i.test(name))
    if (existingPdf) return existingPdf
  } catch {
    // Ignore read failure and use default
  }

  return DEFAULT_RESUME_FILENAME
}

/**
 * Verify PDF magic bytes (%PDF-) and size bounds.
 */
export function validatePdfBuffer(
  buffer: Buffer,
  originalName?: string
): { ok: true } | { ok: false; error: string } {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: 'Uploaded PDF file is empty.' }
  }
  if (buffer.length > MAX_RESUME_BYTES) {
    return {
      ok: false,
      error: `PDF is too large (${(buffer.length / (1024 * 1024)).toFixed(2)} MB). Maximum size is 4 MB.`,
    }
  }
  // PDF files begin with "%PDF-" (allowing small leading whitespace/BOM tolerance within first 16 bytes)
  const header = buffer.subarray(0, 16).toString('latin1')
  if (!header.includes('%PDF-')) {
    return {
      ok: false,
      error: `File${originalName ? ` "${originalName}"` : ''} is not a valid PDF document.`,
    }
  }
  return { ok: true }
}

/**
 * Replace the resume PDF in `public/<filename>`.
 * - GitHub CMS mode: replaces `public/<filename>` in the configured repo/branch via Contents API
 *   (automatically triggering CI/CD production deploy on main).
 * - Local mode (or local dev): writes `public/<filename>` directly to disk.
 */
export async function replaceResumePdf(
  buffer: Buffer,
  options?: { currentResumeUrl?: string; commitMessage?: string }
): Promise<{
  mode: StorageMode
  filename: string
  publicUrl: string
  repoPath: string
  sizeBytes: number
  commitUrl?: string
}> {
  const filename = await resolveResumeFilename(options?.currentResumeUrl)
  const repoPath = `public/${filename}`
  const publicUrl = `/${filename}`
  const localPath = path.join(process.cwd(), 'public', filename)
  const gh = getGitHubConfig()

  if (gh) {
    const url = `https://api.github.com/repos/${gh.repo}/contents/${repoPath}`
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${gh.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    }

    // Fetch existing SHA so GitHub overwrites the previous resume in place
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

    const message = options?.commitMessage?.trim() || `chore(cms): update resume (${filename})`
    const putRes = await fetch(url, {
      method: 'PUT',
      headers,
      cache: 'no-store',
      body: JSON.stringify({
        message,
        content: buffer.toString('base64'),
        branch: gh.branch,
        ...(sha ? { sha } : {}),
      }),
    })

    if (!putRes.ok) {
      const errText = await putRes.text()
      throw new Error(`GitHub commit failed (${putRes.status}): ${errText.slice(0, 220)}`)
    }

    const result = (await putRes.json()) as { commit?: { html_url?: string } }

    // Remove any previous root-level PDF in public/ with a different filename
    try {
      const dirRes = await fetch(
        `https://api.github.com/repos/${gh.repo}/contents/public?ref=${encodeURIComponent(gh.branch)}`,
        { headers, cache: 'no-store' }
      )
      if (dirRes.ok) {
        const entries = (await dirRes.json()) as Array<{
          type?: string
          name?: string
          path?: string
          sha?: string
        }>
        for (const entry of entries) {
          if (
            entry.type === 'file' &&
            entry.name &&
            entry.sha &&
            entry.path &&
            /^[A-Za-z0-9._-]+\.pdf$/i.test(entry.name) &&
            entry.name !== filename
          ) {
            await fetch(`https://api.github.com/repos/${gh.repo}/contents/${entry.path}`, {
              method: 'DELETE',
              headers,
              cache: 'no-store',
              body: JSON.stringify({
                message: `chore(cms): remove replaced resume (${entry.name})`,
                sha: entry.sha,
                branch: gh.branch,
              }),
            })
          }
        }
      }
    } catch {
      // Non-fatal: new PDF is already committed
    }

    // Keep local public/ synced when running outside Vercel's read-only filesystem
    if (!process.env.VERCEL) {
      try {
        await writeFile(localPath, buffer)
        const localEntries = await readdir(path.join(process.cwd(), 'public'))
        for (const name of localEntries) {
          if (/^[A-Za-z0-9._-]+\.pdf$/i.test(name) && name !== filename) {
            await unlink(path.join(process.cwd(), 'public', name)).catch(() => {})
          }
        }
      } catch {
        // Ignore if disk is read-only
      }
    }

    return {
      mode: 'github',
      filename,
      publicUrl,
      repoPath,
      sizeBytes: buffer.length,
      commitUrl: result.commit?.html_url,
    }
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Vercel filesystem is read-only. Set GITHUB_TOKEN and GITHUB_REPO in Vercel Environment Variables to replace the resume.'
    )
  }

  await writeFile(localPath, buffer)
  try {
    const localEntries = await readdir(path.join(process.cwd(), 'public'))
    for (const name of localEntries) {
      if (/^[A-Za-z0-9._-]+\.pdf$/i.test(name) && name !== filename) {
        await unlink(path.join(process.cwd(), 'public', name)).catch(() => {})
      }
    }
  } catch {
    // Ignore cleanup errors
  }

  return {
    mode: 'local',
    filename,
    publicUrl,
    repoPath,
    sizeBytes: buffer.length,
  }
}
