import type {
  CircuitResponse,
  ExperimentSummary,
  QubitsResponse,
  SimulationResult,
  StateResponse,
} from '../types'

const BASE = ''

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const detail = await res.text()
    throw new Error(detail || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export interface SimulateParams {
  mode: 'normal' | 'intercepted'
  num_bits: number
  seed: number
  shots?: number
  eve_probability?: number
  noise_probability?: number
}

export const api = {
  health: () => req<{ status: string }>('/api/health'),

  simulate: (p: SimulateParams) =>
    req<SimulationResult>('/api/simulate', {
      method: 'POST',
      body: JSON.stringify(p),
    }),

  experiments: () => req<{ experiments: ExperimentSummary[] }>('/api/experiments'),
  experiment: (id: number) => req<ExperimentSummary & { result: SimulationResult }>(`/api/experiments/${id}`),
  deleteExperiment: (id: number) =>
    req<{ deleted: number }>(`/api/experiments/${id}`, { method: 'DELETE' }),

  qubits: (num_bits: number, seed: number) =>
    req<QubitsResponse>(`/api/qubits?num_bits=${num_bits}&seed=${seed}`),

  circuit: (num_qubits: number, seed: number) =>
    req<CircuitResponse>(`/api/circuit?num_qubits=${num_qubits}&seed=${seed}`),

  quantumState: (num_qubits: number, gates: string[], shots: number) =>
    req<StateResponse>('/api/quantum/state', {
      method: 'POST',
      body: JSON.stringify({ num_qubits, gates, shots }),
    }),

  thresholds: () =>
    req<{ qber_safe_threshold: number; qber_eve_expected: number; note: string }>(
      '/api/security/thresholds',
    ),

  pdfUrl: (normalId: number, interceptedId: number) =>
    `${BASE}/api/report/pdf?normal_id=${normalId}&intercepted_id=${interceptedId}`,

  csvUrl: (id: number) => `${BASE}/api/experiments/${id}/export.csv`,
}
