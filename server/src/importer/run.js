import { parseArgs } from 'node:util'
import { readFile, writeFile } from 'node:fs/promises'
import mongoose from 'mongoose'
import { insertMissing } from '../catalogue/seedProducts.js'
import { validateBatch } from './validate.js'
import { collect, collectAmd } from './sources.js'

async function main() {
  const { values } = parseArgs({ options: {
    live: { type: 'boolean' }, amd: { type: 'boolean' }, file: { type: 'string' },
    save: { type: 'string' }, apply: { type: 'boolean' }
  } })
  if ([values.live, values.amd, values.file].filter(Boolean).length !== 1) throw Error('Choose --live, --amd or --file path.json')
  const input = values.amd ? await collectAmd() : values.live ? await collect() : JSON.parse(await readFile(values.file, 'utf8'))
  const products = await validateBatch(input)
  console.table(products.map(({ sku, category, name }) => ({ sku, category, name })))
  if (values.save) {
    await writeFile(values.save, JSON.stringify(products, null, 2) + '\n', { flag: 'wx' })
  }
  if (!values.apply) {
    console.log('Preview only. Validated', products.length, 'products. MongoDB untouched.')
    return
  }
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) throw Error('Set MONGODB_URI in server/.env to apply an import.')
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
    const inserted = await insertMissing(products)
    console.log('Inserted:', inserted, 'Existing SKUs preserved:', products.length - inserted)
  } catch (error) {
    throw Error('Database import failed (' + error.name + '). Check the connection and retry.')
  } finally {
    await mongoose.disconnect()
  }
}

main().catch(error => {
  console.error(error instanceof SyntaxError ? 'Invalid JSON input' : error.message)
  process.exitCode = 1
})
