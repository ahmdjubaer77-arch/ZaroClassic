import bcrypt from 'bcryptjs'
import { Admin } from '../models/index.js'
import {
  createAuthSession,
  endAuthSession,
  sanitizeAdmin,
  validateEmail,
} from '../utils/auth.js'
import { httpError } from '../utils/http-error.js'

function validateLoginBody(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !['email', 'password'].includes(key)) ||
    !Object.hasOwn(body, 'email') ||
    !Object.hasOwn(body, 'password')
  ) {
    throw httpError(400, 'Email and password are required.')
  }
}

export async function loginAdmin(request, response) {
  validateLoginBody(request.body)
  const email = validateEmail(request.body.email)
  if (
    typeof request.body.password !== 'string' ||
    Buffer.byteLength(request.body.password, 'utf8') > 72
  ) {
    throw httpError(400, 'Invalid email or password.')
  }

  const admin = await Admin.findOne({ email, isActive: true }).select('+passwordHash')
  const passwordMatches =
    admin && (await bcrypt.compare(request.body.password, admin.passwordHash))
  if (!passwordMatches) throw httpError(401, 'Invalid email or password.')

  admin.lastLoginAt = new Date()
  await admin.save()
  await createAuthSession({
    kind: 'admin',
    ownerId: admin._id,
    request,
    response,
  })
  response.json({ success: true, data: { admin: sanitizeAdmin(admin) } })
}

export async function logoutAdmin(request, response) {
  await endAuthSession(request, response, 'admin', request.authSession)
  response.json({ success: true, data: null })
}
