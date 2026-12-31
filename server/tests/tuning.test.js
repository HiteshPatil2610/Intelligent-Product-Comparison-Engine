import { comparisonProfile } from '../../shared/profile.mjs'
import { it, expect } from 'vitest'
import { categories } from '../src/catalogue/categories.js'
import { samples } from '../src/catalogue/samples.js'
import { rankProducts } from '../../shared/rank.mjs'

for (const [id, rules] of Object.entries(categories)) {
  if (!rules.fixedBands) continue
  const items = samples.filter(p => p.category === id)
  it(id + ' preserves rankings under reordering and proportional priorities', () => {
    const active = comparisonProfile(rules, items)
    const weights = Object.fromEntries(Object.entries(active.specs)
      .filter(([, field]) => field.direction).map(([key, field]) => [key, field.weight * 2]))
    const actual = rankProducts([...items].reverse(), active, weights)
    const expected = rankProducts(items, active)
    expect(actual.ranking).toHaveLength(items.length)
    expect(actual.ranking).toEqual(expected.ranking)
    expect(actual.winners).toEqual(expected.winners)
    expect(actual.criteria.map(c => c.maxPoints)).toEqual(expected.criteria.map(c => c.maxPoints))
  })

  it(id + ' stays monotonic within bounds and handles saturated values', () => {
    for (const [key, field] of Object.entries(rules.specs)) {
      if (!field.direction) continue
      const input = [field.min, (field.min + field.max) / 2, field.max, field.max + 1]
      const products = input.map((value, i) => ({ sku: String(i), specs: { [key]: value } }))
      const result = rankProducts(products, rules, { [key]: 1 })
      const scores = products.map(p => result.ranking.find(r => r.sku === p.sku).score)
      expect(scores[2]).toBeCloseTo(scores[3])
      if (field.direction === 'lower') scores.reverse()
      expect(scores[0]).toBeCloseTo(0)
      expect(scores[3]).toBeCloseTo(100)
      expect(scores).toEqual([...scores].sort((a, b) => a - b))
      if (field.knee) expect(scores[1]).toBeGreaterThan(50)
    }
  })
}

it('flags a one gram advantage as close, preserving the exact order', () => {
  const phone = samples.find(p => p.category === 'phones')
  const lighter = { ...phone, sku: 'TEST', specs: { ...phone.specs, weightGrams: phone.specs.weightGrams - 1 } }
  expect(rankProducts([phone, lighter], categories.phones)).toMatchObject({ close: true, winners: ['TEST'] })
})

it('gives shared controller capabilities equal scores when optional extras are disabled', () => {
  const pads = samples.filter(p => p.category === 'controllers')
  expect(rankProducts(pads, categories.controllers, { hall: 50, polling: 50 }).outcome).toBe('tie')
})
