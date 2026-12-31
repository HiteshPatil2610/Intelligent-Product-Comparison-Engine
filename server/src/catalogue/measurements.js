import snapshot from './benchmarks.json' with { type: 'json' }

// Freeze the best observed results in the December 2026 reference set.
// Adding, filtering or removing products must never rescale another result.
export const measurements = {
  cpus: {
    cpuMark: ['PassMark CPU Mark', 60, 70128],
    singleThread: ['PassMark single thread', 40, 4737]
  },
  gpus: {
    raster: ['1440p Ultra · raster', 75, 167.3],
    rayFps: ['1440p Ultra · ray tracing', 25, 100.8]
  }
}

export function benchmarkFields(category) {
  const scores = measurements[category]
  if (!scores) return {}
  const sources = category === 'cpus'
    ? { 'CPU Mark': snapshot.charts.mark, 'Single thread': snapshot.charts.single }
    : { "Tom’s Hardware": snapshot.charts.games }
  const specs = Object.fromEntries(Object.entries(scores).map(([key, [label, weight, max]]) =>
    [key, { group: 'Benchmarks', type: 'number', label, unit: category === 'cpus' ? 'pts' : 'FPS',
      weight, min: 0, max, direction: 'higher' }]))
  return { specs, sources, retrieved: snapshot.retrieved }
}

// Overlay the same reviewed batch on demo and Atlas reads. Never mix stored
// measurements from an earlier suite or substitute a similar model name.
export function withMeasurements(product) {
  if (product?.category === 'audio' && product.specs.musicOff) {
    return { ...product, specs: { ...product.specs, playback: product.specs.musicOff } }
  }
  if (!product || !Object.hasOwn(measurements, product.category)) return product
  const { category, sku, name, brand } = product
  const row = snapshot.rows[sku]
  const specs = { ...product.specs }
  for (const key of Object.keys(measurements[category])) delete specs[key]
  if (row?.category === category && row.name === name && row.brand === brand && row.vram === specs.vram) {
    Object.assign(specs, row.scores)
  }
  return { ...product, specs }
}
