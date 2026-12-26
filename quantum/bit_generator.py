"""Module 1: Quantum bit generator — Alice's random classical bits."""

import numpy as np


def generate_bits(num_bits: int, rng: np.random.Generator) -> list[int]:
    """Generate `num_bits` random classical bits (0/1)."""
    if num_bits <= 0:
        raise ValueError("num_bits must be positive")
    return [int(b) for b in rng.integers(0, 2, size=num_bits)]
