import { NextRequest, NextResponse } from 'next/server'
import {
  ADMIN_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  checkRateLimit,
  clearRateLimit,
  createSessionToken,
  isAdminAuthenticated,
  isPinConfigured,
  recordFailedAttempt,
  verifyPin,
} from '@/lib/admin-auth'
import { getStorageMode } from '@/lib/content'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return req.headers.get('x-real-ip')?.trim() || 'local'
}

export async function GET() {
  return NextResponse.json({
    authenticated: isAdminAuthenticated(),
    pinConfigured: isPinConfigured(),
    mode: getStorageMode(),
  })
}

export async function POST(req: NextRequest) {
  if (!isPinConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_PIN is not configured in environment variables (minimum 4 characters).' },
      { status: 503 }
    )
  }

  const ip = getClientIp(req)
  const rate = checkRateLimit(ip)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${Math.ceil((rate.retryAfterSec ?? 60) / 60)} minute(s).` },
      { status: 429 }
    )
  }

  let body: { pin?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const pin = typeof body.pin === 'string' ? body.pin : ''
  if (!verifyPin(pin)) {
    recordFailedAttempt(ip)
    return NextResponse.json({ error: 'Incorrect PIN.' }, { status: 401 })
  }

  clearRateLimit(ip)
  const token = createSessionToken()
  const res = NextResponse.json({ ok: true, mode: getStorageMode() })
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return res
}
