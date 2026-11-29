import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "solutions", "python"))

from practice422 import convert  # noqa: E402


class ZigzagConversionTest(unittest.TestCase):
    def test_examples(self):
        self.assertEqual(convert("PAYPALISHIRING", 3), "PAHNAPLSIIGYIR")
        self.assertEqual(convert("PAYPALISHIRING", 4), "PINALSIGYAHRPI")

    def test_single_row(self):
        self.assertEqual(convert("A", 1), "A")
        self.assertEqual(convert("ABCD", 1), "ABCD")

    def test_two_rows(self):
        self.assertEqual(convert("ABCDEF", 2), "ACEBDF")

    def test_more_rows_than_characters(self):
        self.assertEqual(convert("AB", 5), "AB")
        self.assertEqual(convert("", 3), "")

    def test_direction_reverses_at_both_ends(self):
        self.assertEqual(convert("ABCDE", 3), "AEBDC")
