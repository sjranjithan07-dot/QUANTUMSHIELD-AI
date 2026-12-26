"""Security API routes — thresholds and analysis metadata."""

from fastapi import APIRouter

import app.bootstrap  # noqa: F401
from config import QBER_EVE_EXPECTED, QBER_SAFE_THRESHOLD

router = APIRouter(prefix="/api", tags=["security"])


@router.get("/security/thresholds")
def thresholds():
    return {
        "qber_safe_threshold": QBER_SAFE_THRESHOLD,
        "qber_eve_expected": QBER_EVE_EXPECTED,
        "note": (
            "QBER is an indicator, not definitive proof of an attacker. "
            "Real QKD also requires authenticated classical communication, "
            "error correction and privacy amplification."
        ),
    }
