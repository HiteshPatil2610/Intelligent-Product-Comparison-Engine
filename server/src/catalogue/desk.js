export const deskProfiles = {
  monitors: {
    label: 'Monitors',
    description: 'ASUS TUF Gaming displays. Maximum refresh may need DisplayPort or overclocking. Brightness uses typical SDR values. Pixel count measures workspace before scaling.',
    models: [
      ['ASUS-VG249Q3A', 'ASUS', 'VG249Q3A', 'https://www.asus.com/displays-desktops/monitors/tuf-gaming/tuf-gaming-vg249q3a/techspec/'],
      ['ASUS-VG27AQ3A', 'ASUS', 'VG27AQ3A', 'https://www.asus.com/displays-desktops/monitors/tuf-gaming/tuf-gaming-vg27aq3a/techspec/'],
      ['ASUS-VG28UQL1A', 'ASUS', 'VG28UQL1A', 'https://www.asus.com/us/displays-desktops/monitors/tuf-gaming/tuf-gaming-vg28uql1a/techspec/'],
      ['ASUS-VG27AQML1A', 'ASUS', 'VG27AQML1A', 'https://www.asus.com/displays-desktops/monitors/tuf-gaming/tuf-gaming-vg27aqml1a/techspec/']
    ],
    groups: {
      'Display & motion': {
        size: ['Diagonal', 'in', [23.8, 27, 28, 27]],
        panel: ['Panel', '', ['IPS', 'Fast IPS', 'Fast IPS', 'Fast IPS']],
        resolution: ['Resolution', 'px', ['1920 × 1080', '2560 × 1440', '3840 × 2160', '2560 × 1440']],
        pixels: ['Pixel count', 'MP', [2.074, 3.686, 8.294, 3.686], [35, 0, 8.3, 'higher', 4]],
        refresh: ['Max refresh', 'Hz', [180, 180, 144, 260], [35, 60, 300, 'higher', 120]],
        brightness: ['Typical brightness', 'nits', [250, 250, 300, 400], [15, 100, 500]],
        contrast: ['Typical contrast', '', Array(4).fill('1000:1')],
        response: ['Rated grey-to-grey', 'ms', [1, 1, 1, 1]]
      },
      'Connections & stand': {
        displayPort: ['DisplayPort', '', ['1.2', '1.4 HBR2', '1.4 DSC', '1.4 HBR3']],
        hdmi: ['HDMI ports', '', ['2 × 2.0', '2 × 2.0', '2 × 2.1 + 2 × 2.0', '2 × 2.0']],
        hdmiUltra: ['HDMI 2.1', '', [false, false, true, false], [5, 0, 1]],
        adjustable: ['Height adjustment', '', [false, false, true, true], [10, 0, 1]],
        vesa: ['VESA mounting', 'mm', Array(4).fill('100 × 100')]
      }
    }
  },
  keyboards: {
    label: 'Mechanical keyboards',
    description: 'Keychron K Pro ANSI layouts, plastic frames where offered. Scores reflect layout, desk space and connectivity. Switch feel and measured input latency are outside this profile.',
    models: [
      ['KEY-K2P', 'Keychron', 'K2 Pro', 'https://www.keychron.com/collections/wireless-keyboard/products/keychron-k2-pro-qmk-via-wireless-mechanical-keyboard'],
      ['KEY-K4P', 'Keychron', 'K4 Pro', 'https://www.keychron.com/products/keychron-k4-pro-qmk-via-wireless-mechanical-keyboard'],
      ['KEY-K6P', 'Keychron', 'K6 Pro', 'https://www.keychron.com/products/keychron-k6-pro-qmk-via-wireless-custom-mechanical-keyboard'],
      ['KEY-K8P', 'Keychron', 'K8 Pro', 'https://www.keychron.com/products/keychron-k8-pro-qmk-via-wireless-mechanical-keyboard']
    ],
    groups: {
      'Layout & controls': {
        layout: ['Layout', '', ['75%', '96%', '65%', 'Tenkeyless']],
        keys: ['Keys', '', [84, 100, 68, 87]],
        functions: ['Dedicated function row', '', [true, true, false, true], [20, 0, 1]],
        numpad: ['Number pad', '', [false, true, false, false], [10, 0, 1]],
        navigation: ['Separate navigation cluster', '', [false, false, false, true], [10, 0, 1]],
        firmware: ['Remapping', '', Array(4).fill('QMK / VIA')],
        polling: ['Wired polling', 'Hz', [1000, 1000, 1000, 1000], [20, 0, 1000]],
        wirelessRate: ['Bluetooth polling', 'Hz', [90, 90, 90, 90]]
      },
      'Battery & footprint': {
        connectivity: ['Connection', '', Array(4).fill('USB-C + Bluetooth')],
        battery: ['Battery', 'mAh', [4000, 4000, 4000, 4000]],
        runtime: ['Lights off · approx.', 'h', [260, 260, 260, 260], [15, 0, 300]],
        rgb: ['Lowest RGB · approx.', 'h', [130, 130, 130, 130]],
        width: ['Width', 'mm', [311.6, 390.6, 313, 355], [15, 280, 460, 'lower']],
        depth: ['Depth', 'mm', [121.6, 139.2, 104, 123], [5, 90, 180, 'lower']],
        mass: ['Weight', 'g', [940, 1280, 762, 990], [5, 500, 1500, 'lower']]
      }
    }
  }
}
