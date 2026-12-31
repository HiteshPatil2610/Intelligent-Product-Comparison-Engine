# Comparison engine design

The [HTTP handler](../server/src/comparison/compare.js) validates requests and loads products in one query. The [pure scoring function](../shared/rank.mjs) uses [category rules](../server/src/catalogue/categories.js).

| Criterion | Direction | Default weight |
|---|---|---:|
| Price | Lower | 40 |
| Rating | Higher | 20 |
| Headphone battery hours | Higher | 25 |
| Active noise cancellation | Higher | 15 |
| Headphone weight in grams | Lower | 0 |
| Power bank capacity | Higher | 20 |
| Power bank output | Higher | 20 |
| Output ports | Higher | 0 |

Use the common criteria plus the selected category. Zero weight means the feature has no effect on the default ranking.

## Calculation

1. Resolve two to four unique SKUs from the catalogue. Reject mixed categories, unknown criteria, nonfinite weights, weights outside 0–100 and an all-zero selection.
2. Treat true as 1 and false as 0. If a value is missing for any product or every value is identical, exclude the criterion for everyone and explain why.
3. For higher values use (x − min) / (max − min). For lower values use (max − x) / (max − min).
4. Multiply each normalized value by its weight. Divide the sum by total active weight and multiply by 100. If no active weight remains, report no meaningful difference.
5. Return individual contributions and preserve ties before display rounding. Scores depend on the selected products. Adding a new extreme can change the ranking.

## Manual check

Use price weight 70 and battery weight 30, with all other weights zero.

| Headphones | Price | Battery | Price points | Battery points | Total |
|---|---:|---:|---:|---:|---:|
| A | ₹2,000 | 20 h | 70 | 0 | 70 |
| B | ₹3,000 | 40 h | 0 | 30 | 30 |
| C | ₹2,500 | 30 h | 35 | 15 | 50 |

Swap the two weights. B should win with 70 points and C should stay at 50.

## Reproduce the catalogue example

Use the request in the [README](../README.md). Drift Plus costs ₹2,499 between ₹1,999 and ₹3,499. Its price fraction is (3499 − 2499) / (3499 − 1999) = 2/3. Its 50-hour battery is halfway between 30 and 70 hours. With price weighted at 70 and battery at 30, its total is 70 × 2/3 + 30 × 1/2 = 61.67 points.

| Price / battery | Drift | Drift Plus | Studio | Winner |
|---|---:|---:|---:|---|
| 70 / 30 | 70 | 61.67 | 30 | Drift |
| 50 / 50 | 50 | 58.33 | 50 | Drift Plus |
| 30 / 70 | 30 | 55 | 70 | Studio |

## Response contract

Omitting weights uses defaults. Sending weights disables unspecified criteria. The response includes active criteria with their point budgets, exclusions and a descending ranking. Strengths and tradeoffs label the best and worst endpoints of each active criterion. Middle values still earn proportional points.

Scores within 1e-9 points of the leader share first place. The outcome is winner, tie or no-difference. With no usable positive-weight criteria, winners and ranking are empty. Keep unrounded scores for ranking and round only for display.

Scoring n products across k criteria takes O(nk) work, followed by O(n log n) sorting. The point breakdown uses O(nk) space.

## Smartphone hardware profile

The earlier selection-relative formula applies to accessories. Phones use fixed scoring bands in server/src/catalogue/phones.js. Clamp each metric to its reference band and apply the direction and point budget. Equal values retain equal credit. A missing active value returns incomplete instead of redistributing points. The default hardware profile is an editorial choice, independent of price and user ratings.

| Measure | Reference band | Points |
|---|---|---:|
| CPU multi-core | 0–10000 | 25 |
| CPU single-core | 0–4000 | 18 |
| Metal GPU | 0–40000 | 17 |
| Video / streaming | 0–35 / 0–30 hours | 12 + 5 |
| Optical zoom in | 1–6x | 5 |
| 4K Dolby Vision | 0–120 fps | 4 |
| MagSafe | 0–30 W | 4 |
| Macro / ProMotion | Boolean | 3 + 4 |
| Weight | 130–250 g, lower wins | 2 |
| Thickness | 6–11 mm, lower wins | 1 |

These six phones use an Apple-specific profile. Keep benchmark versions comparable and use a cross-platform GPU test before introducing Android phones. The 50 specification rows include display-only details. Source URLs on each model refer to Apple India and Geekbench snapshots. The data is manually curated and does not refresh automatically.

## Other device categories

The [hardware profiles](../server/src/catalogue/hardware.js) define values, units, source links, reference ranges and point budgets. The 15 real categories use fixed ranges. A score indicates feature coverage relative to that profile only. A 100 does not certify perfect performance. Default profiles exclude price, reviews and unmeasured quality. The controller profile rewards optional wireless operation. The laptop profile compares only M4 family configurations. Do not extend it to unrelated architectures using raw core counts.

