# Intelligent-Product-Comparison-Engine

**Raccoon Compare** helps shoppers compare two to four products by price and features, then rank them according to personal priorities.

## Comparison API

The catalogue contains 1,110 hardware entries across 15 categories, including model families and selectable configurations. Each comparison links to a manufacturer or dataset, and phones and tablets include Geekbench snapshots. Two separate demo categories contain 16 fictional accessories. Use Differences only and Show points to inspect the results. Connection diagnostics live at /status.

| Category | Entries | Usage presets |
| --- | ---: | --- |
| Smartphones | 25 | Gaming, Photography, Travel, Productivity |
| Headphones | 113 | Travel, Work calls, Music |
| Smartwatches | 8 | Outdoors, Daily wear |
| Laptops | 27 | Productivity, Gaming, Travel |
| Gaming mice | 6 | Competitive gaming, Productivity |
| Game controllers | 6 | Competitive, Couch gaming |
| Power banks | 5 | Travel, Fast charging |
| Processors | 43 | Gaming proxy, Parallel work, Single thread |
| Graphics cards | 27 | Raster gaming, Ray tracing, Local AI memory, Editing memory, Power limited |
| Monitors | 344 | Esports, Productivity, Console |
| Mechanical keyboards | 5 | Gaming, Spreadsheets, Programming, Travel |
| NVMe SSDs | 12 | Game library, Video editing, System drive |
| DDR5 RAM | 404 | Gaming, Virtual machines, Low voltage |
| Tablets | 12 | Gaming, Illustration, Productivity, Reading |
| TWS earbuds | 73 | Travel, Workouts, Long listening |

Try selecting K2 Pro, K4 Pro, K6 Pro and K8 Pro and switching between Programming and Spreadsheets. Use Show points to see how dedicated navigation keys and the number pad change the result. Run `npm.cmd run seed` after pulling catalogue changes to insert missing SKUs.

Compare Intel Core 13th and 14th generation with AMD Ryzen 7000–9000, or NVIDIA RTX 40/50 with AMD Radeon RX 7000/9000. Select the RX 9070 and RTX 5070 and switch between Raster gaming and Ray tracing to see how the workload changes the lead. The tablet profile uses Geekbench 7 snapshots for the listed configurations. See the [scoring guide](context/comparison-engine.md) for profile boundaries.

Budget is also available for every real category. Enter a current INR quote for each selected item. Quotes stay in the browser until you reload or switch categories. The cheapest product earns 60 price points and a product costing twice as much earns 30. The remaining 40 points use the category defaults. The fictional demos use their sample prices.

### Data coverage and attribution

The presets above describe full records. Selecting any of the 917 partial records switches the whole comparison to a smaller scorecard. The API returns a scope message. The browser resets weights when switching profiles. Scores from different profiles are not interchangeable.

