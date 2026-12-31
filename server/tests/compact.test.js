import { expect, it } from 'vitest'
import mongoose from 'mongoose'
import { pack, unpack } from '../src/catalogue/compact.js'
import { samples } from '../src/catalogue/samples.js'
import { rankProducts } from '../../shared/rank.mjs'
import { categories } from '../src/catalogue/categories.js'

it('round trips every catalogue spec through BSON and saves space', () => {
  const bson = mongoose.mongo.BSON
  let before = 0, after = 0
  for (const { specs } of samples) {
    const original = bson.serialize(specs, { ignoreUndefined: true })
    const stored = bson.serialize(pack(specs))
    expect(unpack(bson.deserialize(stored))).toEqual(bson.deserialize(original))
    before += original.length
    after += stored.length
  }
  expect(after).toBeLessThan(before * 0.8)
})

it('supports older raw records, token-shaped strings, missing values and unknown fields', () => {
  const fields = { extra: '~10:literal', foo: '~~', wireless: false, bumpers: 0, x: null, label: '漢字' }
  expect(unpack(fields)).toEqual(fields)
  expect(unpack(pack(fields))).toEqual(fields)
  expect(() => unpack({ _v: 99 })).toThrow('Unsupported')
  expect(() => unpack({ _v: 1, _test: '~zzz:' })).toThrow('Unknown')
})

it('does not award capacity twice through proportional endurance ratings', () => {
  expect(categories.ssds.specs.endurance.weight).toBe(0)
  const [first, second] = samples.filter(p => p.category === 'ssds')
  const pair = [first, { ...second, specs: { ...first.specs, endurance: 1200 } }]
  expect(rankProducts(pair, categories.ssds).outcome).toBe('tie')
  expect(rankProducts(pair, categories.ssds, { endurance: 100 }).winners).toEqual([second.sku])
})

it.each(['cpus', 'gpus'])('anchors %s to the reviewed reference and accounts for the entire gap', category => {
  const products = samples.filter(p => p.category === category)
  const result = rankProducts(products, categories[category])
  expect(result.ranking[0].score).toBeCloseTo(100)
  expect(result.differences.reduce((sum, field) => sum + field.delta, 0)).toBeCloseTo(result.gap)
  for (const field of result.criteria) {
    expect(Math.max(...products.map(p => p.specs[field.key]))).toBeLessThanOrEqual(field.max)
  }
})