The original headphones and power-banks API keys are fictional, relative-scoring demos. Real headphones use audio. Mixed-category requests are rejected.

## Live priority tuning

The browser and Express import shared/rank.mjs. The UI ranks the loaded products locally. Refresh to obtain new catalogue values. The API independently resolves SKUs from the catalogue. A WeakMap stores only the list of scoring fields for each immutable category object.

For mouse report rate, tracking, mouse runtime, laptop memory and storage, the normalized benefit x becomes x(1+k)/(x+k), where k is the configured knee divided by the range. This preserves 0 and 1 while reducing the marginal reward of extremes. The knees and default weights are design choices, not learned preferences. Close means a positive, untied lead below one point. It is not statistical confidence.

Run node benchmark.mjs for the median CPU time per ranking over seven batches after warm-up. Network, rendering and database work are excluded.

## Usage presets

[Preset definitions](../server/src/catalogue/presets.js) allocate 100 points per use case. Unlisted criteria receive zero. The UI expands omitted values to zero before manual edits. A new preset replaces custom priorities, and changing categories resets the sheet. The API rejects a preset combined with weights.

For real devices [Budget](../shared/budget.mjs) accepts browser-local INR quotes, converts them to integer paise, and adds affordability as a metric. Its initial contribution equals 60 × lowest selected price / product price. A cheaper selection changes this reference. Invalid or missing quotes withhold the ranking while price is weighted. The remaining 40 points preserve the default hardware proportions. Fictional categories retain relative scoring and use stored sample prices.

[Additional configurations](../server/src/catalogue/expansion.js) inherit shared fields from named base models. Check inherited details against each linked specification sheet when changing a base model. Real power banks use the power key. Stored energy stays descriptive to avoid scoring capacity twice.

## Expanded hardware profiles

The profile files in server/src/catalogue define the initial models for each category. Each row follows model order. Only rows with a scoring band earn points. The following are default allocations out of 100. Category presets replace those allocations.

| Profile | Source file | Allocation and interpretation |
| --- | --- | --- |
| cpus | compute.js | 60 CPU Mark, 40 single thread. Hardware topology stays descriptive. |
| gpus | compute.js | 75 raster, 25 ray tracing. Both use 1440p Ultra FPS. |
| monitors | desk.js | 35 pixel count, 35 refresh, 15 brightness, 10 stand adjustment, 5 HDMI 2.1. Pixel count and refresh have diminishing returns. |
| keyboards | desk.js | 40 layout, 20 wired polling, 15 runtime, 25 dimensions and mass. The travel preset explicitly prioritises portability. |
| ssds | storage.js | 45 sequential throughput, 35 random I/O, 20 capacity. TBW scales with capacity in this set and has zero default weight. Compare the listed capacities because speed ratings vary by SKU. |
| ram | storage.js | 40 capacity, 30 transfer rate, 25 CAS delay, 5 lower voltage. CAS delay in ns equals 2000 × CL / MT/s. |
| tablets | mobile.js | 60 CPU and GPU benchmarks, 25 screen and stylus support, 15 USB, runtime and mass. Use the nine-core M4 result for the 256 GB model. |
| earbuds | mobile.js | 50 listening time, 30 noise controls, 10 sensors and protection, 10 charging and mass. Pro and standard listening conditions differ. |

Lower power ratings describe cooling or supply requirements. They do not measure performance per watt. Tests compare the preset API with explicit weights and exercise a change of winner in every new profile.

## Cross-brand scoring

For each metric, divide its raw value by a fixed reference, clamp to 0–1, then multiply by its share of the 100-point budget. The references freeze the highest measurements in the December 2026 sample. The Ryzen 9 9950X3D and GeForce RTX 5090 set these ceilings. Weights are editorial choices. They do not change when adding a third product. Scores at the ceiling saturate, so recheck them after a refresh.

| Metric | Reference | Default points |
| --- | ---: | ---: |
| CPU Mark | 70,128 | 60 |
| Single thread | 4,737 | 40 |
| Raster FPS | 167.3 | 75 |
| Ray-traced FPS | 100.8 | 25 |

Raw FPS and CPU results appear in the comparison rows. Compare those raw values to estimate a difference for one workload. The CPU gaming preset is a proxy and does not capture game-specific cache effects. GPU AI and editing presets use memory specifications only. They cannot predict inference or encoding speeds. Board power is a vendor rating, not a measured efficiency result.

The differences array lists the signed point contribution from each differing criterion between the leader and runner-up. Its sum equals the unrounded score gap. Ties have no attribution.

The refresh script matches full model names and uses the capacity suffix for RX 9060 XT and RTX 5060 Ti. Missing or conflicting measurements abort the refresh. The server applies the reviewed snapshot by SKU, category, brand, exact name and GPU VRAM on every read. A missing weighted result withholds the ranking. A mismatched record never inherits older benchmark numbers stored in MongoDB.
