import 'dotenv/config'
import mongoose from 'mongoose'
import { seedProducts } from './catalogue/seedProducts.js'

const uri = process.env.MONGODB_URI?.trim()
if (!uri) {
  console.error('Set MONGODB_URI in server/.env before seeding.')
  process.exit(1)
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
  console.log('New sample products inserted:', await seedProducts())
} catch (error) {
  console.error('Catalogue seed failed:', error.name)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
