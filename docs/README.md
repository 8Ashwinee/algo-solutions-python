# Algorithm Solutions - GitHub Pages

A dark-mode multi-language workbench for browsing algorithm solutions, inspecting source code and notes, and comparing implementations across languages.

## Features

- Group problems across languages and filter to multi-language problems
- Inspect source code inline with syntax highlighting, line numbers, and copy support
- Compare any two implementations side by side in a split inspector drawer
- Filter by language, normalized topic, platform, or free-text search (`/` shortcut)
- Switch between grouped problem view and a full file index table with line counts and test links
- Shareable URL query parameters with zero build steps required for GitHub Pages

## How to Update the Solution Index

The index (`docs/data.json`) and code bundle (`docs/code.json`) are generated from files under `solutions/` and `tests/`.

### Automatic Method

The GitHub Actions workflow regenerates `docs/data.json` and `docs/code.json` when files under `solutions/` change on `main`.

### Manual Method

From the repository root, run the PowerShell wrapper:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\generate-index.ps1
```

On Linux or macOS, run the Python generator:

```bash
python3 .github/scripts/generate-index.py
```

## Topic and Note Metadata

Add `Problem`, `Source`, and `Topic` or `Note` headers at the top of each solution file:

```python
# Problem: Two Sum
# Source: https://leetcode.com/problems/two-sum/
# Topics: Arrays, Hash Table, Two Pointers
```

```javascript
// Problem: Valid Parentheses
// Source: https://leetcode.com/problems/valid-parentheses/
// Note: Use an array as a stack to match each closing bracket
```

## File Structure

```text
docs/
├── index.html
├── style.css
├── css/
│   ├── tokens.css
│   ├── workbench.css
│   └── inspector.css
├── js/
│   ├── languages.js
│   ├── highlighter.js
│   ├── data-store.js
│   ├── views.js
│   └── inspector.js
├── script.js
├── data.json
├── code.json
└── README.md
```

**Site URL:** https://huerte.github.io/algo-solutions/
