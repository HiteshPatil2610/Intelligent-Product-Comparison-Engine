import { benchmarkFields, withMeasurements } from './measurements.js'
import { computeProfiles } from './compute.js'
import { storageProfiles } from './storage.js'
import { deskProfiles } from './desk.js'
import { mobileProfiles } from './mobile.js'

// One row per specification. Values follow the model order in each profile.
// Scored rows end with [points, floor, ceiling, optional direction].
const profiles = {
  ...computeProfiles,
  ...storageProfiles,
  ...deskProfiles,
  ...mobileProfiles,
  power: {
    label: 'Power banks',
    description: 'Cell capacity and peak output are manufacturer ratings. Delivered energy varies with conversion losses and the charging protocol.',
    models: [
      ['MI-4I-20', 'Xiaomi', '4i 20,000 · 33 W', 'https://www.mi.com/in/product/xiaomi-power-bank-4i-20000mah-33w-sonic-charge/specs/'],
      ['MI-4I-10', 'Xiaomi', '4i 10,000 · 22.5 W', 'https://www.mi.com/in/product/xiaomi-power-bank-4i-10000mah/specs/'],
      ['MI-POCKET', 'Xiaomi', 'Pocket 10,000', 'https://www.mi.com/in/product/xiaomi-pocket-power-bank-10000mah/specs/'],
      ['MI-50', 'Xiaomi', 'Mi 20,000 · 50 W', 'https://www.mi.com/global/product/mi-50w-power-bank-20000/specs/']
    ],
    groups: {
      'Battery & output': {
        capacityMah: ['Cell capacity', 'mAh', [20000, 10000, 10000, 20000], [45, 0, 30000]],
        energy: ['Stored energy', 'Wh', [74, 37, 37, 74]],
        outputWatts: ['Peak output', 'W', [33, 22.5, 22.5, 50], [45, 0, 65]],
        ports: ['Output connections', '', ['USB-C + 2 USB-A', 'USB-C + 2 USB-A', 'USB-C, USB-A + cable', 'USB-C + 2 USB-A']],
        integrated: ['Built-in USB-C cable', '', [false, false, true, false], [10, 0, 1]]
      }
    }
  },
  audio: {
    label: 'Headphones',
    description: 'Listening time, codec support and ANC features. These specifications cannot measure sound quality or actual noise reduction.',
    models: [
      ['SONY-XM5', 'Sony', 'WH-1000XM5', 'https://www.sony.co.in/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm5/specifications'],
      ['SONY-720N', 'Sony', 'WH-CH720N', 'https://www.sony.co.in/electronics/support/wireless-headphones-bluetooth-headphones/wh-ch720n/specifications']
    ],
    groups: {
      'Listening & calls': {
        musicAnc: ['Playback with ANC · max', 'h', [30, 35], [40, 0, 60]],
        musicOff: ['Playback without ANC · max', 'h', [40, 50], [15, 0, 70]],
        callsAnc: ['Calls with ANC · max', 'h', [24, 35], [15, 0, 50]],
        callsOff: ['Calls without ANC · max', 'h', [32, 40]],
        charge: ['Full charge · approx.', 'h', [3.5, 3.5]]
      },
      'Audio & fit': {
        anc: ['Active noise cancellation', '', [true, true], [20, 0, 1]],
        ldac: ['LDAC support', '', [true, false], [5, 0, 1]],
        codecs: ['Bluetooth codecs', '', ['SBC, AAC, LDAC', 'SBC, AAC']],
        driver: ['Driver diameter', 'mm', [30, 30]],
        response: ['Wired frequency range', 'Hz', ['4–40,000', '7–20,000']],
        fit: ['Fit', '', ['Over-ear', 'Over-ear']],
        weightGrams: ['Approx. weight', 'g', [250, 192], [5, 150, 350, 'lower']]
      },
      'Connectivity': {
        bluetooth: ['Bluetooth', '', ['5.2', '5.2']],
        range: ['Wireless range · approx.', 'm', [10, 10]],
        cable: ['Detachable cable', 'm', [1.2, 1.2]],
        jack: ['Stereo mini jack', '', [true, true]]
      }
    }
  },
  smartwatches: {
    label: 'Smartwatches',
    description: 'Outdoor use profile with battery, GPS, display and water resistance. Case weight excludes the strap. Water ratings are not recommended diving depths.',
    models: [
      ['AW-S10', 'Apple', 'Watch Series 10 · 46 mm GPS', 'https://support.apple.com/en-in/121202'],
      ['AW-U2', 'Apple', 'Watch Ultra 2 · 49 mm', 'https://support.apple.com/en-in/111832']
    ],
    groups: {
      'Endurance & navigation': {
        normal: ['Normal use · up to', 'h', [18, 36], [35, 0, 48]],
        economy: ['Low power · up to', 'h', [36, 72], [10, 0, 96]],
        charging: ['Charge to 80% · approx.', 'min', [30, 60], [15, 15, 90, 'lower']],
        gps: ['GPS bands', '', ['L1', 'L1 + L5']],
        dualBand: ['Dual-frequency GPS', '', [false, true], [10, 0, 1]],
        water: ['Water resistance rating', 'm', [50, 100], [10, 0, 100]]
      },
      'Display & hardware': {
        brightness: ['Peak brightness', 'nits', [2000, 3000], [15, 0, 3500]],
        pixels: ['Resolution', 'px', ['416 × 496', '410 × 502']],
        area: ['Display area', 'mm²', [1196, 1185]],
        density: ['Pixel density', 'ppi', [326, 326]],
        chip: ['Chip', '', ['S10', 'S9']],
        storage: ['Storage', 'GB', [64, 64]],
        bluetooth: ['Bluetooth', '', ['5.3', '5.3']]
      },
      'Case': {
        finish: ['Case', '', ['Aluminium', 'Natural titanium']],
        width: ['Width', 'mm', [39, 44]],
        depth: ['Depth', 'mm', [9.7, 12], [2, 7, 15, 'lower']],
        weightGrams: ['Case weight', 'g', [36.4, 61.4], [3, 20, 90, 'lower']]
      }
    }
  },
  laptops: {
    label: 'Laptops',
    description: 'M4 family hardware profile. Core counts describe these specific configurations and are not cross-architecture benchmarks. Battery figures are manufacturer estimates.',
    models: [
      ['MBA-M4', 'Apple', 'MacBook Air 13″ · M4', 'https://support.apple.com/en-in/122209'],
      ['MBP-M4P', 'Apple', 'MacBook Pro 14″ · M4 Pro', 'https://support.apple.com/en-in/121553']
    ],
    groups: {
      'Compute & memory': {
        year: ['Model year', '', [2025, 2024]],
        chip: ['Processor', '', ['M4', 'M4 Pro']],
        cpu: ['CPU cores', '', [10, 12]],
        performance: ['Performance cores', '', [4, 8], [30, 0, 12]],
        efficiency: ['Efficiency cores', '', [6, 4]],
        gpu: ['GPU cores', '', [8, 16], [20, 0, 24]],
        memory: ['Unified memory', 'GB', [16, 24], [15, 0, 32, 'higher', 16]],
        bandwidth: ['Memory bandwidth', 'GB/s', [120, 273], [10, 0, 350]],
        storage: ['SSD', 'GB', [256, 512], [5, 0, 1024, 'higher', 512]]
      },
      'Display & audio': {
        size: ['Screen diagonal', 'in', [13.6, 14.2]],
        panel: ['Display', '', ['Liquid Retina', 'Liquid Retina XDR']],
        pixels: ['Resolution', 'px', ['2560 × 1664', '3024 × 1964']],
        speakers: ['Speakers', '', [4, 6]]
      },
      'Battery & ports': {
        web: ['Wireless browsing · up to', 'h', [15, 14], [10, 0, 20]],
        video: ['Video streaming · up to', 'h', [18, 22], [7, 0, 25]],
        energy: ['Battery', 'Wh', [53.8, 72.4]],
        adapter: ['Included adapter', 'W', [30, 70]],
        thunderbolt: ['Thunderbolt', '', ['2 × TB4', '3 × TB5']],
        hdmi: ['HDMI port', '', [false, true]],
        wifi: ['Wi-Fi', '', ['6E', '6E']],
        weight: ['Weight', 'kg', [1.24, 1.60], [3, 1, 3, 'lower']]
      }
    }
  },
  mice: {
    label: 'Gaming mice',
    description: 'High-speed gaming profile. Polling rate and sensor tracking limits are hardware capabilities. Neither is a direct measurement of click latency.',
    models: [
      ['LOGI-SL', 'Logitech G', 'Pro X Superlight', 'https://www.logitechg.com/en-us/shop/p/pro-x-superlight-wireless-mouse.910-006638'],
      ['LOGI-SL2', 'Logitech G', 'Pro X Superlight 2', 'https://www.logitechg.com/en-us/shop/p/pro-x2-superlight-wireless-mouse.910-006798']
    ],
    groups: {
      'Sensor & response': {
        sensor: ['Sensor', '', ['HERO 25K', 'HERO 2']],
        reportRate: ['Max report rate', 'Hz', [1000, 8000], [35, 0, 8000, 'higher', 250]],
        interval: ['Min report interval', 'ms', [1, 0.125]],
        tracking: ['Tracking speed above', 'IPS', [400, 888], [30, 0, 1000, 'higher', 200]],
        optical: ['Hybrid optical switches', '', [false, true], [5, 0, 1]]
      },
      'Wireless & handling': {
        runtime: ['Battery life · up to', 'h', [70, 95], [30, 0, 320, 'higher', 80]],
        wireless: ['Wireless', '', ['LIGHTSPEED', 'LIGHTSPEED']],
        buttons: ['Programmable controls', '', [5, 5]],
        chargingPort: ['Charging or battery', '', ['Micro-USB', 'USB-C']],
        feet: ['Feet', '', ['PTFE', 'PTFE']],
        mass: ['Weight', '', ['Under 63 g', '60 g']]
      }
    }
  },
  controllers: {
    label: 'Game controllers',
    description: 'Xbox and PC feature profile. Peak rates may require PC software or tournament mode. The wireless option adds flexibility without implying lower latency.',
    models: [
      ['RZR-TE', 'Razer', 'Wolverine V3 Tournament Edition', 'https://www.razer.com/console-controllers/razer-wolverine-v3-tournament-edition?page=tech-specs'],
      ['RZR-PRO', 'Razer', 'Wolverine V3 Pro', 'https://www.razer.com/gb-en/console-controllers/razer-wolverine-v3-pro?page=tech-specs']
    ],
    groups: {
      'Competitive controls': {
        faceButtons: ['Face buttons', '', ['Mecha-tactile', 'Mecha-tactile']],
        hall: ['Hall effect sticks', '', [true, true], [30, 0, 1]],
        polling: ['Max wired PC polling', 'Hz', [1000, 1000], [30, 0, 1000]],
        back: ['Rear buttons', '', [4, 4], [15, 0, 4]],
        bumpers: ['Extra bumpers', '', [2, 2], [10, 0, 2]],
        caps: ['Swappable stick caps included', '', [false, true], [5, 0, 1]]
      },
      'Compatibility & accessories': {
        platforms: ['Platforms', '', ['Xbox Series X|S, PC', 'Xbox Series X|S, PC']],
        wireless: ['Wireless play', '', [false, true], [10, 0, 1]],
        connection: ['Connection', '', ['Wired', 'Wired or 2.4 GHz dongle']],
        cable: ['USB-C cable', 'm', [3, 3]],
        grip: ['Grip', '', ['Textured', 'Rubberised']],
        carry: ['Carry case included', '', [false, true]]
      }
    }
  }
}

