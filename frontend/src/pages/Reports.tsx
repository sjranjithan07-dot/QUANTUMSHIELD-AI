import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Download, FileText, Trash2 } from 'lucide-react'
import QBERChart from '../components/QBERChart'
import ResultCard from '../components/ResultCard'
import { api } from '../services/api'
import type { ExperimentSummary, SimulationResult } from '../types'

export default function Reports() {
  const [experiments, setExperiments] = useState<ExperimentSummary[]>([])
  const [selected, setSelected] = useState<SimulationResult | null>(null)
  const [pair, setPair] = useState<{ normal?: number; intercepted?: number }>({})
  const [error, setError] = useState('')

  const refresh = async () => {
    try {
      const { experiments: exps } = await api.experiments()
      setExperiments(exps)
      setPair({
        normal: exps.find((e) => e.mode === 'normal')?.id,
        intercepted: exps.find((e) => e.mode === 'intercepted')?.id,
      })
    } catch (e) {
      setError('Backend offline — start the API on port 8001.')
    }
  }
  useEffect(() => { refresh() }, [])

  const openExperiment = async (id: number) => {
    const full = await api.experiment(id)
    setSelected(full.result)
  }

  const chartData = useMemo(() => {
    const latest = experiments.slice(0, 10).reverse()
    return latest.map((e) => ({
      name: `#${e.id} ${e.mode === 'normal' ? 'Normal' : 'Eve'}`,
      qber: +(e.qber * 100).toFixed(2),
    }))
  }, [experiments])

  const remove = async (id: number) => {
    await api.deleteExperiment(id)
    refresh()
  }

  return (
    <div className="max-w-6xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
        <BarChart3 className="text-quantum" /> Reports & Analytics
      </h1>
      <p className="text-mute mt-2 mb-8">QBER trends, comparisons, exports and PDF reports.</p>

      {error && <p className="text-bad mb-4">{error}</p>}

      {/* Comparison + downloads */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="rounded-2xl border border-line bg-panel p-5">
          <h3 className="font-semibold mb-3">QBER across experiments</h3>
          {chartData.length ? <QBERChart data={chartData} /> : <p className="text-mute text-sm">No data yet.</p>}
        </div>
        <div className="rounded-2xl border border-line bg-panel p-5 space-y-4">
          <h3 className="font-semibold">Downloads</h3>
          {pair.normal && pair.intercepted ? (
            <a href={api.pdfUrl(pair.normal, pair.intercepted)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-blue-500 transition">
              <FileText size={17} /> Download PDF report (latest normal vs Eve)
            </a>
          ) : (
            <p className="text-sm text-mute">Run both a normal and an intercepted experiment to generate a PDF.</p>
          )}
          <p className="text-xs text-mute">CSV export is available per experiment in the history table below.</p>
        </div>
      </div>

      {/* History */}
      <div className="rounded-2xl border border-line bg-panel overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h3 className="font-semibold">Experiment history ({experiments.length})</h3>
          <button onClick={refresh} className="text-xs text-quantum hover:underline">refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-panel2 text-mute text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Mode</th>
                <th className="px-4 py-3 text-left">Qubits</th>
                <th className="px-4 py-3 text-left">Shots</th>
                <th className="px-4 py-3 text-left">Sifted</th>
                <th className="px-4 py-3 text-left">QBER</th>
                <th className="px-4 py-3 text-left">Verdict</th>
                <th className="px-4 py-3 text-left">When</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {experiments.map((e) => (
                <tr key={e.id} className="border-t border-line/60 hover:bg-panel2/40 cursor-pointer" onClick={() => openExperiment(e.id)}>
                  <td className="px-4 py-2.5 font-mono text-mute">{e.id}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${e.mode === 'normal' ? 'bg-ok/15 text-ok' : 'bg-bad/15 text-bad'}`}>
                      {e.mode}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono">{e.num_bits}</td>
                  <td className="px-4 py-2.5 font-mono">{e.shots}</td>
                  <td className="px-4 py-2.5 font-mono">{e.sifted_key_length}</td>
                  <td className="px-4 py-2.5 font-mono">{(e.qber * 100).toFixed(1)}%</td>
                  <td className="px-4 py-2.5">
                    <span className={e.verdict === 'SECURE' ? 'text-ok' : e.verdict === 'SUSPICIOUS' ? 'text-bad' : 'text-warn'}>
                      {e.verdict}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-mute text-xs">{new Date(e.created_at).toLocaleString()}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <a href={api.csvUrl(e.id)} onClick={(ev) => ev.stopPropagation()}
                      className="text-quantum hover:underline inline-flex items-center gap-1 text-xs mr-3">
                      <Download size={13} /> CSV
                    </a>
                    <button onClick={(ev) => { ev.stopPropagation(); remove(e.id) }}
                      className="text-mute hover:text-bad" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {!experiments.length && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-mute">No experiments yet — run one in the Experiment Lab.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="mt-8">
          <h3 className="font-semibold mb-3">Selected experiment detail</h3>
          <ResultCard result={selected} />
        </div>
      )}
    </div>
  )
}
