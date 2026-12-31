import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeftRight, Database, RefreshCw, Server } from 'lucide-react'
import './index.css'
import Comparison from './Comparison.jsx'

function App() {
  const [health, setHealth] = useState(null)

  async function checkHealth() {
    setHealth(null)
    try {
      const response = await fetch('/api/health', { signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error()
      setHealth(await response.json())
    } catch {
      setHealth({ status: 'offline', database: 'unknown' })
    }
  }

  useEffect(() => { checkHealth() }, [])

  return (
    <main className="mx-auto max-w-xl px-6 pt-[12vh]">
      <header className="flex items-center gap-3 text-xl font-bold tracking-tight">
        <ArrowLeftRight className="size-10 rounded-xl bg-teal-800 p-2 text-white" />
        Raccoon Compare
      </header>
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Phase 01 · Development</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Connection status</h1>
        <dl className="my-6 divide-y divide-slate-100" aria-live="polite">
          <Status icon={Server} label="Express API" value={health?.status} />
          <Status icon={Database} label="MongoDB" value={health?.database} />
        </dl>
        {health?.database === 'unconfigured' &&
          <p className="mb-6 text-sm text-slate-600">Set MONGODB_URI in server/.env and restart the API to connect your database.</p>}
        <button onClick={checkHealth} disabled={!health}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-teal-800 px-5 py-3 font-medium text-white hover:bg-teal-900 disabled:opacity-50">
          <RefreshCw size={16} /> Check again
        </button>
      </section>
    </main>
  )
}

function Status({ icon: Icon, label, value }) {
  const ok = value === 'ok' || value === 'connected'
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-4">
      <dt className="flex items-center gap-2"><Icon size={18} />{label}</dt>
      <dd className={ok ? 'text-teal-700' : 'text-amber-800'}>{value === 'ok' ? 'Online' : value || 'Checking…'}</dd>
    </div>
  )
}

createRoot(document.getElementById('root')).render(location.pathname === '/status' ? <App /> : <Comparison />)
