import { comparisonProfile } from '../../shared/profile.mjs'
import { budgetView } from '../../shared/budget.mjs'
import { rankProducts } from '../../shared/rank.mjs'
import { useState, useEffect } from 'react'
import { ArrowLeftRight, Check, ChevronRight, Trophy, Smartphone, Headphones, Watch, Laptop, Mouse, Gamepad2, BatteryCharging,
  Cpu, CircuitBoard, Monitor, Keyboard, HardDrive, MemoryStick, Tablet, Headset } from 'lucide-react'
import './comparison.css'

const deviceGroups = {
  'Mobile & audio': { phones: Smartphone, tablets: Tablet, smartwatches: Watch, audio: Headphones, earbuds: Headset, power: BatteryCharging },
  'Computers & parts': { laptops: Laptop, cpus: Cpu, gpus: CircuitBoard, ram: MemoryStick, ssds: HardDrive },
  'Desk & gaming': { monitors: Monitor, keyboards: Keyboard, mice: Mouse, controllers: Gamepad2 }
}

async function api(path, signal) {
  const response = await fetch('/api/' + path, { signal })
  if (!response.ok) throw new Error('Could not load the comparison. Check your connection and try again.')
  return response.json()
}

export default function Comparison() {
  const [catalogue, setCatalogue] = useState()
  const [itemsByCategory, setItemsByCategory] = useState({})
  const [error, setError] = useState('')
  const [category, setCategory] = useState('phones')
  useEffect(() => {
    const controller = new AbortController()
    api('categories', controller.signal)
      .then(rules => setCatalogue({ rules }))
      .catch(err => { if (!controller.signal.aborted) setError(err.message) })
    return () => controller.abort()
  }, [])

  const items = itemsByCategory[category]
  useEffect(() => {
    if (items) return
    const controller = new AbortController()
    setError('')
    api('products?category=' + encodeURIComponent(category), controller.signal)
      .then(products => setItemsByCategory(current => ({ ...current, [category]: products })))
      .catch(err => { if (!controller.signal.aborted) setError(err.message) })
    return () => controller.abort()
  }, [category, items])

  return <div className="compare">
    <header><div className="wrap brand"><ArrowLeftRight size={30} />Raccoon Compare
      <a href="/status">System status</a>
    </div></header>
    <main className="wrap">
      <div className="title">
        <div><p className="eyebrow">Product comparison</p><h1>Side by side</h1></div>
        {catalogue && <select aria-label="Product category" value={category} onChange={e => setCategory(e.target.value)}>
          {Object.entries(catalogue.rules).map(([id, rule]) => <option key={id} value={id}>{rule.label}</option>)}
        </select>}
      </div>
      {catalogue && <nav className="categories" aria-label="Device types">
        {Object.entries(deviceGroups).map(([label, icons]) =>
          <div className="device-group" key={label}>
            <span>{label}</span>
            {Object.entries(icons).map(([id, Icon]) => <button key={id} aria-pressed={category === id}
              onClick={() => setCategory(id)}><Icon size={16} />{catalogue.rules[id].label}</button>)}
          </div>
        )}
      </nav>}
      {error ? <p role="alert">{error} <a href="/">Retry</a></p> : !catalogue || !items ? 'Loading products…' :
        <Sheet key={category} rules={catalogue.rules[category]} items={items} />}
    </main>
  </div>
}

