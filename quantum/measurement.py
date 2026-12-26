"""Module 6: Bob's measurement — measure received qubits in chosen bases.

Measurement in the X (diagonal) basis is implemented by applying H before a
computational-basis measurement. All qubits are measured in one Aer shot.
"""

from qiskit import ClassicalRegister, QuantumCircuit
from qiskit_aer import AerSimulator

from quantum.basis_generator import X_BASIS


def add_measurements(qc: QuantumCircuit, meas_bases: list[str]) -> QuantumCircuit:
    """Append basis rotations and measurements to a state circuit (in place)."""
    n = qc.num_qubits
    if len(meas_bases) != n:
        raise ValueError("meas_bases length must equal number of qubits")
    if qc.num_clbits < n:
        qc.add_register(ClassicalRegister(n))
    for i, basis in enumerate(meas_bases):
        if basis == X_BASIS:
            qc.h(i)
        qc.measure(i, i)
    return qc


def measure_states(
    state_circuit: QuantumCircuit,
    meas_bases: list[str],
    simulator: AerSimulator,
    shots: int = 1,
    seed: int | None = None,
) -> list[int]:
    """Measure every qubit of `state_circuit` in the given bases.

    Returns a list of classical bits, one per qubit.
    """
    qc = state_circuit.copy()
    add_measurements(qc, meas_bases)
    if seed is not None:
        sim = AerSimulator(seed_simulator=seed)
    else:
        sim = simulator
    job = sim.run(qc, shots=shots, memory=True)
    result = job.result()
    memory = result.get_memory(qc)  # list of bitstrings, one per shot
    if not memory:
        raise RuntimeError("Aer returned no measurement shots")
    bitstring = memory[0]
    # Qiskit bitstrings are ordered with the highest qubit index first.
    return [int(bitstring[::-1][i]) for i in range(qc.num_qubits)]
