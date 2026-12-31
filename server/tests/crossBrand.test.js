import { expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { categories } from '../src/catalogue/categories.js'
import { samples } from '../src/catalogue/samples.js'
import { sampleCatalogue } from '../src/catalogue/repository.js'
import { withMeasurements } from '../src/catalogue/measurements.js'
import { validateBatch } from '../src/importer/validate.js'
import { parseAmd } from '../src/importer/amd.js'
import { gpuResults, cpuResults } from '../src/importer/benchmarks.js'
import { rankProducts } from '../../shared/rank.mjs'

const app = createApp(() => 'demo', sampleCatalogue)
const product = sku => samples.find(p => p.sku === sku)

it.each([
  ['cpus', 'CPU-14700K', 'RYZEN-9700X', 'singleThread', 'cpuMark'],
  ['gpus', 'RTX-5070', 'RX-9070-16GB', 'rayFps', 'raster']
])('normalises %s by workload, independently of brand and selection', (id, a, b, first, second) => {
  const pair = [product(a), product(b)]
  const rules = categories[id]
  const result = rankProducts(pair, rules)
  const all = rankProducts(samples.filter(p => p.category === id), rules)
  for (const item of pair) {
    const row = result.ranking.find(r => r.sku === item.sku)
    expect(row.score).toBe(all.ranking.find(r => r.sku === item.sku).score)
    expect(Object.keys(row.points).sort()).toEqual([first, second].sort())
    for (const key of [first, second]) {
      expect(row.points[key]).toBeCloseTo(item.specs[key] * rules.specs[key].weight / rules.specs[key].max)
    }
  }
  const equal = { ...pair[1], specs: { ...pair[1].specs, [first]: pair[0].specs[first], [second]: pair[0].specs[second] } }
  expect(rankProducts([pair[0], equal], rules).outcome).toBe('tie')
  delete equal.specs[first]
  expect(rankProducts([pair[0], equal], rules).outcome).toBe('incomplete')
})

it('uses separate GPU suites and rejects vendor-only custom weights', async () => {
  const skus = ['RTX-5070', 'RX-9070-16GB']
  for (const [preset, expected] of [['raster', skus[1]], ['gaming', skus[0]]]) {
    const { body } = await request(app).post('/api/compare').send({ skus, preset }).expect(200)
    expect(body.winners).toEqual([expected])
  }
  await request(app).post('/api/compare').send({ skus, weights: { cuda: 100 } }).expect(400)
})

it('does not accept unverified measurements, even for an existing SKU', async () => {
  const card = structuredClone(product('RX-9060XT-8GB'))
  card.specs.raster = 999
  await expect(validateBatch([card])).rejects.toThrow('unverified')
  card.specs.vram = 16
  expect(withMeasurements(card).specs.raster).toBeUndefined()
  await expect(validateBatch([card])).rejects.toThrow('unverified')
})

it('rejects a wrong AMD capacity before parsing other fields', () => {
  const html = '<dl><dt>Name</dt><dd>AMD Radeon™ RX 9060 XT</dd><dt>Max Memory Size</dt><dd>8 GB</dd></dl>'
  expect(() => parseAmd(html, { name: 'Radeon RX 9060 XT', size: 16 })).toThrow('variant mismatch')
})

it('selects FPS by header and exact model, ignoring percentages and other resolutions', () => {
  const html = '<table><caption>Rasterization Performance</caption><tr><th>Model</th><th>4K Ultra</th><th>1440p Ultra</th></tr>' +
    '<tr><td>RX 16GB</td><td>20% (24.5)</td><td>50% (64.1)</td></tr></table>'
  expect(gpuResults(html, 'Rasterization', new Set(['RX 16GB'])).get('RX 16GB')).toBe(64.1)
  expect(() => gpuResults(html, 'Ray Tracing', new Set())).toThrow('table')
  const cpu = '<li id="rk1"><a><span class="prdname">Test CPU</span><span class="count">4,350</span></a></li>'
  expect(cpuResults(cpu, new Set(['Test CPU'])).get('Test CPU')).toBe(4350)
  expect(() => cpuResults(cpu + cpu.replace('4,350', '4,400'), new Set(['Test CPU']))).toThrow('Ambiguous')
})
