# Problem: Zigzag Conversion
# Source: https://leetcode.com/problems/zigzag-conversion/
# Difficulty: Medium
# Topic: String
# Status: ✅ Done

def convert(s, numRows):
    """Write s in a zigzag across numRows rows, then read the rows top to bottom."""
    if numRows <= 1 or len(s) <= numRows:
        return s

    rows = [""] * numRows
    cur_row = 0
    direction = 1

    for c in s:
        rows[cur_row] += c
        if cur_row == numRows - 1:
            direction = -1
        elif cur_row == 0:
            direction = 1
        cur_row += direction

    return "".join(rows)
