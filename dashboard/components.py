"""Reusable UI components for the dashboard."""

import streamlit as st

from simulation.simulation_runner import SimulationResult

VERDICT_COLORS = {
    "SECURE": "🟢",
    "SUSPICIOUS": "🔴",
    "INSUFFICIENT_DATA": "🟡",
}


def bit_string(bits: list[int], max_len: int = 64) -> str:
    s = "".join(map(str, bits[:max_len]))
    return s + ("…" if len(bits) > max_len else "")


def basis_string(bases: list[str], max_len: int = 64) -> str:
    s = "".join(bases[:max_len])
    return s + ("…" if len(bases) > max_len else "")


def verdict_badge(result: SimulationResult) -> str:
    icon = VERDICT_COLORS.get(result.verdict, "⚪")
    return f"{icon} **{result.verdict}** — {result.verdict_message}"


def result_metrics(result: SimulationResult) -> None:
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Qubits sent", result.num_bits)
    c2.metric("Sifted key length", len(result.sifted_alice))
    c3.metric("QBER", f"{result.qber:.2%}")
    c4.metric("Errors", result.errors)


def key_table(alice_bits: list[int], bob_bits: list[int], limit: int = 40) -> None:
    rows = []
    for i, (a, b) in enumerate(zip(alice_bits[:limit], bob_bits[:limit])):
        rows.append({"#": i, "Alice": a, "Bob": b, "Match": "✅" if a == b else "❌"})
    if len(alice_bits) > limit:
        rows.append({"#": "…", "Alice": "…", "Bob": "…", "Match": f"+{len(alice_bits) - limit} more"})
    st.dataframe(rows, use_container_width=True, hide_index=True)
