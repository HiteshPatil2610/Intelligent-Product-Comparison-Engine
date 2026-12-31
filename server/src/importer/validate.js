import { comparisonProfile } from '../../../shared/profile.mjs'
import { withMeasurements, measurements } from '../catalogue/measurements.js'
import { z } from 'zod'
import { Product } from '../catalogue/product.js'
import { categories } from '../catalogue/categories.js'

const hardwareKeys = {
  cpus: ['cores', 'threads', 'cache', 'turbo', 'socket'],
  gpus: ['power', 'bandwidth', 'vram']
}

const batch = z.array(z.strictObject({
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,40}$/),
  category: z.enum(Object.keys(categories).filter(key => categories[key].fixedBands)),
  name: z.string().trim().min(1).max(150),
  brand: z.string().trim().min(1).max(80),
  specs: z.record(z.string().regex(/^[a-zA-Z]+$/), z.union([z.string(), z.number(), z.boolean()]))
})).min(1).max(5000)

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
    const measured = withMeasurements(product)
    for (const key of Object.keys(measurements[category] ?? {})) {
      if (Object.hasOwn(specs, key) && specs[key] !== measured.specs[key]) {
        throw Error(sku + ' unverified benchmark ' + key)
      }
    }
    product.specs = measured.specs
    for (const [key, rule] of Object.entries(comparisonProfile(categories[category], [measured]).specs)) {
      if ((hardwareKeys[category]?.includes(key) || rule.direction || rule.type === 'url') && !Object.hasOwn(product.specs, key)) {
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
