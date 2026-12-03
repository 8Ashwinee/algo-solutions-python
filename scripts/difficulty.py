#!/usr/bin/env python3
"""Shared difficulty normalization across supported coding platforms."""

from __future__ import annotations

import re

DIFFICULTY_TIERS = ("Easy", "Medium", "Hard", "Unspecified")

# Direct label -> normalized tier (case-insensitive)
LABEL_TO_TIER = {
    "easy": "Easy",
    "school": "Easy",
    "basic": "Easy",
    "beginner": "Easy",
    "intro": "Easy",
    "elementary": "Easy",
    "simple": "Easy",
    "cakewalk": "Easy",
    "medium": "Medium",
    "moderate": "Medium",
    "intermediate": "Medium",
    "normal": "Medium",
    "hard": "Hard",
    "challenging": "Hard",
    "advanced": "Hard",
    "expert": "Hard",
    "very hard": "Hard",
    "insane": "Hard",
}

KYU_RE = re.compile(r"\b([1-8])\s*kyu\b", re.IGNORECASE)
DAN_RE = re.compile(r"\b(\d+)\s*dan\b", re.IGNORECASE)
PERCENT_RE = re.compile(r"\b(\d{1,3})\s*%")
PAREN_TIER_RE = re.compile(r"^(Easy|Medium|Hard)\s*\(([^)]+)\)$", re.IGNORECASE)


def normalize_difficulty(raw_value: str | None) -> tuple[str, str]:
    """
    Normalize a raw Difficulty header value into (tier, label).

    Returns ("Unspecified", "") when blank or unrecognized.
    For combined forms like "Easy (7 kyu)", returns ("Easy", "7 kyu").
    """
    if not raw_value:
        return "Unspecified", ""

    cleaned = re.sub(r"[\u2014\u2013]", "-", raw_value).strip()
    if not cleaned or cleaned.lower() in {"unspecified", "unknown", "n/a", "none", "tbd"}:
        return "Unspecified", ""

    paren_match = PAREN_TIER_RE.match(cleaned)
    if paren_match:
        explicit_tier = paren_match.group(1).capitalize()
        inner_label = paren_match.group(2).strip()
        return explicit_tier, inner_label or explicit_tier

    kyu_match = KYU_RE.search(cleaned)
    if kyu_match:
        rank = int(kyu_match.group(1))
        label = f"{rank} kyu"
        if rank >= 7:
            return "Easy", label
        if rank >= 5:
            return "Medium", label
        return "Hard", label

    dan_match = DAN_RE.search(cleaned)
    if dan_match:
        rank = int(dan_match.group(1))
        return "Hard", f"{rank} dan"

    pct_match = PERCENT_RE.search(cleaned)
    if pct_match:
        pct = int(pct_match.group(1))
        if 0 <= pct <= 100:
            label = f"{pct}%"
            if pct <= 20:
                return "Easy", label
            if pct <= 50:
                return "Medium", label
            return "Hard", label

    lowered = cleaned.lower()
    if lowered in LABEL_TO_TIER:
        tier = LABEL_TO_TIER[lowered]
        label = cleaned if lowered != tier.lower() else tier
        return tier, label

    for token, tier in LABEL_TO_TIER.items():
        if re.search(rf"\b{re.escape(token)}\b", lowered):
            return tier, cleaned

    return "Unspecified", ""

