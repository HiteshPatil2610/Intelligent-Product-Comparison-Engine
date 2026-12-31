import { unpack } from './compact.js'
import { withMeasurements } from './measurements.js'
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

function restore(row) {
  return row && withMeasurements({ ...row, specs: unpack(row.specs) })
}

export const mongoCatalogue = {
  list(query) {
    return Product.find(productFilter(query), fields).sort({ sku: 1 }).lean().exec().then(rows => rows.map(restore))
  },
  bySku(sku) {
    return Product.findOne({ sku }, fields).lean().exec().then(restore)
  },
  bySkus(skus) {
    return Product.find({ sku: { $in: skus } }, fields).lean().exec().then(rows => rows.map(restore))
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
