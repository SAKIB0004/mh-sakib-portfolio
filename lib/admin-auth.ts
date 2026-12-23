import { createHash, createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE_NAME = 'mhs_admin_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours

const MAX_FAILED_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes

type AttemptRecord = { count: number; resetAt: number }
const attempts = new Map<string, AttemptRecord>()

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest()
}

function getConfiguredPin(): string {
  return process.env.ADMIN_PIN?.trim() ?? ''
}

function getSessionSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim()
  if (explicit) return explicit
  const pin = getConfiguredPin()
  return createHash('sha256')
    .update(`${pin}:mhs-portfolio-admin-session-v1`, 'utf8')
    .digest('hex')
}

export function isPinConfigured(): boolean {
  return getConfiguredPin().length >= 4
}

export function verifyPin(input: string): boolean {
  const expected = getConfiguredPin()
  if (!expected || !input) return false
  return timingSafeEqual(sha256(input.trim()), sha256(expected))
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now()
  const rec = attempts.get(ip)
  if (!rec) return { allowed: true }
  if (now >= rec.resetAt) {
    attempts.delete(ip)
    return { allowed: true }
  }
  if (rec.count >= MAX_FAILED_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.resetAt - now) / 1000) }
  }
  return { allowed: true }
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now()
  const rec = attempts.get(ip)
  if (!rec || now >= rec.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
  } else {
    rec.count += 1
  }
}

export function clearRateLimit(ip: string): void {
  attempts.delete(ip)
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  const payload = Buffer.from(JSON.stringify({ exp }), 'utf8').toString('base64url')
  const sig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !isPinConfigured()) return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [payload, sig] = parts
  const expectedSig = createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url')

  const a = Buffer.from(sig, 'utf8')
  const b = Buffer.from(expectedSig, 'utf8')
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number
    }
    return typeof parsed.exp === 'number' && parsed.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export function isAdminAuthenticated(): boolean {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value
  return verifySessionToken(token)
}
