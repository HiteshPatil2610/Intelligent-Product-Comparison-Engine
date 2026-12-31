import { comparisonProfile } from '../../shared/profile.mjs'
import { expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { categories } from '../src/catalogue/categories.js'
import { samples } from '../src/catalogue/samples.js'
import { sampleCatalogue } from '../src/catalogue/repository.js'
import { rankProducts } from '../../shared/rank.mjs'
import { budgetView } from '../../shared/budget.mjs'

const app = createApp(() => 'demo', sampleCatalogue)
const compare = data => request(app).post('/api/compare').send(data)

for (const [key, rules] of Object.entries(categories)) {
  const items = samples.filter(p => p.category === key)
  const skus = items.slice(0, 4).map(p => p.sku)
  it(key + ' has complete scored data and distinct presets', () => {
    expect(items.length).toBeGreaterThanOrEqual(4)
    expect(new Set(rules.presets.map(p => p.id)).size).toBe(rules.presets.length)
    if (!rules.fixedBands) return
    for (const p of items) {
      expect(p.specs.manufacturerUrl).toMatch(/^https:\/\//)
      for (const [id, field] of Object.entries(comparisonProfile(rules, [p]).specs)) {
        if (field.direction) expect(p.specs[id]).toBeDefined()
      }
    }
  })
  for (const { id, weights } of rules.presets) {
    it(key + ' / ' + id + ' matches explicit API weights', async () => {
      expect(Object.values(weights).reduce((a, b) => a + b, 0)).toBe(100)
      const named = await compare({ skus, preset: id }).expect(200)
      const manual = await compare({ skus, weights }).expect(200)
      expect(named.body).toEqual(manual.body)
      expect(named.body.ranking).toHaveLength(4)
      expect(named.body.criteria.reduce((n, c) => n + c.maxPoints, 0)).toBeCloseTo(100)
    })
  }
}

it('rejects conflicting or irrelevant presets', async () => {
  const skus = ['PH-15', 'PH-16']
  await compare({ skus, preset: 'outdoors' }).expect(400)
  await compare({ skus, preset: 'gaming', weights: { metal: 100 } }).expect(400)
})

it('changes the mouse recommendation with the use case', () => {
  const pair = samples.filter(p => ['LOGI-G309', 'LOGI-SL2'].includes(p.sku))
  const rules = categories.mice
  expect(rules.presets.map(p => rankProducts(pair, rules, p.weights).winners[0]))
    .toEqual(['LOGI-SL2', 'LOGI-G309'])
})

it('uses local prices without modifying catalogue defaults', () => {
  const items = samples.filter(p => ['PH-15', 'PH-16'].includes(p.sku))
  const run = price => {
    const { products, rules } = budgetView(items, categories.phones, { 'PH-15': '25000', 'PH-16': price })
    return rankProducts(products, rules)
  }
  for (const invalid of ['', '0', '-1', '12.345', '1e5', undefined]) {
    expect(run(invalid).outcome).toBe('incomplete')
  }
  const result = run('50000')
  expect(result.winners).toEqual(['PH-15'])
  expect(result.ranking[0].points.affordability).toBeCloseTo(60)
  expect(result.ranking[1].points.affordability).toBeCloseTo(30)
  expect(rankProducts(items, categories.phones).winners).toEqual(['PH-16'])
})

it.each([
  ['cpus', 'rendering', 'CPU-14700K', 'single', 'RYZEN-9700X'],
  ['gpus', 'ai', 'RTX-5090', 'compact', 'RTX-5070'],
  ['monitors', 'esports', 'ASUS-VG27AQML1A', 'console', 'ASUS-VG28UQL1A'],
  ['keyboards', 'office', 'KEY-K4P', 'coding', 'KEY-K8P'],
  ['ssds', 'editing', 'SSD-990EP', 'system', 'SSD-990P'],
  ['ram', 'gaming', 'KF564C32BBK2-32', 'workstation', 'KF556C40BBK2-64'],
  ['tablets', 'drawing', 'TAB-PRO-M4', 'reading', 'TAB-MINI'],
  ['earbuds', 'fitness', 'BUD-P3', 'travel', 'BUD-P2']
])('%s changes the recommendation for different priorities', async (category, a, first, b, second) => {
  const skus = category === 'cpus' ? [first, second] :
    samples.filter(p => p.category === category).slice(0, 4).map(p => p.sku)
  for (const [preset, expected] of [[a, first], [b, second]]) {
    const { body } = await compare({ skus, preset }).expect(200)
    expect(body.winners).toEqual([expected])
  }
})

it('keeps computed DDR5 CAS delay consistent with the profile timings', () => {
  for (const { specs } of samples.filter(p => p.category === 'ram')) {
    const cl = Number(specs.timings.split('-')[0])
    expect(specs.latency).toBeCloseTo(2000 * cl / specs.speed, 3)
  }
})