export const hardwareCategories = {}
export const hardwareProducts = []

for (const [category, { label, description, models, groups, extra }] of Object.entries(profiles)) {
  const { specs: metrics, sources, retrieved } = benchmarkFields(category)
  const specs = { ...metrics, manufacturerUrl: { type: 'url', label: 'Manufacturer' } }
  const products = models.map(([sku, brand, name, manufacturerUrl]) =>
    ({ sku, brand, name, category, specs: { manufacturerUrl } }))
  for (const [group, rows] of Object.entries(groups)) {
    for (const [key, [title, unit, values, band]] of Object.entries(rows)) {
      if (specs[key] || values.length !== products.length) throw Error('Invalid row: ' + key)
      specs[key] = { group, label: title, unit, type: key === 'benchmarkUrl' ? 'url' : typeof values[0] }
      if (band) {
        const [weight, min, max, direction = 'higher', knee] = band
        Object.assign(specs[key], { weight, min, max, direction, knee })
      }
      products.forEach((product, i) => { product.specs[key] = values[i] })
    }
  }
  for (const [key, [title, unit, type = 'number']] of Object.entries(extra ?? {})) {
    specs[key] = { label: title, unit, type, group: 'AMD specifications', vendor: 'AMD' }
  }
  hardwareCategories[category] = { label, description, common: {}, specs, fixedBands: true, sources, retrieved }
  hardwareProducts.push(...products.map(withMeasurements))
}
