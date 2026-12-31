import { expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { sampleCatalogue } from '../src/catalogue/repository.js'
import { phones, phoneCategory } from '../src/catalogue/phones.js'
import { rankProducts } from '../src/comparison/rank.js'

const score = items => rankProducts(items, phoneCategory)
const changed = overrides => ({ ...phones[0], sku: 'TEST', specs: { ...phones[0].specs, ...overrides } })

it('contains complete phone rows and a 100 point budget', () => {
  for (const phone of phones) {
    for (const key of Object.keys(phoneCategory.specs)) expect(phone.specs[key]).toBeDefined()
  }
  expect(score(phones).criteria.reduce((sum, field) => sum + field.maxPoints, 0)).toBeCloseTo(100)
})

it('keeps a one gram gap small and rewards the faster CPU', () => {
  const faster = changed({ weightGrams: 172, multiCore: 6990 })
  const result = score([phones[0], faster])
  const [first, second] = result.ranking
  expect(first.sku).toBe('TEST')
  expect(first.points.multiCore - second.points.multiCore).toBeCloseTo(2.5)
  expect(second.points.weightGrams - first.points.weightGrams).toBeCloseTo(2 / 120)
})

it('preserves a score when the comparison set changes', () => {
  const pair = score(phones.slice(0, 2))
  for (const row of pair.ranking) {
    expect(score(phones).ranking.find(item => item.sku === row.sku).score).toEqual(row.score)
  }
})

it('does not redistribute missing benchmark points or exceed fixed bands', () => {
  expect(score([phones[0], changed({ multiCore: undefined })]).outcome).toBe('incomplete')
  const result = score([phones[0], changed({ multiCore: 15000 })])
  expect(result.ranking[0].points.multiCore).toBe(25)
})

it('rejects attempts to score descriptive attributes', async () => {
  await request(createApp(() => 'demo', sampleCatalogue)).post('/api/compare')
    .send({ skus: ['PH-15', 'PH-16'], weights: { frame: 100 } }).expect(400)
})
