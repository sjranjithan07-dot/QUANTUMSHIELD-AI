import { useEffect, useState } from 'react'
import { KeyRound, RefreshCw } from 'lucide-react'
import QuantumCircuit from '../components/QuantumCircuit'
import { api } from '../services/api'
import type { QubitsResponse } from '../types'

export default function KeyGenerator() {
  const [n, setN] = useState(16)
  const [seed, setSeed] = useState(42)
  const [data, setData] = useState<QubitsResponse | null>(null)
  const [svg, setSvg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setBusy(true)
    try {
      const [q, c] = await Promise.all([
        api.qubits(n, seed),
        api.circuit(Math.min(n, 12), seed),
      ])
      setData(q)
      setSvg(c.svg)
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => { load() }, [n, seed])

  const stateLabel = (bit: number, basis: string) =>
    bit === 0 ? (basis === 'X' ? '|+⟩' : '|0⟩') : (basis === 'X' ? '|−⟩' : '|1⟩')

  return (
    <div className="max-w-6xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
        <KeyRound className="text-quantum" /> Quantum Key Generator
      </h1>
      <p className="text-mute mt-2 mb-8">Alice — sender. Random bits encoded into BB84 quantum states.</p>

      <div className="flex flex-wrap items-end gap-4 mb-6">
        <label className="block">
          <span className="text-xs text-mute">Number of bits</span>
          <select value={n} onChange={(e) => setN(+e.target.value)}
            className="mt-1 block bg-panel border border-line rounded-lg px-3 py-2 text-sm">
            {[8, 16, 32, 64, 128, 256].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-mute">Seed</span>
          <input type="number" value={seed} onChange={(e) => setSeed(+e.target.value)}
            className="mt-1 block bg-panel border border-line rounded-lg px-3 py-2 text-sm w-28" />
        </label>
        <button onClick={load} disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-blue-500 transition disabled:opacity-50">
          <RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> New experiment
        </button>
      </div>

      {data && (
        <>
          <div className="rounded-2xl border border-line bg-panel overflow-hidden mb-8">
            <table className="w-full text-sm">
              <thead className="bg-panel2 text-mute text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Position</th>
                  <th className="px-4 py-3 text-left">Bit</th>
                  <th className="px-4 py-3 text-left">Basis</th>
                  <th className="px-4 py-3 text-left">Quantum State</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.slice(0, 64).map((r) => (
                  <tr key={r.position} className="border-t border-line/60 hover:bg-panel2/40">
                    <td className="px-4 py-2 font-mono text-mute">{r.position}</td>
                    <td className="px-4 py-2 font-mono">{r.bit}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${r.basis === 'X' ? 'bg-purple-500/20 text-purple-300' : 'bg-sky-500/20 text-sky-300'}`}>
                        {r.basis}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-mono text-quantum">{stateLabel(r.bit, r.basis)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.rows.length > 64 && (
              <p className="px-4 py-3 text-xs text-mute border-t border-line/60">
                Showing 64 of {data.rows.length} rows — full data available via CSV export in Reports.
              </p>
            )}
          </div>

          {svg && <QuantumCircuit svg={svg} title={`Alice's encoding circuit (first ${Math.min(n, 12)} qubits)`} />}
        </>
      )}
    </div>
  )
}
