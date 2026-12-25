import { Admin, Session, User } from '../models/index.js'
import {
  getCsrfCookieName,
  getSessionCookieName,
  hashToken,
  verifyCsrfToken,
} from '../utils/auth.js'
import { httpError } from '../utils/http-error.js'

async function authenticate(request, kind) {
  const token = request.cookies?.[getSessionCookieName(kind)]
  if (!token || token.length > 128) {
    throw httpError(401, 'Authentication is required.')
  }

  const session = await Session.findOne({
    kind,
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).select('+csrfTokenHash')
  if (!session) throw httpError(401, 'Authentication is required.')

  const account =
    kind === 'customer'
      ? await User.findOne({ _id: session.user, isActive: true })
      : await Admin.findOne({ _id: session.admin, isActive: true })
  if (!account) {
    await Session.deleteOne({ _id: session._id })
    throw httpError(401, 'Authentication is required.')
  }

  request.authSession = session
  if (kind === 'customer') request.customer = account
  else request.admin = account
}

export async function requireCustomer(request, _response, next) {
  await authenticate(request, 'customer')
  next()
}

export async function requireAdmin(request, _response, next) {
  await authenticate(request, 'admin')
  next()
}

export async function optionalCustomer(request, _response, next) {
  const token = request.cookies?.[getSessionCookieName('customer')]
  if (!token) {
    next()
    return
  }

  try {
    await authenticate(request, 'customer')
    next()
  } catch (error) {
    if (error.status === 401) {
      request.authSession = undefined
      request.customer = undefined
      next()
      return
    }
    next(error)
  }
}

export function requireCsrf(request, _response, next) {
  const kind = request.authSession?.kind
  if (!kind) {
    next(httpError(401, 'Authentication is required.'))
    return
  }

  const valid = verifyCsrfToken(
    request.cookies?.[getCsrfCookieName(kind)],
    request.get('x-csrf-token'),
    request.authSession.csrfTokenHash,
  )
  if (!valid) {
    next(httpError(403, 'A valid CSRF token is required.'))
    return
  }
  next()
}

export function optionalCsrf(request, response, next) {
  if (!request.authSession) {
    next()
    return
  }
  requireCsrf(request, response, next)
}

export function authorizeAdminRoles(...roles) {
  return (request, _response, next) => {
    if (!request.admin || !roles.includes(request.admin.role)) {
      next(httpError(403, 'Your admin role cannot perform this action.'))
      return
    }
    next()
  }
}
