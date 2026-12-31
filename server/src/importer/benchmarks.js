import { load } from 'cheerio'

export const charts = {
  mark: 'https://www.cpubenchmark.net/high_end_cpus.html',
  single: 'https://www.cpubenchmark.net/singleThread.html',
  games: 'https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html'
}

function record(map, name, score) {
  if (!(score > 0 && Number.isFinite(score))) throw Error('Invalid result for ' + name)
  if (map.has(name) && map.get(name) !== score) throw Error('Ambiguous result for ' + name)
  map.set(name, score)
}

export function cpuResults(html, names) {
  const $ = load(html)
  const results = new Map()
  for (const item of $('li[id^=rk] .prdname')) {
    const name = $(item).text().trim()
    if (!names.has(name)) continue
    const value = $(item).siblings('.count').text().trim()
    if (!/^\d{1,3}(,\d{3})*$/.test(value)) throw Error('Unexpected PassMark score for ' + name)
    record(results, name, Number(value.replaceAll(',', '')))
  }
  return results
}

export function gpuResults(html, workload, names) {
  const $ = load(html)
  const results = new Map()
  const clean = el => $(el).text().replace(/\s+/g, ' ').trim()
  const table = $('table').filter((_, el) => clean($(el).find('caption')).endsWith(workload + ' Performance'))
  if (table.length !== 1) throw Error('Missing or ambiguous ' + workload + ' table')
  const rows = table.find('tr').toArray().map(row => $(row).children('th,td').toArray().map(clean))
  const header = rows.shift()
  const column = header.indexOf('1440p Ultra')
  if (column < 1) throw Error('Missing 1440p Ultra column')
  for (const row of rows) {
    if (!names.has(row[0])) continue
    if (row.length !== header.length) throw Error('Shifted FPS columns')
    const fps = row[column].match(/^[\d.]+% \((\d+(?:\.\d+)?)\)$/)
    if (!fps) throw Error('Missing FPS for ' + row[0])
    record(results, row[0], Number(fps[1]))
  }
  return results
}

export function chartName(product) {
  if (product.category === 'cpus') return product.brand + ' ' + product.name
  // Only dual-capacity models have a VRAM suffix in the chart.
  const model = product.name.split(' · ')[0]
  return ['GeForce RTX 4060 Ti', 'GeForce RTX 5060 Ti', 'Radeon RX 9060 XT'].includes(model)
    ? model + ' ' + product.specs.vram + 'GB' : model
}

export async function refresh(products) {
  const data = {}
  for (const [key, url] of Object.entries(charts)) {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
    if (!response.ok) throw Error('HTTP ' + response.status + ' for ' + key)
    data[key] = await response.text()
  }
  const names = category => new Set(products.filter(p => p.category === category).map(chartName))
  const cpu = names('cpus')
  const gpu = names('gpus')
  const metrics = {
    cpus: { cpuMark: cpuResults(data.mark, cpu), singleThread: cpuResults(data.single, cpu) },
    gpus: { raster: gpuResults(data.games, 'Rasterization', gpu), rayFps: gpuResults(data.games, 'Ray Tracing', gpu) }
  }
  const rows = {}
  for (const p of products) {
    if (!Object.hasOwn(metrics, p.category)) continue
    const name = chartName(p)
    const scores = {}
    for (const [key, map] of Object.entries(metrics[p.category])) {
      if (!map.has(name)) throw Error('Missing ' + key + ' for ' + name)
      scores[key] = map.get(name)
    }
    rows[p.sku] = { name: p.name, brand: p.brand, category: p.category, vram: p.specs.vram, scores }
  }
  return { retrieved: new Date().toISOString(), charts, rows }
}
