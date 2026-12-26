# Methodology

## Protocol: BB84

BB84 (Bennett & Brassard, 1984) lets two parties share a secret key over an
untrusted channel. Security comes from the **no-cloning theorem** and
**measurement disturbance**: non-orthogonal quantum states cannot be copied or
measured without introducing detectable errors.

### State preparation

| bit | basis | state | gates |
|-----|-------|-------|-------|
| 0 | Z | \|0⟩ | — |
| 1 | Z | \|1⟩ | X |
| 0 | X | \|+⟩ | H |
| 1 | X | \|−⟩ | X, H |

### Intercept-resend attack (Eve)

1. Eve picks a random basis per qubit.
2. She measures the intercepted qubit in that basis.
3. She prepares and resends a state matching her outcome.

If Eve's basis matches Alice's, she learns the bit perfectly and resends the
correct state — no disturbance. If it differs (probability ~1/2), her resent
state is random relative to Alice's; Bob then gets the wrong bit with
probability ~1/2 whenever his basis also matches Alice's. Net effect:
**QBER ≈ 25%** on intercepted qubits (½ wrong-basis × ½ wrong outcome).

### Key sifting

Alice and Bob publicly compare *bases only* and keep qubits where bases match.
~50% of qubits survive; the rest are discarded.

### QBER and verdicts

`QBER = mismatches / sifted_bits`

- `QBER ≤ 11%` → **SECURE** (noise-level, ideal sim gives ~0%)
- `QBER > 11%` → **SUSPICIOUS** (possible eavesdropping; discard key)
- `< 20` sifted bits → **INSUFFICIENT_DATA**

### Expected vs observed (ideal theory)

| Scenario | Expected QBER |
|---|---|
| No Eve, ideal channel | ~0% |
| Full intercept-resend | ~25% |
| Partial interception p | ~25%·p |

These are statistical expectations — finite runs vary.
