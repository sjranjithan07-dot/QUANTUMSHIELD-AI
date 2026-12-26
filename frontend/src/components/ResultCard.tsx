import { ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react'
import type { SimulationResult } from '../types'

const VERDICT_STYLE: Record<string, { icon: React.ReactNode; cls: string; label: string }> = {
  SECURE: { icon: <ShieldCheck size={18} />, cls: 'text-ok border-ok/50 bg-ok/10', label: 'Secure' },
  SUSPICIOUS: { icon: <ShieldAlert size={18} />, cls: 'text-bad border-bad/50 bg-bad/10', label: 'Suspicious' },
  INSUFFICIENT_DATA: { icon: <ShieldQuestion size={18} />, cls: 'text-warn border-warn/50 bg-warn/10', label: 'Insufficient data' },
}

export default function ResultCard({ result }: { result: SimulationResult }) {
  const v = VERDICT_STYLE[result.verdict] ?? VERDICT_STYLE.INSUFFICIENT_DATA
  return (
    <div className="rounded-xl border border-line bg-panel p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-mute">
          Experiment #{result.id} · {result.mode}
        </span>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${v.cls}`}>
          {v.icon} {v.label}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        {[
          ['Qubits', result.num_bits],
          ['Sifted key', result.sifted_alice.length],
          ['Errors', result.errors],
          ['QBER', `${(result.qber * 100).toFixed(1)}%`],
        ].map(([k, val]) => (
          <div key={k as string} className="rounded-lg bg-void/60 border border-line py-2">
            <div className="text-lg font-bold text-quantum">{val}</div>
            <div className="text-[11px] text-mute">{k}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-mute leading-relaxed">{result.verdict_message}</p>
    </div>
  )
}
