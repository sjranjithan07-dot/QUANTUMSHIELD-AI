"""Normal communication simulation — Alice to Bob with no eavesdropper."""

from config import Config
from simulation.simulation_runner import SimulationResult, run_bb84


def run_normal(config: Config) -> SimulationResult:
    return run_bb84(config, with_eve=False)
