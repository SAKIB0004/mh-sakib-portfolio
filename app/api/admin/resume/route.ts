import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getContent } from '@/lib/content'
import { MAX_RESUME_BYTES, replaceResumePdf, validatePdfBuffer } from '@/lib/resume'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid multipart form upload.' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Please choose a PDF file to upload.' }, { status: 400 })
  }

  if (file.size === 0) {
    return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 })
  }

  if (file.size > MAX_RESUME_BYTES) {
    return NextResponse.json(
      {
        error: `PDF is too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maximum allowed size is 4 MB.`,
      },
      { status: 413 }
    )
  }

  const isPdfMime = file.type === 'application/pdf' || file.type === ''
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf')
  if (!isPdfMime && !isPdfExt) {
    return NextResponse.json({ error: 'Only PDF (.pdf) files are allowed.' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const check = validatePdfBuffer(buffer, file.name)
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 })
  }

  const currentUrlField = formData.get('currentResumeUrl')
  const commitMessageField = formData.get('commitMessage')

  // Use the live content's resumeUrl as fallback so we always replace the active public PDF
  let currentResumeUrl =
    typeof currentUrlField === 'string' && currentUrlField.trim() ? currentUrlField.trim() : ''
  if (!currentResumeUrl) {
    const content = await getContent()
    currentResumeUrl = content.site.resumeUrl
  }

  try {
    const result = await replaceResumePdf(buffer, {
      currentResumeUrl,
      commitMessage:
        typeof commitMessageField === 'string' && commitMessageField.trim()
          ? commitMessageField.trim()
          : undefined,
    })

    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to replace resume PDF.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
