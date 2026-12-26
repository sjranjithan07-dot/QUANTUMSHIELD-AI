"""PDF experiment report generation (reportlab)."""

import json
from datetime import datetime
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

from simulation.simulation_runner import SimulationResult

DISCLAIMER = (
    "QuantumShield AI is an educational quantum communication security simulator. "
    "It is NOT a production-ready quantum encryption system. Real QKD requires "
    "authenticated classical communication, error correction and privacy amplification."
)


def generate_report(
    normal: SimulationResult,
    intercepted: SimulationResult,
    out_path: Path,
) -> Path:
    """Write a comparison PDF report for a normal + intercepted run pair."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(out_path), pagesize=A4)
    width, height = A4
    y = height - 25 * mm

    def line(text: str, size: int = 11, gap: float = 7 * mm):
        nonlocal y
        c.setFont("Helvetica-Bold" if size >= 14 else "Helvetica", size)
        c.drawString(20 * mm, y, text)
        y -= gap

    line("QuantumShield AI — BB84 Experiment Report", size=16, gap=10 * mm)
    line(f"Generated: {datetime.now().isoformat(timespec='seconds')}", size=9, gap=8 * mm)

    for result in (normal, intercepted):
        line(f"{result.mode.upper()} SIMULATION", size=13, gap=8 * mm)
        stats = [
            f"Qubits transmitted : {result.num_bits}",
            f"Sifted key length  : {len(result.sifted_alice)}",
            f"Errors / QBER      : {result.errors} / {result.qber:.2%}",
            f"Verdict            : {result.verdict}",
            f"Message            : {result.verdict_message}",
        ]
        if result.eve_bases is not None:
            stats.append(f"Eve intercepted    : {result.eve_intercepted_count} qubits")
        for s in stats:
            line(s, size=10, gap=6 * mm)
        y -= 4 * mm

    line("COMPARISON", size=13, gap=8 * mm)
    comparison = [
        "Without Eve : expected QBER ~0% (ideal), no introduced errors",
        "With Eve    : expected QBER ~25% (ideal intercept-resend)",
        "Note        : QBER is an indicator, not definitive proof of an attacker.",
    ]
    for s in comparison:
        line(s, size=10, gap=6 * mm)

    y -= 4 * mm
    for chunk_start in range(0, len(DISCLAIMER), 95):
        line(DISCLAIMER[chunk_start:chunk_start + 95], size=8, gap=5 * mm)

    c.showPage()
    c.save()
    return out_path


def save_results_json(
    normal: SimulationResult,
    intercepted: SimulationResult,
    out_dir: Path,
) -> tuple[Path, Path]:
    normal_path = out_dir / "normal_results.json"
    intercepted_path = out_dir / "intercepted_results.json"
    normal_path.write_text(json.dumps(normal.to_dict(), indent=2))
    intercepted_path.write_text(json.dumps(intercepted.to_dict(), indent=2))
    return normal_path, intercepted_path
