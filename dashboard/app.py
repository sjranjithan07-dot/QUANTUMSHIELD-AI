"""QuantumShield AI — Streamlit dashboard.

Run with:  streamlit run dashboard/app.py
"""

import sys
from pathlib import Path

import numpy as np
import pandas as pd
import streamlit as st

# Allow running from the repo root regardless of cwd.
ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from config import Config, RESULTS_DIR  # noqa: E402
from dashboard.components import (  # noqa: E402
    basis_string,
    bit_string,
    key_table,
    result_metrics,
    verdict_badge,
)
from dashboard.styles import CUSTOM_CSS  # noqa: E402
from simulation.intercepted_simulation import run_intercepted  # noqa: E402
from simulation.normal_simulation import run_normal  # noqa: E402
from simulation.simulation_runner import SimulationResult  # noqa: E402
from visualization import charts, pdf_report  # noqa: E402

st.set_page_config(page_title="QuantumShield AI", page_icon="🛡️", layout="wide")
st.markdown(CUSTOM_CSS, unsafe_allow_html=True)

PAGES = [
    "Overview",
    "Quantum Key Generation",
    "Communication Simulation",
    "Eve Detection",
    "Result Comparison",
    "Reports",
]

# ---------- session state ----------
if "results" not in st.session_state:
    st.session_state.results = {}  # mode -> SimulationResult
if "config" not in st.session_state:
    st.session_state.config = Config()
if "history" not in st.session_state:
    st.session_state.history = []


def build_config() -> Config:
    with st.sidebar.expander("Simulation settings", expanded=False):
        num_bits = st.slider("Qubits (n)", 50, 1000, st.session_state.config.num_bits, 50)
        seed = st.number_input("Random seed", value=st.session_state.config.seed or 42,
                               min_value=0, step=1)
        eve_prob = st.slider("Eve intercept probability", 0.0, 1.0,
                             st.session_state.config.eve_intercept_probability, 0.05)
        threshold = st.slider("QBER safe threshold", 0.01, 0.30, 0.11, 0.01)
    return Config(num_bits=num_bits, seed=int(seed),
                  eve_intercept_probability=eve_prob,
                  qber_safe_threshold=threshold)


def run_mode(mode: str) -> SimulationResult:
    cfg = build_config()
    st.session_state.config = cfg
    with st.spinner(f"Running {mode} simulation on Qiskit Aer…"):
        result = run_normal(cfg) if mode == "normal" else run_intercepted(cfg)
    st.session_state.results[mode] = result
    st.session_state.history.append(result.to_dict() | {"run_at": pd.Timestamp.now().isoformat()})
    # Persist raw results JSON for the Reports page.
    normal = st.session_state.results.get("normal")
    intercepted = st.session_state.results.get("intercepted")
    if normal and intercepted:
        pdf_report.save_results_json(normal, intercepted, RESULTS_DIR)
    return result


def header():
    st.markdown('<div class="qs-header">QuantumShield AI</div>', unsafe_allow_html=True)
    st.markdown('<div class="qs-tagline">Secure Communication Through the Power of Quantum Computing</div>',
                unsafe_allow_html=True)
    st.markdown(
        '<div class="qs-disclaimer">Educational simulator — not a production-ready '
        "quantum encryption system. Real QKD requires authenticated classical channels, "
        "error correction and privacy amplification.</div>",
        unsafe_allow_html=True,
    )
    st.divider()


page = st.sidebar.radio("Navigate", PAGES)
header()

