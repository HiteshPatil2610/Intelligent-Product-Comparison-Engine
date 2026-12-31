import templates from './templates-v1.json' with { type: 'json' }
import groups from './variants.json' with { type: 'json' }

// Template IDs are persistent storage references. Never edit a published base.
export function resolveTemplates(definitions) {
  const resolved = new Map()
  const visiting = new Set()
  function resolve(id) {
    if (resolved.has(id)) return resolved.get(id)
    if (visiting.has(id)) throw Error('Circular template ' + id)
    if (!Object.hasOwn(definitions, id)) throw Error('Unknown template ' + id)
    visiting.add(id)
    const { category, parent, specs } = definitions[id]
    const base = parent && resolve(parent)
    if (base && base.category !== category) throw Error('Cross-category template ' + id)
    const template = Object.freeze({ category, specs: Object.freeze({ ...base?.specs, ...specs }) })
    visiting.delete(id)
    resolved.set(id, template)
    return template
  }
  Object.keys(definitions).forEach(resolve)
  return resolve
}

export const templateFor = resolveTemplates(templates)
const parents = new Map()
export const parentOf = sku => parents.get(sku)

export const variants = groups.flatMap(({ template, columns, rows }) => {
  const base = templateFor(template)
  if (new Set(columns).size !== columns.length) throw Error('Duplicate columns in ' + template)
  return rows.map(([sku, brand, name, ...values]) => {
    if (parents.has(sku) || values.length !== columns.length) throw Error('Invalid variant ' + sku)
    parents.set(sku, template)
    const specs = { ...base.specs }
    columns.forEach((key, i) => {
      if (values[i] !== null) specs[key] = values[i]
    })
    return { sku, brand, name, category: base.category, specs }
  })
})
