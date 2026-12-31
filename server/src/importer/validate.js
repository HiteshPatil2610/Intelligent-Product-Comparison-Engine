import { z } from 'zod'
import { Product } from '../catalogue/product.js'
import { categories } from '../catalogue/categories.js'

const batch = z.array(z.strictObject({
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,40}$/),
  category: z.enum(Object.keys(categories).filter(key => categories[key].fixedBands)),
  name: z.string().trim().min(1).max(150),
  brand: z.string().trim().min(1).max(80),
  specs: z.record(z.string().regex(/^[a-zA-Z]+$/), z.union([z.string(), z.number(), z.boolean()]))
})).min(1).max(1000)

export async function validateBatch(input) {
  const result = batch.safeParse(input)
  if (!result.success) {
    const issue = result.error.issues[0]
    throw Error('Invalid import at ' + (issue.path.join('.') || 'root') + ' (' + issue.code + ')')
  }
  const seen = new Set()
  for (const product of result.data) {
    const { sku, category, specs } = product
    if (seen.has(sku)) throw Error('Duplicate SKU ' + sku)
    seen.add(sku)
    for (const [key, rule] of Object.entries(categories[category].specs)) {
      if ((rule.direction || rule.type === 'url') && !Object.hasOwn(specs, key)) {
        throw Error(sku + ' missing ' + key)
      }
    }
    try {
      await new Product(product).validate()
    } catch {
      throw Error('Invalid specifications for ' + sku)
    }
  }
  return result.data
}
