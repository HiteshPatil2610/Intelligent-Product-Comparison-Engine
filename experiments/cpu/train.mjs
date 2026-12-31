import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { fit, mean, metrics, predict } from './model.mjs'

const file = name => new URL(name, import.meta.url)
const { rows } = JSON.parse(readFileSync(file('data.json'), 'utf8'))
assert.equal(new Set(rows.map(r => r.id)).size, rows.length)
for (const r of rows) {
  assert.ok(Number.isInteger(r.year) && r.mhz > 0 && r.cores === 6)
  assert.ok(Number.isInteger(r.multiCore) && r.multiCore >= 0)
  assert.match(r.chip, /^Apple A\d+/)
}
const family = r => Number(r.chip.match(/A(\d+)/)[1])
const valid = rows.filter(r => r.multiCore > 0)
const training = valid.filter(r => family(r) <= 18)
const test = valid.filter(r => family(r) > 18)
assert.ok(test.length && training.length)
const model = fit(training)

function evaluate(dataset, estimator) {
  const predictions = dataset.map(r => ({
    id: r.id, chip: r.chip, actual: r.multiCore, predicted: estimator(r)
  }))
  return { ...metrics(predictions), predictions }
}

const heldOut = evaluate(test, row => predict(model, row))
const meanBaseline = evaluate(test, () => model.score)
const recent = Math.max(...training.map(family))
const lastMean = mean(training.filter(r => family(r) === recent).map(r => r.multiCore))
const recentBaseline = evaluate(test, () => lastMean)

// A simpler regression using only year tests whether adding CPU MHz helps.
const yearSlope = mean(training.map(r => (r.year - model.year) * (r.multiCore - model.score))) /
  mean(training.map(r => (r.year - model.year) ** 2))
const yearBaseline = evaluate(test, r => model.score + yearSlope * (r.year - model.year))

// Out-of-fold diagnostics only on development data, keeping all variants of a chip together.
const crossValidation = evaluate(training, row => {
  const fold = training.filter(r => family(r) !== family(row))
  return predict(fit(fold), row)
})
const report = {
  excluded: rows.filter(r => !r.multiCore).map(r => r.id),
  trainingCount: training.length, holdoutCount: test.length,
  crossValidation, heldOut, meanBaseline, recentBaseline, yearBaseline
}
for (const [name, data] of Object.entries({ model, report })) {
  writeFileSync(file(name + '.json'), JSON.stringify(data, null, 2) + '\n')
}
console.table(heldOut.predictions)
console.table(Object.entries(report).filter(([, v]) => v.predictions)
  .map(([split, { mae, rmse, mapePercent }]) => ({ split, mae, rmse, mapePercent })))
