import { useState } from 'react'
import { FlaskConical, Play } from 'lucide-react'
import ResultCard from '../components/ResultCard'
import { api } from '../services/api'
import type { SimulationResult } from '../types'

export default function ExperimentLab() {
  const [numBits, setNumBits] = useState(100)
  const [channel, setChannel] = useState<'ideal' | 'noisy'>('ideal')
  const [eveEnabled, setEveEnabled] = useState(true)
  const [shots, setShots] = useState(1)
  const [seed, setSeed] = useState(42)
  const [eveProb, setEveProb] = useState(1)
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  const effectiveMode = eveEnabled ? 'intercepted' : 'normal'

  const run = async () => {
    setRunning(true)
    setError('')
    try {
      const r = await api.simulate({
        mode: effectiveMode,
        num_bits: numBits,
        seed,
        shots,
        eve_probability: eveEnabled ? eveProb : 0,
        noise_probability: channel === 'noisy' ? 0.05 : 0,
      })
      setResult(r)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Simulation failed')
    } finally {
      setRunning(false)
    }
  }

  const bitsPreview = (arr: number[] | undefined, n = 48) =>
    arr ? arr.slice(0, n).join('') + (arr.length > n ? '…' : '') : '—'
  const basesPreview = (arr: string[] | undefined, n = 48) =>
    arr ? arr.slice(0, n).join('') + (arr.length > n ? '…' : '') : '—'

  return (
    <div className="max-w-6xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
        <FlaskConical className="text-quantum" /> Experiment Lab
      </h1>
      <p className="text-mute mt-2 mb-8">Design your own BB84 experiments. Results are stored for comparison.</p>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Settings */}
        <div className="lg:col-span-2 rounded-2xl border border-line bg-panel p-5 h-fit space-y-4">
          <div>
            <span className="text-xs text-mute">Number of qubits</span>
            <div className="grid grid-cols-4 gap-2 mt-1">
              {[10, 50, 100, 500].map((v) => (
                <button key={v} onClick={() => setNumBits(v)}
                  className={`py-2 rounded-lg border text-sm font-mono transition ${numBits === v ? 'border-quantum bg-quantum/15 text-quantum' : 'border-line text-mute'}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="text-xs text-mute">Communication mode</span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {(['normal', 'intercepted'] as const).map((m) => (
                <button key={m} onClick={() => setEveEnabled(m === 'intercepted')}
                  className={`py-2 rounded-lg border text-sm capitalize transition ${effectiveMode === m ? 'border-quantum bg-quantum/15 text-quantum' : 'border-line text-mute'}`}>
                  {m === 'normal' ? 'Normal' : 'Eve'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="text-xs text-mute">Quantum channel</span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {(['ideal', 'noisy'] as const).map((c) => (
                <button key={c} onClick={() => setChannel(c)}
                  className={`py-2 rounded-lg border text-sm capitalize transition ${channel === c ? 'border-quantum bg-quantum/15 text-quantum' : 'border-line text-mute'}`}>
                  {c}
                </button>
              ))}
            </div>
            {channel === 'noisy' && <p className="text-[11px] text-warn mt-1">5% classical bit-flip noise applied to Bob's outcomes.</p>}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-mute">Eve interception</span>
            <button onClick={() => setEveEnabled(!eveEnabled)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${eveEnabled ? 'bg-bad/20 text-bad border border-bad/50' : 'bg-ok/15 text-ok border border-ok/40'}`}>
              {eveEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
          {eveEnabled && (
            <label className="block">
              <span className="text-xs text-mute">Eve intercept probability: {Math.round(eveProb * 100)}%</span>
              <input type="range" min={0} max={1} step={0.05} value={eveProb}
                onChange={(e) => setEveProb(+e.target.value)} className="w-full accent-cyan-400" />
            </label>
          )}
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-mute">Simulation shots</span>
              <input type="number" min={1} max={200} value={shots}
                onChange={(e) => setShots(+e.target.value)}
                className="mt-1 w-full bg-void border border-line rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs text-mute">Seed</span>
              <input type="number" value={seed} onChange={(e) => setSeed(+e.target.value)}
                className="mt-1 w-full bg-void border border-line rounded-lg px-3 py-2 text-sm" />
            </label>
          </div>
          <button onClick={run} disabled={running}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-blue-500 text-white font-semibold transition disabled:opacity-50">
            <Play size={16} /> {running ? 'Running…' : 'Run Experiment'}
          </button>
          {error && <p className="text-sm text-bad">{error}</p>}
        </div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {result ? (
            <>
              <ResultCard result={result} />
              {result.shots && result.shots > 1 && (
                <p className="text-xs text-mute">QBER mean over {result.shots} shots: {(result.qber_mean! * 100).toFixed(2)}% ± {(result.qber_std! * 100).toFixed(2)}%</p>
              )}
              {[
                ['1. Alice\'s bits', bitsPreview(result.alice_bits)],
                ['2. Alice\'s bases', basesPreview(result.alice_bases)],
                ['3. Eve\'s bases', result.eve_bases ? basesPreview(result.eve_bases) : '(no Eve)'],
                ['4. Bob\'s bases', basesPreview(result.bob_bases)],
                ['5. Bob\'s bits', bitsPreview(result.bob_bits)],
                ['6. Sifted key', bitsPreview(result.sifted_alice)],
                ['7. QBER', `${(result.qber * 100).toFixed(2)}% (${result.errors} errors / ${result.sifted_alice.length} sifted)`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-panel p-4">
                  <div className="text-xs font-semibold text-quantum mb-1">{k}</div>
                  <div className="font-mono text-sm break-all text-mute">{v}</div>
                </div>
              ))}
              <div className="rounded-xl border border-line bg-panel p-4">
                <div className="text-xs font-semibold text-quantum mb-1">8. Experiment summary</div>
                <p className="text-sm text-mute">
                  {result.mode === 'intercepted'
                    ? `Eve intercepted ${result.eve_intercepted_count}/${result.num_bits} qubits; QBER ${(result.qber * 100).toFixed(1)}% → ${result.verdict}.`
                    : `Clean channel; QBER ${(result.qber * 100).toFixed(1)}% → ${result.verdict}.`}
                  {' '}Saved to history (experiment #{result.id}).
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-panel/50 p-14 text-center text-mute h-full flex items-center justify-center">
              Configure the experiment and press Run Experiment.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
