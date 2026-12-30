import { sampleCatalogue } from './catalogue/repository.js'
import 'dotenv/config'
import mongoose from 'mongoose'
import { z } from 'zod'
import { createApp } from './app.js'

const config = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().default('')
}).safeParse(process.env)

if (!config.success) {
  console.error('PORT must be an integer from 1 to 65535.')
  process.exit(1)
}

const { PORT, MONGODB_URI } = config.data
const demo = process.argv.includes('--demo')
if (MONGODB_URI && !demo) {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
  } catch {
    console.error('MongoDB connection failed. Check server/.env, credentials and network access.')
    process.exit(1)
  }
}

function databaseStatus() {
  if (demo) return 'demo'
  if (!MONGODB_URI) return 'unconfigured'
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
}

const server = createApp(databaseStatus, demo ? sampleCatalogue : undefined).listen(PORT, '127.0.0.1', () => {
  console.log(`API listening on http://127.0.0.1:${PORT} (MongoDB: ${databaseStatus()})`)
})

server.on('error', () => {
  console.error(`Could not start API on port ${PORT}. Check whether it is already in use.`)
  process.exit(1)
})
