'use client'

import { useRef, useState } from 'react'
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react'
import type { StorageMode } from '@/lib/content'
import { Field, TextInput } from './FieldPrimitives'

const MAX_SIZE_BYTES = 4 * 1024 * 1024
const SAFE_ROOT_PDF_RE = /^\/([A-Za-z0-9._-]+\.pdf)$/i
const DEFAULT_PDF_NAME = 'Mahmudul_Haque_Sakib_CV.pdf'

interface ResumeUploaderProps {
  resumeUrl: string
  onResumeUrlChange: (url: string) => void
  mode: StorageMode
  onSessionExpired?: () => void
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function ResumeUploader({
  resumeUrl,
  onResumeUrlChange,
  mode,
  onSessionExpired,
}: ResumeUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewVersion, setPreviewVersion] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error'
    text: string
    commitUrl?: string
  } | null>(null)

  const match = resumeUrl.trim().match(SAFE_ROOT_PDF_RE)
  const targetFilename = match && !match[1].includes('..') ? match[1] : DEFAULT_PDF_NAME
  const targetRepoPath = `public/${targetFilename}`

  const previewHref = (() => {
    const trimmed = resumeUrl.trim()
    if (!trimmed) return `/${DEFAULT_PDF_NAME}`
    if (!previewVersion || /^https?:\/\//i.test(trimmed)) return trimmed
    const sep = trimmed.includes('?') ? '&' : '?'
    return `${trimmed}${sep}v=${previewVersion}`
  })()

  const uploadFile = async (file: File) => {
    setFeedback(null)

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      setFeedback({ kind: 'error', text: 'Only PDF (.pdf) files can be uploaded.' })
      return
    }
    if (file.size === 0) {
      setFeedback({ kind: 'error', text: 'Selected PDF file is empty.' })
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      setFeedback({
        kind: 'error',
        text: `PDF is ${formatBytes(file.size)}. Maximum allowed size is 4 MB.`,
      })
      return
    }

    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('currentResumeUrl', resumeUrl.trim())

      const res = await fetch('/api/admin/resume', {
        method: 'POST',
        body: fd,
      })

      if (res.status === 401) {
        onSessionExpired?.()
        return
      }

      const data = (await res.json()) as {
        ok?: boolean
        mode?: StorageMode
        publicUrl?: string
        repoPath?: string
        sizeBytes?: number
        commitUrl?: string
        error?: string
      }

      if (!res.ok || !data.ok || !data.publicUrl) {
        setFeedback({
          kind: 'error',
          text: data.error || 'Could not replace resume PDF.',
        })
        return
      }

      const urlChanged = data.publicUrl !== resumeUrl.trim()
      if (urlChanged) {
        onResumeUrlChange(data.publicUrl)
      }

      setPreviewVersion(Date.now())
      const sizeLabel = data.sizeBytes ? ` (${formatBytes(data.sizeBytes)})` : ''
      const saveNote = urlChanged ? ' Click Save & Publish to update the resume path.' : ''

      setFeedback({
        kind: 'success',
        text:
          data.mode === 'github'
            ? `Replaced ${data.repoPath}${sizeLabel} on GitHub. Vercel will deploy the updated PDF automatically in ~1–2 min.${saveNote}`
            : `Replaced ${data.repoPath}${sizeLabel} locally.${saveNote}`,
        commitUrl: data.commitUrl,
      })
    } catch {
      setFeedback({ kind: 'error', text: 'Network error while uploading resume PDF.' })
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) void uploadFile(file)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    if (uploading) return
    const file = e.dataTransfer.files?.[0]
    if (file) void uploadFile(file)
  }

  return (
    <div className="rounded-md border border-line bg-ink-raised p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-small font-semibold text-bone">
            Resume / CV (PDF)
          </h3>
          <p className="mt-0.5 text-xs text-dim">
            Upload a new PDF to directly replace{' '}
            <code className="rounded bg-ink px-1.5 py-0.5 font-mono text-[11px] text-bone">
              {targetRepoPath}
            </code>{' '}
            {mode === 'github' ? 'in your GitHub repository.' : 'on local disk.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 py-1.5 font-display text-xs font-medium text-bone transition-colors hover:border-signal hover:text-signal"
          >
            <FileText size={14} aria-hidden="true" />
            <span>Preview</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a
            href={previewHref}
            download={targetFilename}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-line bg-ink px-3 py-1.5 font-display text-xs font-medium text-bone transition-colors hover:border-signal hover:text-signal"
          >
            <Download size={14} aria-hidden="true" />
            <span>Download</span>
          </a>
        </div>
      </div>

      {/* Dropzone & Upload trigger */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!uploading) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-between gap-4 rounded-[4px] border border-dashed px-4 py-5 text-center transition-colors sm:flex-row sm:text-left ${
          dragging
            ? 'border-signal bg-signal/10'
            : 'border-line bg-ink/60 hover:border-signal/60'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-ink-raised text-signal">
            {uploading ? (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <Upload size={18} aria-hidden="true" />
            )}
          </span>
          <div>
            <p className="font-display text-small font-medium text-bone">
              {uploading ? 'Uploading and replacing PDF…' : 'Drop a new resume PDF here'}
            </p>
            <p className="text-xs text-dim">
              PDF only, up to 4 MB. Replaces the existing file in{' '}
              <span className="font-mono text-bone">public/</span>.
            </p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          disabled={uploading}
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload replacement resume PDF"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-[4px] bg-signal px-4 py-2 font-display text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload size={14} aria-hidden="true" />
          <span>{uploading ? 'Replacing…' : 'Choose & Replace PDF'}</span>
        </button>
      </div>

      {/* Inline upload status */}
      {feedback && (
        <div
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={`flex flex-wrap items-center justify-between gap-2 rounded-[4px] border px-3.5 py-2.5 text-xs ${
            feedback.kind === 'error'
              ? 'border-spidey/30 bg-spidey/10 text-spidey'
              : 'border-signal/30 bg-signal/10 text-bone'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {feedback.kind === 'success' && (
              <CheckCircle2 size={15} aria-hidden="true" className="shrink-0 text-signal" />
            )}
            <span>{feedback.text}</span>
          </span>
          {feedback.commitUrl && (
            <a
              href={feedback.commitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-display font-semibold text-signal underline underline-offset-4"
            >
              View commit <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      )}

      <Field
        label="Resume PDF path / URL"
        hint="Change path before uploading to rename in public/ (editing text alone won't rename existing files)"
      >
        <TextInput value={resumeUrl} onChange={onResumeUrlChange} />
      </Field>
    </div>
  )
}
