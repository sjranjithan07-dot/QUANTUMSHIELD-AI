import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Learn from './pages/Learn'
import KeyGenerator from './pages/KeyGenerator'
import Simulator from './pages/Simulator'
import EveDetection from './pages/EveDetection'
import CircuitExplorer from './pages/CircuitExplorer'
import ExperimentLab from './pages/ExperimentLab'
import Reports from './pages/Reports'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-void text-ink flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/key-generator" element={<KeyGenerator />} />
            <Route path="/simulator" element={<Simulator />} />
            <Route path="/eve-detection" element={<EveDetection />} />
            <Route path="/circuits" element={<CircuitExplorer />} />
            <Route path="/lab" element={<ExperimentLab />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
