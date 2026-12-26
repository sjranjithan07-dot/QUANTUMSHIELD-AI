import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, Atom, Binary, Eye, FlaskConical, KeyRound, Radar, ShieldCheck, Waves,
} from 'lucide-react'

const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  size: 3 + ((i * 7) % 5),
  dur: `${7 + (i % 6)}s`,
  delay: `${(i % 5) * 0.6}s`,
}))

const FEATURES = [
  { icon: <KeyRound size={26} />, title: 'Quantum Key Distribution',
    text: 'Watch BB84 generate shared secret keys through quantum states — no classical key ever travels the wire.' },
  { icon: <Radar size={26} />, title: 'Eavesdropper Detection',
    text: 'Simulate Eve’s intercept-resend attack and see the Quantum Bit Error Rate spike — measurement disturbance made visible.' },
  { icon: <FlaskConical size={26} />, title: 'Real-Time Quantum Simulation',
    text: 'Every result comes from an actual Qiskit Aer simulation running on the Python backend — not mock data.' },
]

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55 },
}

export default function Home() {
  const particles = useMemo(() => PARTICLES, [])
  return (
    <div className="relative overflow-hidden">
      {/* particle field */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p, i) => (
          <span key={i} className="particle" style={{
            left: p.left, top: p.top, width: p.size, height: p.size,
            ['--dur' as string]: p.dur, animationDelay: p.delay,
          }} />
        ))}
      </div>

      {/* HERO */}
      <section className="relative pt-32 pb-20 px-5 text-center">
        <motion.div {...fade}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-quantum/40 bg-quantum/10 text-quantum text-xs font-semibold tracking-wide mb-6">
            <Atom size={14} className="spin-slow" /> BB84 QKD · Qiskit Aer · FastAPI
          </div>
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-tight">
            QUANTUM<span className="text-quantum">SHIELD</span> AI
          </h1>
          <p className="mt-4 text-xl sm:text-2xl text-mute max-w-3xl mx-auto">
            Secure Communication. Detect Interception. Explore Quantum Technology.
          </p>
          <p className="mt-3 text-mute max-w-2xl mx-auto">
            Discover how quantum mechanics can transform secure communication through
            interactive BB84 simulations.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
            <Link to="/lab"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-blue-500 text-white font-semibold transition shadow-lg shadow-primary/30">
              Start Simulation <ArrowRight size={18} />
            </Link>
            <Link to="/simulator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-quantum/50 text-quantum hover:bg-quantum/10 font-semibold transition">
              Explore Platform
            </Link>
          </div>
        </motion.div>
      </section>

      {/* FEATURES */}
      <section className="relative max-w-6xl mx-auto px-5 pb-20">
        <div className="grid md:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fade} transition={{ ...fade.transition, delay: i * 0.12 }}
              className="rounded-2xl border border-line bg-panel p-6 hover:border-quantum/50 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-quantum/10 border border-quantum/30 text-quantum grid place-items-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-mute leading-relaxed">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WHAT IS */}
      <section className="relative max-w-6xl mx-auto px-5 pb-16">
        <motion.div {...fade} className="rounded-2xl border border-line bg-panel/70 p-8 md:p-10">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <ShieldCheck className="text-quantum" /> What is QuantumShield AI?
          </h2>
          <p className="text-mute leading-relaxed max-w-3xl">
            QuantumShield AI is an interactive platform for learning and experimenting with
            <strong className="text-ink"> Quantum Key Distribution (QKD)</strong> using the
            BB84 protocol. It combines a learning center, a live quantum simulator and a
            security-analysis dashboard — every number on this site is produced by a real
            Qiskit Aer quantum simulation on our Python backend.
          </p>
          <div className="grid sm:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="font-semibold text-quantum mb-2 flex items-center gap-2"><Waves size={16}/> How BB84 works</h3>
              <ol className="text-sm text-mute space-y-1.5 list-decimal list-inside">
                <li>Alice sends qubits encoded in random bases (Z or X)</li>
                <li>Bob measures each qubit in his own random basis</li>
                <li>They publicly compare bases and keep matches (sifting)</li>
                <li>QBER reveals any eavesdropping disturbance</li>
              </ol>
            </div>
            <div>
              <h3 className="font-semibold text-quantum mb-2 flex items-center gap-2"><Eye size={16}/> Why it matters</h3>
              <p className="text-sm text-mute leading-relaxed">
                Any attempt to intercept quantum states disturbs them — a property rooted in the
                no-cloning theorem. QuantumShield makes this security mechanism visible and
                measurable through the Quantum Bit Error Rate.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {['React', 'TypeScript', 'Tailwind CSS', 'FastAPI', 'Qiskit', 'Qiskit Aer', 'NumPy', 'SQLite'].map((t) => (
              <span key={t} className="px-3 py-1 rounded-full bg-panel2 border border-line text-xs text-mute">{t}</span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="relative max-w-6xl mx-auto px-5 pb-24 text-center">
        <motion.div {...fade} className="rounded-2xl border border-quantum/30 bg-gradient-to-br from-primary/10 to-quantum/5 p-10">
          <Binary className="mx-auto text-quantum mb-4" size={36} />
          <h2 className="text-3xl font-bold">Ready to run a quantum experiment?</h2>
          <p className="text-mute mt-2">Generate keys, intercept them, and measure the disturbance yourself.</p>
          <Link to="/lab" className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-quantum text-void font-bold hover:brightness-110 transition">
            Open Experiment Lab <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
