// Diagnostic comparison only. These holdouts were already reviewed in the first experiment.
import { readFileSync } from 'node:fs'
import { fit, predict, metrics } from './model.mjs'

const { rows } = JSON.parse(readFileSync(new URL('data.json', import.meta.url)))
const family = row => Number(row.chip.match(/A(\d+)/)[1])
const train = rows.filter(row => row.multiCore > 0 && family(row) <= 18)
const test = rows.filter(row => row.multiCore > 0 && family(row) > 18)

// Adapt the two input columns for the same ordinary least squares solver.
const candidates = {
  original: r => r,
  generationClock: r => ({ ...r, year: family(r) }),
  yearGeneration: r => ({ ...r, mhz: family(r) }),
  generationCurve: r => ({ ...r, year: family(r), mhz: family(r) ** 2 })
}
function error(dataset, features, excludeFamily) {
  return metrics(dataset.map(r => {
    const fold = excludeFamily ? train.filter(t => family(t) !== family(r)) : train
    const model = fit(fold.map(features))
    return { actual: r.multiCore, predicted: predict(model, features(r)) }
  }))
}
const results = Object.entries(candidates).map(([name, transform]) =>
  ({ name, developmentMAE: error(train, transform, true).mae }))
results.sort((a, b) => a.developmentMAE - b.developmentMAE)
console.table(results)
for (const name of ['original', results[0].name]) {
  console.log(name, 'A19 and A20 check', error(test, candidates[name], false))
}
