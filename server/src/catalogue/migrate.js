import templates from './templates-v1.json' with { type: 'json' }
import mongoose from 'mongoose'
import { parseArgs, isDeepStrictEqual } from 'node:util'
import { Product } from './product.js'
import { pack, unpack } from './compact.js'
import dictionary from './dictionary-v1.json' with { type: 'json' }

const { values } = parseArgs({ options: { apply: { type: 'boolean' }, expand: { type: 'boolean' } } })
const size = mongoose.mongo.BSON.calculateObjectSize
const uri = process.env.MONGODB_URI
if (!uri) throw Error('Set MONGODB_URI in server/.env')

async function run() {
  let plain = 0, compact = 0, pending = 0, updated = 0, records = 0
  // Keep one recovery copy alongside the data. Readers use the bundled copy.
  const versions = mongoose.connection.collection('specDictionaries')
  if (values.apply) {
    await versions.updateOne({ _id: 'templates-v1' }, { $setOnInsert: { templates } }, { upsert: true })
    await versions.updateOne({ _id: 'v1' }, { $setOnInsert: { dictionary } }, { upsert: true })
  }
  const archive = await versions.findOne({ _id: 'v1' })
  if (archive && !isDeepStrictEqual(archive.dictionary, dictionary)) throw Error('Dictionary mismatch')
  const bases = await versions.findOne({ _id: 'templates-v1' })
  if (bases && !isDeepStrictEqual(bases.templates, templates)) throw Error('Template mismatch')
  const cursor = Product.collection.find({})
  for await (const row of cursor) {
    const specs = unpack(row.specs)
    const packed = pack(specs, row.sku)
    if (!isDeepStrictEqual(unpack(packed), specs)) throw Error('Round trip failed for ' + row.sku)
    plain += size({ ...row, specs })
    compact += size({ ...row, specs: packed })
    records++
    const target = values.expand ? specs : packed
    if (isDeepStrictEqual(row.specs, target)) continue
    pending++
    if (!values.apply) continue
    // Compare the exact old subdocument to avoid clobbering concurrent edits.
    const result = await Product.collection.updateOne(
      { _id: row._id, specs: row.specs }, { $set: { specs: target } }
    )
    if (result.matchedCount !== 1) throw Error('Concurrent edit to ' + row.sku + '. Retry.')
    updated += result.modifiedCount
  }
  console.log({ records, pending, updated, plainBson: plain, compactBson: compact,
    savedBytes: plain - compact, templateBson: size({ templates }), dictionaryBson: size({ _id: "v1", dictionary }) })
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
  await run()
} catch (error) {
  console.error('Storage operation failed:', error.name)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
