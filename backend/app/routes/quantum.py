"""Quantum API routes — key generation preview, circuits, state simulation."""

import io

import numpy as np
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from qiskit import QuantumCircuit
from qiskit.visualization import circuit_drawer

import app.bootstrap  # noqa: F401
from quantum.basis_generator import generate_bases
from quantum.bit_generator import generate_bits
from quantum.encoder import encode_states
from quantum.measurement import measure_states
from quantum.quantum_channel import get_simulator

router = APIRouter(prefix="/api", tags=["quantum"])

GATE_MAP = {"x": "x", "h": "h", "z": "z", "cx": "cx"}


@router.get("/qubits")
def qubits(
    num_bits: int = Query(16, ge=1, le=500),
    seed: int = 42,
):
    """Alice's key-generation preview: bits, bases and BB84 state labels."""
    rng = np.random.default_rng(seed)
    bits = generate_bits(num_bits, rng)
    bases = generate_bases(num_bits, rng)
    state_names = {(0, "Z"): "|0⟩", (1, "Z"): "|1⟩", (0, "X"): "|+⟩", (1, "X"): "|−⟩"}
    rows = [
        {"position": i + 1, "bit": b, "basis": ba,
         "state": state_names[(b, ba)]}
        for i, (b, ba) in enumerate(zip(bits, bases))
    ]
    return {"num_bits": num_bits, "seed": seed, "rows": rows}


@router.get("/circuit")
def circuit(num_qubits: int = Query(8, ge=1, le=24), seed: int = 42):
    """Qiskit circuit description for Alice's BB84 encoding (SVG + gate list)."""
    rng = np.random.default_rng(seed)
    bits = generate_bits(num_qubits, rng)
    bases = generate_bases(num_qubits, rng)
    qc = encode_states(bits, bases)

    gates = []
    for inst in qc.data:
        q = inst.qubits[0]._index
        gates.append({"qubit": q, "gate": inst.operation.name})

    svg = circuit_drawer(
        qc, output="svg", style={"displaytext": {"fontsize": 9}}
    )
    return {
        "num_qubits": num_qubits,
        "bits": bits,
        "bases": bases,
        "gates": gates,
        "svg": svg,
    }


class StateRequest(BaseModel):
    num_qubits: int = Field(1, ge=1, le=4)
    gates: list[str] = Field(default_factory=list)  # e.g. ["h", "x", "measure"]
    shots: int = Field(1024, ge=1, le=8192)
    seed: int = 42


@router.post("/quantum/state")
def quantum_state(req: StateRequest):
    """Simulate an arbitrary small circuit and return statevector + counts."""
    qc = QuantumCircuit(req.num_qubits, req.num_qubits)
    applied = []
    for g in req.gates:
        name = g.strip().lower()
        if name not in GATE_MAP and name != "measure":
            raise HTTPException(400, f"Unsupported gate '{g}'. Use x, h, z, cx, measure.")
        if name == "measure":
            qc.measure_all()
            applied.append("measure")
            continue
        if name == "cx":
            if req.num_qubits < 2:
                raise HTTPException(400, "cx requires num_qubits >= 2")
            qc.cx(0, 1)
        else:
            getattr(qc, name)(0)
        applied.append(name)

    out = {"applied_gates": applied}
    if "measure" not in applied:
        try:
            from qiskit.quantum_info import Statevector
            sv = Statevector.from_instruction(qc)
            out["statevector"] = [
                {"state": format(i, f"0{req.num_qubits}b"),
                 "probability": float(p)}
                for i, p in enumerate(sv.probabilities)
                if p > 1e-9
            ]
            out["measured"] = False
        except Exception as e:  # pragma: no cover
            raise HTTPException(500, f"Statevector failed: {e}")
    else:
        counts = measure_states(qc, ["Z"] * req.num_qubits, get_simulator(),
                                seed=req.seed)
        # For shots>1 rerun to gather statistics.
        outcome_counts: dict[str, int] = {}
        for _ in range(req.shots):
            bits = measure_states(qc.copy(), ["Z"] * req.num_qubits,
                                  get_simulator())
            key = "".join(map(str, bits[::-1]))
            outcome_counts[key] = outcome_counts.get(key, 0) + 1
        out["counts"] = outcome_counts
        out["measured"] = True
    return out
