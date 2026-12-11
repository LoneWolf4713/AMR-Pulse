"""SHA-256 demo-audio replay cache using verified precomputed ASR and Gemma 4 outputs."""

from __future__ import annotations

import hashlib
import json
import os
from functools import lru_cache
from pathlib import Path
from typing import Any

DEFAULT_DEMO_CACHE_PATH = Path(__file__).resolve().parent / "data" / "demo_audio_cache.json"
DEFAULT_DEMO_DELAY_S = 9.5


def is_demo_cache_enabled() -> bool:
    """Return True unless AMR_DEMO_CACHE is explicitly set to a falsy value."""
    return os.getenv("AMR_DEMO_CACHE", "1").strip().lower() not in {"0", "false", "no", "off"}


def get_demo_cache_delay_s() -> float:
    """Return configured artificial pacing delay (seconds) for demo audio replay."""
    raw = os.getenv("AMR_DEMO_CACHE_DELAY_S", str(DEFAULT_DEMO_DELAY_S)).strip()
    try:
        return max(0.0, float(raw))
    except ValueError:
        return DEFAULT_DEMO_DELAY_S


@lru_cache(maxsize=1)
def _load_demo_cache_entries() -> dict[str, dict[str, Any]]:
    """Load precomputed SHA-256 -> ASR/LLM payload map from disk."""
    if not DEFAULT_DEMO_CACHE_PATH.exists():
        return {}
    raw = json.loads(DEFAULT_DEMO_CACHE_PATH.read_text(encoding="utf-8"))
    entries = raw.get("entries", {})
    return entries if isinstance(entries, dict) else {}


def lookup_cached_demo_audio(raw_bytes: bytes) -> dict[str, Any] | None:
    """Return precomputed ASR + Gemma 4 payload if raw_bytes matches a verified demo WAV."""
    if not raw_bytes or not is_demo_cache_enabled():
        return None
    digest = hashlib.sha256(raw_bytes).hexdigest()
    return _load_demo_cache_entries().get(digest)