- [PC Part Dataset](https://github.com/docyx/pc-part-dataset/tree/c52a04ca9465c83997ed335f7767b09a2005dd26/data/json) by Doc Oliver supplies 400 DDR5 kits and 340 monitors under the [MIT license](server/src/catalogue/docyx-license.txt). Kit identity uses product line, module layout, rate and CAS latency. Colour and prices are omitted. The RAM profile uses capacity, speed and calculated CAS delay. Displays use resolution and refresh rate.
- Data from [Ondo](https://ondogear.com), [auriculares dataset](https://github.com/ondogear/auriculares-dataset/tree/d3cff1f29c021ac61f2de77e46e19895eef3e3b7), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 177 Bluetooth entries are filtered, regrouped, renamed and converted to compact rows. Audio scores use advertised playback and ANC support. Test conditions vary. These data have not been independently lab tested.
- Phone and tablet capacities are informational. Otherwise identical storage variants can tie. CPU and GPU scores require exact matches to the benchmark snapshot.

## Run locally

Use Node.js 22.12+ or a newer supported major and npm. From the repository root run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the development page](http://127.0.0.1:5173). Stop both processes with Ctrl+C. On macOS or Linux use npm in place of npm.cmd.

## Try the API without Atlas

Run `npm.cmd run demo` instead of `npm.cmd run dev` to start only the read-only API with 1,126 catalogue entries. This mode skips MongoDB and reports "demo" in the health response. Open these paths at http://127.0.0.1:5000 using the default port.

| GET path | Response |
|---|---|
| /api/categories | Category definitions, units, default weights and presets |
| /api/products | Array of products sorted by SKU |
| /api/products?category=headphones&search=vela | Two sample headphones |
| /api/products/PB-01 | One product with price in paise |

Search matches literal text in names or brands, ignoring case. Supply one nonblank search term of up to 80 characters and an optional category from GET /api/categories. No matches yield an empty array. Invalid input returns 400, a missing product returns 404 and unavailable MongoDB in normal mode returns 503. Category definitions are available offline.

## Connect MongoDB

The API can start without credentials for the initial smoke test. To enable MongoDB, copy `server/.env.example` to `server/.env` if the latter does not already exist. Set MONGODB_URI there to your MongoDB connection string including the database name. Restart both processes. Keep credentials out of Git.

## How the request works

1. React in `client/src/main.jsx` requests `/api/health` when the page opens or you click **Check again**.
2. Vite proxies /api requests to Express on port 5000 by default. Database credentials stay on the server.
3. `server/src/server.js` validates the port, connects Mongoose if configured and starts the listener. A failed initial connection stops startup.
4. `server/src/app.js` reports API health separately from database status. The injected database status function lets tests exercise the routes without a running database.

## Checks

- `npm.cmd test` runs Vitest and Supertest for health, JSON 404 responses and malformed JSON.
- `npm.cmd run build` creates the production frontend in client/dist. A deployed frontend will need /api routed to the backend.

## Load the demo catalogue

Set MONGODB_URI in server/.env to a development database dedicated to this project, including the database name raccoon_compare. Run `npm.cmd run seed` from the root. This inserts missing SKUs and preserves existing products. Demo prices are stored in integer paise. An absent specification means unknown.

Run `npm.cmd test` for offline tests including category validation and mocked seed operations. The separate `npm.cmd run test:db` integration test downloads a MongoDB executable on first use (about 882 MB on Windows) and requires permission to run it. It uses a temporary database independent of Atlas.

## Compare products

With the API running, try this in PowerShell.

```powershell
$body = '{"skus":["HP-01","HP-02","HP-03"],"weights":{"pricePaise":70,"batteryHours":30}}'
$result = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/api/compare -ContentType application/json -Body $body
$result.ranking | Format-Table sku,name,score,points
```

Select two to four different SKUs in one category. Omit both preset and weights for category defaults. Send one preset ID from GET /api/categories or a custom weights object. For example, send `{"skus":["LOGI-SL2","LOGI-G309"],"preset":"gaming"}` to POST /api/compare and try changing gaming to productivity. Real-device Budget runs only in the browser. If you supply weights, omitted criteria receive zero. Values range from 0 to 100 and at least one must be positive. Read the [scoring guide](context/comparison-engine.md) for examples.

## Priority controls

Open Adjust priorities to change feature weights locally or reset defaults. The displayed percentages are normalized. A slider at zero removes that criterion. The app flags a narrow lead below one point. Source data is a snapshot refreshed on page reload. These scores express selected priorities and do not estimate buyer satisfaction.

Run `node benchmark.mjs` to time just the scoring calculation. See [the scoring notes](context/comparison-engine.md) for the curves and [the separate CPU experiment](experiments/cpu/README.md) for prediction metrics.

## Product importer

Run from the project root after installing dependencies. Previewing does not require MongoDB. Live mode reads 14 Intel and 34 AMD specification pages plus the [NVIDIA comparison table](https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/). The [source adapter](server/src/importer/sources.js) lists the supported models. Memory bandwidth is maintained separately per NVIDIA model. The importer runs on demand.

```powershell
# Preview the live feed and save a new file for review
npm.cmd run import -- --live --save preview.json

# Validate a previously reviewed JSON file offline
npm.cmd run import -- --file preview.json

# Insert only missing SKUs in the database configured in server/.env
npm.cmd run import -- --file preview.json --apply
```

The save option requires a new filename. Check specifications before using `--apply`. A file is an array of 1–5,000 products like [the checked-in snapshot](server/src/catalogue/imported.json). Each item needs sku, category, brand, name and specs. All 15 real categories accept JSON files. Use the exact field keys and units from `GET /api/categories`, including all scored fields and source URLs. SKUs are trimmed and uppercased. Missing required values, duplicate identifiers in one file, unknown fields and invalid types stop validation before any database writes.

Existing records stay unchanged even when the source changes. A database failure can leave a partial batch, so rerun after fixing the cause. The checked-in snapshot is included in demo and seed mode. Other imports affect only the configured database. Refresh the browser after an import. The live parsers rely on vendor table layouts and may need maintenance when those pages change.

## Phase 5.1 · Cross-brand benchmarks

The AMD adapter reads 24 Ryzen CPUs and ten Radeon configurations, including separate 8 GB and 16 GB RX 9060 XT cards. It checks the model name, units and memory size before importing. Examples include the [Ryzen 7 9700X](https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html) and [RX 9070 XT](https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070xt.html).

```powershell
npm.cmd run import -- --amd
npm.cmd run import -- --amd --apply
npm.cmd run benchmarks -- benchmarks-review.json
```

The first command previews only AMD products and the second inserts missing SKUs. The last command collects a new benchmark snapshot for all configured processors and graphics cards, including the original models. Use a new filename. Check the resulting model matches, chart methodology and scoring ranges before replacing `server/src/catalogue/benchmarks.json` and restarting the API. Refreshing benchmarks never writes to Atlas. Both demo and database reads use the same reviewed snapshot. The API returns the retrieval date and links with CPU and GPU comparisons.

Default CPU scores blend 60% [PassMark CPU Mark](https://www.cpubenchmark.net/high_end_cpus.html) with 40% [single-thread results](https://www.cpubenchmark.net/singleThread.html). GPU scores use 75% raster and 25% ray-traced FPS at 1440p Ultra from [Tom’s Hardware](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html). Scores are weighted indices, not percentage speed differences. PassMark results aggregate different systems. GPU performance varies by game and settings. See the [normalisation details](context/comparison-engine.md).

For CPU and GPU imports, add a matching manufacturer record to the catalogue snapshot and refresh the benchmark file first. Validation rejects unknown benchmark identities and conflicting results. The CPU Compact PC preset has been retired because vendor power limits are defined differently. Use `single` for single-thread performance or `rendering` for the general CPU Mark proxy. GPU `gaming` selects ray tracing and `raster` selects raster performance. Vendor-specific scoring keys such as `cuda` are now display-only.

## Specification templates and variants

[Templates](server/src/catalogue/templates-v1.json) define common fields. An optional parent supplies inherited specifications within a category. [Variant groups](server/src/catalogue/variants.json) declare a template and ordered columns. Each row starts with SKU, brand and display name, followed by those columns in order. Null omits an override. Explicit false and zero remain values. Only list configurations supported by a source.

For example, ZPH-16P-512 inherits the iPhone 16 Pro specifications and sets storage to 512 GB. A saved record contains the dictionary version, template ID (`_1`) and differences. Templates are frozen snapshots. Editing one product does not change another. A removed inherited field triggers full storage for that record. Keep the template file with backups. Never change a published template in place. Introduce new IDs and a new archive version for changed bases.

## Compact storage and catalogue updates

The browser loads products one category at a time and caches visited categories until reload. Use the model search above larger lists. A result shows the largest point gain and trade-off between first and second place.

Seed and import validate readable specifications before storing compact BSON. The API expands them using [dictionary v1](server/src/catalogue/dictionary-v1.json). Keep this file with your backups and never reorder its entries. Existing uncompressed documents remain readable. Use the following commands from the repository root with the intended database configured in server/.env.

```powershell
npm.cmd run storage
npm.cmd run storage -- --apply
npm.cmd run storage -- --expand --apply
```

The first command previews BSON sizes. The second converts raw records, checks each round trip and archives the dictionary and templates in specDictionaries. The third reverses compression. Expand records before using an older server without dictionary support. The migration only replaces specs when the previous value still matches. A failed run can be repeated. Reported sizes exclude indexes, allocator overhead and physical storage compression.

Vendor sites can refuse automated requests or change their layout. For offline imports use `npm.cmd run seed` for the entire bundled catalogue or `npm.cmd run import -- --file server/src/catalogue/amd.json --apply` for the AMD subset. CPU and GPU benchmark updates remain separate from hardware specifications.
