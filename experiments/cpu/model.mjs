// Ordinary least squares with two centered predictors. The target is a score, not a class.
export const mean = xs => xs.reduce((sum, x) => sum + x, 0) / xs.length

export function fit(rows) {
  const year = mean(rows.map(r => r.year))
  const mhz = mean(rows.map(r => r.mhz))
  const score = mean(rows.map(r => r.multiCore))
  let xx = 0, yy = 0, xy = 0, xt = 0, yt = 0
  for (const row of rows) {
    const x = row.year - year
    const y = row.mhz - mhz
    const t = row.multiCore - score
    xx += x * x
    yy += y * y
    xy += x * y
    xt += x * t
    yt += y * t
  }
  const det = xx * yy - xy * xy
  if (!(det > 0)) throw new Error('Insufficient independent feature variation')
  return {
    year, mhz, score,
    perYear: (xt * yy - yt * xy) / det,
    perMHz: (yt * xx - xt * xy) / det
  }
}

export function predict(model, { year, mhz }) {
  return model.score + (year - model.year) * model.perYear + (mhz - model.mhz) * model.perMHz
}

export function metrics(rows) {
  const errors = rows.map(r => Math.abs(r.actual - r.predicted))
  return {
    mae: mean(errors),
    rmse: Math.sqrt(mean(errors.map(e => e ** 2))),
    mapePercent: mean(errors.map((e, i) => 100 * e / rows[i].actual))
  }
}
