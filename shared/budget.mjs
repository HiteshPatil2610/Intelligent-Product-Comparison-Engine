// Quotes stay in the browser. Never treat a missing quote as a free product.
export function budgetView(items, category, quotes) {
  const prices = items.map(({ sku }) => {
    const value = quotes[sku]
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return undefined
    return Math.round(Number(value) * 100) || undefined
  })
  const lowest = Math.min(...prices)
  const products = items.map((item, i) => ({
    ...item,
    affordability: Number.isFinite(lowest) ? 100 * lowest / prices[i] : undefined
  }))
  const specs = Object.fromEntries(Object.entries(category.specs).map(([id, field]) =>
    [id, field.direction ? { ...field, weight: field.weight * 0.4 } : field]))
  const affordability = {
    label: 'Affordability', unit: '%', direction: 'higher', weight: 60, min: 0, max: 100
  }
  return { products, rules: { ...category, specs, common: { affordability } } }
}
