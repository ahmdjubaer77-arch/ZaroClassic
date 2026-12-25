import mongoose from 'mongoose'

function logConnectionError(error) {
  const message = error.message.replace(
    /mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi,
    '[redacted MongoDB URI]',
  )

  console.error(`MongoDB connection error (${error.name}): ${message}`)
}

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to start the API.')
  }

  try {
    await mongoose.connect(uri)
    mongoose.connection.on('error', logConnectionError)
    console.info(`MongoDB connected${mongoose.connection.name ? ` to ${mongoose.connection.name}` : ''}.`)
  } catch (error) {
    logConnectionError(error)
    throw new Error('Could not connect to MongoDB.', { cause: error })
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect()
  console.info('MongoDB connection closed.')
}
