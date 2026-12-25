import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import { env } from '../config/env.js'
import { Admin } from '../models/index.js'

const { name, email, password, role } = env.bootstrapAdmin

if (
  !name ||
  !email ||
  !password ||
  !['owner', 'admin', 'editor'].includes(role) ||
  password.length < 12 ||
  Buffer.byteLength(password, 'utf8') > 72 ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
) {
  console.error('Set valid INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_PASSWORD, and INITIAL_ADMIN_ROLE values.')
  process.exitCode = 1
} else {
  try {
    await connectDatabase(env.mongoUri)
    await Admin.create({
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 12),
      role,
    })
    console.info(`Admin account created with the ${role} role.`)
  } catch (error) {
    console.error(`Admin provisioning failed (${error.name}).`)
    process.exitCode = 1
  } finally {
    if (mongoose.connection.readyState !== 0) {
      try {
        await disconnectDatabase()
      } catch (error) {
        console.error(`Database cleanup failed (${error.name}).`)
        process.exitCode = 1
      }
    }
  }
}
