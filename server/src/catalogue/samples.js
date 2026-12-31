import { variants } from './templates.js'
import { withMeasurements } from './measurements.js'
import amd from './amd.json' with { type: 'json' }
import imported from './imported.json' with { type: 'json' }
import { additionalProducts } from './expansion.js'
// Fictional demonstration products. Prices in these tables are whole rupees.
import { hardwareProducts } from './hardware.js'
import { phones } from './phones.js'
const headphones = [
  ['HP-01', 'Vela', 'Drift', 1999, 4.2, { batteryHours: 30, anc: false, weightGrams: 180 }],
  ['HP-02', 'Vela', 'Drift Plus', 2499, 4.5, { batteryHours: 50, anc: true, weightGrams: 235 }],
  ['HP-03', 'Orvio', 'Studio', 3499, 4.6, { batteryHours: 70, anc: true, weightGrams: 270 }],
  ['HP-04', 'Orvio', 'Air', 1599, 4.1, { batteryHours: 22, anc: false, weightGrams: 155 }],
  ['HP-05', 'Kivo', 'Quiet', 2899, 4.7, { batteryHours: 42, anc: true }],
  ['HP-07', 'Orvio', 'Metro', 1799, 4.0, { batteryHours: 36, anc: true, weightGrams: 190 }],
  ['HP-08', 'Kivo', 'Studio Max', 3999, 4.8, { batteryHours: 80, anc: true, weightGrams: 285 }],
  ['HP-06', 'Kivo', 'Loop', 2299, 4.3, { batteryHours: 60, anc: false, weightGrams: 210 }]
]

const powerBanks = [
  ['PB-01', 'Vela', 'Pocket', 899, 4.1, { capacityMah: 5000, outputWatts: 12, ports: 1 }],
  ['PB-02', 'Vela', 'Pocket Duo', 1299, 4.4, { capacityMah: 10000, outputWatts: 20, ports: 2 }],
  ['PB-03', 'Orvio', 'Trek', 1999, 4.3, { capacityMah: 20000, outputWatts: 22, ports: 3 }],
  ['PB-04', 'Orvio', 'Trek Pro', 3299, 4.6, { capacityMah: 20000, outputWatts: 65, ports: 3 }],
  ['PB-05', 'Kivo', 'Sprint', 1599, 4.5, { capacityMah: 10000, outputWatts: 33 }],
  ['PB-07', 'Orvio', 'Mini', 799, 4.0, { capacityMah: 5000, outputWatts: 15, ports: 2 }],
  ['PB-08', 'Kivo', 'Station', 4499, 4.7, { capacityMah: 25000, outputWatts: 100, ports: 4 }],
  ['PB-06', 'Kivo', 'Trail', 2799, 4.2, { capacityMah: 27000, outputWatts: 30, ports: 4 }]
]

function buildSamples(category, rows) {
  return rows.map(([sku, brand, name, rupees, rating, specs]) => ({
    sku, brand, name, category, pricePaise: rupees * 100, rating, specs
  }))
}

// Samsung publishes performance per capacity. Share only the family-level fields.
function drive(base, capacity, read, write, randomRead, randomWrite, cache) {
  const product = hardwareProducts.find(p => p.sku === base)
  const label = capacity < 1 ? capacity * 1000 + ' GB' : capacity + ' TB'
  return {
    ...product, sku: base + '-' + capacity * 1000, name: product.name.split(' · ')[0] + ' · ' + label,
    specs: {
      ...product.specs, capacity, read, write, randomRead, randomWrite,
      endurance: capacity * 600, cache: cache ?? product.specs.cache
    }
  }
}

const driveVariants = [
  drive('SSD-980P', 0.25, 6400, 2700, 500, 600, '512 MB LPDDR4'),
  drive('SSD-980P', 0.5, 6900, 5000, 800, 1000, '512 MB LPDDR4'),
  drive('SSD-980P', 2, 7000, 5100, 1000, 1000, '2 GB LPDDR4'),
  drive('SSD-990P', 2, 7450, 6900, 1400, 1550, '2 GB LPDDR4'),
  drive('SSD-990EP', 1, 7150, 6300, 850, 1350),
  drive('SSD-990EP', 2, 7250, 6300, 1000, 1350),
  drive('SSD-990E', 1, 5000, 4200, 680, 800)
]

export const samples = [
  ...buildSamples('headphones', headphones),
  ...buildSamples('power-banks', powerBanks),
  ...phones,
  ...hardwareProducts,
  ...additionalProducts.map(withMeasurements),
  ...driveVariants,
  ...imported.map(withMeasurements),
  ...amd.map(withMeasurements),
  ...variants.map(withMeasurements)
]
