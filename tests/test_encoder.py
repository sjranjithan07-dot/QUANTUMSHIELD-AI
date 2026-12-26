from qiskit.quantum_info import Statevector

from quantum.encoder import encode_states
from quantum.measurement import measure_states
from quantum.quantum_channel import get_simulator


def test_encode_z_states():
    qc = encode_states([0, 1], ["Z", "Z"])
    sv = Statevector.from_instruction(qc)
    # |q1 q0> ordering: qubit 0 = bit 0 -> |0>, qubit 1 = bit 1 -> |1>
    # Basis state index with qubit1=1, qubit0=0 is '10' = index 2.
    assert abs(sv.probabilities_dict().get("10", 0.0) - 1.0) < 1e-9


def test_encode_x_states():
    qc = encode_states([0, 1], ["X", "X"])
    sv = Statevector.from_instruction(qc)
    probs = sv.probabilities_dict()
    # Each qubit in |+> or |->: all four outcomes ~0.25
    assert len(probs) == 4
    assert all(abs(p - 0.25) < 1e-9 for p in probs.values())


def test_measure_z_basis_deterministic():
    qc = encode_states([0, 1, 0, 1], ["Z"] * 4)
    outcomes = measure_states(qc, ["Z"] * 4, get_simulator(), seed=3)
    assert outcomes == [0, 1, 0, 1]


def test_measure_x_basis_on_x_states_deterministic():
    qc = encode_states([0, 1, 0, 1], ["X"] * 4)
    outcomes = measure_states(qc, ["X"] * 4, get_simulator(), seed=3)
    assert outcomes == [0, 1, 0, 1]


def test_measure_wrong_basis_random():
    # Z-prepared states measured in X basis should be ~50/50 random.
    qc = encode_states([0] * 200, ["Z"] * 200)
    outcomes = measure_states(qc, ["X"] * 200, get_simulator(), seed=11)
    ones = sum(outcomes)
    assert 60 < ones < 140  # ~100 expected, generous bounds
