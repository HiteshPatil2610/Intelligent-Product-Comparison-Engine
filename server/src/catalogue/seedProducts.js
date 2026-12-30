import { Product } from './product.js'
import { samples } from './samples.js'

export async function seedProducts() {
  await Promise.all(samples.map(sample => new Product(sample).validate()))
  await Product.init()
  // Insert missing SKUs only, preserving edits to previously seeded products.
  const operations = samples.map(sample => ({
    updateOne: {
      filter: { sku: sample.sku },
      update: { $setOnInsert: { ...sample, createdAt: new Date(), updatedAt: new Date() } },
      upsert: true,
      timestamps: false
    }
  }))
  const result = await Product.bulkWrite(operations)
  return result.upsertedCount
}
