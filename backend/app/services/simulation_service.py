"""Run BB84 simulations through the repo-root quantum engine and persist them."""

import numpy as np

import app.bootstrap  # noqa: F401  (puts repo root on sys.path)
from config import Config
from simulation.intercepted_simulation import run_intercepted
from simulation.normal_simulation import run_normal
from simulation.simulation_runner import SimulationResult

from app.database import db


def run_experiment(
    mode: str,
    num_bits: int,
    seed: int,
    shots: int = 1,
    eve_probability: float = 1.0,
    noise_probability: float = 0.0,
) -> dict:
    """Execute `shots` repeated BB84 rounds and persist the experiment.

    Returns the first round's full result plus QBER statistics across shots.
    """
    if mode not in ("normal", "intercepted"):
        raise ValueError("mode must be 'normal' or 'intercepted'")
    shots = max(1, min(int(shots), 200))
    num_bits = max(10, min(int(num_bits), 2000))

    qbers = []
    primary: SimulationResult | None = None
    for s in range(shots):
        cfg = Config(
            num_bits=num_bits,
            seed=seed + s,
            eve_intercept_probability=eve_probability,
            noise_probability=noise_probability,
        )
        result = run_normal(cfg) if mode == "normal" else run_intercepted(cfg)
        qbers.append(result.qber)
        if primary is None:
            primary = result

    assert primary is not None
    result_dict = primary.to_dict()
    result_dict["qber_mean"] = float(np.mean(qbers))
    result_dict["qber_std"] = float(np.std(qbers))
    result_dict["shots"] = shots

    exp_id = db.insert_experiment({
        "mode": mode,
        "num_bits": num_bits,
        "seed": seed,
        "shots": shots,
        "eve_probability": eve_probability,
        "noise_probability": noise_probability,
        "qber": primary.qber,
        "errors": primary.errors,
        "sifted_key_length": len(primary.sifted_alice),
        "verdict": primary.verdict,
        "result": result_dict,
    })

    return {"id": exp_id, **result_dict}


def list_experiments(limit: int = 100) -> list[dict]:
    return db.list_experiments(limit)


def get_experiment(exp_id: int) -> dict | None:
    return db.get_experiment(exp_id)


def delete_experiment(exp_id: int) -> bool:
    return db.delete_experiment(exp_id)
