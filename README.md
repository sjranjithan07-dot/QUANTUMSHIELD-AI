# QuantumShield AI

**Secure Communication Through the Power of Quantum Computing.**

An interactive, educational **BB84 Quantum Key Distribution (QKD)** simulator with
eavesdropper (Eve) detection via the Quantum Bit Error Rate (QBER). Built with
Python, Qiskit, Qiskit Aer, NumPy, Matplotlib, Streamlit and ReportLab.

> ⚠️ This is an **educational simulator**, not a production-ready quantum
> encryption system. Real QKD also requires authenticated classical
> communication, error correction and privacy amplification. QBER is an
> *indicator* of interference, not definitive proof of an attacker.

## Features

- BB84 protocol implemented on real Qiskit circuits simulated with Qiskit Aer
- Alice / Bob / Eve roles with intercept-resend attack simulation
- Basis reconciliation (key sifting) and QBER calculation
- Security verdicts: SECURE / SUSPICIOUS / INSUFFICIENT_DATA
- Interactive Streamlit dashboard (6 pages)
- Matplotlib charts + auto-generated PDF experiment report
- CLI entry point and pytest test suite

## Install

```bash
pip install -r requirements.txt
```

## Usage

### CLI

```bash
python main.py                  # 200 qubits, seed 42
python main.py --n 500 --seed 7 --eve-prob 0.5
```

Writes JSON results, PNG charts and `results/experiment_report.pdf`.

### Dashboard

```bash
streamlit run dashboard/app.py
```

### Tests

```bash
pytest tests/
```

## Website (full-stack)

An 8-page React + FastAPI platform lives alongside the Python engine:

- `frontend/` — React 19 + TypeScript + Tailwind CSS v4 + Framer Motion + Recharts
  (Landing, Learn, Key Generator, Simulator, Eve Detection, Circuit Explorer,
  Experiment Lab, Reports)
- `backend/` — FastAPI + SQLite; wraps the repo-root Qiskit engine, persists
  every experiment, serves PDF/CSV exports

```bash
# Terminal 1 — backend (port 8001)
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8001

# Terminal 2 — frontend (port 5173, proxies /api → 8001)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — every number shown comes from real Qiskit Aer
simulations via the API.

## Project structure

```
QuantumShield-AI/
├── config.py               # Simulation configuration & thresholds
├── main.py                 # CLI entry point
├── quantum/                # bit/basis generators, encoder, channel, measurement
├── security/               # Eve simulator, key sifting, QBER, security analysis
├── simulation/             # normal / intercepted runners
├── visualization/          # charts, circuit visualizer, PDF report
├── dashboard/              # Streamlit UI (alternative interface)
├── frontend/               # React website (8 pages)
├── backend/                # FastAPI + SQLite API for the website
├── results/                # generated JSON / PNG / PDF artifacts
├── tests/                  # pytest suite
└── docs/                   # architecture, methodology, references
```

## How BB84 works here

1. Alice generates random bits and random bases (Z or X).
2. Bits are encoded as qubit states via X and H gates (`quantum/encoder.py`).
3. States are transmitted through the simulated channel.
4. Eve optionally intercepts: she measures in a random basis and resends a
   state prepared from her outcome (`security/eve_simulator.py`).
5. Bob measures each qubit in his own random bases (`quantum/measurement.py`).
6. Alice & Bob keep only matching-basis results (sifting).
7. QBER = mismatched sifted bits / total sifted bits. Intercept-resend gives
   ~25% QBER on intercepted qubits vs ~0% on an ideal channel.
