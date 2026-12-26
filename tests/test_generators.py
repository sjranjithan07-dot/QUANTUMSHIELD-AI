import numpy as np
import pytest

from quantum.bit_generator import generate_bits
from quantum.basis_generator import generate_bases


def test_generate_bits_values_and_length():
    rng = np.random.default_rng(0)
    bits = generate_bits(100, rng)
    assert len(bits) == 100
    assert all(b in (0, 1) for b in bits)


def test_generate_bits_reproducible():
    a = generate_bits(50, np.random.default_rng(7))
    b = generate_bits(50, np.random.default_rng(7))
    assert a == b


def test_generate_bits_invalid():
    with pytest.raises(ValueError):
        generate_bits(0, np.random.default_rng(0))


def test_generate_bases_values():
    rng = np.random.default_rng(1)
    bases = generate_bases(200, rng)
    assert len(bases) == 200
    assert all(b in ("Z", "X") for b in bases)
    # Both bases should appear with ~equal probability over 200 samples.
    assert 60 < bases.count("X") < 140
