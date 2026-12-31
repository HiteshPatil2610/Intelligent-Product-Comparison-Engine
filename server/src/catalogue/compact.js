import { parentOf, templateFor } from './templates.js'
import dictionary from './dictionary-v1.json' with { type: 'json' }

// V1 identifiers are permanent. Never sort or regenerate a deployed dictionary.
// New fields remain readable as "_field" until a new version is introduced.
const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const keys = new Map(dictionary.keys.map((name, index) => {
  const prefix = index < alphabet.length ? '' : String(Math.floor(index / alphabet.length))
  return [name, prefix + alphabet[index % alphabet.length]]
}))
const names = new Map([...keys].map(([field, id]) => [id, field]))
const entries = dictionary.values.map((text, index) => [text, '~' + index.toString(36) + ':'])
const aliases = new Map(entries)
const prefixes = entries.filter(([text]) => text.startsWith('https://'))
  .sort(([a], [b]) => b.length - a.length)

function encode(value) {
  if (typeof value !== 'string') return value
  if (value.startsWith('~')) return '~' + value
  if (aliases.has(value)) return aliases.get(value)
  if (value.startsWith('https://')) {
    const match = prefixes.find(([text]) => value.startsWith(text))
    if (match) return match[1] + value.slice(match[0].length)
  }
  return value
}

function decode(value) {
  if (typeof value !== 'string' || !value.startsWith('~')) return value
  if (value.startsWith('~~')) return value.slice(1)
  const tag = value.match(/^~([a-z0-9]+):/)
  const term = tag && dictionary.values[parseInt(tag[1], 36)]
  if (typeof term !== 'string') throw Error('Unknown catalogue value token')
  return term + value.slice(tag[0].length)
}

export function pack(specs, sku) {
  const result = { _v: 1 }
  const id = parentOf(sku)
  const base = id && templateFor(id).specs
  if (base && Object.keys(base).every(key => specs[key] !== undefined)) result._1 = id
  for (const [key, value] of Object.entries(specs)) {
    if (result._1 && base[key] === value) continue
    if (value !== undefined) result[keys.get(key) ?? '_' + key] = encode(value)
  }
  return result
}

export function unpack(specs) {
  if (!specs || !Object.hasOwn(specs, '_v')) return specs
  if (specs._v !== 1) throw Error('Unsupported specification dictionary')
  const result = {}
  for (const [id, value] of Object.entries(specs)) {
    if (id === '_v' || id === '_1') continue
    const name = names.get(id) ?? (id.startsWith('_') && id.slice(1))
    if (!name || name === '__proto__' || Object.hasOwn(result, name)) throw Error('Invalid catalogue key')
    result[name] = decode(value)
  }
  return Object.hasOwn(specs, '_1') ? { ...templateFor(specs._1).specs, ...result } : result
}
