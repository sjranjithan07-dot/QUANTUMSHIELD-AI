import { Atom } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-line mt-20">
      <div className="max-w-7xl mx-auto px-5 py-10 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Atom size={18} className="text-quantum" />
            <span className="font-bold">QuantumShield AI</span>
          </div>
          <p className="text-sm text-mute leading-relaxed">
            Interactive BB84 Quantum Key Distribution, communication simulation and
            eavesdropper detection platform powered by Qiskit.
          </p>
        </div>
        <div className="text-sm text-mute">
          <p className="font-semibold text-ink mb-2">Protocol</p>
          <p>BB84 QKD · Key sifting · QBER analysis</p>
          <p className="mt-1">Educational simulator — not production quantum encryption.</p>
        </div>
        <div className="text-sm text-mute">
          <p className="font-semibold text-ink mb-2">Stack</p>
          <p>React · TypeScript · Tailwind · FastAPI · Qiskit · Aer · SQLite</p>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-mute">
        © {new Date().getFullYear()} QuantumShield AI — Secure Communication Through Quantum Computing
      </div>
    </footer>
  )
}
