import { pack } from './compact.js'
import { measurements } from './measurements.js'
import { Product } from './product.js'
import { samples } from './samples.js'

function storedProduct(product) {
  const specs = { ...product.specs }
  // CPU and GPU benchmarks are overlaid at read time from the reviewed snapshot.
  for (const field of Object.keys(measurements[product.category] ?? {})) delete specs[field]
  return { ...product, specs: pack(specs, product.sku) }
}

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
      update: { $setOnInsert: { ...storedProduct(sample), createdAt: new Date(), updatedAt: new Date() } },
      upsert: true,
      timestamps: false
    }
  }))
  const result = await Product.bulkWrite(operations)
  return result.upsertedCount
}
