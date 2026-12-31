import { phones } from './phones.js'
import { hardwareProducts } from './hardware.js'

// Related configurations share a specification sheet. Keep each source and
// every difference explicit, including model-specific benchmark snapshots.
const bases = new Map([...phones, ...hardwareProducts].map(p => [p.sku, p]))
function variant(base, sku, name, manufacturerUrl, changes) {
  const { brand, category, specs } = bases.get(base)
  return { sku, brand, category, name, specs: { ...specs, manufacturerUrl, ...changes } }
}

function gamepad(sku, name, manufacturerUrl, faceButtons) {
  return {
    sku, name, brand: 'GameSir', category: 'controllers',
    specs: {
      manufacturerUrl, faceButtons, hall: true, polling: 1000, back: 2, bumpers: 0,
      caps: false, platforms: 'Xbox Series X|S, PC', wireless: false,
      connection: 'Wired', cable: 3, carry: false
    }
  }
}

export const additionalProducts = [
  variant('PH-15', 'PH-15PLUS', 'iPhone 15 Plus', 'https://support.apple.com/en-in/111830', {
    benchmarkUrl: 'https://browser.geekbench.com/ios_devices/iphone-15-plus',
    singleCore: 2273, multiCore: 6003, metal: 18457, diagonal: 6.7, pixels: '2796 × 1290',
    height: 160.9, width: 77.8, weightGrams: 201, videoHours: 26, streamedHours: 20, audioHours: 100
  }),
  variant('PH-16', 'PH-16PLUS', 'iPhone 16 Plus', 'https://support.apple.com/en-in/121030', {
    benchmarkUrl: 'https://browser.geekbench.com/ios_devices/iphone-16-plus',
    singleCore: 2805, multiCore: 7598, metal: 25943, diagonal: 6.7, pixels: '2796 × 1290',
    height: 160.9, width: 77.8, weightGrams: 199, videoHours: 27, streamedHours: 24, audioHours: 100
  }),
  variant('PH-16P', 'PH-16PM', 'iPhone 16 Pro Max', 'https://support.apple.com/en-in/121032', {
    benchmarkUrl: 'https://browser.geekbench.com/ios_devices/iphone-16-pro-max',
    singleCore: 2877, multiCore: 7723, metal: 27051, diagonal: 6.9, pixels: '2868 × 1320',
    height: 163, width: 77.6, weightGrams: 227, videoHours: 33, streamedHours: 29,
    audioHours: 105, storage: '256 / 512 GB / 1 TB'
  }),
  variant('AW-S10', 'AW-S9', 'Watch Series 9 · 45 mm GPS', 'https://support.apple.com/en-in/111833', {
    chip: 'S9', charging: 45, pixels: '396 × 484', area: 1143, width: 38, depth: 10.7, weightGrams: 38.7
  }),
  variant('AW-S10', 'AW-S11', 'Watch Series 11 · 46 mm GPS', 'https://support.apple.com/en-in/125093', {
    normal: 24, economy: 38, weightGrams: 37.8
  }),
  variant('AW-U2', 'AW-U3', 'Watch Ultra 3 · 49 mm', 'https://support.apple.com/en-in/125095', {
    chip: 'S10', pixels: '422 × 514', area: 1245, weightGrams: 61.6, normal: 42, charging: 45
  }),
  variant('MBA-M4', 'MBA-15-M4', 'MacBook Air 15″ · M4', 'https://support.apple.com/en-in/122210', {
    gpu: 10, size: 15.3, pixels: '2880 × 1864', speakers: 6, energy: 66.5, adapter: 35, weight: 1.51
  }),
  variant('MBP-M4P', 'MBP-14-M4', 'MacBook Pro 14″ · M4', 'https://support.apple.com/en-in/121552', {
    chip: 'M4', cpu: 10, performance: 4, efficiency: 6, gpu: 10, memory: 16, bandwidth: 120,
    web: 16, video: 24, thunderbolt: '3 × TB4', weight: 1.55
  }),
  variant('MBP-M4P', 'MBP-16-M4P', 'MacBook Pro 16″ · M4 Pro', 'https://support.apple.com/en-in/121554', {
    cpu: 14, performance: 10, gpu: 20, size: 16.2, pixels: '3456 × 2234',
    web: 17, video: 24, energy: 100, adapter: 140, weight: 2.14
  }),
  // XM4 call times from https://helpguide.sony.net/mdr/wh1000xm4/v1/en/contents/TP0002752809.html
  variant('SONY-XM5', 'SONY-XM4', 'WH-1000XM4',
    'https://www.sony.co.in/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm4/specifications', {
      weightGrams: 254, charge: 3, driver: 40, bluetooth: '5.0', musicOff: 38, callsOff: 30
    }),
  variant('SONY-XM5', 'SONY-XM6', 'WH-1000XM6',
    'https://www.sony.co.in/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm6/specifications', {
      weightGrams: 254, callsOff: 28, codecs: 'SBC, AAC, LDAC, LC3', bluetooth: '5.3'
    }),
  variant('SONY-XM5', 'SONY-ULT', 'ULT WEAR · WH-ULT900N',
    'https://www.sony.co.in/electronics/support/wireless-headphones-bluetooth-headphones/wh-ult900n/specifications', {
      weightGrams: 255, musicOff: 50, callsAnc: 30, callsOff: 40, driver: 40, response: '5–20,000'
    }),
  variant('LOGI-SL', 'LOGI-G305', 'G305 LIGHTSPEED', 'https://www.logitechg.com/en-us/shop/p/g305-lightspeed-wireless-gaming-mouse.910-005280', {
    sensor: 'HERO', runtime: 250, buttons: 6, chargingPort: 'Replaceable AA', mass: '99 g', feet: undefined
  }),
  variant('LOGI-SL', 'LOGI-G502X', 'G502 X LIGHTSPEED', 'https://www.logitechg.com/en-us/shop/p/g502-x-wireless-lightforce.910-006187', {
    optical: true, runtime: 140, buttons: 13, chargingPort: 'USB-C', mass: '102 g'
  }),
  variant('LOGI-SL', 'LOGI-G309', 'G309 LIGHTSPEED', 'https://www.logitechg.com/en-us/shop/p/g309-lightspeed-gaming-mouse', {
    optical: true, runtime: 300, buttons: 6, chargingPort: 'Replaceable AA',
    mass: '86 g with AA', wireless: 'LIGHTSPEED + Bluetooth'
  }),
  gamepad('GS-G7SE', 'G7 SE', 'https://gamesir.com/support/manuals/gamesir-g7-se', 'Membrane'),
  gamepad('GS-G7HE', 'G7 HE', 'https://gamesir.com/support/manuals/gamesir-g7-he-xbox-controller', 'Microswitch'),
  gamepad('GS-KALEID', 'Kaleid', 'https://gamesir.com/support/manuals/gamesir-kaleid-xbox-controller', 'Microswitch')
]
