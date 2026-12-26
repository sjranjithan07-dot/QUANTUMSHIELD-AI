import { useEffect, useState } from 'react'
import { ArrowDown, User, Radio, Eye, ShieldAlert } from 'lucide-react'

interface Props {
  mode: 'idle' | 'running' | 'done'
  intercepted?: boolean
}

/** Animated Alice → channel → (Eve?) → Bob → QBER pipeline diagram. */
export default function CommunicationFlow({ mode, intercepted }: Props) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (mode !== 'running') {
      setStep(mode === 'done' ? 6 : 0)
      return
    }
    setStep(0)
    const t = setInterval(() => setStep((s) => (s + 1) % 7), 650)
    return () => clearInterval(t)
  }, [mode])

  const active = (i: number) => mode === 'running' && step === i
  const done = mode === 'done' || (mode === 'running' && step > 0)

  const Node = ({ i, icon, label, sub, danger }: {
    i: number; icon: React.ReactNode; label: string; sub?: string; danger?: boolean
  }) => (
    <div
      className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border transition-all duration-500 ${
        active(i)
          ? 'border-quantum bg-quantum/10 shadow-[0_0_24px_rgba(34,211,238,0.35)] scale-105'
          : done
            ? danger ? 'border-bad/60 bg-bad/10' : 'border-ok/50 bg-ok/5'
            : 'border-line bg-panel opacity-60'
      }`}
    >
      <div className={danger ? 'text-bad' : 'text-quantum'}>{icon}</div>
      <div className="text-sm font-semibold">{label}</div>
      {sub && <div className="text-[11px] text-mute">{sub}</div>}
    </div>
  )

  const LinkLine = ({ i }: { i: number }) => (
    <div className="flex flex-col items-center py-1">
      <ArrowDown
        size={18}
        className={`transition-colors duration-500 ${
          mode === 'running' && step >= i ? 'text-quantum animate-bounce' : 'text-line'
        }`}
      />
    </div>
  )

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none">
      <Node i={0} icon={<User size={20} />} label="ALICE" sub="Sender" />
      <LinkLine i={1} />
      <Node i={1} icon={<Radio size={20} />} label="Quantum Encoding" sub="X / H gates" />
      <LinkLine i={2} />
      <Node i={2} icon={<Radio size={20} />} label="Quantum Channel" sub="transmission" />
      <LinkLine i={3} />
      <div className="grid grid-cols-2 gap-3 w-full">
        <Node i={3} icon={<ShieldAlert size={20} className={intercepted ? 'text-bad' : 'text-ok'} />}
          label={intercepted ? 'Eve Intercepts' : 'Normal Channel'}
          sub={intercepted ? 'measure & resend' : 'no interception'} danger={intercepted} />
        <Node i={4} icon={<User size={20} />} label="BOB" sub="Receiver" />
      </div>
      <LinkLine i={5} />
      <Node i={5} icon={<Eye size={20} />} label="QBER Analysis" sub="error rate" />
    </div>
  )
}
