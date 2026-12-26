import numpy as np

from config import Config
from simulation.intercepted_simulation import run_intercepted
from simulation.normal_simulation import run_normal


def test_normal_simulation_low_qber():
    cfg = Config(num_bits=300, seed=42)
    result = run_normal(cfg)
    assert result.mode == "normal"
    assert len(result.sifted_alice) > 50
    assert result.qber < 0.05  # ideal channel: essentially zero errors
    assert result.verdict == "SECURE"


def test_intercepted_simulation_elevated_qber():
    cfg = Config(num_bits=400, seed=42, eve_intercept_probability=1.0)
    result = run_intercepted(cfg)
    assert result.mode == "intercepted"
    assert result.eve_intercepted_count == cfg.num_bits
    # Intercept-resend yields ~25% QBER on intercepted qubits.
    assert result.qber > 0.10
    assert result.qber < 0.45
    assert result.verdict == "SUSPICIOUS"


def test_partial_interception_scales_qber():
    cfg = Config(num_bits=400, seed=1, eve_intercept_probability=0.5)
    result = run_intercepted(cfg)
    assert 0.03 < result.qber < 0.30
