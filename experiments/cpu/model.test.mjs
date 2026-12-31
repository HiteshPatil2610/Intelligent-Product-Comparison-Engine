import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fit, metrics, predict } from './model.mjs'

test('recovers a known linear relationship on independent examples', () => {
  const rows = [[2018,2400],[2019,2600],[2020,2900],[2021,3000]].map(([year, mhz]) =>
    ({ year, mhz, multiCore: 2 * mhz + 100 * (year - 2018) }))
  assert.ok(Math.abs(predict(fit(rows), {year: 2023, mhz: 3500}) - 7500) < 1e-6)
})

test('rejects an underdetermined fit and checks error units', () => {
  assert.throws(() => fit([{year: 2020, mhz: 2600, multiCore: 4000}]))
  assert.deepEqual(metrics([{ actual: 200, predicted: 180 }]), { mae: 20, rmse: 20, mapePercent: 10 })
})

test('saved model only uses older generations and reproduces the holdout predictions', () => {
  const read = name => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)))
  const { rows } = read('data')
  const report = read('report')
  const model = read('model')
  const train = rows.filter(row => row.multiCore && !/^Apple A(19|20)\b/.test(row.chip))
  assert.equal(train.length, 28)
  assert.deepEqual(fit(train), model)
  assert.equal(report.heldOut.predictions.length, 8)
  for (const item of report.heldOut.predictions) {
    const row = rows.find(r => r.id === item.id)
    assert.match(row.chip, /^Apple A(19|20)\b/)
    assert.equal(predict(model, row), item.predicted)
    assert.equal(row.multiCore, item.actual)
  }
})
