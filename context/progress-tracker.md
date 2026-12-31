# Progress tracker

## Current handoff

Phase 3 catalogue routes are verified in demo mode and against Atlas. The comparison page is live locally. Three phone records were inserted into Atlas. All 50 rows, 32 differing rows, and the points toggle were verified in the browser.

| Area | Last recorded evidence |
|---|---|
| Phase 1 | Frontend build, health endpoint and Vite proxy passed |
| Phase 2 | 12 fictional products, category metadata, validation and seed command implemented |
| Phase 3 | Demo HTTP checks passed for combined search and category filtering and SKU lookup. Frontend build passed. |
| Phase 4 | Atlas-backed comparison passed with three priority settings through Vite. Frontend build passed. |
| Offline tests | 60 passed across eight files |
| Database integration | Windows Application Control blocked the temporary MongoDB executable |
| Atlas | Ping succeeded. Seed inserted 12 then 0, six per category. Unique SKU index confirmed. Health, categories, listing, filtered search and SKU lookup returned HTTP 200 against Atlas. |
| Assessment | Code0 activity evidence, final screenshots and submission pending |

## Next steps

1. Add discovery, custom weight controls and saved snapshots.
2. Complete workflow tests, documentation and submission evidence.

## Verification notes

The isolated database test downloads a MongoDB executable on first use. The earlier Windows download was about 882 MB. Run it only in an environment that permits that executable. The offline test suite does not require it.

## CPU prediction experiment

[Local training and evaluation](../experiments/cpu/README.md) covers 38 sourced iPhones, with 28 training devices, 8 held out and 2 excluded. All three model checks passed. The hardware score still uses measured values. Benchmark version ambiguity and the small holdout limit this experiment. No buyer preference model has been trained.

## Electronics catalogue

The real-device profiles are phones, audio (headphones), smartwatches, laptops, mice and controllers. The original headphones and power-banks keys retain fictional data for existing examples. The ten additional devices were inserted into Atlas and all five pairs returned rankings. Total 25 products including demos. The UI is built from category metadata. Use server/src/catalogue/hardware.js to add rows or models. Each row follows the model order.

All live rankings use explicit weights. Two models per new category are enough for an example comparison, insufficient to fit a predictive model. The iPhone experiment remains separate. Future training should use independent measurements such as controller input latency or tested battery runtime and hold out product families.

## Scoring update

74 server tests and 3 CPU experiment tests passed. The browser uses shared/rank.mjs and recalculates immediately without an additional database call. Verified the headphone winner changes when LDAC is emphasized and returns on reset. CPU-only median on the development machine fell from 4.47 to 0.85 microseconds per ranking. The alternative CPU regression performed worse on newer chips and was kept out of production.

## Expanded catalogue and usage presets

Atlas now holds 35 real devices across seven categories and 16 fictional examples. The insert-only seed added 26 SKUs. Existing records retain prior values, including missing optional details. See README for the model counts and presets. The API exposes 22 named presets across nine profiles. Browser-only Budget uses local quotes for the seven real profiles. The weights are editorial. Offline tests include a mouse ranking reversal and incomplete price inputs.

## PC hardware, tablets and earbuds

Added 32 sourced records in eight categories, bringing the catalogue to 67 real products and 16 fictional examples. Atlas received all 32 new SKUs. The 15 real categories support Budget and custom weights. There are 49 named API presets across the 17 categories including demos. Source links are stored with each product. Review manufacturer test conditions and benchmark versions before adding new hardware families.

## Phase 5 · Product imports

Added a validated, insert-only CLI and an offline snapshot of six Intel CPUs and four NVIDIA GPU configurations. The catalogue now has 77 real products plus 16 demo entries. The first Atlas import inserted 10 and the repeat preserved all 10. The GPU power band now starts at 100 W to distinguish the lower-power cards. See README for the preview and apply workflow. Live extraction is limited to the configured model list.

## Phase 5.1 · Cross-brand comparisons

Added six Ryzen 9000 CPUs and four RX 9000 configurations via the AMD importer. Atlas holds 103 entries including 16 demos. A shared snapshot supplies 16 CPU and 12 GPU benchmark records. The default scoring engine now uses matched measurements. See README for refresh commands and preset changes.

## Catalogue expansion and compact BSON

149 Atlas records (133 real configurations and 16 demos). Added 26 CPUs, 13 GPUs and seven SSD configurations. A single batch matched 67 desktop processors and graphics cards. Default processor and graphics scores now use frozen best-observed references. See comparison-engine.md. The browser requests one category at a time.

The local database uses the v1 dictionary. The old server cannot decode compact records. The migration verified 149 identical API results. Logical BSON totals were 72,285 bytes in plain form and 51,069 bytes packed plus a 6,152-byte recovery dictionary. AMD returned HTTP 403 during repeated live reads. The bundled snapshot is available offline.

## Catalogue expansion

1,126 Atlas records across 15 hardware categories and two demos. The 977 additions inherit shared specifications. See the README for dataset licenses, partial scorecards and versioned template storage. Desktop benchmark coverage is now 43 processors and 27 graphics cards.
