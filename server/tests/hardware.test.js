import { expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { sampleCatalogue } from '../src/catalogue/repository.js'
import { hardwareCategories, hardwareProducts } from '../src/catalogue/hardware.js'
import { Product } from '../src/catalogue/product.js'

const app = createApp(() => 'demo', sampleCatalogue)

it.each(Object.keys(hardwareCategories))('validates and ranks the %s profile', async key => {
  const { specs } = hardwareCategories[key]
  const products = hardwareProducts.filter(p => p.category === key)
  expect(products.length).toBeGreaterThanOrEqual(2)
  const scored = Object.values(specs).filter(spec => spec.direction)
  expect(scored.reduce((sum, spec) => sum + spec.weight, 0)).toBe(100)
  for (const field of scored) expect(field.max).toBeGreaterThan(field.min)
  for (const product of products) {
    await new Product(product).validate()
    for (const [field, spec] of Object.entries(specs)) {
      if (!spec.vendor || spec.vendor === product.brand) expect(product.specs[field]).toBeDefined()
    }
  }
  const skus = products.map(p => p.sku)
  const { body } = await request(app).post('/api/compare').send({ skus }).expect(200)
  expect(body.category).toBe(key)
  expect(body.ranking).toHaveLength(products.length)
  for (const row of body.ranking) {
    expect(row.score).toBeGreaterThanOrEqual(0)
    expect(row.score).toBeLessThanOrEqual(100)
    expect(Object.values(row.points).reduce((a,b) => a + b, 0)).toBeCloseTo(row.score)
  }
})

it('keeps real and fictional headphones in separate comparison groups', async () => {
  await request(app).post('/api/compare').send({ skus: ['SONY-XM5', 'HP-01'] }).expect(400)
})
