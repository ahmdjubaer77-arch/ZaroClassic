import app from './app.js'
import { env } from './config/env.js'
import { connectDatabase, disconnectDatabase } from './config/database.js'

function listen() {
  return new Promise((resolve, reject) => {
    const server = app.listen(env.port, () => resolve(server))
    server.once('error', reject)
  })
}

async function startServer() {
  await connectDatabase(env.mongoUri)
  let server
  try {
    server = await listen()
  } catch (error) {
    try {
      await disconnectDatabase()
    } catch (disconnectError) {
      console.error('MongoDB shutdown error after HTTP startup failure:', disconnectError)
    }
    throw error
  }
  console.info(`ZaroClassic API listening on port ${env.port} (${env.nodeEnv})`)

  let isShuttingDown = false
  const shutdown = (signal) => {
    if (isShuttingDown) return
    isShuttingDown = true
    console.info(`${signal} received; shutting down gracefully.`)

    server.close(async (error) => {
      if (error) {
        console.error('HTTP server shutdown error:', error)
        process.exitCode = 1
      }

      try {
        await disconnectDatabase()
      } catch (disconnectError) {
        console.error('MongoDB shutdown error:', disconnectError)
        process.exitCode = 1
      }
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

startServer().catch((error) => {
  console.error('API startup failed:', error.message)
  process.exitCode = 1
})
