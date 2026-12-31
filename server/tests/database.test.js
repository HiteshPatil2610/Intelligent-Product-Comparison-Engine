import request from 'supertest'
import { createApp } from '../src/app.js'
import { expect, it } from 'vitest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { Product } from '../src/catalogue/product.js'
import { seedProducts } from '../src/catalogue/seedProducts.js'
import { samples } from '../src/catalogue/samples.js'

it('seeds once, enforces unique SKUs and preserves edits on a second run', async () => {
  const db = await MongoMemoryServer.create()
  try {
    await mongoose.connect(db.getUri('catalogue_test'))
    expect(await seedProducts()).toBe(samples.length)
    for (const category of ['headphones', 'power-banks']) {
      expect(await Product.countDocuments({ category })).toBe(8)
    }
    await expect(Product.create(samples[0])).rejects.toMatchObject({ code: 11000 })
    const app = createApp(() => 'connected')
    const stored = await Product.collection.findOne({ sku: 'CPU-13700K' })
    expect(stored.specs._v).toBe(1)
    const { body } = await request(app).get('/api/products').expect(200)
    const actual = new Map(body.map(p => [p.sku, p]))
    for (const sample of samples) expect(actual.get(sample.sku)).toEqual(JSON.parse(JSON.stringify(sample)))
    const result = await request(app).get('/api/products?category=headphones&search=vela').expect(200)
    expect(result.body.map(item => item.sku)).toEqual(['HP-01', 'HP-02'])
    await request(app).get('/api/products/HP-01').expect(200, samples[0])
    const filter = { sku: samples[0].sku }
    await Product.updateOne(filter, { $set: { pricePaise: 12345 } })
    expect(await seedProducts()).toBe(0)
    expect(await Product.countDocuments()).toBe(samples.length)
    expect((await Product.findOne(filter)).pricePaise).toBe(12345)
  } finally {
    await mongoose.disconnect()
    await db.stop()
  }
}, 600000)
