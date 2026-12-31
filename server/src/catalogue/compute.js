export const computeProfiles = {
  cpus: {
    label: 'Processors',
    extra: {
      architecture: ['CPU architecture', '', 'string'],
      base: ['Base clock', 'GHz'],
      tdp: ['AMD default TDP', 'W']
    },
    description: 'Default scores combine 60% CPU Mark and 40% single-thread performance. These are aggregate results across different systems. AMD TDP and Intel power limits use different definitions.',
    models: [
      ['CPU-14900K', 'Intel', 'Core i9-14900K', 'https://www.intel.com/content/www/us/en/products/sku/236773/intel-core-i9-processor-14900k-36m-cache-up-to-6-00-ghz/specifications.html'],
      ['CPU-14700K', 'Intel', 'Core i7-14700K', 'https://www.intel.com/content/www/us/en/products/sku/236783/intel-core-i7-processor-14700k-33m-cache-up-to-5-60-ghz/specifications.html'],
      ['CPU-14600K', 'Intel', 'Core i5-14600K', 'https://www.intel.com/content/www/us/en/products/sku/236799/intel-core-i5-processor-14600k-24m-cache-up-to-5-30-ghz/specifications.html'],
      ['CPU-14400F', 'Intel', 'Core i5-14400F', 'https://www.intel.com/content/www/us/en/products/sku/236777/intel-core-i5-processor-14400f-20m-cache-up-to-4-70-ghz/specifications.html']
    ],
    groups: {
      'Core configuration': {
        cores: ['Total cores', '', [24, 20, 14, 10]],
        performance: ['Performance cores', '', [8, 8, 6, 6]],
        efficiency: ['Efficiency cores', '', [16, 12, 8, 4]],
        threads: ['Threads', '', [32, 28, 20, 16]],
        turbo: ['Max turbo', 'GHz', [6, 5.6, 5.3, 4.7]],
        pBase: ['P-core base', 'GHz', [3.2, 3.4, 3.5, 2.5]],
        eBase: ['E-core base', 'GHz', [2.4, 2.5, 2.6, 1.8]],
        eBoost: ['E-core turbo', 'GHz', [4.4, 4.3, 4, 3.5]],
        cache: ['L3 cache', 'MB', [36, 33, 24, 20]],
        secondLevel: ['L2 cache', 'MB', [32, 28, 20, 9.5]]
      },
      'Platform & power': {
        graphics: ['Integrated graphics', '', ['UHD 770', 'UHD 770', 'UHD 770', 'None']],
        socket: ['Socket', '', Array(4).fill('LGA1700')],
        memory: ['DDR5 up to', 'MT/s', [5600, 5600, 5600, 4800]],
        ddrFour: ['DDR4 up to', 'MT/s', [3200, 3200, 3200, 3200]],
        basePower: ['Processor base power', 'W', [125, 125, 125, 65]],
        turboPower: ['Max turbo power', 'W', [253, 253, 181, 148]]
      }
    }
  },
  gpus: {
    label: 'Graphics cards',
    extra: {
      units: ['Compute units', ''],
      stream: ['Stream processors', ''],
      accelerators: ['Ray accelerators', ''],
      game: ['Game clock', 'GHz']
    },
    description: 'Default scores combine 75% raster and 25% ray tracing at 1440p Ultra in the same test suite. Individual games vary. Board power ratings are vendor specifications.',
    models: [
      ['RTX-5090', 'NVIDIA', 'GeForce RTX 5090', 'https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/'],
      ['RTX-5080', 'NVIDIA', 'GeForce RTX 5080', 'https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/'],
      ['RTX-5070TI', 'NVIDIA', 'GeForce RTX 5070 Ti', 'https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/'],
      ['RTX-5070', 'NVIDIA', 'GeForce RTX 5070', 'https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/']
    ],
    groups: {
      'GPU & accelerators': {
        architecture: ['Architecture', '', Array(4).fill('Blackwell')],
        cuda: ['CUDA cores', '', [21760, 10752, 8960, 6144]],
        boost: ['Boost clock', 'GHz', [2.41, 2.62, 2.45, 2.51]],
        base: ['Base clock', 'GHz', [2.01, 2.3, 2.3, 2.33]],
        ray: ['Ray tracing', 'TFLOPS', [318, 171, 133, 94]],
        tensor: ['AI throughput', 'TOPS', [3352, 1801, 1406, 988]],
        encoders: ['NVENC units', '', [3, 2, 2, 1]]
      },
      'VRAM & power': {
        vram: ['Video memory', 'GB', [32, 16, 16, 12], [0, 0, 32, 'higher', 16]],
        memoryType: ['Memory type', '', Array(4).fill('GDDR7')],
        bus: ['Memory bus', 'bit', [512, 256, 256, 192]],
        bandwidth: ['Memory bandwidth', 'GB/s', [1792, 960, 896, 672], [0, 0, 2000]],
        power: ['Rated board power', 'W', [575, 360, 300, 250], [0, 100, 600, 'lower']],
        supply: ['Required system power', 'W', [1000, 850, 750, 650]],
        temperature: ['Max GPU temperature', '°C', [90, 88, 88, 85]]
      }
    }
  }
}
