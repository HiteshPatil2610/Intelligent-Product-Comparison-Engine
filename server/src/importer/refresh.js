import { writeFile } from 'node:fs/promises'
import { samples } from '../catalogue/samples.js'
import { refresh } from './benchmarks.js'

const output = process.argv[2]
if (!output) throw Error('Supply a new JSON filename for review')
const snapshot = await refresh(samples)
await writeFile(output, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' })
console.log('Saved', Object.keys(snapshot.rows).length, 'matched benchmark records to', output)
