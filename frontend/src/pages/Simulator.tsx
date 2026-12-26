import { useState } from 'react'
import { Play, Radio, ShieldAlert, User, Eye } from 'lucide-react'
import CommunicationFlow from '../components/CommunicationFlow'
import ResultCard from '../components/ResultCard'
import { api } from '../services/api'
import type { SimulationResult } from '../types'

export default function Simulator() {
  const [mode, setMode] = useState<'normal' | 'intercepted'>('normal')
  const [numBits, setNumBits] = useState(200)
  const [seed, setSeed] = useState(42)
  const [eveProb, setEveProb] = useState(1)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [error, setError] = useState('')

  const run = async () => {
    setRunning(true)
    setError('')
    try {
      const r = await api.simulate({
        mode, num_bits: numBits, seed,
        eve_probability: mode === 'intercepted' ? eveProb : 0,
      })
      setResult(r)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Simulation failed')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight">Quantum Communication Simulator</h1>
      <p className="text-mute mt-2 mb-8">The main event — Alice, the channel, Eve, Bob and QBER analysis.</p>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Controls + flow */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button onClick={() => setMode('normal')}
                className={`p-4 rounded-xl border text-left transition ${mode === 'normal' ? 'border-ok/60 bg-ok/10' : 'border-line bg-void/40 hover:border-line'}`}>
                <User className="text-ok mb-2" size={20} />
                <div className="font-semibold text-sm">Normal Communication</div>
                <div className="text-xs text-mute mt-1">Alice → Bob, no eavesdropper</div>
              </button>
              <button onClick={() => setMode('intercepted')}
                className={`p-4 rounded-xl border text-left transition ${mode === 'intercepted' ? 'border-bad/60 bg-bad/10' : 'border-line bg-void/40 hover:border-line'}`}>
                <ShieldAlert className="text-bad mb-2" size={20} />
                <div className="font-semibold text-sm">Eve Interception</div>
                <div className="text-xs text-mute mt-1">Intercept & resend attack</div>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-mute">Qubits</span>
                <select value={numBits} onChange={(e) => setNumBits(+e.target.value)}
                  className="mt-1 w-full bg-void border border-line rounded-lg px-3 py-2 text-sm">
                  {[50, 100, 200, 500, 1000].map((v) => <option key={v}>{v}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-mute">Seed</span>
                <input type="number" value={seed} onChange={(e) => setSeed(+e.target.value)}
                  className="mt-1 w-full bg-void border border-line rounded-lg px-3 py-2 text-sm" />
              </label>
            </div>
            {mode === 'intercepted' && (
              <label className="block mt-3">
                <span className="text-xs text-mute">Eve intercept probability: {Math.round(eveProb * 100)}%</span>
                <input type="range" min={0} max={1} step={0.05} value={eveProb}
                  onChange={(e) => setEveProb(+e.target.value)} className="w-full accent-cyan-400" />
              </label>
            )}
            <button onClick={run} disabled={running}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-blue-500 text-white font-semibold transition disabled:opacity-50">
              <Play size={17} className={running ? 'animate-pulse' : ''} />
              {running ? 'Simulating on Qiskit Aer…' : `Run ${mode === 'normal' ? 'Normal' : 'Intercepted'} Simulation`}
            </button>
            {error && <p className="mt-3 text-sm text-bad">{error}</p>}
          </div>

          <div className="rounded-2xl border border-line bg-panel p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Radio size={16} className="text-quantum" /> Pipeline</h3>
            <CommunicationFlow
              mode={running ? 'running' : result ? 'done' : 'idle'}
              intercepted={mode === 'intercepted'}
            />
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {result ? (
            <>
              <ResultCard result={result} />
              {result.eve_bases && (
                <div className="rounded-2xl border border-line bg-panel p-5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2"><Eye size={16} className="text-bad" /> Eve's activity</h3>
                  <p className="text-sm text-mute">
                    Intercepted <strong className="text-ink">{result.eve_intercepted_count}</strong> of{' '}
                    <strong className="text-ink">{result.num_bits}</strong> qubits.
                    {' '}Eve measured each in a random Z/X basis and resent a fresh state —
                    wrong-basis measurements disturb ~half the sifted bits.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-panel/50 p-10 text-center text-mute h-full flex flex-col items-center justify-center">
              <Radio size={36} className="mb-3 opacity-40" />
              <p>Run a simulation to see live QBER analysis here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
