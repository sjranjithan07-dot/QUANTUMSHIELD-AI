"""Report generation: PDF experiment report and CSV export."""

import csv
import io
from pathlib import Path

import app.bootstrap  # noqa: F401
from simulation.simulation_runner import SimulationResult
from visualization.pdf_report import generate_report

from app.services import simulation_service


def _to_result(exp: dict) -> SimulationResult:
    """Rebuild a SimulationResult-like object from a stored experiment dict."""
    r = exp["result"]
    return SimulationResult(
        mode=r["mode"], num_bits=r["num_bits"],
        alice_bits=r["alice_bits"], alice_bases=r["alice_bases"],
        bob_bases=r["bob_bases"], bob_bits=r["bob_bits"],
        eve_bases=r.get("eve_bases"),
        eve_intercepted_count=r.get("eve_intercepted_count", 0),
        sifted_alice=r["sifted_alice"], sifted_bob=r["sifted_bob"],
        kept_indices=r["kept_indices"], qber=r["qber"], errors=r["errors"],
        verdict=r["verdict"], verdict_message=r["verdict_message"],
    )


def pdf_report_bytes(normal_id: int, intercepted_id: int) -> bytes:
    normal_exp = simulation_service.get_experiment(normal_id)
    intercepted_exp = simulation_service.get_experiment(intercepted_id)
    if not normal_exp or not intercepted_exp:
        raise LookupError("Experiment not found")
    out = Path(__file__).resolve().parents[2] / "backend" / "report.pdf"
    generate_report(_to_result(normal_exp), _to_result(intercepted_exp), out)
    return out.read_bytes()


def csv_bytes(exp_id: int) -> bytes:
    exp = simulation_service.get_experiment(exp_id)
    if not exp:
        raise LookupError("Experiment not found")
    r = exp["result"]
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["position", "alice_bit", "alice_basis", "bob_basis", "bob_bit",
                     "sifted", "match"])
    kept = set(r["kept_indices"])
    for i in range(r["num_bits"]):
        sifted = i in kept
        writer.writerow([
            i, r["alice_bits"][i], r["alice_bases"][i], r["bob_bases"][i],
            r["bob_bits"][i], int(sifted),
            int(sifted and r["alice_bits"][i] == r["bob_bits"][i]),
        ])
    return buf.getvalue().encode("utf-8")
