"""Module 7a: Key sifting — keep only matching-basis results.

After quantum transmission, Alice and Bob publicly compare their basis choices
(no bit values are revealed) and discard qubits measured in different bases.
The surviving bits form the sifted key.
"""


def sift_keys(
    alice_bits: list[int],
    alice_bases: list[str],
    bob_bits: list[int],
    bob_bases: list[str],
) -> tuple[list[int], list[int], list[int]]:
    """Return (sifted_alice_bits, sifted_bob_bits, kept_indices)."""
    if not (len(alice_bits) == len(alice_bases) == len(bob_bits) == len(bob_bases)):
        raise ValueError("All input lists must have equal length")
    kept = [i for i, (a, b) in enumerate(zip(alice_bases, bob_bases)) if a == b]
    sifted_alice = [alice_bits[i] for i in kept]
    sifted_bob = [bob_bits[i] for i in kept]
    return sifted_alice, sifted_bob, kept