# ================= PAGE 1: OVERVIEW =================
if page == "Overview":
    st.header("What is BB84?")
    st.write(
        "BB84 is the first Quantum Key Distribution (QKD) protocol (Bennett & Brassard, 1984). "
        "Alice encodes random bits into qubits using randomly chosen, non-orthogonal bases "
        "(rectilinear Z or diagonal X). Bob measures in his own random bases. After publicly "
        "comparing bases, they keep only matching-basis results as a shared secret key. "
        "Any eavesdropping disturbs the quantum states and raises the Quantum Bit Error Rate (QBER)."
    )
    st.subheader("Quantum communication workflow")
    st.markdown(
        "1. **Alice** generates random bits and bases\n"
        "2. Alice encodes bits into qubits (X / H gates)\n"
        "3. Qubits travel through the quantum channel\n"
        "4. **Eve** may intercept and resend (optional)\n"
        "5. **Bob** measures in random bases\n"
        "6. Basis reconciliation → key sifting\n"
        "7. QBER calculation → security verdict"
    )
    c1, c2, c3 = st.columns(3)
    c1.metric("Total simulation runs", len(st.session_state.history))
    c2.metric("Technology", "Qiskit + Aer")
    c3.metric("Protocol", "BB84 QKD")
    if st.session_state.results:
        st.subheader("Runs this session")
        for mode, r in st.session_state.results.items():
            st.write(f"- **{mode}**: n={r.num_bits}, QBER={r.qber:.2%}, verdict={r.verdict}")

# ================= PAGE 2: KEY GENERATION =================
elif page == "Quantum Key Generation":
    st.header("Quantum Key Generation")
    cfg = st.session_state.config
    n_preview = min(cfg.num_bits, 200)
    rng = np.random.default_rng(cfg.seed)
    from quantum.bit_generator import generate_bits
    from quantum.basis_generator import generate_bases
    bits = generate_bits(n_preview, rng)
    bases = generate_bases(n_preview, rng)

    c1, c2 = st.columns(2)
    c1.subheader("Alice's random bits")
    c1.code(bit_string(bits, 128), language=None)
    c2.subheader("Alice's bases (Z/X)")
    c2.code(basis_string(bases, 128), language=None)

    st.subheader("Quantum encoding (sample circuit)")
    sample_bits, sample_bases = bits[:16], bases[:16]
    st.pyplot(_draw_sample(sample_bits, sample_bases))
    st.caption("Each qubit i is prepared as |0⟩/|1⟩ (Z basis) or |+⟩/|−⟩ (X basis) "
               "using X and H gates. Full-scale runs use one n-qubit circuit.")


# ================= PAGE 3: SIMULATION =================
elif page == "Communication Simulation":
    st.header("Communication Simulation")
    c1, c2 = st.columns(2)
    with c1:
        st.subheader("1. Normal communication")
        st.write("Alice → Bob with no eavesdropper. Ideal QBER ≈ 0%.")
        if st.button("Run normal simulation", use_container_width=True):
            r = run_mode("normal")
            result_metrics(r)
            st.write(verdict_badge(r))
    with c2:
        st.subheader("2. Eavesdropper interception")
        st.write("Eve intercepts & resends qubits. Expected QBER ≈ 25% on intercepted qubits.")
        if st.button("Run intercepted simulation", use_container_width=True):
            r = run_mode("intercepted")
            result_metrics(r)
            st.write(verdict_badge(r))

    for mode in ("normal", "intercepted"):
        r = st.session_state.results.get(mode)
        if r:
            with st.expander(f"{mode} details"):
                result_metrics(r)
                st.write(verdict_badge(r))
                key_table(r.sifted_alice, r.sifted_bob)

# ================= PAGE 4: EVE DETECTION =================
elif page == "Eve Detection":
    st.header("Eve Detection & Security Analysis")
    r = st.session_state.results.get("intercepted")
    if not r:
        st.info("Run an intercepted simulation on the Communication Simulation page first.")
    else:
        result_metrics(r)
        st.write(verdict_badge(r))
        st.subheader("Expected vs observed QBER")
        df = pd.DataFrame([
            {"Scenario": "Ideal (no Eve)", "QBER": "~0%", "Meaning": "No introduced errors"},
            {"Scenario": "Ideal intercept-resend", "QBER": "~25%", "Meaning": "Measurement disturbance"},
            {"Scenario": "This run", "QBER": f"{r.qber:.2%}", "Meaning": r.verdict},
        ])
        st.dataframe(df, use_container_width=True, hide_index=True)
        st.subheader("Qubits intercepted by Eve")
        st.write(f"Eve intercepted **{r.eve_intercepted_count} / {r.num_bits}** qubits "
                 f"(probability {st.session_state.config.eve_intercept_probability:.0%}).")
        if r.eve_bases:
            eve_x = sum(b == "X" for b in r.eve_bases)
            st.write(f"Eve's basis choices — Z: {r.num_bits - eve_x}, X: {eve_x}")
        st.caption("QBER is an indicator, not definitive proof. Real QKD also requires "
                   "authenticated classical communication, error correction and privacy amplification.")

