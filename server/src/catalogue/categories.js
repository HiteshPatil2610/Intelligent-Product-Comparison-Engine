import { presets } from './presets.js'
import { phoneCategory } from './phones.js'

import { hardwareCategories } from './hardware.js'

const common = {
  pricePaise: { label: 'Price', unit: 'INR', direction: 'lower', weight: 40 },
  rating: { label: 'Customer rating', unit: '/5', direction: 'higher', weight: 20 }
}

export const categories = {
  phones: phoneCategory,
  ...hardwareCategories,
  headphones: {
    label: 'Headphones · fictional demo',
    common,
    specs: {
      batteryHours: { label: 'Battery life', unit: 'h', direction: 'higher', weight: 25 },
      anc: { label: 'Active noise cancellation', type: 'boolean', direction: 'higher', weight: 15 },
      weightGrams: { label: 'Weight', unit: 'g', direction: 'lower', weight: 0 }
    }
  },
  'power-banks': {
    label: 'Power banks · fictional demo',
    common,
    specs: {
      capacityMah: { label: 'Capacity', unit: 'mAh', direction: 'higher', weight: 20 },
      outputWatts: { label: 'Maximum output', unit: 'W', direction: 'higher', weight: 20 },
      ports: { label: 'Output ports', unit: '', direction: 'higher', weight: 0 }
    }
  }
}

for (const [key, category] of Object.entries(categories)) {
  category.presets = presets[key]
}

const field = (label, type = 'string') => ({ label, type, group: 'Catalogue details' })
const sound = {
  mic: field('Microphone'), multipoint: field('Multipoint', 'boolean'),
  driverType: field('Driver type'), released: field('Release year', 'number'),
  ingress: field('Ingress protection'), codecs: field('Codecs')
}
for (const id of ['ram', 'monitors', 'audio', 'earbuds']) {
  const category = categories[id]
  const specs = {
    ...(['audio', 'earbuds'].includes(id) ? sound : {}),
    ...category.specs, dataSource: field('Catalogue source')
  }
  if (id === 'audio') specs.playback = { ...field('Advertised playback', 'number'), unit: 'h' }
  if (id === 'ram') specs.timings = { ...specs.timings, label: 'CL or CL–tRCD–tRP' }
  categories[id] = { ...category, specs, summary: id }
}
