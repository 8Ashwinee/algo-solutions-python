<?php

# Problem: Alternating Digit Sum
# Source: https://leetcode.com/problems/alternating-digit-sum/description/
# Difficulty: Easy
# Note: Read the digits from left to right, adding the first, subtracting the next,
# and continuing to alternate. For example, 521 becomes 5 - 2 + 1 = 4.


class Solution {

    /**
     * @param int $n
     * @return int
     */

    function getDigitsNum($n) {
        $r = $n;
        $d = 0;

        while ($r >= 1) {
            $r = $r/10;
            $d++;
        }

        return $d;
    }

    
    function alternateDigitSum($n) {
		$DigitPerPlacementValue = 0;
        $currentSign = +1;
        $solution = 0;
        for ($i = $this->getDigitsNum($n) - 1; $i >= 0; $i--) {
            $d = $n / 10 ** $i;

			$DigitPerPlacementValue = ($d - fmod($d, 1)) % 10;

			$DigitWithSign = $currentSign * $DigitPerPlacementValue;

            $currentSign = $currentSign * -1;

            $solution = $solution + $DigitWithSign;
        }   
        return $solution;
    }
}

?>