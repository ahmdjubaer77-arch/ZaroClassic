import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'
import { Session } from '../models/index.js'
import { httpError } from './http-error.js'

const sessionCookieNames = {
  customer: 'zc_customer_session',
  admin: 'zc_admin_session',
}
const csrfCookieNames = {
  customer: 'zc_customer_csrf',
  admin: 'zc_admin_csrf',
}

export function hashToken(value) {
  return createHash('sha256').update(value).digest('hex')
}

function isSameSecret(value, storedHash) {
  if (typeof value !== 'string' || typeof storedHash !== 'string') return false
  const valueHash = Buffer.from(hashToken(value), 'hex')
  const expectedHash = Buffer.from(storedHash, 'hex')
  return (
    valueHash.length === expectedHash.length &&
    timingSafeEqual(valueHash, expectedHash)
  )
}

export function getSessionCookieName(kind) {
  return sessionCookieNames[kind]
}

export function getCsrfCookieName(kind) {
  return csrfCookieNames[kind]
}

function cookieOptions(httpOnly, maxAge) {
  return {
    httpOnly,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    path: '/',
    ...(maxAge ? { maxAge } : {}),
  }
}

export function clearAuthCookies(response, kind) {
  response.clearCookie(sessionCookieNames[kind], cookieOptions(true))
  response.clearCookie(csrfCookieNames[kind], cookieOptions(false))
}

export async function createAuthSession({ kind, ownerId, request, response }) {
  const oldToken = request.cookies?.[sessionCookieNames[kind]]
  if (oldToken) {
    await Session.deleteOne({ tokenHash: hashToken(oldToken), kind })
  }

  const token = randomBytes(32).toString('base64url')
  const csrfToken = randomBytes(32).toString('base64url')
  const session = new Session({
    kind,
    tokenHash: hashToken(token),
    csrfTokenHash: hashToken(csrfToken),
    user: kind === 'customer' ? ownerId : null,
    admin: kind === 'admin' ? ownerId : null,
    expiresAt: new Date(Date.now() + env.sessionDurationMs),
  })
  await session.save()

  response.cookie(
    sessionCookieNames[kind],
    token,
    cookieOptions(true, env.sessionDurationMs),
  )
  response.cookie(
    csrfCookieNames[kind],
    csrfToken,
    cookieOptions(false, env.sessionDurationMs),
  )
}

export async function endAuthSession(request, response, kind, session) {
  if (session) {
    await Session.deleteOne({ _id: session._id })
  } else {
    const token = request.cookies?.[sessionCookieNames[kind]]
    if (token) {
      await Session.deleteOne({ tokenHash: hashToken(token), kind })
    }
  }
  clearAuthCookies(response, kind)
}

export function verifyCsrfToken(cookieToken, headerToken, storedHash) {
  return (
    typeof cookieToken === 'string' &&
    typeof headerToken === 'string' &&
    isSameSecret(cookieToken, storedHash) &&
    isSameSecret(headerToken, storedHash) &&
    isSameSecret(cookieToken, hashToken(headerToken))
  )
}

export function validatePassword(password) {
  if (
    typeof password !== 'string' ||
    password.length < 12 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw httpError(400, 'Password must be at least 12 characters and no more than 72 bytes.')
  }
  return password
}

export function validateEmail(email) {
  if (
    typeof email !== 'string' ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw httpError(400, 'A valid email address is required.')
  }
  return email.trim().toLowerCase()
}

export function sanitizeUser(user) {
  return {
    id: user.id ?? user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone ?? '',
    addresses: user.addresses ?? [],
    profileImage: user.profileImage?.contentType
      ? { url: '/customer/profile/image' }
      : user.profileImage?.url
        ? {
            url: user.profileImage.url,
            publicId: user.profileImage.publicId,
          }
        : null,
    emailVerifiedAt: user.emailVerifiedAt ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export function sanitizeAdmin(admin) {
  return {
    id: admin.id ?? admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
    permissions: admin.permissions ?? [],
  }
}
