export const mobileProfiles = {
  tablets: {
    label: 'Tablets',
    description: 'Wi-Fi iPads. Models without a storage suffix have 256 GB. Geekbench 7 scores are snapshots. The M4 configuration uses the nine-core CPU. The display and Pencil features describe capabilities, not drawing quality.',
    models: [
      ['TAB-AIR-M2', 'Apple', 'iPad Air 11″ · M2', 'https://support.apple.com/en-us/119894'],
      ['TAB-PRO-M4', 'Apple', 'iPad Pro 11″ · M4', 'https://support.apple.com/en-ie/119892'],
      ['TAB-A16', 'Apple', 'iPad · A16', 'https://support.apple.com/en-us/122240'],
      ['TAB-MINI', 'Apple', 'iPad mini · A17 Pro', 'https://support.apple.com/en-mide/121456']
    ],
    groups: {
      'Processor & benchmarks': {
        benchmarkUrl: ['Geekbench', '', [
          'https://browser.geekbench.com/ios_devices/ipad-air-11-inch-m2',
          'https://browser.geekbench.com/ios_devices/ipad-pro-11-inch-m4-9c-cpu',
          'https://browser.geekbench.com/ios_devices/ipad-11th-generation',
          'https://browser.geekbench.com/ios_devices/ipad-mini-7th-generation'
        ]],
        chip: ['Chip', '', ['M2', 'M4', 'A16', 'A17 Pro']],
        cpu: ['CPU cores', '', [8, 9, 5, 6]],
        gpu: ['GPU cores', '', [9, 10, 4, 5]],
        single: ['Geekbench 7 · single-core', '', [2359, 3214, 2354, 2485], [15, 0, 4000]],
        multi: ['Geekbench 7 · multi-core', '', [9934, 13241, 5803, 6631], [25, 0, 16000]],
        metal: ['Geekbench 7 · Metal', '', [37490, 52255, 16152, 20393], [20, 0, 65000]]
      },
      'Screen & drawing': {
        size: ['Nominal diagonal', 'in', [11, 11, 11, 8.3]],
        pixels: ['Resolution', 'px', ['2360 × 1640', '2420 × 1668', '2360 × 1640', '2266 × 1488']],
        density: ['Pixel density', 'ppi', [264, 264, 264, 326], [5, 150, 350]],
        brightness: ['SDR brightness', 'nits', [500, 1000, 500, 500], [10, 0, 1000]],
        promotion: ['ProMotion', '', [false, true, false, false], [5, 0, 1]],
        pencil: ['Apple Pencil Pro support', '', [true, true, false, true], [5, 0, 1]]
      },
      'Connectivity & mobility': {
        storage: ['Configured storage', 'GB', [256, 256, 256, 256]],
        wifi: ['Wi-Fi', '', ['6E', '6E', '6', '6E']],
        usb: ['USB-C data up to', 'Gb/s', [10, 40, 0.48, 10], [5, 0, 40, 'higher', 10]],
        energy: ['Battery', 'Wh', [28.93, 31.29, 28.93, 19.3]],
        runtime: ['Wi-Fi web use up to', 'h', [10, 10, 10, 10], [5, 0, 15]],
        mass: ['Wi-Fi model weight', 'g', [462, 444, 477, 293], [5, 250, 700, 'lower']]
      }
    }
  },
  earbuds: {
    label: 'TWS earbuds',
    description: 'Apple earbuds in the listed case variants. Pro runtime uses ANC and standard models lack ANC. Fit and audio quality require listening tests.',
    models: [
      ['BUD-4', 'Apple', 'AirPods 4 · standard', 'https://support.apple.com/en-ie/121203'],
      ['BUD-P2', 'Apple', 'AirPods Pro 2 · USB-C', 'https://support.apple.com/en-us/111834'],
      ['BUD-3', 'Apple', 'AirPods 3 · MagSafe', 'https://support.apple.com/en-in/111863'],
      ['BUD-P3', 'Apple', 'AirPods Pro 3', 'https://support.apple.com/en-us/125135']
    ],
    groups: {
      'Listening & sensors': {
        chip: ['Chip', '', ['H2', 'H2', 'H1', 'H2']],
        fit: ['Fit', '', ['Open', 'In-ear', 'Open', 'In-ear']],
        anc: ['Active noise cancellation', '', [false, true, false, true], [25, 0, 1]],
        transparency: ['Transparency mode', '', [false, true, false, true], [5, 0, 1]],
        spatial: ['Personalised spatial audio', '', [true, true, true, true]],
        pulse: ['Heart rate sensing', '', [false, false, false, true], [5, 0, 1]],
        ingress: ['Ingress rating', '', ['IP54', 'IP54', 'IPX4', 'IP57']],
        dust: ['Rated dust protection', '', [true, true, false, true], [5, 0, 1]],
        bluetooth: ['Bluetooth', '', ['5.3', '5.3', '5.0', '5.3']]
      },
      'Battery & case': {
        playback: ['Listening per charge up to', 'h', [5, 6, 6, 8], [30, 0, 10]],
        total: ['Listening with case up to', 'h', [30, 30, 30, 24], [20, 0, 40]],
        connector: ['Case port', '', ['USB-C', 'USB-C', 'Lightning', 'USB-C']],
        wireless: ['Wireless charging', '', [false, true, true, true], [5, 0, 1]],
        mass: ['One earbud', 'g', [4.3, 5.3, 4.28, 5.55], [5, 3, 8, 'lower']],
        caseMass: ['Case weight', 'g', [32.3, 50.8, 37.91, 43.99]]
      }
    }
  }
}