# ================= PAGE 5: COMPARISON =================
elif page == "Result Comparison":
    st.header("Result Comparison")
    normal = st.session_state.results.get("normal")
    intercepted = st.session_state.results.get("intercepted")
    if not (normal and intercepted):
        st.info("Run both normal and intercepted simulations to compare results.")
    else:
        df = pd.DataFrame([
            {"Parameter": "Communication", "Without Eve": "Normal", "With Eve": "Intercepted"},
            {"Parameter": "Qubits sent", "Without Eve": normal.num_bits, "With Eve": intercepted.num_bits},
            {"Parameter": "Sifted key length", "Without Eve": len(normal.sifted_alice),
             "With Eve": len(intercepted.sifted_alice)},
            {"Parameter": "Observed QBER", "Without Eve": f"{normal.qber:.2%}",
             "With Eve": f"{intercepted.qber:.2%}"},
            {"Parameter": "Expected QBER", "Without Eve": "~0% (ideal)",
             "With Eve": "~25% (ideal intercept-resend)"},
            {"Parameter": "Error detection", "Without Eve": "No introduced errors",
             "With Eve": "Measurement disturbance"},
            {"Parameter": "Verdict", "Without Eve": normal.verdict, "With Eve": intercepted.verdict},
        ])
        st.dataframe(df, use_container_width=True, hide_index=True)

        out_dir = RESULTS_DIR
        p1 = out_dir / "qber_comparison.png"
        charts.plot_qber_comparison(normal, intercepted, p1)
        st.image(str(p1), caption="QBER comparison", use_container_width=True)
        p2 = out_dir / "basis_agreement.png"
        charts.plot_basis_agreement(intercepted, p2)
        st.image(str(p2), caption="Basis statistics (intercepted run)", use_container_width=True)

# ================= PAGE 6: REPORTS =================
elif page == "Reports":
    st.header("Reports & History")
    normal = st.session_state.results.get("normal")
    intercepted = st.session_state.results.get("intercepted")

    col1, col2 = st.columns(2)
    with col1:
        st.subheader("Download artifacts")
        if normal and intercepted:
            report_path = RESULTS_DIR / "experiment_report.pdf"
            pdf_report.generate_report(normal, intercepted, report_path)
            st.download_button("⬇️ Experiment PDF report",
                               report_path.read_bytes(),
                               file_name="experiment_report.pdf",
                               mime="application/pdf")
            for name in ("normal_results.json", "intercepted_results.json",
                         "qber_comparison.png", "basis_agreement.png"):
                p = RESULTS_DIR / name
                if p.exists():
                    st.download_button(f"⬇️ {name}", p.read_bytes(), file_name=name)
        else:
            st.info("Run both simulations first to generate downloadable reports.")

    with col2:
        st.subheader("Simulation history")
        if st.session_state.history:
            st.dataframe(pd.DataFrame(st.session_state.history), use_container_width=True)
        else:
            st.write("No runs yet this session.")
        if st.button("Clear history"):
            st.session_state.history.clear()
            st.rerun()


def _draw_sample(bits: list[int], bases: list[str]):
    """Render a small Alice encoding circuit to a matplotlib figure."""
    from qiskit import QuantumCircuit
    from qiskit.visualization import circuit_drawer

    qc = QuantumCircuit(len(bits))
    for i, (b, ba) in enumerate(zip(bits, bases)):
        if b:
            qc.x(i)
        if ba == "X":
            qc.h(i)
    return circuit_drawer(qc, output="mpl", style={"displaytext": {"fontsize": 8}})
