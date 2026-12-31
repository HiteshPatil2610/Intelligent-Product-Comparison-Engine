import { Product } from './product.js'
import { samples } from './samples.js'

export function seedProducts() {
  return insertMissing(samples)
}

export async function insertMissing(products) {
  await Promise.all(products.map(sample => new Product(sample).validate()))
  await Product.init()
  // Insert missing SKUs only, preserving edits to previously seeded products.
  const operations = products.map(sample => ({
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
