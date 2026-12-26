"""Module 4: Quantum channel — simulated transmission.

The channel itself applies no noise in this educational simulator (ideal
channel). Eve's interception and Bob's measurement are handled by dedicated
modules. This module centralises simulator creation so all parties share one
Aer backend.
"""

from functools import lru_cache

from qiskit_aer import AerSimulator


@lru_cache(maxsize=1)
def get_simulator() -> AerSimulator:
    """Return a shared Qiskit Aer simulator instance."""
    return AerSimulator()
