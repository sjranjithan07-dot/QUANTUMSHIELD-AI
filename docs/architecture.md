# Architecture

## Layers

```
┌─────────────────────────────────────────────┐
│  dashboard/app.py  (Streamlit UI, 6 pages)  │
├─────────────────────────────────────────────┤
│  visualization/  charts · circuits · PDF    │
├─────────────────────────────────────────────┤
│  simulation/  normal · intercepted · runner │
├─────────────────────────────────────────────┤
│  security/  Eve · sifting · QBER · verdict  │
├─────────────────────────────────────────────┤
│  quantum/  bits · bases · encode · measure  │
│            (Qiskit circuits + Aer backend)  │
└─────────────────────────────────────────────┘
```

## Data flow

1. `quantum/bit_generator.py` + `basis_generator.py` produce Alice's classical
   description of the round: `bits[i]`, `bases[i]` ∈ {Z, X}.
2. `quantum/encoder.py::encode_states` builds one n-qubit `QuantumCircuit`;
   qubit *i* holds the BB84 state for round item *i* (X gate for bit=1, H gate
   for X basis). Qubits are independent — no entanglement needed for BB84.
3. Optional Eve stage (`security/eve_simulator.py`): for each intercepted
   qubit, Eve's chosen-basis measurement is executed on a reduced Aer circuit;
   she resends `(outcome, eve_basis)` states, which are re-encoded.
4. `quantum/measurement.py::measure_states` appends H (for X bases) + measure
   to the channel circuit and runs **one Aer shot** returning all n outcomes.
5. `security/key_sifting.py` keeps indices where `alice_basis == bob_basis`.
6. `security/qber_analyzer.py` computes QBER; `security_analyzer.py` maps it to
   SECURE / SUSPICIOUS / INSUFFICIENT_DATA using `config.QBER_SAFE_THRESHOLD`.

## Key design decisions

- **State representation**: BB84 states are fully described by `(bit, basis)`
  tuples; Eve's resend stays within the BB84 state set, so intercept-resend is
  exact. All quantum operations still run on real Qiskit circuits via Aer.
- **Single-shot multi-qubit measurement**: one circuit, one Aer run per party
  interaction — fast and deterministic given `seed_simulator`.
- **Seeding**: `np.random.default_rng(seed)` drives all classical randomness;
  `AerSimulator(seed_simulator=...)` seeds quantum measurement sampling.

## Module map

| Module | Responsibility |
|---|---|
| `quantum/bit_generator.py` | Alice's random bits |
| `quantum/basis_generator.py` | Z/X basis choices |
| `quantum/encoder.py` | BB84 state preparation circuits |
| `quantum/quantum_channel.py` | Shared Aer simulator (ideal channel) |
| `quantum/measurement.py` | Basis measurement + Aer execution |
| `security/eve_simulator.py` | Intercept-resend attack |
| `security/key_sifting.py` | Basis reconciliation |
| `security/qber_analyzer.py` | QBER + error positions |
| `security/security_analyzer.py` | Verdict classification |
| `simulation/simulation_runner.py` | End-to-end orchestration |
| `simulation/normal_simulation.py` | No-Eve mode |
| `simulation/intercepted_simulation.py` | Eve mode |
| `visualization/charts.py` | QBER / basis / key plots |
| `visualization/circuit_visualizer.py` | Circuit PNG export |
| `visualization/pdf_report.py` | ReportLab PDF + JSON export |
| `dashboard/app.py` | Streamlit UI |
