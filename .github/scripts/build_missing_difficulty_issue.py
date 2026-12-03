#!/usr/bin/env python3
"""Build the markdown body for the recurring missing-difficulty issue from current repo state."""

from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
SOLUTIONS_DIR = REPO_ROOT / "solutions"

if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))
if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

from create_in_progress_issues import SOLUTION_FILENAME, extract_problem_name  # noqa: E402
from create_missing_difficulty_issues import has_valid_difficulty  # noqa: E402

SOURCE_LINE_RE = re.compile(
    r"^\s*(?:#|//|--|/\*+|\*|<!--|;|%|\{-)\s*Source\s*:\s*(.*?)\s*(?:\*/|-->|-\})?\s*$",
    re.IGNORECASE,
)


def extract_source(path: Path) -> str:
    """Return the Source header value if present, else empty string."""
    try:
        content = path.read_text(encoding="utf-8-sig", errors="replace")
    except OSError:
        return ""
    for line in content.splitlines()[:30]:
        match = SOURCE_LINE_RE.match(line)
        if match:
            return match.group(1).strip()
    return ""


def find_missing_difficulty_files() -> list[dict[str, str]]:
    """Return sorted metadata for all solution files lacking a valid Difficulty header."""
    if not SOLUTIONS_DIR.is_dir():
        return []

    missing: list[dict[str, str]] = []
    for path in sorted(SOLUTIONS_DIR.rglob("practice*.*"), key=lambda p: p.as_posix()):
        if (
            not path.is_file()
            or path.name.startswith(".")
            or "__pycache__" in path.parts
            or not SOLUTION_FILENAME.fullmatch(path.name)
        ):
            continue
        if not has_valid_difficulty(path):
            missing.append({
                "path": path.relative_to(REPO_ROOT).as_posix(),
                "problem": extract_problem_name(path),
                "source": extract_source(path),
            })
    return missing


def build_body(missing: list[dict[str, str]], repo: str) -> str:
    """Render the GitHub issue markdown body for the remaining missing-difficulty files."""
    lines = [
        "## Overview",
        "",
        f"**{len(missing)} solution(s)** still have a blank or unverified difficulty (`Unspecified`).",
        "",
        f"See the [Difficulty Ranking Approach](https://github.com/{repo}/blob/main/docs/DIFFICULTY_RANKING.md) and [CONTRIBUTING.md](https://github.com/{repo}/blob/main/CONTRIBUTING.md#3-header-comment-format) for supported formats and platform mappings.",
        "",
        "## How to Contribute (No Code Needed)",
        "",
        "1. Pick one or more unchecked files from the list below and comment on this issue to claim them.",
        "2. Open the file and check its `Problem:` and `Source:` headers.",
        "   - If `Source:` is missing or blank, find the official problem link on LeetCode, Codewars, HackerRank, GeeksforGeeks, CheckiO, or Project Euler (or fix broken links).",
        "3. Verify the official difficulty rank on that origin platform (do not guess).",
        "4. Add `Difficulty: <platform rank>` (for example `Difficulty: Easy`, `Difficulty: 7 kyu`, or `Difficulty: Basic`) right under `Source:` at the top of the file.",
        "5. Open a Pull Request referencing this issue (`Ref #<issue-number>` or `Closes #<issue-number>` once the last item is completed).",
        "",
        f"## Remaining Solutions ({len(missing)})",
        "",
    ]
    for item in missing:
        src = item["source"]
        note = f" (current source: {src})" if src else " (missing or blank `Source:`)"
        lines.append(f"- [ ] `{item['path']}`: {item['problem']}{note}")
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Build body for recurring missing-difficulty issue.")
    parser.add_argument("--out", required=True, help="Output markdown file path.")
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", "Huerte/algo-solutions"))
    args = parser.parse_args()

    missing = find_missing_difficulty_files()
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(build_body(missing, args.repo) if missing else "", encoding="utf-8")

    github_output = os.environ.get("GITHUB_OUTPUT", "").strip()
    if github_output:
        with open(github_output, "a", encoding="utf-8") as fh:
            fh.write(f"count={len(missing)}\n")

    print(f"Remaining solutions missing Difficulty: {len(missing)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

