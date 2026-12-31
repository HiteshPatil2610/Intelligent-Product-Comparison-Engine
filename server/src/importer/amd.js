import { load } from 'cheerio'

const ryzen = [
  '5-7600', '5-7600x', '7-7700', '7-7700x', '7-7800x3d', '9-7900', '9-7900x', '9-7900x3d', '9-7950x', '9-7950x3d', '9-9900x3d', '7-9850x3d', '5-9600', '7-8700g', '5-8600g', '5-8500g', '5-8400f', '7-8700f',
  '5-9600x', '7-9700x', '7-9800x3d', '9-9900x', '9-9950x', '9-9950x3d']
const radeon = [
  ['7900xtx', 24], ['7900xt', 20], ['7800-xt', 16], ['7700-xt', 12], ['7600-xt', 16], ['7600', 8],
  ['9070xt', 16], ['9070', 16], ['9060xt', 16], ['9060xt-8gb', 8]]

export const amdModels = [
  ...ryzen.map(id => ({
    name: 'Ryzen ' + id.toUpperCase().replace('-', ' '),
    url: 'https://www.amd.com/en/products/processors/desktops/ryzen/' + id[2] + '000-series/amd-ryzen-' + id + '.html'
  })),
  ...radeon.map(([id, size]) => ({
    name: 'Radeon RX ' + id.replace('-8gb', '').replace('-', '').replace('xtx', ' XTX').replace('xt', ' XT'), size,
    url: 'https://www.amd.com/en/products/graphics/desktops/radeon/' + id[0] + '000-series/amd-radeon-rx-' + id + '.html'
  }))
]

export function parseAmd(html, { name, size, url }) {
  const $ = load(html)
  const clean = el => $(el).text().replace(/\s+/g, ' ').trim()
  const fields = new Map($('dt').toArray().map(el => [clean(el), clean($(el).next('dd'))]))
  function read(key, pattern = /^(.+)$/) {
    const match = fields.get(key)?.match(pattern)
    if (!match) throw Error(name + ': missing or unexpected ' + key)
    return match[1]
  }
  const num = (key, pattern = /^(\d+)$/) => Number(read(key, pattern))
  const model = read('Name').replace('™', '').replace(/^AMD /, '').replace(/ \(\d+GB\)$/, '')
  if (model !== name) throw Error('AMD model mismatch for ' + name)
  const common = { manufacturerUrl: url }
  if (!size) {
    return {
      sku: 'RYZEN-' + name.split(' ').at(-1), name, brand: 'AMD', category: 'cpus',
      specs: {
        ...common, architecture: read('Processor Architecture'),
        cores: num('# of CPU Cores'), threads: num('# of Threads'),
        turbo: num('Max. Boost Clock', /^Up to ([\d.]+) GHz$/),
        base: num('Base Clock', /^([\d.]+) GHz$/),
        cache: num('L3 Cache', /^(\d+) MB$/), secondLevel: num('L2 Cache', /^(\d+) MB$/),
        tdp: num('Default TDP', /^(\d+)\s*W$/), socket: read('CPU Socket'),
        memory: num('Max Memory Speed', /2x1R DDR5-(\d+)/), graphics: read('Graphics Model')
      }
    }
  }
  const vram = num('Max Memory Size', /^(\d+) GB$/)
  if (vram !== size) throw Error('AMD memory variant mismatch for ' + name)
  const bandwidth = num('Memory Bandwidth', /^Up to (\d+) GB\/s$/)
  // RX 7900 pages omit bus width. GB/s × 8 divided by Gbit/s per pin gives bits.
  const bus = fields.has('Memory Interface') ? num('Memory Interface', /^(\d+)\s*[- ]?bit$/i)
    : bandwidth * 8 / num('Memory Speed', /^Up to (\d+) Gbps$/)
  if (!Number.isInteger(bus)) throw Error('Invalid memory bus for ' + name)
  return {
    sku: name.replace('Radeon RX ', 'RX-').replace(' ', '') + '-' + vram + 'GB',
    name: name + ' · ' + vram + ' GB', brand: 'AMD', category: 'gpus',
    specs: {
      ...common, vram, architecture: name.startsWith('Radeon RX 7') ? 'RDNA 3' : 'RDNA 4', units: num('Compute Units'),
      stream: num('Stream Processors'), accelerators: num('Ray Accelerators'),
      boost: num('Boost Frequency', /^Up to (\d+) MHz$/) / 1000,
      game: num('Game Frequency', /^(\d+) MHz$/) / 1000,
      memoryType: read('Memory Type'), bus, bandwidth,
      power: num('Typical Board Power (Desktop)', /^(\d+)\s*W$/),
      supply: num('Minimum PSU Recommendation', /^(\d+)\s*W$/)
    }
  }
}
