export interface QubitRow {
  position: number
  bit: number
  basis: 'Z' | 'X'
  state: string
}

export interface QubitsResponse {
  num_bits: number
  seed: number
  rows: QubitRow[]
}

export interface CircuitResponse {
  num_qubits: number
  bits: number[]
  bases: string[]
  gates: { qubit: number; gate: string }[]
  svg: string
}

export interface SimulationResult {
  id: number
  mode: string
  num_bits: number
  alice_bits: number[]
  alice_bases: string[]
  bob_bases: string[]
  bob_bits: number[]
  eve_bases: string[] | null
  eve_intercepted_count: number
  sifted_alice: number[]
  sifted_bob: number[]
  kept_indices: number[]
  qber: number
  errors: number
  verdict: string
  verdict_message: string
  qber_mean?: number
  qber_std?: number
  shots?: number
}

export interface ExperimentSummary {
  id: number
  mode: string
  num_bits: number
  seed: number | null
  shots: number
  eve_probability: number
  noise_probability: number
  qber: number
  errors: number
  sifted_key_length: number
  verdict: string
  created_at: string
}

export interface StateResponse {
  applied_gates: string[]
  measured: boolean
  statevector?: { state: string; probability: number }[]
  counts?: Record<string, number>
}
