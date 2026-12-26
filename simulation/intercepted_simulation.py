"""Intercepted communication simulation — Eve performs intercept-resend."""

from config import Config
from simulation.simulation_runner import SimulationResult, run_bb84


def run_intercepted(config: Config) -> SimulationResult:
    return run_bb84(config, with_eve=True)
