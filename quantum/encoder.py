"""Module 3: Quantum encoder — encode classical bits into BB84 quantum states.

BB84 state preparation:
    bit=0, basis=Z -> |0>
    bit=1, basis=Z -> |1>          (X gate)
    bit=0, basis=X -> |+>          (H gate)
    bit=1, basis=X -> |->          (X then H)

Each state occupies its own qubit, so all qubits can live in a single circuit.
"""

import numpy as np
from qiskit import QuantumCircuit

from quantum.basis_generator import X_BASIS, Z_BASIS


def encode_states(bits: list[int], bases: list[str]) -> QuantumCircuit:
    """Build a QuantumCircuit preparing `len(bits)` independent BB84 states.

    Qubit i holds the state for (bits[i], bases[i]). No measurements are added.
    """
    if len(bits) != len(bases):
        raise ValueError("bits and bases must have the same length")
    qc = QuantumCircuit(len(bits), len(bits))  # qubit i measures into clbit i
    for i, (bit, basis) in enumerate(zip(bits, bases)):
        if basis not in (Z_BASIS, X_BASIS):
            raise ValueError(f"Unknown basis {basis!r}")
        if bit:
            qc.x(i)
        if basis == X_BASIS:
            qc.h(i)
    return qc
