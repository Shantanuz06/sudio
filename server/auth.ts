import crypto from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import type { AuthStatus } from '../shared/auth'
import { getAppSettings } from './store'

export const SESSION_COOKIE = 'sudio_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30

const MASTER_PASSWORD = process.env.MASTER_PASSWORD ?? ''
const SESSION_SECRET =
  process.env.SESSION_SECRET || MASTER_PASSWORD || 'sudio-local-session-secret'

export const MEDIA_ACCESS_TOKEN =
  process.env.MEDIA_ACCESS_TOKEN ||
  crypto.createHmac('sha256', SESSION_SECRET).update('media-access').digest('hex')

export const hasMasterPassword = (): boolean => Boolean(MASTER_PASSWORD)

export const hashSitePassword = (
  password: string,
): { sitePasswordHash: string; sitePasswordSalt: string } => {
  const sitePasswordSalt = crypto.randomBytes(16).toString('hex')
  const sitePasswordHash = crypto.scryptSync(password, sitePasswordSalt, 64).toString('hex')
  return { sitePasswordHash, sitePasswordSalt }
}

const safeEqual = (left: string, right: string): boolean => {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  if (leftBuffer.length !== rightBuffer.length) {
    return false
  }
  return crypto.timingSafeEqual(leftBuffer, rightBuffer)
}

export const verifyAccessPassword = (password: string): boolean => {
  if (MASTER_PASSWORD && safeEqual(password, MASTER_PASSWORD)) {
    return true
  }
  const settings = getAppSettings()
  if (!settings.sitePasswordHash || !settings.sitePasswordSalt) {
    return false
  }
  try {
    const hash = crypto
      .scryptSync(password, settings.sitePasswordSalt, 64)
      .toString('hex')
    return safeEqual(hash, settings.sitePasswordHash)
  } catch {
    return false
  }
}

export const hasAccessPassword = (): boolean => {
  const settings = getAppSettings()
  return Boolean(MASTER_PASSWORD || (settings.sitePasswordHash && settings.sitePasswordSalt))
}

const sign = (expiresAt: number): string =>
  crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`sudio-session:${expiresAt}`)
    .digest('hex')

const createToken = (): string => {
  const expiresAt = Date.now() + SESSION_TTL_MS
  return `${expiresAt}.${sign(expiresAt)}`
}

const verifyToken = (token: string | undefined): boolean => {
  if (!token) {
    return false
  }
  const [expiresAtRaw, signature] = token.split('.')
  const expiresAt = Number(expiresAtRaw)
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now() || !signature) {
    return false
  }
  return safeEqual(signature, sign(expiresAt))
}

const parseCookies = (header: string | undefined): Record<string, string> => {
  const cookies: Record<string, string> = {}
  if (!header) {
    return cookies
  }
  for (const part of header.split(';')) {
    const separator = part.indexOf('=')
    if (separator === -1) {
      continue
    }
    const name = part.slice(0, separator).trim()
    const value = part.slice(separator + 1).trim()
    if (!name) {
      continue
    }
    try {
      cookies[name] = decodeURIComponent(value)
    } catch {
      cookies[name] = value
    }
  }
  return cookies
}

export const isAuthenticated = (req: Request): boolean => {
  if (!hasAccessPassword()) {
    return true
  }
  const cookies = parseCookies(req.headers.cookie)
  return verifyToken(cookies[SESSION_COOKIE])
}

export const sessionCookie = (): string => {
  const maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000)
  return `${SESSION_COOKIE}=${encodeURIComponent(createToken())}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}`
}

export const clearedSessionCookie = (): string =>
  `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`

export const authStatus = (req: Request): AuthStatus => {
  const settings = getAppSettings()
  return {
    authenticated: isAuthenticated(req),
    hasSitePassword: Boolean(settings.sitePasswordHash && settings.sitePasswordSalt),
    hasMasterPassword: hasMasterPassword(),
  }
}

const isPublicPath = (path: string): boolean =>
  path === '/api/health' || path === '/api/auth' || path.startsWith('/api/auth/')

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  if (isPublicPath(req.path)) {
    next()
    return
  }
  if (!hasAccessPassword()) {
    next()
    return
  }
  const requestPath = `${req.baseUrl ?? ''}${req.path ?? ''}`
  const isMediaRequest =
    req.method === 'GET' &&
    (requestPath.startsWith('/uploads/') || requestPath.startsWith('/renders/'))
  if (
    isMediaRequest &&
    typeof req.query.access === 'string' &&
    safeEqual(req.query.access, MEDIA_ACCESS_TOKEN)
  ) {
    next()
    return
  }
  if (isAuthenticated(req)) {
    next()
    return
  }
  res.status(401).json({ error: 'Authentication required.' })
}