function format(value, key, unit) {
  if (value == null) return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (key === 'year' || key === 'released') return String(value)
  if (key === 'pricePaise') return (value / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
  return [typeof value === 'number' ? value.toLocaleString('en-IN') : value, unit].filter(Boolean).join(' ')
}

function initialSelection(items, category) {
  const selected = items.slice(0, 3)
  // Avoid opening a sheet of three nearly identical models from one brand.
  if (category.fixedBands && selected.length === 3 && selected.every(p => p.brand === selected[0].brand)) {
    const alternative = items.find(p => !p.specs.dataSource && p.brand !== selected[0].brand)
    if (alternative) selected[2] = alternative
  }
  return selected.map(item => item.sku)
}

function Sheet({ items, rules: base }) {
  const [selected, setSelected] = useState(() => initialSelection(items, base))
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const matches = items.filter(p => [p.brand, p.name, p.sku].join(' ').toLowerCase().includes(term))
  const [limit, setLimit] = useState(12)
  const chosen = items.filter(item => selected.includes(item.sku))
  const category = comparisonProfile(base, chosen)
  const remaining = matches.filter(item => !selected.includes(item.sku))
  const visible = [...chosen, ...remaining.slice(0, limit)]
  const [diff, setDiff] = useState(false)
  const [points, setPoints] = useState(false)
  const [mode, setMode] = useState('default')
  const [quotes, setQuotes] = useState({})
  const budget = category.fixedBands && mode === 'budget'
  const { products, rules } = budget ? budgetView(chosen, category, quotes) : { products: chosen, rules: category }
  const preset = category.presets.find(item => item.id === mode)
  const options = Object.entries({ ...rules.common, ...rules.specs }).filter(([, rule]) => rule.direction)
  const [custom, setWeights] = useState()
  const weights = custom ?? (preset && Object.fromEntries(options.map(([key]) => [key, preset.weights[key] ?? 0])))

  function choose(id) {
    setWeights(undefined)
    setMode(id)
  }

  function toggle(sku) {
    const next = selected.includes(sku) ? selected.filter(id => id !== sku) : [...selected, sku]
    const profile = comparisonProfile(base, items.filter(item => next.includes(item.sku)))
    if (category.limited !== profile.limited) choose('default')
    setSelected(next)
  }

  function adjust(key, value) {
    const defaults = Object.fromEntries(options.map(([id, spec]) => [id, spec.weight]))
    setWeights({ ...(weights ?? defaults), [key]: value })
  }

  if (products.length < 2) return <p>At least two products are needed. Run the catalogue seed or choose another category.</p>
  const total = options.reduce((sum, [key, spec]) => sum + (weights?.[key] ?? spec.weight), 0)
  const result = rankProducts(products, rules, weights)

  const groups = new Map()
  for (const [key, rule] of Object.entries({ ...rules.common, ...rules.specs })) {
    if (rule.type === 'url') continue
    const values = products.map(p => Object.hasOwn(rules.common, key) ? p[key] : p.specs[key])
    if (values.every(value => value == null)) continue
    if (diff && new Set(values).size < 2) continue
    const group = rule.group || 'Specifications'
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group).push({ key, rule, values })
  }
  const scores = products.map(p => result?.ranking.find(row => row.sku === p.sku))
  const totalRows = [...groups.values()].reduce((n, group) => n + group.length, 0)
  const message = !total ? 'Choose at least one priority or reset the sliders.' :
    result.outcome === 'incomplete' && budget && products.some(p => p.affordability == null) ? 'Enter a positive price in rupees for each selected product, with up to two decimal places.' :
    result.outcome === 'incomplete' ? 'A required metric is missing. Scores withheld.' :
    result.outcome === 'no-difference' ? 'No difference in scored features.' :
    result.close ? 'Close result · Less than one point separates the top two products.' : ''
  return <>
    {rules.description && <p className="scope">{rules.description}</p>}
    {rules.sources && <p className="scope">
      Benchmark snapshot · {rules.retrieved.slice(0, 10)}
      {Object.entries(rules.sources).map(([label, href]) =>
        <span key={href}> · <a href={href} target="_blank" rel="noreferrer">{label}</a></span>)}
    </p>}
    {items.length > 8 && <label className="model-filter">
      <input type="search" aria-label="Search models" placeholder="Search brand, model or SKU"
        value={query} onChange={event => { setQuery(event.target.value); setLimit(12) }} />
      <span>{matches.length} of {items.length} entries · {selected.length} selected</span>
    </label>}
    <div className="picker">{visible.map(item => {
      const on = selected.includes(item.sku)
      return <button key={item.sku} aria-pressed={on} disabled={on ? selected.length <= 2 : selected.length >= 4}
        onClick={() => toggle(item.sku)}>{on && <Check size={15} />}{item.name}</button>
    })}
      {remaining.length > limit && <button onClick={() => setLimit(limit + 24)}>Show more ({remaining.length - limit} left)</button>}
    </div>
    <section className="usage" aria-label="Usage presets">
      <div className="picker">
        <strong>Compare for</strong>
        {[{ id: 'default', label: 'Default' }, ...category.presets,
          ...(category.fixedBands ? [{ id: 'budget', label: 'Budget' }] : [])
        ].map(({ id, label }) =>
          <button key={id} aria-pressed={mode === id && !custom} onClick={() => choose(id)}>{label}</button>
        )}
      </div>
      {custom ? <p>Custom priorities · Choose a preset to replace your changes.</p> :
        preset && <p>{preset.description}</p>}
      {budget && <>
        <p>Budget starts at 60% price and 40% hardware. Affordability is the lowest selected price divided by each price. Quotes stay in this tab until you switch category or reload.</p>
        <div className="quotes">{products.map(p => <label key={p.sku}>{p.name} (₹)
          <input inputMode="decimal" placeholder="Enter price" maxLength={12} value={quotes[p.sku] ?? ''}
            onChange={event => setQuotes({ ...quotes, [p.sku]: event.target.value })} />
        </label>)}</div>
      </>}
    </section>
    <details className="priorities">
      <summary><ChevronRight size={18} />Adjust priorities · {custom ? 'Custom' : budget ? 'Budget' : preset?.label ?? 'Default'}</summary>
      <p>Move a slider to change its importance. The percentages show how the 100 points are divided. Zero turns a feature off.</p>
      <div className="sliders">
        {options.map(([id, spec]) => {
          const value = weights?.[id] ?? spec.weight
          const effective = result.criteria.find(field => field.key === id)?.maxPoints ??
            (result.outcome === 'incomplete' && total ? value / total * 100 : 0)
          return <label key={id}>{spec.label}
            <span>{effective.toFixed(1)}%</span>
            <input type="range" step="0.1" min="0" max="100" value={value} aria-label={spec.label}
              onChange={event => adjust(id, Number(event.target.value))} />
          </label>
        })}
      </div>
      <button type="button" onClick={() => choose('default')}>Reset priorities</button>
    </details>
    <div className="tools">
      <span>{totalRows} specifications</span>
      <label><input type="checkbox" checked={diff} onChange={e => setDiff(e.target.checked)} /> Differences only</label>
      <label><input type="checkbox" checked={points} onChange={e => setPoints(e.target.checked)} /> Show points</label>
    </div>
    {message && <p role="status">{message}</p>}
    {result.differences?.length > 0 && <p className="score-reason">
      <strong>{result.ranking[0].name}</strong> leads {result.ranking[1].name} by {result.gap < 0.01 ? 'less than 0.01' : result.gap.toFixed(2)} points.
      {' '}Largest gain · {result.differences[0].label} (+{result.differences[0].delta.toFixed(2)}).
      {result.differences.at(-1).delta < 0 && <> Largest trade-off · {result.differences.at(-1).label} ({result.differences.at(-1).delta.toFixed(2)}).</>}
    </p>}
    <div className="scroll" tabIndex={0} aria-label="Scrollable comparison">
      <table style={{ minWidth: 158 + 190 * products.length }}>
        <thead><tr><th scope="col">Product<span className="sub">Score out of 100</span></th>
          {products.map((p, i) => {
            const win = result?.winners.includes(p.sku)
            return <th key={p.sku} className={win ? 'win' : ''} scope="col">
              <span className="sub">{p.brand}</span>{p.name}
              <div className="score">{scores[i]?.score.toFixed(2) ?? '—'}
                {win && <span><Trophy size={13} />{result.winners.length > 1 ? 'Tied' : result.close ? 'Narrow lead' : 'Top pick'}</span>}
              </div>
              <div className="track"><div style={{ width: (scores[i]?.score ?? 0) + '%' }} /></div>
            </th>
          })}
        </tr></thead>
        {[...groups].map(([group, rows]) => <tbody key={group}>
          <tr><th className="section" scope="rowgroup" colSpan={products.length + 1}>{group}</th></tr>
          {rows.map(({ key, rule, values }) => {
            const active = result?.criteria.find(c => c.key === key)
            const best = rule.direction === 'lower' ? Math.min(...values) : Math.max(...values)
            return <tr key={key}><th scope="row">{rule.label}
              {points && active && <span className="sub">{Number(active.maxPoints.toFixed(2))} pts available</span>}
            </th>
            {values.map((value, i) => {
              const lead = active && Number(value) === best && new Set(values).size > 1
              return <td key={products[i].sku} className={lead ? 'best' : ''}>
                {format(value, key, rule.unit)} {lead && <Check aria-label="Best value" size={14} />}
                {points && active && <span className="sub">{scores[i].points[key].toFixed(3)} pts</span>}
              </td>
            })}</tr>
          })}
        </tbody>)}
        {rules.fixedBands && <tfoot><tr><th scope="row">Data sources</th>{products.map(p =>
          <td key={p.sku}><a href={p.specs.manufacturerUrl}>{p.specs.dataSource ?? (p.brand + ' specs')}</a>
            {p.specs.benchmarkUrl && <> · <a href={p.specs.benchmarkUrl}>Geekbench</a></>}
          </td>
        )}</tr></tfoot>}
      </table>
    </div>
    <details><summary><ChevronRight size={18} />How scores work</summary>
      {rules.sources && <p>Each benchmark earns its weight multiplied by the measured result divided by its reference value, capped at full points.
        {Object.entries(rules.specs).filter(([, field]) => field.group === 'Benchmarks').map(([key, field]) =>
          <span key={key}> {field.label} · {field.max.toLocaleString('en-IN')} {field.unit}.</span>)}
        {' '}These fixed references are the highest results in the December 2026 snapshot. Adding another model keeps each hardware score unchanged.</p>}
      {rules.fixedBands ? <>
        <p>Hardware metrics earn points within fixed ranges. Scores apply to this category only.
          {rules.description ? '' : ' Phone benchmarks are snapshots. Playback is estimated. Subjective camera quality is excluded.'}</p>
        <ul className="budgets">{result.criteria.map(r =>
          <li key={r.key}>{r.label} · <strong>{Number(r.maxPoints.toFixed(2))} pts</strong>{r.knee ? ' · diminishing returns' : ''}</li>)}</ul>
      </> : <p>Each feature is scaled between the lowest and highest selected values. Missing and identical metrics are excluded and their points redistributed. These products are fictional examples.</p>}
      <p>A check marks the best raw value for a scored feature. Unscored details are shown for reference. Select two to four products.</p>
    </details>
  </>
}
