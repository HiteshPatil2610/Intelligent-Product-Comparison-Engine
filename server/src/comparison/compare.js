import { comparisonProfile } from '../../../shared/profile.mjs'
import { z } from 'zod'
import { categories } from '../catalogue/categories.js'
import { rankProducts } from './rank.js'

const requestSchema = z.strictObject({
  skus: z.array(z.string().toUpperCase().regex(/^[A-Z0-9-]{2,40}$/)).min(2).max(4),
  preset: z.string().regex(/^[a-z-]{1,40}$/).optional(),
  weights: z.record(z.string().regex(/^[a-zA-Z]+$/), z.number().min(0).max(100)).optional()
})

export function compareHandler(catalogue, available) {
  return async (req, res) => {
    const parsed = requestSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Send 2–4 SKUs with a preset or optional weights from 0 to 100.' })
    }
    const { skus, weights } = parsed.data
    if (new Set(skus).size !== skus.length) {
      return res.status(400).json({ error: 'Choose distinct products.' })
    }
    if (!available()) return res.status(503).json({ error: 'Catalogue unavailable' })

    const products = await catalogue.bySkus(skus)
    if (products.length !== skus.length) {
      return res.status(404).json({ error: 'One or more products were not found.' })
    }
    const category = products[0].category
    if (products.some(product => product.category !== category)) {
      return res.status(400).json({ error: 'Choose products from one category.' })
    }

    const rules = comparisonProfile(categories[category], products)
    const preset = rules.presets.find(item => item.id === parsed.data.preset)
    if (parsed.data.preset && (!preset || weights !== undefined)) {
      return res.status(400).json({ error: 'Choose one category preset or custom weights.' })
    }
    if (weights !== undefined) {
      const allowed = Object.entries({ ...rules.common, ...rules.specs })
        .filter(([, rule]) => rule.direction).map(([key]) => key)
      if (Object.keys(weights).some(key => !allowed.includes(key))) {
        return res.status(400).json({ error: 'Unknown comparison criterion.', allowed })
      }
      if (!Object.values(weights).some(weight => weight > 0)) {
        return res.status(400).json({ error: 'Choose at least one positive weight.' })
      }
    }

    res.json({
      category,
      scope: rules.limited ? rules.description : undefined,
      benchmarks: rules.sources ? { retrieved: rules.retrieved, sources: rules.sources } : undefined,
      ...rankProducts(products, rules, preset?.weights ?? weights)
    })
  }
}
