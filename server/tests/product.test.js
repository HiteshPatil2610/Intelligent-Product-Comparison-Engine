import { expect, it } from 'vitest'
import { Product } from '../src/catalogue/product.js'
import { samples } from '../src/catalogue/samples.js'

it('validates all seeded unique samples including missing optional specs', async () => {
  expect(new Set(samples.map(item => item.sku)).size).toBe(samples.length)
  for (const item of samples) await new Product(item).validate()
})

it.each([
  { pricePaise: 0 }, { pricePaise: 12.5 }, { rating: 6 }, { brand: ' ' },
  { category: 'laptops' }, { specs: { capacityMah: 5000 } },
  { specs: { batteryHours: -5 } }, { specs: { anc: 'false' } }, { specs: {} }
])('rejects invalid headphone fields %j', async fields => {
  await expect(new Product({ ...samples[0], ...fields }).validate()).rejects.toThrow()
})
