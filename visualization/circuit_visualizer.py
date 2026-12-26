"""Circuit visualisation helpers for BB84 encoding."""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
from qiskit import QuantumCircuit
from qiskit.visualization import circuit_drawer


def save_circuit_image(circuit: QuantumCircuit, out_path: Path, filename: str = "circuit.png") -> Path:
    """Render a (small) circuit to PNG. Truncates to first 16 qubits for readability."""
    n = circuit.num_qubits
    if n > 16:
        # Draw only the first 16 qubits as a representative sample.
        indices = list(range(16))
        sample = QuantumCircuit(len(indices))
        mapping = {old: new for new, old in enumerate(indices)}
        for inst in circuit.data:
            if all(c._index in mapping for c in inst.qubits):
                sample.append(inst.operation, [mapping[c._index] for c in inst.qubits])
        circuit = sample
    out = out_path / filename
    circuit_drawer(circuit, output="mpl", filename=str(out), style={"displaytext": {"fontsize": 8}})
    return out


def circuit_summary(circuit: QuantumCircuit) -> str:
    """Return a short human-readable description of the circuit."""
    return (
        f"{circuit.num_qubits} qubits, "
        f"{circuit.size()} gates, depth {circuit.depth()}"
    )
