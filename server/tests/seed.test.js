import { samples } from '../src/catalogue/samples.js'
import { expect, it, vi } from 'vitest'
import { Product } from '../src/catalogue/product.js'
import { seedProducts } from '../src/catalogue/seedProducts.js'

it('requests insert-only upserts keyed by SKU on every run', async () => {
  const rows = new Map()
  vi.spyOn(Product, 'init').mockResolvedValue(Product)
  vi.spyOn(Product, 'bulkWrite').mockImplementation(async operations => {
    const before = rows.size
    for (const { updateOne } of operations) {
      const { filter, update, upsert } = updateOne
      expect(upsert).toBe(true)
      expect(Object.keys(update)).toEqual(['$setOnInsert'])
      expect(filter).toEqual({ sku: update.$setOnInsert.sku })
      if (!rows.has(filter.sku)) rows.set(filter.sku, update.$setOnInsert)
    }
    return { upsertedCount: rows.size - before }
  })
  try {
    expect(await seedProducts()).toBe(samples.length)
    rows.get('HP-01').pricePaise = 100
    expect(await seedProducts()).toBe(0)
    expect(rows.get('HP-01').pricePaise).toBe(100)
  } finally {
    vi.restoreAllMocks()
  }
})
