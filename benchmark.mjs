import { rankProducts } from './server/src/comparison/rank.js'
import { categories } from './server/src/catalogue/categories.js'
import { samples } from './server/src/catalogue/samples.js'
import { performance } from 'node:perf_hooks'

const cases = Object.entries(categories).filter(([, c]) => c.fixedBands)
  .map(([id, rules]) => [samples.filter(p => p.category === id).slice(0, 4), rules])
function run(count) {
  const start = performance.now()
  for (let i = 0; i < count; i++) {
    const [products, rules] = cases[i % cases.length]
    rankProducts(products, rules)
  }
  return 1000 * (performance.now() - start) / count
}
for (const [items, rules] of cases) {
  console.log(rules.label, rankProducts(items, rules).ranking.map(r => r.score.toFixed(2)))
}
run(10000)
const runs = Array.from({length: 7}, () => run(30000)).sort((a, b) => a - b)
console.log('Median microseconds per ranking (CPU only)', runs[3].toFixed(2))
