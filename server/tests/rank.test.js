import { expect, it } from 'vitest'
import { rankProducts } from '../src/comparison/rank.js'
import { categories } from '../src/catalogue/categories.js'

const products = [
  { sku: 'A', pricePaise: 200000, rating: 4, specs: { batteryHours: 20, anc: false } },
  { sku: 'B', pricePaise: 300000, rating: 4, specs: { batteryHours: 40, anc: true, weightGrams: 180 } },
  { sku: 'C', pricePaise: 250000, rating: 4, specs: { batteryHours: 30, anc: true, weightGrams: 150 } }
]
const rank = (weights, items = products) => rankProducts(items, categories.headphones, weights)

it('matches the worked example and reverses with the priorities', () => {
  const result = rank({ pricePaise: 70, batteryHours: 30 })
  expect(result.ranking.map(row => [row.sku, row.score])).toEqual([['A', 70], ['C', 50], ['B', 30]])
  expect(result.ranking[1].points).toEqual({ pricePaise: 35, batteryHours: 15 })
  expect(result.ranking[0].strengths).toEqual(['Price'])
  expect(result.ranking[0].tradeoffs).toEqual(['Battery life'])
  expect(rank({ pricePaise: 30, batteryHours: 70 }).winners).toEqual(['B'])
})

it('normalizes arbitrary weights and is independent of selection order', () => {
  const weights = { pricePaise: 7, batteryHours: 3 }
  expect(rank(weights)).toEqual(rank(weights, [...products].reverse()))
  expect(rank(weights).ranking[0].score).toBeCloseTo(70)
})

it('distinguishes missing, identical, disabled and false values', () => {
  const result = rank({ rating: 30, weightGrams: 35, anc: 10 })
  expect(result.excluded).toMatchObject({ rating: 'identical', weightGrams: 'missing', pricePaise: 'zero-weight' })
  expect(result.winners).toEqual(['B', 'C'])
  expect(result.ranking.map(row => row.score)).toEqual([100, 100, 0])
})

it('does not invent a winner when no weighted difference remains', () => {
  expect(rank({ rating: 50, weightGrams: 50 })).toMatchObject({
    outcome: 'no-difference', ranking: [], winners: []
  })
})

it('keeps true ties but does not round before selecting the winner', () => {
  expect(rank({ pricePaise: 1, batteryHours: 1 }).winners).toEqual(['A', 'B', 'C'])
  expect(rank({ pricePaise: 50.0001, batteryHours: 50 }).winners).toEqual(['A'])
})
