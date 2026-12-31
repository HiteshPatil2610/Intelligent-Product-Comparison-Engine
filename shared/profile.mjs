// Partial records have a fixed, smaller scorecard. Apply it to every selection
// member so missing fields never silently move points to another product.
const listening = {
  weights: { playback: 65, anc: 35 },
  presets: [
    { id: 'travel', label: 'Noise cancellation', description: 'Prioritises ANC support.', weights: { anc: 70, playback: 30 } },
    { id: 'runtime', label: 'Battery life', description: 'Prioritises playback duration.', weights: { playback: 90, anc: 10 } }
  ],
  note: 'Advertised playback and ANC support only. Test conditions and ANC settings vary.'
}
const summaries = {
  earbuds: listening,
  audio: listening,
  monitors: {
    weights: { refresh: 50, pixels: 50 },
    presets: [
      { id: 'esports', label: 'Esports', description: 'Prioritises refresh rate.', weights: { refresh: 80, pixels: 20 } },
      { id: 'detail', label: 'Detail', description: 'Prioritises resolution.', weights: { pixels: 80, refresh: 20 } }
    ],
    note: 'Resolution and refresh rate only.'
  },
  ram: {
    weights: { capacity: 40, speed: 35, latency: 25 },
    note: 'Capacity, transfer rate and CAS delay only.'
  }
}

export function comparisonProfile(category, products) {
  if (!category.summary || !products.some(p => p.specs.dataSource)) return category
  const { weights, presets, note } = summaries[category.summary]
  const specs = {}
  for (const [id, rule] of Object.entries(category.specs)) {
    specs[id] = { ...rule, direction: undefined }
    if (!weights[id]) continue
    Object.assign(specs[id], { direction: rule.direction ?? 'higher', weight: weights[id] })
    if (id === 'playback') Object.assign(specs[id], {
      min: 0, max: category.summary === 'audio' ? 250 : 24, knee: category.summary === 'audio' ? 50 : 8
    })
  }
  return {
    ...category, specs, limited: true, description: 'Limited comparison · ' + note,
    presets: presets ?? category.presets.filter(p => Object.keys(p.weights).every(key => weights[key]))
  }
}
