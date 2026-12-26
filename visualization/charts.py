"""Chart generation for simulation results (matplotlib, Agg backend)."""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from simulation.simulation_runner import SimulationResult


def plot_qber_comparison(normal: SimulationResult, intercepted: SimulationResult, out_path: Path) -> Path:
    """Bar chart comparing QBER with and without Eve."""
    fig, ax = plt.subplots(figsize=(7, 4.5))
    modes = ["Without Eve", "With Eve (intercept-resend)"]
    qbers = [normal.qber * 100, intercepted.qber * 100]
    colors = ["#2ecc71", "#e74c3c"]
    bars = ax.bar(modes, qbers, color=colors, edgecolor="black", linewidth=0.8)
    ax.axhline(11, color="orange", linestyle="--", linewidth=1.2,
               label="Safe threshold (~11%)")
    ax.axhline(25, color="purple", linestyle=":", linewidth=1.2,
               label="Ideal intercept-resend (~25%)")
    for bar, val in zip(bars, qbers):
        ax.text(bar.get_x() + bar.get_width() / 2, val + 0.6, f"{val:.1f}%",
                ha="center", fontsize=11, fontweight="bold")
    ax.set_ylabel("QBER (%)")
    ax.set_title("Quantum Bit Error Rate: Normal vs Intercepted Communication")
    ax.set_ylim(0, max(qbers + [30]) * 1.25)
    ax.legend(fontsize=9)
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)
    return out_path


def plot_basis_agreement(result: SimulationResult, out_path: Path) -> Path:
    """Pie/bar chart of basis-match statistics for one run."""
    n = result.num_bits
    alice_x = sum(b == "X" for b in result.alice_bases)
    bob_x = sum(b == "X" for b in result.bob_bases)
    matches = len(result.kept_indices)

    fig, axes = plt.subplots(1, 2, figsize=(11, 4.5))

    axes[0].bar(["Z basis", "X basis"], [n - alice_x, alice_x],
                color=["#3498db", "#9b59b6"], edgecolor="black")
    axes[0].set_title("Alice's basis choices")
    axes[0].set_ylabel("Qubits")

    axes[1].bar(["Z basis", "X basis"], [n - bob_x, bob_x],
                color=["#3498db", "#9b59b6"], edgecolor="black")
    axes[1].set_title("Bob's basis choices")
    axes[1].set_ylabel("Qubits")

    fig.suptitle(f"Basis Statistics — {result.mode} run (n={n})", fontsize=13)
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)
    return out_path


def plot_sifted_key(result: SimulationResult, out_path: Path) -> Path:
    """Visualise the sifted key bits and error positions."""
    a = np.array(result.sifted_alice)
    b = np.array(result.sifted_bob)
    errors = a != b
    fig, ax = plt.subplots(figsize=(max(6, len(a) / 8), 3.5))
    x = np.arange(len(a))
    ax.scatter(x[~errors], a[~errors], c="#2ecc71", s=18, label="Agree", zorder=3)
    if errors.any():
        ax.scatter(x[errors], a[errors], c="#e74c3c", s=40, marker="x",
                   label="Mismatch", zorder=4)
    ax.set_yticks([0, 1])
    ax.set_yticklabels(["0", "1"])
    ax.set_xlabel("Sifted key position")
    ax.set_title(f"Sifted Key — Alice's bits ({result.mode}, QBER={result.qber:.2%})")
    ax.legend(loc="upper right", fontsize=9)
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)
    return out_path
