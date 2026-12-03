// Problem: Contains Duplicate
// Source: https://leetcode.com/problems/contains-duplicate/
// Difficulty: Easy
// Topic: Hash Table, Arrays

import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) {
                return true;
            }
        }
        return false;
    }
}

