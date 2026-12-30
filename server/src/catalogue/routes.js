import { Router } from 'express'
import { z } from 'zod'
import { categories } from './categories.js'

const querySchema = z.strictObject({
  category: z.enum(Object.keys(categories)).optional(),
  search: z.string().trim().min(1).max(80).optional()
})
const skuSchema = z.string().toUpperCase().regex(/^[A-Z0-9-]{2,40}$/)

export function catalogueRoutes(catalogue, available) {
  const router = Router()
  router.get('/categories', (_req, res) => res.json(categories))

  router.get('/products', async (req, res) => {
    const query = querySchema.safeParse(req.query)
    if (!query.success) {
      return res.status(400).json({ error: 'Use a known category and a search term of 1–80 characters. Both are optional.' })
    }
    if (!available()) return res.status(503).json({ error: 'Catalogue unavailable' })
    res.json(await catalogue.list(query.data))
  })

  router.get('/products/:sku', async (req, res) => {
    const sku = skuSchema.safeParse(req.params.sku)
    if (!sku.success) return res.status(400).json({ error: 'Invalid SKU' })
    if (!available()) return res.status(503).json({ error: 'Catalogue unavailable' })
    const product = await catalogue.bySku(sku.data)
    if (!product) return res.status(404).json({ error: 'Product not found' })
    res.json(product)
  })

  return router
}
