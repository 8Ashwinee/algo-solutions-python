# Difficulty Ranking Approach

This repository collects algorithm solutions from multiple coding platforms, each with its own difficulty scale. To keep problem filtering consistent across [TOPICS.md](../TOPICS.md) and the web browser (`docs/`), every problem is normalized into three canonical tiers (`Easy`, `Medium`, `Hard`), or `Unspecified` when no difficulty is declared.

## Header Syntax

Add a `Difficulty:` line to the header comment at the top of a solution file:

```python
# Problem: Two Sum
# Source: https://leetcode.com/problems/two-sum/
# Difficulty: Easy
# Topic: Hash Table, Arrays
```

You can provide either:

- A normalized tier directly: `Easy`, `Medium`, or `Hard`
- The platform's native rank (for example `7 kyu`, `Basic`, `Elementary`, or `15%`)
- Both together: `Easy (7 kyu)`

When both are provided or when a native rank is mapped, the index stores the normalized tier (`difficulty`) for filtering and preserves the platform-specific label (`difficultyLabel`) for display.

## Platform Mapping Table

| Platform | Native Scale | Normalized to `Easy` | Normalized to `Medium` | Normalized to `Hard` |
|---|---|---|---|---|
| **LeetCode** | `Easy`, `Medium`, `Hard` | `Easy` | `Medium` | `Hard` |
| **HackerRank** | `Easy`, `Medium`, `Hard`, `Advanced`, `Expert` | `Easy` | `Medium` | `Hard`, `Advanced`, `Expert` |
| **GeeksforGeeks** | `School`, `Basic`, `Easy`, `Medium`, `Hard` | `School`, `Basic`, `Easy` | `Medium` | `Hard` |
| **Codewars** | `8 kyu` to `1 kyu`, `dan` | `8 kyu`, `7 kyu` | `6 kyu`, `5 kyu` | `4 kyu` to `1 kyu`, `dan` |
| **CheckiO** | `Elementary`, `Simple`, `Moderate`, `Challenging`, `Hard` | `Elementary`, `Simple` | `Moderate` | `Challenging`, `Hard` |
| **Project Euler** | Difficulty percentage (`5%` to `100%`) | `0%` to `20%` | `25%` to `50%` | `55%` to `100%` |

General aliases (`Beginner`, `Intro`, `Cakewalk` -> `Easy`; `Intermediate`, `Normal` -> `Medium`; `Very Hard`, `Insane` -> `Hard`) are also recognized by [scripts/difficulty.py](../scripts/difficulty.py).

## Validation and Backfill

- **PR validation**: [scripts/check_solution_headers.py](../scripts/check_solution_headers.py) requires `Difficulty:` on new and modified solution files in pull requests and verifies that the value maps to `Easy`, `Medium`, or `Hard`.
- **Legacy backfill**: Existing files without a `Difficulty:` header default to `Unspecified` in `docs/data.json` and are listed under `Solutions Needing Attention` in [TOPICS.md](../TOPICS.md#solutions-needing-attention) until backfilled.
- **Source-based verification**: Difficulty should reflect the verifiable rank on the problem's origin platform rather than guesswork.

