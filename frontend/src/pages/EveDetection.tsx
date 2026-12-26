import { useEffect, useState } from 'react'
import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import ResultCard from '../components/ResultCard'
import { api } from '../services/api'
import type { SimulationResult } from '../types'

export default function EveDetection() {
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [threshold, setThreshold] = useState(0.11)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      try {
        const [t, exps] = await Promise.all([api.thresholds(), api.experiments()])
        setThreshold(t.qber_safe_threshold)
        const eve = exps.experiments.find((e) => e.mode === 'intercepted')
        if (eve) {
          const full = await api.experiment(eve.id)
          setResult(full.result)
        }
      } catch { /* backend offline */ } finally {
        setLoading(false)
      }
    })()
  }, [])

  const status = !result
    ? { icon: <ShieldQuestion className="text-warn" size={40} />, title: 'No data',
        cls: 'border-warn/40 bg-warn/5', text: 'Run an intercepted simulation first.' }
    : result.qber <= threshold
      ? { icon: <ShieldCheck className="text-ok" size={40} />, title: 'Low observed QBER',
          cls: 'border-ok/40 bg-ok/5', text: 'Error rate is at noise level.' }
      : { icon: <ShieldAlert className="text-bad" size={40} />, title: 'Elevated observed QBER',
          cls: 'border-bad/40 bg-bad/5', text: 'Possible interception or noise — discard the key.' }

  return (
    <div className="max-w-5xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight">Eavesdropper Detection Center</h1>
      <p className="text-mute mt-2 mb-8">Security analysis of the latest intercepted run.</p>

      {loading ? (
        <p className="text-mute">Loading…</p>
      ) : result ? (
        <div className="grid md:grid-cols-2 gap-6">
          <ResultCard result={result} />
          <div className={`rounded-2xl border p-6 ${status.cls}`}>
            <div className="mb-3">{status.icon}</div>
            <h2 className="text-xl font-bold">{status.title}</h2>
            <p className="text-sm text-mute mt-2">{status.text}</p>
            <div className="mt-5 space-y-2 text-sm">
              {[
                ['Transmitted bits', result.num_bits],
                ['Matching bases (sifted)', result.sifted_alice.length],
                ['Errors detected', result.errors],
                ['QBER', `${(result.qber * 100).toFixed(2)}%`],
                ['Safe threshold', `${(threshold * 100).toFixed(0)}%`],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-line/50 pb-1.5">
                  <span className="text-mute">{k}</span>
                  <span className="font-mono font-semibold">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-panel/50 p-10 text-center">
          <p className="text-mute mb-4">No intercepted experiment found in history.</p>
          <Link to="/simulator" className="text-quantum font-semibold hover:underline">Run one now →</Link>
        </div>
      )}

      <div className="mt-8 rounded-xl border border-warn/40 bg-warn/5 p-4 text-sm text-mute">
        <strong className="text-warn">Important:</strong> QBER is an indicator, not definitive proof
        of an attacker. Real QKD also requires authenticated classical communication,
        statistical parameter estimation, error correction and privacy amplification.
        Low observed QBER alone does not certify security.
      </div>
    </div>
  )
}
