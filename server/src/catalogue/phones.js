// Each row pairs a comparable field with values in model order.
// Apple India and Geekbench links are kept alongside the snapshot.
const models = [
  ['PH-15', 'iPhone 15', '111831', 'iphone-15'],
  ['PH-16', 'iPhone 16', '121029', 'iphone-16'],
  ['PH-16P', 'iPhone 16 Pro', '121031', 'iphone-16-pro']
]

// Fixed reference bands are editorial choices. Every other field is display-only.
const scoring = {
  multiCore: [25, 0, 10000],
  singleCore: [18, 0, 4000],
  metal: [17, 0, 40000],
  videoHours: [12, 0, 35],
  streamedHours: [5, 0, 30],
  zoom: [5, 1, 6],
  videoFps: [4, 0, 120],
  macro: [3, 0, 1],
  promotion: [4, 0, 1],
  magsafe: [4, 0, 30],
  weightGrams: [2, 130, 250, 'lower'],
  thickness: [1, 6, 11, 'lower']
}

const groups = {
  'Performance': {
    chip: ['Chipset', '', 'A16 Bionic', 'A18', 'A18 Pro'],
    multiCore: ['Geekbench · multi-core', '', 5990, 7620, 7813],
    singleCore: ['Geekbench · single-core', '', 2259, 2802, 2896],
    metal: ['Geekbench · Metal GPU', '', 18336, 26042, 27513],
    cpu: ['CPU layout', '', '2P + 4E', '2P + 4E', '2P + 4E'],
    gpu: ['GPU cores', '', 5, 5, 6],
    neural: ['Neural Engine cores', '', 16, 16, 16]
  },
  'Display': {
    panel: ['Panel', '', 'OLED', 'OLED', 'OLED'],
    diagonal: ['Diagonal', 'in', 6.1, 6.1, 6.3],
    pixels: ['Resolution', 'px', '2556 × 1179', '2556 × 1179', '2622 × 1206'],
    density: ['Pixel density', 'ppi', 460, 460, 460],
    promotion: ['ProMotion up to 120 Hz', '', false, false, true],
    alwaysOn: ['Always-on display', '', false, false, true],
    outdoor: ['Outdoor peak', 'nits', 2000, 2000, 2000],
    hdr: ['HDR peak', 'nits', 1600, 1600, 1600],
    typical: ['Typical brightness', 'nits', 1000, 1000, 1000],
    island: ['Dynamic Island', '', true, true, true]
  },
  'Cameras & video': {
    main: ['Main camera', '', '48 MP · 26 mm · f/1.6', '48 MP · 26 mm · f/1.6', '48 MP · 24 mm · f/1.78'],
    ultra: ['Ultra wide', '', '12 MP · f/2.4', '12 MP · f/2.2', '48 MP · f/2.2'],
    ultraField: ['Ultra wide field of view', '°', 120, 120, 120],
    tele: ['Dedicated telephoto', '', 'None', 'None', '12 MP · 120 mm · f/2.8'],
    zoom: ['Optical zoom in', '×', 2, 2, 5],
    macro: ['Macro photos', '', false, true, true],
    front: ['Selfie camera', '', '12 MP · f/1.9', '12 MP · f/1.9', '12 MP · f/1.9'],
    videoFps: ['4K Dolby Vision max', 'fps', 60, 60, 120],
    cameraControl: ['Camera Control', '', false, true, true],
    lidar: ['LiDAR scanner', '', false, false, true]
  },
  'Battery & charging': {
    videoHours: ['Video playback up to', 'h', 20, 22, 27],
    streamedHours: ['Streaming up to', 'h', 16, 18, 22],
    audioHours: ['Audio playback up to', 'h', 80, 80, 85],
    magsafe: ['MagSafe max', 'W', 15, 25, 25],
    port: ['Connector', '', 'USB-C', 'USB-C', 'USB-C']
  },
  'Body & durability': {
    frame: ['Frame', '', 'Aluminium', 'Aluminium', 'Titanium'],
    height: ['Height', 'mm', 147.6, 147.6, 149.6],
    width: ['Width', 'mm', 71.6, 71.6, 71.5],
    thickness: ['Thickness', 'mm', 7.8, 7.8, 8.25],
    weightGrams: ['Weight', 'g', 171, 170, 199],
    ingress: ['Ingress rating', '', 'IP68', 'IP68', 'IP68'],
    glass: ['Front cover', '', 'Ceramic Shield', 'Ceramic Shield', 'Ceramic Shield']
  },
  'Connectivity & sensors': {
    network: ['Mobile data', '', '5G', '5G', '5G'],
    wifi: ['Wi-Fi generation', '', 6, 7, 7],
    bluetooth: ['Bluetooth', '', '5.3', '5.3', '5.3'],
    usb: ['USB data rate up to', '', '480 Mb/s', '480 Mb/s', '10 Gb/s'],
    dualGps: ['Dual-frequency GPS', '', false, false, true],
    nfc: ['NFC', '', true, true, true],
    biometrics: ['Biometrics', '', 'Face ID', 'Face ID', 'Face ID'],
    sim: ['SIM · India', '', 'Nano-SIM + eSIM', 'Nano-SIM + eSIM', 'Nano-SIM + eSIM']
  },
  'Model & storage': {
    year: ['Introduced', '', 2023, 2024, 2024],
    storage: ['Storage options', '', '128 / 256 / 512 GB', '128 / 256 / 512 GB', '128 / 256 / 512 GB / 1 TB'],
    colours: ['Finishes', '', 'Black, blue, green, yellow, pink', 'Black, white, pink, teal, ultramarine', 'Black, white, natural or desert titanium']
  }
}

export const phones = models.map(([sku, name, support, benchmark]) => ({
  sku, name, category: 'phones', brand: 'Apple',
  specs: {
    manufacturerUrl: 'https://support.apple.com/en-in/' + support,
    benchmarkUrl: 'https://browser.geekbench.com/ios_devices/' + benchmark
  }
}))

const specs = {
  manufacturerUrl: { type: 'url', label: 'Apple India' },
  benchmarkUrl: { type: 'url', label: 'Geekbench' }
}
for (const [group, rows] of Object.entries(groups)) {
  for (const [key, [label, unit, ...values]] of Object.entries(rows)) {
    const [weight, min, max, direction = 'higher'] = scoring[key] ?? []
    specs[key] = { group, label, unit, type: typeof values[0] }
    if (weight) Object.assign(specs[key], { weight, min, max, direction })
    phones.forEach((phone, i) => { phone.specs[key] = values[i] })
  }
}
export const phoneCategory = { label: 'Smartphones', common: {}, specs, fixedBands: true }
