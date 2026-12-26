"""Shared BB84 simulation runner used by all simulation modes."""

from dataclasses import dataclass, field

import numpy as np

from config import Config
from quantum.basis_generator import generate_bases
from quantum.bit_generator import generate_bits
from quantum.encoder import encode_states
from quantum.measurement import measure_states
from quantum.quantum_channel import get_simulator
from security.eve_simulator import intercept
from security.key_sifting import sift_keys
from security.qber_analyzer import calculate_qber, error_positions
from security.security_analyzer import analyze_security


@dataclass
class SimulationResult:
    mode: str                      # "normal" or "intercepted"
    num_bits: int
    alice_bits: list[int]
    alice_bases: list[str]
    bob_bases: list[str]
    bob_bits: list[int]
    eve_bases: list[str] | None = None
    eve_intercepted_count: int = 0
    sifted_alice: list[int] = field(default_factory=list)
    sifted_bob: list[int] = field(default_factory=list)
    kept_indices: list[int] = field(default_factory=list)
    qber: float = 0.0
    errors: int = 0
    verdict: str = ""
    verdict_message: str = ""

    def to_dict(self) -> dict:
        return {
            "mode": self.mode,
            "num_bits": self.num_bits,
            "alice_bits": self.alice_bits,
            "alice_bases": self.alice_bases,
            "bob_bases": self.bob_bases,
            "bob_bits": self.bob_bits,
            "eve_bases": self.eve_bases,
            "eve_intercepted_count": self.eve_intercepted_count,
            "sifted_alice": self.sifted_alice,
            "sifted_bob": self.sifted_bob,
            "kept_indices": self.kept_indices,
            "qber": self.qber,
            "errors": self.errors,
            "verdict": self.verdict,
            "verdict_message": self.verdict_message,
        }


def run_bb84(config: Config, with_eve: bool) -> SimulationResult:
    """Execute one full BB84 round and return all intermediate results."""
    rng = np.random.default_rng(config.seed)
    simulator = get_simulator()
    n = config.num_bits

    # Steps 1-3: Alice generates bits/bases and encodes them into qubits.
    alice_bits = generate_bits(n, rng)
    alice_bases = generate_bases(n, rng)
    transmitted = encode_states(alice_bits, alice_bases)

    eve_bases = None
    eve_count = 0
    channel_circuit = transmitted

    # Step 5 (optional): Eve intercepts and resends.
    if with_eve:
        eve_bases, resent, intercepted_mask = intercept(
            alice_bits,
            alice_bases,
            config.eve_intercept_probability,
            rng,
            simulator,
            seed=config.seed,
        )
        resent_bits = [b for b, _ in resent]
        resent_bases = [ba for _, ba in resent]
        channel_circuit = encode_states(resent_bits, resent_bases)
        eve_count = sum(intercepted_mask)

    # Step 6: Bob chooses bases and measures the received states.
    bob_bases = generate_bases(n, rng)
    bob_bits = measure_states(channel_circuit, bob_bases, simulator, seed=config.seed)

    # Optional classical bit-flip noise on Bob's outcomes (noisy-channel model).
    if config.noise_probability > 0:
        flips = rng.random(n) < config.noise_probability
        bob_bits = [b ^ int(f) for b, f in zip(bob_bits, flips)]

    # Steps 7-9: sifting, QBER, security analysis.
    sifted_alice, sifted_bob, kept = sift_keys(alice_bits, alice_bases, bob_bits, bob_bases)
    qber = calculate_qber(sifted_alice, sifted_bob)
    errors = len(error_positions(sifted_alice, sifted_bob))
    report = analyze_security(qber, len(sifted_alice), errors, config.qber_safe_threshold)

    return SimulationResult(
        mode="intercepted" if with_eve else "normal",
        num_bits=n,
        alice_bits=alice_bits,
        alice_bases=alice_bases,
        bob_bases=bob_bases,
        bob_bits=bob_bits,
        eve_bases=eve_bases,
        eve_intercepted_count=eve_count,
        sifted_alice=sifted_alice,
        sifted_bob=sifted_bob,
        kept_indices=kept,
        qber=qber,
        errors=errors,
        verdict=report.verdict,
        verdict_message=report.message,
    )
