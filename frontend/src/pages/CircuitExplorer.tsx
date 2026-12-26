import { useEffect, useState } from 'react'
import { CircuitBoard, Play, RefreshCw } from 'lucide-react'
import QuantumCircuit from '../components/QuantumCircuit'
import { api } from '../services/api'
import type { CircuitResponse, StateResponse } from '../types'

const GATE_OPTIONS = ['x', 'h', 'z', 'measure']

export default function CircuitExplorer() {
  const [n, setN] = useState(8)
  const [seed, setSeed] = useState(42)
  const [data, setData] = useState<CircuitResponse | null>(null)
  const [busy, setBusy] = useState(false)

  const [gates, setGates] = useState<string[]>([])
  const [shots, setShots] = useState(1024)
  const [stateResult, setStateResult] = useState<StateResponse | null>(null)
  const [stateBusy, setStateBusy] = useState(false)

  const load = async () => {
    setBusy(true)
    try { setData(await api.circuit(n, seed)) } finally { setBusy(false) }
  }
  useEffect(() => { load() }, [n, seed])

  const toggleGate = (g: string) =>
    setGates((gs) => (gs.includes(g) ? gs.filter((x) => x !== g) : [...gs, g]))

  const runState = async () => {
    setStateBusy(true)
    try { setStateResult(await api.quantumState(1, gates, shots)) }
    finally { setStateBusy(false) }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
        <CircuitBoard className="text-quantum" /> Quantum Circuit Explorer
      </h1>
      <p className="text-mute mt-2 mb-8">Real Qiskit-generated circuits and live state simulation.</p>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <div className="flex flex-wrap items-end gap-4 mb-5">
            <label className="block">
              <span className="text-xs text-mute">Qubits</span>
              <select value={n} onChange={(e) => setN(+e.target.value)}
                className="mt-1 block bg-panel border border-line rounded-lg px-3 py-2 text-sm">
                {[4, 6, 8, 10, 12].map((v) => <option key={v}>{v}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-mute">Seed</span>
              <input type="number" value={seed} onChange={(e) => setSeed(+e.target.value)}
                className="mt-1 block bg-panel border border-line rounded-lg px-3 py-2 text-sm w-24" />
            </label>
            <button onClick={load} disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-blue-500 disabled:opacity-50">
              <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Regenerate
            </button>
          </div>
          {data && <QuantumCircuit svg={data.svg} title={`BB84 encoding circuit — ${n} qubits (seed ${seed})`} />}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <h3 className="font-semibold mb-3">Single-qubit gate playground</h3>
            <p className="text-xs text-mute mb-3">Build a gate sequence applied to qubit 0, then simulate on Aer.</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {GATE_OPTIONS.map((g) => (
                <button key={g} onClick={() => toggleGate(g)}
                  className={`px-4 py-2 rounded-lg border font-mono text-sm transition ${
                    gates.includes(g) ? 'border-quantum bg-quantum/15 text-quantum' : 'border-line text-mute hover:border-quantum/50'
                  }`}>
                  {g === 'measure' ? 'M' : g.toUpperCase()}
                </button>
              ))}
              <button onClick={() => setGates([])} className="px-3 py-2 text-xs text-mute hover:text-ink">clear</button>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-mute">shots
                <input type="number" value={shots} min={1} max={8192}
                  onChange={(e) => setShots(+e.target.value)}
                  className="ml-2 w-24 bg-void border border-line rounded-lg px-2 py-1.5 text-sm" />
              </label>
              <button onClick={runState} disabled={stateBusy || gates.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-quantum text-void text-sm font-bold hover:brightness-110 disabled:opacity-50">
                <Play size={14} /> {stateBusy ? 'Running…' : 'Simulate'}
              </button>
            </div>
            {stateResult && (
              <div className="mt-4">
                {stateResult.measured && stateResult.counts ? (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(stateResult.counts).map(([k, v]) => (
                      <span key={k} className="px-3 py-1.5 rounded-lg bg-void border border-line font-mono text-sm">
                        |{k}⟩ → {v} ({((v / shots) * 100).toFixed(1)}%)
                      </span>
                    ))}
                  </div>
                ) : stateResult.statevector ? (
                  <div className="space-y-1.5">
                    {stateResult.statevector.map((s) => (
                      <div key={s.state} className="flex items-center gap-2 text-xs">
                        <span className="w-10 font-mono text-mute">|{s.state}⟩</span>
                        <div className="flex-1 h-3 rounded bg-void/70 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-quantum"
                            style={{ width: `${s.probability * 100}%` }} />
                        </div>
                        <span className="w-14 text-right font-mono">{(s.probability * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-panel p-5 text-sm text-mute space-y-2">
            <p><strong className="text-ink">Qubit init:</strong> every qubit starts in |0⟩.</p>
            <p><strong className="text-ink">X gate:</strong> bit-flip |0⟩↔|1⟩.</p>
            <p><strong className="text-ink">Hadamard:</strong> creates superposition |+⟩/|−⟩.</p>
            <p><strong className="text-ink">Measurement:</strong> collapses to a classical bit.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
