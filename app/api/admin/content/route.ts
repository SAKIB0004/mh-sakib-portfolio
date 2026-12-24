import { revalidatePath, revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import {
  CONTENT_TAG,
  getContent,
  getStorageMode,
  saveContent,
  validateContent,
} from '@/lib/content'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const content = await getContent()
  return NextResponse.json({ content, mode: getStorageMode() })
}

export async function PUT(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { content?: unknown; commitMessage?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 })
  }

  const validated = validateContent(body.content)
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 })
  }

  const commitMessage = typeof body.commitMessage === 'string' ? body.commitMessage : undefined

  try {
    const result = await saveContent(validated.data, commitMessage)

    // Immediately invalidate Next.js cache across all portfolio routes & metadata
    revalidateTag(CONTENT_TAG)
    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/certifications')
    revalidatePath('/projects/[id]', 'page')
    revalidatePath('/manifest.webmanifest')
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save portfolio content.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
