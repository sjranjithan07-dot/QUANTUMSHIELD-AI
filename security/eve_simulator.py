"""Module 5: Eve simulator — intercept-resend attack on the quantum channel.

Eve intercepts each transmitted qubit with probability `intercept_probability`,
measures it in a randomly chosen basis using Qiskit Aer, and resends a fresh
BB84 state prepared from her measurement outcome. Because non-orthogonal states
cannot be perfectly distinguished, wrong-basis interception disturbs roughly
half of the sifted key, producing a ~25% QBER on intercepted qubits.
"""

import numpy as np
from qiskit_aer import AerSimulator

from quantum.basis_generator import generate_bases
from quantum.encoder import encode_states
from quantum.measurement import measure_states


def intercept(
    alice_bits: list[int],
    alice_bases: list[str],
    intercept_probability: float,
    rng: np.random.Generator,
    simulator: AerSimulator,
    seed: int | None = None,
) -> tuple[list[str], list[tuple[int, str]], list[bool]]:
    """Simulate Eve's intercept-resend attack.

    Args:
        alice_bits/alice_bases: classical description of the transmitted BB84
            states (what Alice prepared).
        intercept_probability: per-qubit probability Eve intercepts.
        rng: numpy generator for Eve's basis choices and interception pattern.
        simulator: shared Aer simulator.
        seed: optional simulator seed for reproducibility.

    Returns:
        eve_bases: Eve's chosen basis for every qubit ('Z' or 'X').
        resent_states: (bit, basis) tuples describing what reaches Bob —
        Eve's re-prepared state on intercepted qubits, Alice's original state
        on the rest.
        intercepted_mask: boolean per qubit marking which qubits Eve measured.
    """
    n = len(alice_bits)
    eve_bases = generate_bases(n, rng)
    intercepted_mask = rng.random(n) < intercept_probability
    intercepted_idx = [i for i, m in enumerate(intercepted_mask) if m]

    # States forwarded to Bob start as Alice's originals.
    resent = list(zip(alice_bits, alice_bases))

    if intercepted_idx:
        sub_circuit = encode_states(
            [alice_bits[i] for i in intercepted_idx],
            [alice_bases[i] for i in intercepted_idx],
        )
        sub_bases = [eve_bases[i] for i in intercepted_idx]
        outcomes = measure_states(sub_circuit, sub_bases, simulator, seed=seed)
        for j, i in enumerate(intercepted_idx):
            # Eve resends a BB84 state matching her outcome in her basis.
            resent[i] = (outcomes[j], eve_bases[i])

    return eve_bases, resent, intercepted_mask.tolist()
