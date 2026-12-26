"""Module 7c: Security analyzer — interpret QBER and classify the channel.

Verdicts:
    SECURE      — QBER below the safe threshold: consistent with an
                  ideal/noise-free channel.
    SUSPICIOUS  — QBER above the safe threshold: possible eavesdropping or
                  channel noise; the sifted key should be discarded.
    INSUFFICIENT_DATA — too few sifted bits for a meaningful estimate.

Note: real QKD also requires authenticated classical communication, error
correction and privacy amplification — this is an educational indicator only.
"""

from dataclasses import dataclass

MIN_SIFTED_BITS = 20


@dataclass
class SecurityReport:
    qber: float
    sifted_key_length: int
    errors: int
    verdict: str
    message: str


def analyze_security(
    qber: float,
    sifted_key_length: int,
    errors: int,
    safe_threshold: float,
) -> SecurityReport:
    if sifted_key_length < MIN_SIFTED_BITS:
        return SecurityReport(
            qber=qber,
            sifted_key_length=sifted_key_length,
            errors=errors,
            verdict="INSUFFICIENT_DATA",
            message=(
                f"Only {sifted_key_length} sifted bits (< {MIN_SIFTED_BITS}); "
                "QBER estimate is not statistically meaningful. Increase num_bits."
            ),
        )
    if qber <= safe_threshold:
        return SecurityReport(
            qber=qber,
            sifted_key_length=sifted_key_length,
            errors=errors,
            verdict="SECURE",
            message=(
                f"QBER {qber:.2%} is at/below the {safe_threshold:.0%} threshold — "
                "no significant eavesdropping signature detected."
            ),
        )
    return SecurityReport(
        qber=qber,
        sifted_key_length=sifted_key_length,
        errors=errors,
        verdict="SUSPICIOUS",
        message=(
            f"QBER {qber:.2%} exceeds the {safe_threshold:.0%} threshold — "
            "possible eavesdropping or channel noise. Discard the sifted key."
        ),
    )
