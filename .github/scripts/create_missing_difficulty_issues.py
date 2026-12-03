#!/usr/bin/env python3
"""Automatically create a GitHub issue when a pushed solution lacks a valid Difficulty header."""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))
if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

from create_in_progress_issues import (  # noqa: E402
    extract_problem_name,
    fetch_open_issues,
    get_changed_solution_files,
)
from scripts.difficulty import normalize_difficulty  # noqa: E402

DIFFICULTY_LINE_RE = re.compile(
    r"^\s*(?:#|//|--|/\*+|\*|<!--|;|%|\{-)\s*Difficulty\s*:\s*(.*?)\s*(?:\*/|-->|-\})?\s*$",
    re.IGNORECASE,
)


def has_valid_difficulty(path: Path) -> bool:
    """Return True if the file's header contains a recognized Difficulty value."""
    try:
        content = path.read_text(encoding="utf-8-sig", errors="replace")
    except OSError:
        return False

    for line in content.splitlines()[:30]:
        match = DIFFICULTY_LINE_RE.match(line)
        if match:
            tier, _ = normalize_difficulty(match.group(1))
            if tier != "Unspecified":
                return True
    return False


def difficulty_issue_exists(open_issues: list[dict[str, str]], filename: str) -> bool:
    """Return True if an open difficulty issue already references the filename."""
    pat = re.compile(rf"(?<![A-Za-z0-9_]){re.escape(filename)}(?![A-Za-z0-9_.])", re.IGNORECASE)
    for issue in open_issues:
        text = f"{issue.get('title', '')}\n{issue.get('body', '')}"
        if "difficulty" in text.lower() and pat.search(text):
            return True
    return False


def create_issue(
    path: Path,
    repo: str,
    open_issues: list[dict[str, str]],
    dry_run: bool = False,
) -> bool:
    filename = path.name
    rel_path = path.relative_to(REPO_ROOT).as_posix()
    lang = path.parent.name
    problem = extract_problem_name(path)

    problem_clean = re.sub(r'["`]', "'", problem).strip() or path.stem
    title = f"Add difficulty rank for {problem_clean} ({filename})"

    if not dry_run and difficulty_issue_exists(open_issues, filename):
        print(f"Difficulty issue already exists for {filename}. Skipping.")
        return False

    body = f"""\
## Add the missing `Difficulty:` header for `{problem_clean}`

The file `{rel_path}` does not have a verified `Difficulty:` header yet.

**File:** [`{filename}`](https://github.com/{repo}/blob/main/{rel_path})
**Language:** {lang}

### Task

- [ ] Open `{rel_path}` and check its `Source:` link (or locate the official problem page if `Source:` is missing)
- [ ] Verify the official difficulty rank on the origin platform
- [ ] Add `Difficulty: <platform rank>` right below `Source:` (see [DIFFICULTY_RANKING.md](https://github.com/{repo}/blob/main/docs/DIFFICULTY_RANKING.md))
- [ ] Open a Pull Request (`Closes #<issue-number>`)

No coding changes are required.

---

## How to contribute

1. Fork this repo
2. Clone your fork and create a new branch
3. Add the `Difficulty:` header line
4. Commit, push, and open a Pull Request

New to open source? Start here:

**[Getting Started Guide](https://github.com/{repo}/blob/main/docs/GETTING_STARTED.md)**
"""

    if dry_run:
        print(f"[DRY RUN] Would create issue: {title}")
        return True

    labels = "documentation,help wanted,good first issue,beginner-friendly,no-code-needed,5-minutes"
    cmd = [
        "gh", "issue", "create",
        "--repo", repo,
        "--title", title,
        "--body", body,
        "--label", labels,
    ]
    print(f"Creating issue: {title}")
    try:
        subprocess.run(cmd, check=True)
        open_issues.append({"title": title, "body": body})
        return True
    except subprocess.CalledProcessError as exc:
        print(f"Error creating difficulty issue for {filename}: {exc}", file=sys.stderr)
        return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Create GitHub issues for solutions missing Difficulty headers.")
    parser.add_argument("--all", action="store_true", help="Scan all solution files instead of git diff.")
    parser.add_argument("--dry-run", action="store_true", help="Print issues without calling gh.")
    args = parser.parse_args()

    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    if not repo:
        if args.dry_run:
            repo = "Huerte/algo-solutions"
        else:
            print("ERROR: GITHUB_REPOSITORY env var is not set.", file=sys.stderr)
            return 1

    changed_files = get_changed_solution_files(scan_all=args.all)
    if not changed_files:
        print("No changed solution files detected.")
        return 0

    flagged = [f for f in changed_files if not has_valid_difficulty(f)]
    if not flagged:
        print("All changed solution files have valid Difficulty headers.")
        return 0

    print(f"Found {len(flagged)} file(s) missing Difficulty: {[f.name for f in flagged]}")
    open_issues = [] if args.dry_run else fetch_open_issues(repo)

    success_count = 0
    for file_path in flagged:
        if create_issue(file_path, repo, open_issues, dry_run=args.dry_run):
            success_count += 1

    print(f"Done. Created {success_count} difficulty issue(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())

