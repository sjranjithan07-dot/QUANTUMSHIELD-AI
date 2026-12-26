import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, ChevronDown, Play } from 'lucide-react'
import QubitVisual from '../components/QubitVisual'
import { api } from '../services/api'
import type { StateResponse } from '../types'

const TOPICS = [
  {
    id: 'intro', title: '1. Introduction to Quantum Computing',
    body: 'Quantum computers use qubits — quantum systems that can exist in superpositions of 0 and 1 — to explore many possibilities at once. Unlike classical bits, qubits enable algorithms for factoring, simulation and cryptography.',
    demo: null,
  },
  {
    id: 'bits', title: '2. Classical Bits vs Qubits',
    body: 'A classical bit is either 0 or 1. A qubit is a 2-level quantum system (e.g. photon polarization or spin) whose state is a linear combination α|0⟩ + β|1⟩ with |α|² + |β|² = 1. Measuring collapses it to a definite outcome.',
    demo: null,
  },
  {
    id: 'super', title: '3. Superposition',
    body: 'The Hadamard gate puts |0⟩ into |+⟩ = (|0⟩+|1⟩)/√2 — an equal superposition. Until measured, the qubit has no definite value; probabilities come from the squared amplitudes.',
    gates: ['h'], shots: 1024,
    caption: 'Apply H then measure — roughly 50/50 outcomes.',
  },
  {
    id: 'measure', title: '4. Quantum Measurement',
    body: 'Measurement is irreversible: it collapses the superposition to |0⟩ or |1⟩ with probabilities |α|² and |β|². In BB84, measuring in the wrong basis destroys the encoded information.',
    gates: ['h', 'measure'], shots: 1024,
    caption: 'H then measure — outcomes reveal Born-rule probabilities.',
  },
  {
    id: 'gates', title: '5. Quantum Gates',
    body: 'Gates are unitary operations that rotate the qubit state. X flips |0⟩↔|1⟩ (a NOT), H creates superposition, Z adds a phase, CX entangles two qubits. Every BB84 state is built from just X and H.',
    gates: ['x', 'h'], shots: 1,
    caption: 'X then H maps |0⟩ → |−⟩.',
  },
  {
    id: 'hadamard', title: '6. Hadamard Gate',
    body: 'H = (X + Z)/√2. It maps |0⟩→|+⟩, |1⟩→|−⟩, and is its own inverse: H·H = I. In BB84 it switches between the Z (rectilinear) and X (diagonal) bases.',
    gates: ['h', 'h'], shots: 1,
    caption: 'H twice returns the qubit to its original state.',
  },
  {
    id: 'bb84', title: '7. BB84 Protocol',
    body: 'Alice encodes random bits in random bases; Bob measures in random bases; they keep matching-basis results as a shared key. Eve cannot copy or measure without disturbing the states — detectable via QBER ≈ 25%.',
    gates: null,
    caption: 'Run a full BB84 simulation in the Experiment Lab →',
    link: '/lab',
  },
]

function ProbBars({ data }: { data: { state: string; probability: number }[] }) {
  const max = Math.max(...data.map((d) => d.probability), 0.001)
  return (
    <div className="space-y-1.5">
      {data.map((d) => (
        <div key={d.state} className="flex items-center gap-2 text-xs">
          <span className="w-12 font-mono text-mute">|{d.state}⟩</span>
          <div className="flex-1 h-3 rounded bg-void/70 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-quantum rounded"
              style={{ width: `${(d.probability / max) * 100}%` }} />
          </div>
          <span className="w-14 text-right font-mono">{(d.probability * 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  )
}

export default function Learn() {
  const [openId, setOpenId] = useState<string | null>('super')
  const [qubit, setQubit] = useState<'0' | '1'>('0')
  const [result, setResult] = useState<StateResponse | null>(null)
  const [busy, setBusy] = useState(false)

  const runDemo = async (gates: string[], shots: number) => {
    setBusy(true)
    try {
      // apply a leading x gate when starting from |1⟩
      const g = qubit === '1' ? ['x', ...gates] : gates
      setResult(await api.quantumState(1, g, shots))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 pt-28 pb-16">
      <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
        <BookOpen className="text-quantum" /> Quantum Learning Center
      </h1>
      <p className="text-mute mt-2 mb-10">Fundamentals of quantum computing, demonstrated live on the backend.</p>

      {/* Interactive qubit playground */}
      <div className="rounded-2xl border border-line bg-panel p-6 mb-10">
        <h2 className="font-bold text-lg mb-1">Interactive qubit playground</h2>
        <p className="text-sm text-mute mb-4">Click the qubit to flip between |0⟩ and |1⟩, then run a gate sequence.</p>
        <div className="flex flex-wrap items-center gap-6">
          <button onClick={() => setQubit(qubit === '0' ? '1' : '0')} title="Click to flip">
            <QubitVisual state={qubit} size={110} active />
          </button>
          <div className="flex gap-2">
            {(['x', 'h', 'z'] as const).map((g) => (
              <button key={g} onClick={() => runDemo([g, 'measure'], 1024)} disabled={busy}
                className="px-4 py-2 rounded-lg border border-quantum/40 text-quantum hover:bg-quantum/10 transition font-mono">
                {g.toUpperCase()}
              </button>
            ))}
            <button onClick={() => runDemo([], 1)} disabled={busy}
              className="px-4 py-2 rounded-lg border border-line text-mute hover:bg-panel2 transition">
              State only
            </button>
          </div>
        </div>
        {result && (
          <div className="mt-5">
            {result.measured && result.counts ? (
              <div className="flex flex-wrap gap-2">
                {Object.entries(result.counts).map(([k, v]) => (
                  <span key={k} className="px-3 py-1 rounded-lg bg-void border border-line font-mono text-sm">
                    |{k}⟩ : {v}
                  </span>
                ))}
              </div>
            ) : result.statevector ? (
              <ProbBars data={result.statevector} />
            ) : null}
            <p className="text-xs text-mute mt-2">Gates applied: {result.applied_gates.join(' → ') || 'none'}</p>
          </div>
        )}
      </div>

      {/* Topics accordion */}
      <div className="space-y-3">
        {TOPICS.map((t) => {
          const open = openId === t.id
          return (
            <div key={t.id} className="rounded-xl border border-line bg-panel overflow-hidden">
              <button
                onClick={() => setOpenId(open ? null : t.id)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-panel2/60 transition"
              >
                <span className="font-semibold">{t.title}</span>
                <ChevronDown className={`text-mute transition-transform ${open ? 'rotate-180' : ''}`} size={18} />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                    <div className="px-5 pb-5">
                      <p className="text-sm text-mute leading-relaxed mb-4">{t.body}</p>
                      {t.gates && (
                        <div className="rounded-lg bg-void/60 border border-line p-4">
                          <p className="text-xs text-mute mb-3">{t.caption}</p>
                          <button onClick={() => runDemo(t.gates!, t.shots)} disabled={busy}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-blue-500 transition disabled:opacity-50">
                            <Play size={14} /> Run on backend
                          </button>
                          {result && (
                            <div className="mt-3">
                              {result.measured && result.counts ? (
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(result.counts).map(([k, v]) => (
                                    <span key={k} className="px-2 py-1 rounded bg-panel2 border border-line font-mono text-xs">|{k}⟩:{v}</span>
                                  ))}
                                </div>
                              ) : result.statevector ? (
                                <ProbBars data={result.statevector} />
                              ) : null}
                            </div>
                          )}
                        </div>
                      )}
                      {t.link && (
                        <a href={t.link} className="text-quantum text-sm hover:underline">→ {t.caption}</a>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
