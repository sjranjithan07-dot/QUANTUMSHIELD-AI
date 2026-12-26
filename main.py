"""QuantumShield AI — CLI entry point.

Usage:
    python main.py                # run both simulations and print reports
    python main.py --n 400        # custom qubit count
    python main.py --seed 7       # custom seed
    python main.py --eve-prob 0.5 # partial interception probability
"""

import argparse
import json

from config import Config, RESULTS_DIR
from simulation.intercepted_simulation import run_intercepted
from simulation.normal_simulation import run_normal
from visualization import charts, pdf_report
from visualization.result_visualizer import summarize


def main() -> None:
    parser = argparse.ArgumentParser(description="QuantumShield AI BB84 simulator")
    parser.add_argument("--n", type=int, default=200, help="number of qubits")
    parser.add_argument("--seed", type=int, default=42, help="random seed")
    parser.add_argument("--eve-prob", type=float, default=1.0,
                        help="per-qubit Eve interception probability")
    args = parser.parse_args()

    cfg = Config(num_bits=args.n, seed=args.seed, eve_intercept_probability=args.eve_prob)

    normal = run_normal(cfg)
    intercepted = run_intercepted(cfg)

    print(summarize(normal))
    print()
    print(summarize(intercepted))
    print()

    # Persist artifacts.
    pdf_report.save_results_json(normal, intercepted, RESULTS_DIR)
    charts.plot_qber_comparison(normal, intercepted, RESULTS_DIR / "qber_comparison.png")
    charts.plot_sifted_key(normal, RESULTS_DIR / "sifted_key_normal.png")
    charts.plot_sifted_key(intercepted, RESULTS_DIR / "sifted_key_intercepted.png")
    report = pdf_report.generate_report(normal, intercepted, RESULTS_DIR / "experiment_report.pdf")
    print(f"Artifacts written to {RESULTS_DIR}")
    print(f"PDF report: {report}")


if __name__ == "__main__":
    main()
