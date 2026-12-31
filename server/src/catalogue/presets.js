// Only listed metrics earn points. Every preset starts with a 100-point budget.
function preset(id, label, description, weights) {
  return { id, label, description, weights }
}

export const presets = {
  cpus: [
    preset('gaming', 'Gaming', 'Favours P-cores, boost frequency and cache.', {
      performance: 35, turbo: 35, cache: 25, efficiency: 5
    }),
    preset('rendering', 'Rendering', 'Rewards parallel resources for heavily threaded work.', {
      performance: 35, efficiency: 40, turbo: 15, cache: 10
    }),
    preset('compact', 'Compact PC', 'Prioritises lower maximum turbo power for limited cooling.', {
      turboPower: 60, performance: 20, turbo: 15, cache: 5
    })
  ],
  gpus: [
    preset('gaming', 'Ray tracing', 'Emphasises graphics cores, ray tracing and bandwidth.', {
      cuda: 35, ray: 35, bandwidth: 20, vram: 10
    }),
    preset('ai', 'Local AI', 'Prioritises VRAM and tensor throughput. Check model memory requirements separately.', {
      vram: 45, tensor: 35, bandwidth: 20
    }),
    preset('video', 'Video editing', 'Rewards parallel video encoders, VRAM and bandwidth.', {
      encoders: 35, vram: 25, bandwidth: 20, cuda: 20
    }),
    preset('compact', 'Power limited', 'Favours lower board power for smaller systems.', {
      power: 65, cuda: 20, vram: 15
    })
  ],
  monitors: [
    preset('esports', 'Esports', 'Gives maximum refresh rate 70 points.', {
      refresh: 70, brightness: 15, adjustable: 10, pixels: 5
    }),
    preset('office', 'Productivity', 'Prioritises workspace and stand adjustment.', {
      pixels: 55, adjustable: 25, brightness: 15, refresh: 5
    }),
    preset('console', 'Console', 'Rewards HDMI 2.1 and high resolution.', {
      hdmiUltra: 40, pixels: 40, refresh: 10, brightness: 10
    })
  ],
  keyboards: [
    preset('gaming', 'Gaming', 'Favours wired polling and extra mouse space.', {
      polling: 40, width: 35, depth: 20, functions: 5
    }),
    preset('office', 'Spreadsheets', 'Rewards the number pad and dedicated function keys.', {
      numpad: 50, functions: 25, navigation: 10, runtime: 15
    }),
    preset('coding', 'Programming', 'Favours separate navigation and function keys.', {
      navigation: 40, functions: 35, width: 15, runtime: 10
    }),
    preset('travel', 'Travel', 'Prioritises a small footprint, low mass and battery life.', {
      width: 25, depth: 20, mass: 30, runtime: 25
    })
  ],
  ssds: [
    preset('gaming', 'Game library', 'Prioritises read speeds and installed game capacity.', {
      read: 30, randomRead: 35, capacity: 35
    }),
    preset('editing', 'Video editing', 'Favours large sequential transfers and write endurance.', {
      write: 40, read: 25, endurance: 20, capacity: 15
    }),
    preset('system', 'System drive', 'Emphasises random I/O. Peak IOPS are a proxy for mixed workloads.', {
      randomRead: 45, randomWrite: 30, read: 15, write: 10
    })
  ],
  ram: [
    preset('gaming', 'Gaming', 'Prioritises transfer speed and short CAS delay.', {
      speed: 40, latency: 40, capacity: 20
    }),
    preset('workstation', 'Virtual machines', 'Gives capacity 70 points for concurrent workloads.', {
      capacity: 70, speed: 20, latency: 10
    }),
    preset('voltage', 'Low voltage', 'Prioritises lower profile voltage. Actual power draw varies.', {
      voltage: 55, capacity: 25, speed: 20
    })
  ],
  tablets: [
    preset('gaming', 'Gaming', 'Prioritises Metal graphics and ProMotion.', {
      metal: 45, single: 20, multi: 15, promotion: 15, brightness: 5
    }),
    preset('drawing', 'Illustration', 'Emphasises Pencil Pro support, display features and graphics.', {
      pencil: 30, promotion: 20, brightness: 15, density: 15, metal: 20
    }),
    preset('work', 'Productivity', 'Favours multi-core performance and fast USB transfers.', {
      multi: 40, single: 20, usb: 20, brightness: 10, runtime: 10
    }),
    preset('reading', 'Reading', 'Rewards pixel density, low weight and brightness.', {
      density: 35, mass: 30, brightness: 20, runtime: 15
    })
  ],
  earbuds: [
    preset('travel', 'Travel', 'Prioritises noise cancellation and total listening time.', {
      anc: 35, total: 35, playback: 20, wireless: 10
    }),
    preset('fitness', 'Workouts', 'Favours heart rate sensing, transparency and dust protection.', {
      pulse: 35, transparency: 20, dust: 20, playback: 15, mass: 10
    }),
    preset('music', 'Long listening', 'Rewards uninterrupted playback and case endurance.', {
      playback: 55, total: 30, mass: 10, wireless: 5
    })
  ],
  phones: [
    preset('gaming', 'Gaming', 'GPU and CPU benchmarks account for 85 points.', {
      metal: 45, multiCore: 25, singleCore: 15, videoHours: 10, magsafe: 5
    }),
    preset('photography', 'Photography', 'Prioritises optical reach and 4K frame rate. These cannot measure image quality.', {
      zoom: 40, videoFps: 25, multiCore: 15, metal: 10, videoHours: 10
    }),
    preset('travel', 'Travel', 'Prioritises playback, streaming and wireless charging.', {
      videoHours: 35, streamedHours: 25, magsafe: 15, singleCore: 15, weightGrams: 8, thickness: 2
    }),
    preset('productivity', 'Productivity', 'Balances processor benchmarks with time away from a charger.', {
      multiCore: 35, singleCore: 30, videoHours: 20, streamedHours: 10, magsafe: 5
    })
  ],
  audio: [
    preset('travel', 'Travel', 'Favours long listening sessions with noise cancellation enabled.', {
      musicAnc: 50, anc: 25, musicOff: 15, weightGrams: 10
    }),
    preset('calls', 'Work calls', 'Puts call time first. Microphone quality is unmeasured.', {
      callsAnc: 60, anc: 20, musicAnc: 15, weightGrams: 5
    }),
    preset('music', 'Music', 'Rewards LDAC support and playback time with and without ANC.', {
      ldac: 30, musicOff: 35, musicAnc: 30, anc: 5
    })
  ],
  smartwatches: [
    preset('outdoors', 'Outdoors', 'Favours dual-frequency GPS, screen brightness and endurance.', {
      dualBand: 25, brightness: 20, economy: 25, normal: 15, water: 15
    }),
    preset('daily', 'Daily wear', 'Balances normal battery life, fast top-ups and a lighter case.', {
      normal: 35, charging: 35, brightness: 15, weightGrams: 10, depth: 5
    })
  ],
  laptops: [
    preset('productivity', 'Productivity', 'Prioritises performance cores and memory for multitasking.', {
      performance: 35, memory: 30, bandwidth: 10, storage: 10, web: 15
    }),
    preset('gaming', 'Gaming', 'Emphasises graphics cores and memory bandwidth within the M4 family.', {
      gpu: 45, bandwidth: 20, performance: 20, memory: 15
    }),
    preset('travel', 'Travel', 'Gives browsing and video endurance 70 points combined.', {
      web: 45, video: 25, weight: 15, performance: 10, memory: 5
    })
  ],
  mice: [
    preset('gaming', 'Competitive gaming', 'Prioritises report rate, tracking speed and optical switches.', {
      reportRate: 45, tracking: 35, optical: 15, runtime: 5
    }),
    preset('productivity', 'Productivity', 'Favours long battery life over peak report rate.', {
      runtime: 70, reportRate: 10, tracking: 15, optical: 5
    })
  ],
  controllers: [
    preset('competitive', 'Competitive', 'Emphasises wired polling and extra controls.', {
      polling: 35, hall: 20, back: 25, bumpers: 20
    }),
    preset('casual', 'Couch gaming', 'Favours wireless play and Hall effect sticks.', {
      wireless: 45, hall: 30, back: 15, caps: 10
    })
  ],
  power: [
    preset('travel', 'Travel', 'Favours energy reserves and a built-in cable.', {
      capacityMah: 60, integrated: 25, outputWatts: 15
    }),
    preset('speed', 'Fast charging', 'Prioritises peak power. Check device compatibility separately.', {
      outputWatts: 75, capacityMah: 20, integrated: 5
    })
  ],
  headphones: [
    preset('travel', 'Travel', 'Prioritises battery life and noise cancellation.', {
      batteryHours: 45, anc: 35, weightGrams: 10, rating: 10
    }),
    preset('budget', 'Budget', 'Gives the fictional price 60 points.', {
      pricePaise: 60, rating: 15, batteryHours: 15, anc: 10
    })
  ],
  'power-banks': [
    preset('travel', 'Travel', 'Favours capacity and connections for multiple devices.', {
      capacityMah: 50, ports: 25, outputWatts: 25
    }),
    preset('budget', 'Budget', 'Gives the fictional price 60 points.', {
      pricePaise: 60, capacityMah: 20, outputWatts: 20
    })
  ]
}
