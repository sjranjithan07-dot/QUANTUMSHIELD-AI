"""Console/text result summaries for simulation runs."""

from simulation.simulation_runner import SimulationResult


def summarize(result: SimulationResult) -> str:
    lines = [
        f"=== BB84 Simulation ({result.mode}) ===",
        f"Qubits transmitted : {result.num_bits}",
        f"Sifted key length  : {len(result.sifted_alice)}",
        f"QBER               : {result.qber:.2%} ({result.errors} errors)",
        f"Verdict            : {result.verdict}",
        f"  {result.verdict_message}",
    ]
    if result.eve_bases is not None:
        lines.append(f"Eve intercepted    : {result.eve_intercepted_count} qubits")
    # Preview of sifted key
    preview = "".join(map(str, result.sifted_alice[:32]))
    if len(result.sifted_alice) > 32:
        preview += "..."
    lines.append(f"Sifted key preview: {preview}")
    return "\n".join(lines)
