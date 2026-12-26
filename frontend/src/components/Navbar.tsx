import { useEffect, useState } from 'react'
import { Atom, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/learn', label: 'Learn' },
  { to: '/key-generator', label: 'Key Generator' },
  { to: '/simulator', label: 'Simulator' },
  { to: '/eve-detection', label: 'Eve Detection' },
  { to: '/circuits', label: 'Circuits' },
  { to: '/lab', label: 'Experiment Lab' },
  { to: '/reports', label: 'Reports' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all ${
        scrolled ? 'bg-void/85 backdrop-blur-md border-b border-line' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-5 h-16">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="relative grid place-items-center w-9 h-9 rounded-xl bg-primary/15 border border-quantum/40 text-quantum group-hover:glow-card transition">
            <Atom size={20} className="spin-slow" />
          </span>
          <span className="font-bold tracking-tight text-lg">
            Quantum<span className="text-quantum">Shield</span> AI
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm transition ${
                  isActive ? 'bg-primary/20 text-quantum' : 'text-mute hover:text-ink hover:bg-panel'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to="/lab"
            className="ml-3 px-4 py-1.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-blue-500 transition"
          >
            Start Simulation
          </Link>
        </div>

        <button className="lg:hidden text-ink" onClick={() => setOpen(!open)} aria-label="menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="lg:hidden bg-void/95 backdrop-blur border-t border-line px-5 py-4 flex flex-col gap-1">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-primary/20 text-quantum' : 'text-mute'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}
