"""Central configuration for QuantumShield AI simulations."""

from dataclasses import dataclass, field
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
RESULTS_DIR = BASE_DIR / "results"
RESULTS_DIR.mkdir(exist_ok=True)

# Security thresholds (fractions, not percentages)
QBER_SAFE_THRESHOLD = 0.11       # Below ~11% treated as noise-level
QBER_EVE_EXPECTED = 0.25         # Ideal intercept-resend QBER


@dataclass
class Config:
    """Runtime configuration for a BB84 simulation run."""

    num_bits: int = 200
    seed: int | None = 42
    eve_intercept_probability: float = 1.0  # Fraction of qubits Eve intercepts
    shots: int = 1
    qber_safe_threshold: float = QBER_SAFE_THRESHOLD
    # Classical bit-flip noise applied to Bob's measurement outcomes
    # (simple noise model for the "Noisy channel" experiment option).
    noise_probability: float = 0.0
    results_dir: Path = field(default_factory=lambda: RESULTS_DIR)
