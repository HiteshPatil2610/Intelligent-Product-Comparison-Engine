export const storageProfiles = {
  ssds: {
    label: 'NVMe SSDs',
    description: 'Samsung M.2 drives in the listed capacities. Peak throughput and random I/O use vendor test conditions. Sustained writes after cache exhaustion can differ.',
    models: [
      ['SSD-990P', 'Samsung', '990 PRO · 1 TB', 'https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_990_PRO_Datasheet_Rev.1.0_10129514072296.pdf?pubDate=20261118'],
      ['SSD-980P', 'Samsung', '980 PRO · 1 TB', 'https://download.semiconductor.samsung.com/resources/data-sheet/Samsung-NVMe-SSD-980-PRO-Data-Sheet_Rev.2.1_230509.pdf'],
      ['SSD-990EP', 'Samsung', '990 EVO Plus · 4 TB', 'https://download.semiconductor.samsung.com/resources/data-sheet/samsung_nvme_ssd_990_evo_plus_datasheet_rev.1.0_10139908982130.pdf'],
      ['SSD-990E', 'Samsung', '990 EVO · 2 TB', 'https://download.semiconductor.samsung.com/resources/data-sheet/samsung_nvme_ssd_990_evo_datasheet_rev.1.1.pdf']
    ],
    groups: {
      'Transfer performance': {
        read: ['Sequential read', 'MB/s', [7450, 7000, 7250, 5000], [25, 0, 8000]],
        write: ['Sequential write', 'MB/s', [6900, 5000, 6300, 4200], [20, 0, 8000]],
        randomRead: ['Random read', 'kIOPS', [1200, 1000, 1050, 700], [25, 0, 1600]],
        randomWrite: ['Random write', 'kIOPS', [1550, 1000, 1400, 800], [10, 0, 1800]]
      },
      'Storage & endurance': {
        capacity: ['Capacity', 'TB', [1, 1, 4, 2], [20, 0, 4, 'higher', 1]],
        endurance: ['Rated writes', 'TBW', [600, 600, 2400, 1200], [0, 0, 2400]],
        warranty: ['Limited warranty up to', 'years', [5, 5, 5, 5]],
        cache: ['Cache architecture', '', ['1 GB LPDDR4', '1 GB LPDDR4', 'Host memory buffer', 'Host memory buffer']],
        nand: ['NAND', '', Array(4).fill('Samsung V-NAND TLC')],
        interface: ['PCIe link', '', ['4.0 ×4', '4.0 ×4', '4.0 ×4 or 5.0 ×2', '4.0 ×4 or 5.0 ×2']],
        form: ['Form factor', '', Array(4).fill('M.2 2280')]
      }
    }
  },
  ram: {
    label: 'DDR5 RAM',
    description: 'Kingston FURY Beast desktop kits. Rated profiles require compatible hardware and firmware settings. CAS delay is 2,000 × CL / MT/s and represents only part of memory latency.',
    models: [
      ['KF560C30BBEK2-32', 'Kingston', '6000 CL30 · 32 GB', 'https://www.kingston.com/en/memory/search?partid=KF560C30BBEK2-32'],
      ['KF552C40BBK2-16', 'Kingston', '5200 CL40 · 16 GB', 'https://www.kingston.com/datasheets/KF552C40BBK2-16.pdf'],
      ['KF564C32BBK2-32', 'Kingston', '6400 CL32 · 32 GB', 'https://www.kingston.com/datasheets/KF564C32BBK2-32.pdf'],
      ['KF556C40BBK2-64', 'Kingston', '5600 CL40 · 64 GB', 'https://www.kingston.com/dataSheets/KF556C40BBK2-64.pdf']
    ],
    groups: {
      'Rated memory profile': {
        capacity: ['Kit capacity', 'GB', [32, 16, 32, 64], [40, 0, 64, 'higher', 16]],
        speed: ['Transfer rate', 'MT/s', [6000, 5200, 6400, 5600], [30, 3200, 8000]],
        latency: ['CAS delay', 'ns', [10, 15.385, 10, 14.286], [25, 7, 20, 'lower']],
        timings: ['CL–tRCD–tRP', '', ['30-36-36', '40-40-40', '32-39-39', '40-40-40']],
        voltage: ['Profile voltage', 'V', [1.4, 1.25, 1.4, 1.25], [5, 1.1, 1.5, 'lower']],
        profile: ['Tuning profiles', '', ['EXPO + XMP', 'XMP', 'XMP', 'XMP']]
      },
      'Module details': {
        part: ['Part number', '', ['KF560C30BBEK2-32', 'KF552C40BBK2-16', 'KF564C32BBK2-32', 'KF556C40BBK2-64']],
        layout: ['Kit layout', '', ['2 × 16 GB', '2 × 8 GB', '2 × 16 GB', '2 × 32 GB']],
        ranks: ['Organisation', '', ['1Rx8', '1Rx16', '1Rx8', '2Rx8']],
        format: ['Module type', '', Array(4).fill('DDR5 UDIMM')],
        pins: ['Pin count', '', [288, 288, 288, 288]],
        height: ['Height', 'mm', [34.9, 34.9, 34.9, 34.9]]
      }
    }
  }
}
