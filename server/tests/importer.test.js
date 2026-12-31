import { expect, it } from 'vitest'
import { validateBatch } from '../src/importer/validate.js'
import { parseIntel, parseNvidia } from '../src/importer/sources.js'
import snapshot from '../src/catalogue/imported.json' with { type: 'json' }
import { samples } from '../src/catalogue/samples.js'

it('accepts every real category and keeps the two 5060 Ti capacities separate', async () => {
  const real = JSON.parse(JSON.stringify(samples.filter(p => p.specs.manufacturerUrl)))
  expect(await validateBatch(real)).toEqual(real)
  const cards = snapshot.filter(p => p.sku.startsWith('RTX-5060TI-'))
  expect(cards.map(p => p.specs.vram).sort((a,b) => a-b)).toEqual([8, 16])
})

it('rejects duplicate identifiers after normalisation', async () => {
  const row = snapshot[0]
  await expect(validateBatch([row, { ...row, sku: row.sku.toLowerCase() }])).rejects.toThrow('Duplicate')
})

it('rejects the whole batch for an incomplete or malformed record', async () => {
  for (const change of [{ turbo: '5 GHz' }, { turbo: -1 }, { unknown: true }, { manufacturerUrl: 'http://example.org' }]) {
    const row = snapshot[1]
    await expect(validateBatch([snapshot[0], { ...row, specs: { ...row.specs, ...change } }])).rejects.toThrow()
  }
  const row = structuredClone(snapshot[1])
  delete row.specs.cache
  await expect(validateBatch([row])).rejects.toThrow('missing cache')
})

it('fails closed on changed source pages', () => {
  expect(() => parseNvidia('<table></table>')).toThrow('Missing GeForce')
  expect(() => parseIntel('<title>Other model</title>', snapshot[0].specs.manufacturerUrl)).toThrow('mismatch')
})

it('converts mixed Intel frequency units without confusing base and turbo power', () => {
  const cpu = snapshot.find(p => p.sku === 'CPU-14700T')
  const values = {
    'Total Cores': 20, '# of Performance-cores': 8, '# of Efficient-cores': 12, 'Total Threads': 28,
    'Max Turbo Frequency': '5.2 GHz', 'Performance-core Base Frequency': '1.3 GHz',
    'Efficient-core Base Frequency': '900 MHz', 'Efficient-core Max Turbo Frequency': '4 GHz',
    Cache: '33 MB', 'Total L2 Cache': '28 MB', 'GPU Name‡': 'Intel® UHD Graphics 770',
    'Sockets Supported': 'FCLGA1700', 'Memory Types': 'DDR5 5600 MT/s DDR4 3200 MT/s',
    'Processor Base Power': '35 W', 'Maximum Turbo Power': '106 W'
  }
  const rows = Object.entries(values).map(([k,v]) => '<tr><td>' + k + '</td><td>' + v + '</td></tr>')
  const html = '<title>Intel processor 14700T (test)</title><table>' + rows.join('') + '</table>'
  expect(parseIntel(html, cpu.specs.manufacturerUrl).specs).toMatchObject({ eBase: 0.9, basePower: 35, turboPower: 106 })
})

it('matches NVIDIA columns by model and separates memory configurations', () => {
  const rows = [
    ['', 'GeForce RTX 5060', 'GeForce RTX 5050', 'GeForce RTX 5060 Ti'],
    ['Standard Memory Config', '8 GB GDDR7', '8 GB GDDR6', '16 GB / 8 GB GDDR7'],
    ['NVIDIA CUDA® Cores', 3840, 2560, 4608],
    ['Boost Clock (GHz)', 2.5, 2.57, 2.57], ['Base Clock (GHz)', 2.28, 2.31, 2.41],
    ['Ray Tracing Cores', '58 TFLOPS', '40 TFLOPS', '72 TFLOPS'],
    ['Tensor Cores', '614 AI TOPS', '421 AI TOPS', '759 AI TOPS'],
    ['NVIDIA Encoder', ...Array(3).fill('1x Ninth Generation')],
    ['Memory Interface Width', ...Array(3).fill('128-bit')],
    ['Total Graphics Power', 145, 130, 180], ['Required System Power', 550, 550, 600],
    ['Maximum GPU Temperature', 89, 87, 87]
  ]
  const table = () => '<table>' + rows.map(row =>
    '<tr><td>' + row.join('</td><td>') + '</td></tr>').join('') + '</table>'
  const cards = parseNvidia(table())
  expect(cards).toHaveLength(4)
  expect(cards.find(p => p.sku === 'RTX-5050-8GB').specs.cuda).toBe(2560)
  expect(cards.find(p => p.sku === 'RTX-5060TI-16GB').specs.cuda).toBe(4608)
  rows[2].pop()
  expect(() => parseNvidia(table())).toThrow('shifted')
})
