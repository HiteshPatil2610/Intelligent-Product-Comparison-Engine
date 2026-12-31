import { amdModels, parseAmd } from './amd.js'
import { load } from 'cheerio'

const intelPages = [
  'https://www.intel.com/content/www/us/en/products/sku/230496/intel-core-i913900k-processor-36m-cache-up-to-5-80-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230500/intel-core-i713700k-processor-30m-cache-up-to-5-40-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230493/intel-core-i513600k-processor-24m-cache-up-to-5-10-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230580/intel-core-i513500-processor-24m-cache-up-to-4-80-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230499/intel-core-i913900-processor-36m-cache-up-to-5-60-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230490/intel-core-i713700-processor-30m-cache-up-to-5-20-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230574/intel-core-i513600-processor-24m-cache-up-to-5-00-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/230495/intel-core-i513400-processor-20m-cache-up-to-4-60-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/236784/intel-core-i5-processor-14500-24m-cache-up-to-5-00-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/236845/intel-core-i5-processor-14600-24m-cache-up-to-5-20-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/236781/intel-core-i7-processor-14700-33m-cache-up-to-5-40-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/236793/intel-core-i9-processor-14900-36m-cache-up-to-5-80-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/236780/intel-core-i5-processor-14500t-24m-cache-up-to-4-80-ghz/specifications.html',
  'https://www.intel.com/content/www/us/en/products/sku/236794/intel-core-i7-processor-14700t-33m-cache-up-to-5-20-ghz/specifications.html'
]
const nvidiaPage = 'https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/'

// Bandwidth is published separately at https://www.nvidia.com/en-gb/geforce/graphics-cards/50-series/
const bandwidth = { '5060 Ti': 448, '5060': 448, '5050': 320 }

function rows($, table) {
  return $(table).find('tr').toArray().map(row =>
    $(row).children('th,td').toArray().map(cell => $(cell).text().replace(/\s+/g, ' ').trim()))
}

function capture(value, pattern, field) {
  const match = value?.match(pattern)
  if (!match) throw Error('Missing or unexpected ' + field)
  return match[1]
}

export function parseIntel(html, manufacturerUrl) {
  const $ = load(html)
  const id = capture(manufacturerUrl, /(?:processor-|intel-core-i\d)(1[34]\d{3}[tk]?)-/i, 'Intel model').toUpperCase()
  const series = capture(manufacturerUrl, /intel-core-(i\d)/, 'Intel series')
  if (!$('title').text().match(new RegExp('(?:processor |' + series + '-)' + id + ' ', 'i'))) throw Error('Intel model mismatch ' + id)
  const fields = new Map(rows($, 'table').filter(row => row.length === 2))
  const number = (key, unit = '') => Number(capture(fields.get(key),
    new RegExp('^([0-9.]+)' + (unit ? ' ' + unit : '') + '$'), key))
  function ghz(key) {
    const value = fields.get(key)
    return value?.endsWith(' MHz') ? number(key, 'MHz') / 1000 : number(key, 'GHz')
  }
  const memory = fields.get('Memory Types')
  const specs = {
    manufacturerUrl,
    cores: number('Total Cores'), performance: number('# of Performance-cores'),
    efficiency: number('# of Efficient-cores'), threads: number('Total Threads'),
    turbo: ghz('Max Turbo Frequency'),
    pBase: ghz('Performance-core Base Frequency'),
    eBase: ghz('Efficient-core Base Frequency'),
    eBoost: ghz('Efficient-core Max Turbo Frequency'),
    cache: Number(capture(fields.get('Cache'), /^(\d+) MB/, 'cache')),
    secondLevel: number('Total L2 Cache', 'MB'),
    graphics: 'UHD ' + capture(fields.get('GPU Name‡'), /UHD Graphics (\d+)/, 'graphics'),
    socket: capture(fields.get('Sockets Supported'), /^FC(LGA1700)$/, 'socket'),
    memory: Number(capture(memory, /DDR5 (\d+) MT\/s/, 'DDR5')),
    ddrFour: Number(capture(memory, /DDR4 (\d+) MT\/s/, 'DDR4')),
    basePower: number('Processor Base Power', 'W'),
    turboPower: number('Maximum Turbo Power', 'W')
  }
  if (specs.performance + specs.efficiency !== specs.cores) throw Error('Inconsistent core counts')
  return { sku: 'CPU-' + id, category: 'cpus', brand: 'Intel', name: 'Core ' + series + '-' + id, specs }
}

const adaBandwidth = {
  '4090': 1008, '4080 SUPER': 736, '4080': 716.8, '4070 Ti SUPER': 672,
  '4070 Ti': 504, '4070 SUPER': 504, '4060': 272
}

export function parseNvidia(html, ada = false) {
  const anchor = ada ? 'GeForce RTX 4090' : 'GeForce RTX 5060 Ti'
  const $ = load(html)
  const table = $('table').toArray().map(el => rows($, el))
    .find(data => data.some(row => row.includes(anchor)))
  if (!table) throw Error('Missing GeForce comparison table')
  const header = table.find(row => row.includes(anchor))
  return Object.entries(ada ? adaBandwidth : bandwidth).flatMap(([model, rate]) => {
    const column = header.indexOf('GeForce RTX ' + model)
    if (column < 1) throw Error('Missing RTX ' + model)
    function cell(label) {
      const row = table.find(([key]) => key?.startsWith(label))
      if (row?.length !== header.length || !row[column]) throw Error('Missing or shifted ' + label)
      return row[column]
    }
    const number = (label, pattern = /^([0-9.]+)$/) => Number(capture(cell(label), pattern, label))
    const memory = cell('Standard Memory Config')
    const sizes = capture(memory, /^(\d+ GB(?: \/ \d+ GB)*) GDDR[67]X?$/, 'VRAM').split(' / ')
    const specs = {
      manufacturerUrl: nvidiaPage, architecture: ada ? 'Ada Lovelace' : 'Blackwell',
      cuda: number('NVIDIA CUDA'), boost: number('Boost Clock'), base: number('Base Clock'),
      ray: number('Ray Tracing Cores', /(\d+) TFLOPS$/),
      tensor: number('Tensor Cores', /(\d+) AI TOPS$/),
      encoders: number('NVIDIA Encoder', /^(\d+)x (?:Ninth|8th) Generation/),
      memoryType: capture(memory, /(GDDR[67]X?)$/, 'memory type'),
      bus: number('Memory Interface Width', /^(\d+)-bit$/), bandwidth: rate,
      power: number('Total Graphics Power'), supply: number('Required System Power'),
      temperature: number('Maximum GPU Temperature')
    }
    return sizes.map(size => ({
      sku: 'RTX-' + model.toUpperCase().replaceAll(' ', '') + '-' + parseInt(size) + 'GB',
      category: 'gpus', brand: 'NVIDIA', name: 'GeForce RTX ' + model.replace('SUPER', 'Super') + ' · ' + size,
      specs: { ...specs, vram: parseInt(size) }
    }))
  })
}

async function download(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw Error('HTTP ' + response.status + ' for ' + url)
  return response.text()
}

export async function collectAmd() {
  const products = []
  for (const model of amdModels) products.push(parseAmd(await download(model.url), model))
  return products
}

export async function collectIntelNvidia() {
  const products = []
  for (const url of intelPages) products.push(parseIntel(await download(url), url))
  const html = await download(nvidiaPage)
  return products.concat(parseNvidia(html), parseNvidia(html, true))
}

export async function collect() {
  return (await collectIntelNvidia()).concat(await collectAmd())
}
