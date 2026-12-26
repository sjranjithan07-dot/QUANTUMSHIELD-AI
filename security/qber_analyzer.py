"""Module 7b: QBER analyzer — Quantum Bit Error Rate calculation.

QBER = fraction of sifted key bits where Alice and Bob disagree.
It is an *indicator* of eavesdropping or noise, not definitive proof.
"""


def calculate_qber(sifted_alice: list[int], sifted_bob: list[int]) -> float:
    """Return QBER as a fraction in [0, 1]. Returns 0.0 for empty input."""
    if len(sifted_alice) != len(sifted_bob):
        raise ValueError("Sifted keys must have equal length")
    if not sifted_alice:
        return 0.0
    errors = sum(a != b for a, b in zip(sifted_alice, sifted_bob))
    return errors / len(sifted_alice)


def error_positions(sifted_alice: list[int], sifted_bob: list[int]) -> list[int]:
    """Indices (within the sifted key) where Alice and Bob disagree."""
    return [i for i, (a, b) in enumerate(zip(sifted_alice, sifted_bob)) if a != b]
