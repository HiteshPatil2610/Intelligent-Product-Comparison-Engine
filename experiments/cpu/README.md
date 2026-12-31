# Predicting iPhone multi-core scores

This is a local regression experiment for Raccoon Compare. It estimates a benchmark result. It has no buyer preference labels, so it cannot learn how much someone values performance, price or weight. The app continues to display measured benchmark snapshots.

## Reproduce from the project root

```powershell
node experiments/cpu/train.mjs
node --test experiments/cpu/model.test.mjs
```

No downloads, Atlas credentials or additional npm packages are required. The training command writes model.json and report.json. The latter contains every held-out prediction, baseline and cross-validation estimate.

## Data provenance

Snapshot collected 30 December 2026. The 38 records in data.json join the introduction year in [Apple's model directory](https://support.apple.com/en-in/108044) with CPU name, reported clock in MHz, core count and multi-core score from [Geekbench Browser](https://browser.geekbench.com/ios-benchmarks). Each row links to its device page. These are model summaries, not individual benchmark runs. No personal data was collected. The sample is selective and covers only Apple devices.

Exclude the iPhone 8 and 8 Plus because their source scores were zero. The remaining devices all have six CPU cores, so core count cannot help this fit. The source pages contain inconsistent Geekbench 6 and 7 references. Treat these numbers as a single exploratory snapshot. Recheck the exact benchmark version and provenance before any production use, combining with other data or publishing the dataset.

## Method and evidence

Ordinary least squares fits the multi-core score using introduction year and reported clock frequency. The prediction is the mean training score plus each feature's deviation from its training mean times the learned coefficient. Model name and chip family are never input features. No measured benchmark score enters the predictors.

Fit on 28 devices from A11 through A18. Leave each chip generation out in turn for development checks. Evaluate separately on eight A19 and A20 devices, including Pro variants. This is a generation split, not a chronological split.

| Method | Mean absolute error in points | Mean absolute percentage error |
|---|---:|---:|
| Training mean | 4,260 | 44.0% |
| A18 generation mean | 1,854 | 18.1% |
| Year-only linear regression | 1,124 | 11.0% |
| Year and reported MHz | 709 | 7.8% |

The development folds averaged 242 points of absolute error. The final test has only two independent chip generations. Several models have identical input values and therefore identical predictions. The iPhone 17e had the largest miss, 5,361 predicted versus 8,028 observed. Its [device page](https://browser.geekbench.com/ios_devices/iphone-17e) reports 3,020 MHz. This illustrates why clock frequency alone is an unreliable performance proxy. Keep the outlier in the results.

Do not use the model for Android, extrapolate to future generations, fill missing catalogue data silently, or convert error into an accuracy claim. A new model needs fresh evaluation data. For a future preference model, collect explicit choices between actual products with consent and evaluate on independent users.

## Alternative feature check

Run node experiments/cpu/compare-features.mjs. A quadratic chip-generation curve had lower grouped development MAE (196 vs 242 points) but higher A19/A20 error (924 vs 709 points, 8.76% vs 7.77% MAPE). Retain the original experimental model. These eight examples were already inspected during the initial study, so this comparison is exploratory and requires a fresh independent dataset before any deployment decision.
