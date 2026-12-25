import nodemailer from 'nodemailer'
import { env } from './env.js'
import { httpError } from '../utils/http-error.js'

export async function sendPasswordResetEmail(email, token) {
  const { host, port, user, password, from } = env.smtp
  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !user ||
    !password ||
    !from
  ) {
    throw httpError(503, 'Password reset email is not configured.')
  }

  let frontendUrl
  try {
    frontendUrl = new URL(env.frontendUrl)
  } catch {
    throw httpError(503, 'Password reset email is not configured.')
  }
  if (!['http:', 'https:'].includes(frontendUrl.protocol)) {
    throw httpError(503, 'Password reset email is not configured.')
  }

  const resetUrl = new URL('/reset-password', frontendUrl)
  resetUrl.hash = new URLSearchParams({ token }).toString()

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: password },
  })

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: 'Reset your ZaroClassic password',
      text: `Use this link to reset your ZaroClassic password. It expires in 30 minutes:\n\n${resetUrl.toString()}\n\nIf you did not request this, you can ignore this email.`,
    })
  } catch (error) {
    console.error(`Password reset email delivery failed (${error.name}).`)
    throw httpError(502, 'Password reset email could not be sent. Please try again later.')
  }
}
