const common = {
  pricePaise: { label: 'Price', unit: 'INR', direction: 'lower', weight: 40 },
  rating: { label: 'Customer rating', unit: '/5', direction: 'higher', weight: 20 }
}

export const categories = {
  headphones: {
    label: 'Wireless headphones',
    common,
    specs: {
      batteryHours: { label: 'Battery life', unit: 'h', direction: 'higher', weight: 25 },
      anc: { label: 'Active noise cancellation', type: 'boolean', direction: 'higher', weight: 15 },
      weightGrams: { label: 'Weight', unit: 'g', direction: 'lower', weight: 0 }
    }
  },
  'power-banks': {
    label: 'Power banks',
    common,
    specs: {
      capacityMah: { label: 'Capacity', unit: 'mAh', direction: 'higher', weight: 20 },
      outputWatts: { label: 'Maximum output', unit: 'W', direction: 'higher', weight: 20 },
      ports: { label: 'Output ports', unit: '', direction: 'higher', weight: 0 }
    }
  }
}
