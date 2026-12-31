import { Product } from './product.js'
import { samples } from './samples.js'

const fields = 'sku brand name category pricePaise rating specs -_id'

// Escape regex syntax so a search like ".*" only matches those literal characters.
export function productFilter({ category, search }) {
  const filter = category ? { category } : {}
  if (search) {
    const literal = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    filter.$or = [{ name: literal }, { brand: literal }]
  }
  return filter
}

export const mongoCatalogue = {
  list(query) {
    return Product.find(productFilter(query), fields).sort({ sku: 1 }).lean().exec()
  },
  bySku(sku) {
    return Product.findOne({ sku }, fields).lean().exec()
  },
  bySkus(skus) {
    return Product.find({ sku: { $in: skus } }, fields).lean().exec()
  }
}

export const sampleCatalogue = {
  list({ category, search = '' }) {
    const term = search.toLowerCase()
    return samples.filter(item =>
      (!category || item.category === category) &&
      [item.brand, item.name].some(value => value.toLowerCase().includes(term))
    ).sort((a, b) => a.sku.localeCompare(b.sku))
  },
  bySku(sku) {
    return samples.find(item => item.sku === sku)
  },
  bySkus(skus) {
    return samples.filter(item => skus.includes(item.sku))
  }
}
