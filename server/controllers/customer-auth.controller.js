import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import { sendPasswordResetEmail } from '../config/mailer.js'
import { Session, User } from '../models/index.js'
import {
  clearAuthCookies,
  createAuthSession,
  endAuthSession,
  hashToken,
  sanitizeUser,
  validateEmail,
  validatePassword,
} from '../utils/auth.js'
import { httpError } from '../utils/http-error.js'

const bcryptRounds = 12

function validateBody(body, allowedFields, requiredFields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Request body must be a JSON object.')
  }
  const unknown = Object.keys(body).find((key) => !allowedFields.includes(key))
  if (unknown) throw httpError(400, `Unsupported field: ${unknown}.`)
  const missing = requiredFields.find((key) => !Object.hasOwn(body, key))
  if (missing) throw httpError(400, `Missing required field: ${missing}.`)
}

export async function registerCustomer(request, response) {
  validateBody(request.body, ['name', 'email', 'password'], ['name', 'email', 'password'])
  const name = typeof request.body.name === 'string' ? request.body.name.trim() : ''
  if (!name || name.length > 100) {
    throw httpError(400, 'Name must be between 1 and 100 characters.')
  }
  const email = validateEmail(request.body.email)
  const password = validatePassword(request.body.password)
  const user = await User.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, bcryptRounds),
  })

  try {
    await createAuthSession({
      kind: 'customer',
      ownerId: user._id,
      request,
      response,
    })
  } catch (error) {
    try {
      await User.deleteOne({ _id: user._id })
    } catch (cleanupError) {
      console.error(`Failed to remove a customer account after session creation failed (${cleanupError.name}).`)
    }
    throw error
  }
  response.status(201).json({ success: true, data: { user: sanitizeUser(user) } })
}

export async function loginCustomer(request, response) {
  validateBody(request.body, ['email', 'password'], ['email', 'password'])
  const email = validateEmail(request.body.email)
  if (
    typeof request.body.password !== 'string' ||
    Buffer.byteLength(request.body.password, 'utf8') > 72
  ) {
    throw httpError(400, 'Invalid email or password.')
  }

  const user = await User.findOne({ email, isActive: true }).select('+passwordHash')
  const passwordMatches =
    user && (await bcrypt.compare(request.body.password, user.passwordHash))
  if (!passwordMatches) throw httpError(401, 'Invalid email or password.')

  user.lastLoginAt = new Date()
  await user.save()
  await createAuthSession({
    kind: 'customer',
    ownerId: user._id,
    request,
    response,
  })
  response.json({ success: true, data: { user: sanitizeUser(user) } })
}

export async function logoutCustomer(request, response) {
  await endAuthSession(request, response, 'customer', request.authSession)
  response.json({ success: true, data: null })
}

export async function changeCustomerPassword(request, response) {
  validateBody(
    request.body,
    ['currentPassword', 'newPassword'],
    ['currentPassword', 'newPassword'],
  )
  if (
    typeof request.body.currentPassword !== 'string' ||
    Buffer.byteLength(request.body.currentPassword, 'utf8') > 72
  ) {
    throw httpError(400, 'Current password is invalid.')
  }

  const newPassword = validatePassword(request.body.newPassword)
  const user = await User.findById(request.customer._id).select('+passwordHash')
  if (!user) throw httpError(401, 'Authentication is required.')
  if (!(await bcrypt.compare(request.body.currentPassword, user.passwordHash))) {
    throw httpError(400, 'Current password is incorrect.')
  }
  if (request.body.currentPassword === newPassword) {
    throw httpError(400, 'Choose a new password that is different from your current one.')
  }

  user.passwordHash = await bcrypt.hash(newPassword, bcryptRounds)
  user.passwordResetTokenHash = null
  user.passwordResetExpiresAt = null
  await user.save()
  await Session.deleteMany({
    kind: 'customer',
    user: user._id,
    _id: { $ne: request.authSession._id },
  })

  response.json({
    success: true,
    data: { message: 'Password updated. Other signed-in sessions were ended.' },
  })
}

export async function requestPasswordReset(request, response) {
  validateBody(request.body, ['email'], ['email'])
  const email = validateEmail(request.body.email)
  const token = randomBytes(32).toString('hex')
  const user = await User.findOne({ email, isActive: true }).select(
    '+passwordResetTokenHash +passwordResetExpiresAt',
  )

  if (user) {
    user.passwordResetTokenHash = hashToken(token)
    user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000)
    await user.save()
  }

  if (user) {
    try {
      await sendPasswordResetEmail(email, token)
    } catch (error) {
      user.passwordResetTokenHash = null
      user.passwordResetExpiresAt = null
      try {
        await user.save()
      } catch (cleanupError) {
        console.error(`Failed to clear an unsent password reset token (${cleanupError.name}).`)
      }
      throw error
    }
  }

  response.status(202).json({
    success: true,
    data: { message: 'If an account exists for that email, reset instructions will be sent.' },
  })
}

export async function resetPassword(request, response) {
  validateBody(request.body, ['token', 'password'], ['token', 'password'])
  if (typeof request.body.token !== 'string' || !/^[a-f0-9]{64}$/i.test(request.body.token)) {
    throw httpError(400, 'Invalid or expired password reset token.')
  }
  const password = validatePassword(request.body.password)
  const user = await User.findOne({
    passwordResetTokenHash: hashToken(request.body.token),
    passwordResetExpiresAt: { $gt: new Date() },
    isActive: true,
  }).select('+passwordResetTokenHash +passwordResetExpiresAt')

  if (!user) throw httpError(400, 'Invalid or expired password reset token.')

  user.passwordHash = await bcrypt.hash(password, bcryptRounds)
  user.passwordResetTokenHash = null
  user.passwordResetExpiresAt = null
  await user.save()
  await Session.deleteMany({ kind: 'customer', user: user._id })
  clearAuthCookies(response, 'customer')
  response.json({
    success: true,
    data: { message: 'Password reset successfully. Please sign in again.' },
  })
}
