import { unpack } from './compact.js'
import mongoose from 'mongoose'
import { z } from 'zod'
import { categories } from './categories.js'

// Unknown specifications are rejected. A missing optional spec means unknown, not zero.
const types = {
  boolean: z.boolean(),
  number: z.number().positive(),
  string: z.string().trim().min(1).max(250),
  url: z.url({ protocol: /^https$/ })
}
function needsCommercialData() {
  return !categories[this.category]?.fixedBands
}

const specSchemas = new Map(Object.entries(categories).map(([key, category]) => {
  const fields = Object.entries(category.specs).map(([name, spec]) => [
    name, (name === 'bumpers' ? z.int().nonnegative() : types[spec.type] ?? z.int().positive()).optional()
  ])
  return [key, z.strictObject(Object.fromEntries(fields)).refine(value => Object.keys(value).length > 0)]
}))

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, match: /^[A-Z0-9-]{2,40}$/ },
  brand: { type: String, required: true, trim: true, maxlength: 80 },
  name: { type: String, required: true, trim: true, maxlength: 150 },
  category: { type: String, required: true, enum: Object.keys(categories), index: true },
  pricePaise: { type: Number, required: needsCommercialData, min: 1, validate: Number.isSafeInteger },
  rating: { type: Number, required: needsCommercialData, min: 0, max: 5 },
  specs: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
    validate: {
      validator(value) {
        return specSchemas.get(this.category)?.safeParse(unpack(value)).success === true
      },
      message: 'Invalid specifications for this product category'
    }
  }
}, { timestamps: true, strict: 'throw' })

export const Product = mongoose.model('Product', productSchema)
