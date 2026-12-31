// Shared by the browser and API. Cache immutable category definitions only, never product data.
const profiles = new WeakMap()
function fieldsFor(category) {
  if (!profiles.has(category)) {
    const fields = Object.entries({ ...category.common, ...category.specs })
      .filter(([, rule]) => rule.direction)
      .map(([key, rule]) => ({ key, rule, common: Object.hasOwn(category.common, key) }))
    profiles.set(category, fields)
  }
  return profiles.get(category)
}

function fraction(value, field) {
  const x = Math.max(0, Math.min(1, (value - field.min) / (field.max - field.min)))
  const benefit = field.direction === 'lower' ? 1 - x : x
  // The knee is the raw gain at which half of the unscaled benefit is reached.
  // Rescale so the top of the reference band still earns full credit.
  if (!field.knee) return benefit
  const k = field.knee / (field.max - field.min)
  return benefit * (1 + k) / (benefit + k)
}

export function rankProducts(products, category, weights) {
  const excluded = {}
  const criteria = []
  const rows = []
  let total = 0
  let incomplete = false
  for (const { key, rule, common } of fieldsFor(category)) {
    const weight = weights === undefined ? rule.weight : (weights[key] ?? 0)
    if (!weight) {
      excluded[key] = 'zero-weight'
      continue
    }
    const values = []
    let lo = Infinity
    let hi = -Infinity
    for (const product of products) {
      const raw = common ? product[key] : product.specs[key]
      const value = typeof raw === 'boolean' ? Number(raw) : raw
      if (!Number.isFinite(value)) break
      values.push(value)
      lo = Math.min(lo, value)
      hi = Math.max(hi, value)
    }
    if (values.length !== products.length) {
      excluded[key] = 'missing'
      if (category.fixedBands) incomplete = true
      continue
    }
    if (!category.fixedBands && lo === hi) {
      excluded[key] = 'identical'
      continue
    }
    const { label, direction, knee } = rule
    const min = category.fixedBands ? rule.min : lo
    const max = category.fixedBands ? rule.max : hi
    criteria.push({ key, label, direction, weight, min, max, knee, maxPoints: 0 })
    rows.push(values)
    total += weight
  }

  if (!total || incomplete) {
    return { outcome: incomplete ? 'incomplete' : 'no-difference', winners: [], excluded, criteria: [], ranking: [] }
  }

  const ranking = products.map(({ sku, name, brand }) =>
    ({ sku, name, brand, score: 0, points: {}, strengths: [], tradeoffs: [] }))

  for (let i = 0; i < criteria.length; i++) {
    const field = criteria[i]
    field.maxPoints = (field.weight / total) * 100
    let best = -Infinity
    let worst = Infinity
    for (let j = 0; j < ranking.length; j++) {
      const points = field.maxPoints * fraction(rows[i][j], field)
      const row = ranking[j]
      row.points[field.key] = points
      row.score += points
      best = Math.max(best, points)
      worst = Math.min(worst, points)
    }
    if (best === worst) continue
    for (const row of ranking) {
      if (row.points[field.key] === best) row.strengths.push(field.label)
      if (row.points[field.key] === worst) row.tradeoffs.push(field.label)
    }
  }

  for (const row of ranking) row.score = Math.min(100, row.score)
  ranking.sort((a, b) => b.score - a.score || a.sku.localeCompare(b.sku))
  const gap = ranking[0].score - ranking[1].score
  const winners = ranking.filter(row => ranking[0].score - row.score <= 1e-9).map(row => row.sku)
  const outcome = winners.length > 1 ? 'tie' : 'winner'
  // A raw spec advantage may be small after weighting. Attribute the actual
  // point gap to the top two products, excluding identical or capped results.
  const differences = outcome === 'tie' ? [] : criteria.map(({ key, label }) => ({
    key, label, delta: ranking[0].points[key] - ranking[1].points[key]
  })).filter(d => Math.abs(d.delta) > 1e-9).sort((a, b) => b.delta - a.delta)
  return { outcome, winners, gap, close: outcome === 'winner' && gap < 1, excluded, criteria, ranking, differences }
}
