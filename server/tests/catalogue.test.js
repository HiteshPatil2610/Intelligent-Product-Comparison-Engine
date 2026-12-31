import { samples } from '../src/catalogue/samples.js'
import request from 'supertest'
import { expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { productFilter, sampleCatalogue } from '../src/catalogue/repository.js'

const app = createApp(() => 'demo', sampleCatalogue)
const offline = createApp(() => 'unconfigured')

it('serves category metadata even without MongoDB', async () => {
  const { body } = await request(offline).get('/api/categories').expect(200)
  expect(body.headphones.specs.anc.type).toBe('boolean')
  expect(body['power-banks'].common.pricePaise.direction).toBe('lower')
})

it('lists all seeded products ordered by SKU', async () => {
  const { body } = await request(app).get('/api/products').expect(200)
  expect(body).toHaveLength(samples.length)
  expect(body.map(p => p.sku)).toEqual(body.map(p => p.sku).sort())
})

it.each([
  [{ category: 'power-banks' }, 8],
  [{ search: '  vELa ' }, 4],
  [{ search: 'Drift', category: 'headphones' }, 2],
  [{ search: 'Drift', category: 'power-banks' }, 0],
  [{ search: '.*' }, 0]
])('applies filters %j', async (query, count) => {
  const { body } = await request(app).get('/api/products').query(query).expect(200)
  expect(body).toHaveLength(count)
})

it('escapes MongoDB regex metacharacters for both fields', () => {
  const filter = productFilter({ category: 'headphones', search: 'A.*[x]' })
  expect(filter.category).toBe('headphones')
  for (const regex of [filter.$or[0].name, filter.$or[1].brand]) {
    expect(regex.test('abcx')).toBe(false)
    expect(regex.test('a.*[x]')).toBe(true)
  }
})

it.each(['category=tv', 'search=%20', 'search=' + 'a'.repeat(81), 'search=x&search=y', 'sort=price'])(
  'rejects invalid query %s', async query => {
    await request(app).get('/api/products?' + query).expect(400)
  }
)

it('distinguishes valid, missing and malformed SKUs', async () => {
  const { body } = await request(app).get('/api/products/hp-01').expect(200)
  expect(body).toMatchObject({ sku: 'HP-01', pricePaise: 199900 })
  await request(app).get('/api/products/HP-99').expect(404, { error: 'Product not found' })
  await request(app).get('/api/products/!').expect(400)
})

it('returns 503 for offline database reads', async () => {
  await request(offline).get('/api/products').expect(503)
  await request(offline).get('/api/products/HP-01').expect(503)
})

it('hides unexpected repository errors', async () => {
  const broken = createApp(() => 'connected', { list: async () => { throw new Error('private') } })
  await request(broken).get('/api/products').expect(500, { error: 'Internal server error' })
})
