# Comparison engine design

The [category configuration](../server/src/catalogue/categories.js) exists. The ranking function and endpoint are planned.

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

## Proposed calculation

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
