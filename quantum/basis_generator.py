"""Module 2: Basis generator — random Z (rectilinear) or X (diagonal) bases."""

import numpy as np

# Canonical basis labels
Z_BASIS = "Z"  # rectilinear: |0>, |1>
X_BASIS = "X"  # diagonal: |+>, |->


def generate_bases(num_bits: int, rng: np.random.Generator) -> list[str]:
    """Generate random measurement bases, one per qubit."""
    if num_bits <= 0:
        raise ValueError("num_bits must be positive")
    return [X_BASIS if b else Z_BASIS for b in rng.integers(0, 2, size=num_bits)]
