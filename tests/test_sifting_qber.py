import pytest

from security.key_sifting import sift_keys
from security.qber_analyzer import calculate_qber, error_positions
from security.security_analyzer import analyze_security


def test_sift_keys_keeps_matching_bases():
    alice_bits = [0, 1, 0, 1, 1]
    alice_bases = ["Z", "Z", "X", "X", "Z"]
    bob_bases = ["Z", "X", "X", "Z", "Z"]
    bob_bits = [0, 0, 0, 1, 1]
    a, b, kept = sift_keys(alice_bits, alice_bases, bob_bits, bob_bases)
    # Matches at indices 0 (Z), 2 (X), 4 (Z)
    assert kept == [0, 2, 4]
    assert a == [0, 0, 1]
    assert b == [0, 0, 1]


def test_sift_keys_length_mismatch():
    with pytest.raises(ValueError):
        sift_keys([0], ["Z"], [0, 1], ["Z", "Z"])


def test_qber_perfect_and_half():
    assert calculate_qber([0, 1, 0], [0, 1, 0]) == 0.0
    assert calculate_qber([0, 1, 0, 1], [1, 0, 0, 1]) == 0.5
    assert calculate_qber([], []) == 0.0


def test_error_positions():
    assert error_positions([0, 1, 0, 1], [0, 0, 0, 1]) == [1]


def test_security_verdicts():
    r = analyze_security(0.0, 100, 0, 0.11)
    assert r.verdict == "SECURE"
    r = analyze_security(0.25, 100, 25, 0.11)
    assert r.verdict == "SUSPICIOUS"
    r = analyze_security(0.25, 10, 2, 0.11)
    assert r.verdict == "INSUFFICIENT_DATA"
