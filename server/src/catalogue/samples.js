// Fictional demonstration products. Prices in these tables are whole rupees.
const headphones = [
  ['HP-01', 'Vela', 'Drift', 1999, 4.2, { batteryHours: 30, anc: false, weightGrams: 180 }],
  ['HP-02', 'Vela', 'Drift Plus', 2499, 4.5, { batteryHours: 50, anc: true, weightGrams: 235 }],
  ['HP-03', 'Orvio', 'Studio', 3499, 4.6, { batteryHours: 70, anc: true, weightGrams: 270 }],
  ['HP-04', 'Orvio', 'Air', 1599, 4.1, { batteryHours: 22, anc: false, weightGrams: 155 }],
  ['HP-05', 'Kivo', 'Quiet', 2899, 4.7, { batteryHours: 42, anc: true }],
  ['HP-06', 'Kivo', 'Loop', 2299, 4.3, { batteryHours: 60, anc: false, weightGrams: 210 }]
]

const powerBanks = [
  ['PB-01', 'Vela', 'Pocket', 899, 4.1, { capacityMah: 5000, outputWatts: 12, ports: 1 }],
  ['PB-02', 'Vela', 'Pocket Duo', 1299, 4.4, { capacityMah: 10000, outputWatts: 20, ports: 2 }],
  ['PB-03', 'Orvio', 'Trek', 1999, 4.3, { capacityMah: 20000, outputWatts: 22, ports: 3 }],
  ['PB-04', 'Orvio', 'Trek Pro', 3299, 4.6, { capacityMah: 20000, outputWatts: 65, ports: 3 }],
  ['PB-05', 'Kivo', 'Sprint', 1599, 4.5, { capacityMah: 10000, outputWatts: 33 }],
  ['PB-06', 'Kivo', 'Trail', 2799, 4.2, { capacityMah: 27000, outputWatts: 30, ports: 4 }]
]

function buildSamples(category, rows) {
  return rows.map(([sku, brand, name, rupees, rating, specs]) => ({
    sku, brand, name, category, pricePaise: rupees * 100, rating, specs
  }))
}

export const samples = [
  ...buildSamples('headphones', headphones),
  ...buildSamples('power-banks', powerBanks)
]
