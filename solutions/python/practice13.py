# Problem: Permutation Sequence
# Source: https://leetcode.com/problems/permutation-sequence/
# Difficulty: Hard
# Note: Solves the Permutation Sequence problem
# Description:
# The set [1, 2, 3, ..., n] contains a total of n! unique permutations.
# By listing and labeling all of the permutations in order, we get the following sequence for n = 3:
# "123", "132", "213", "231", "312", "321"
# Given n and k, return the kth permutation sequence.
#
# Input:
# - n: An integer where 1 <= n <= 9
# - k: An integer where 1 <= k <= n!
#
# Output:
# - A string representing the kth permutation sequence
#
# Status: ✅ SOLVED

def getPermutation(n, k):
    """Return the kth lexicographically ordered permutation of numbers from 1 to n."""
    # Calculate factorial for each number
    factorial = [1] * (n + 1)
    for i in range(1, n + 1):
        factorial[i] = factorial[i - 1] * i
    
    # Create list of available numbers
    numbers = list(range(1, n + 1))
    result = []
    k -= 1  # Convert to 0-based indexing
    
    for i in range(n, 0, -1):
        index = k // factorial[i - 1]
        result.append(str(numbers[index]))
        numbers.pop(index)
        k %= factorial[i - 1]
    
    return ''.join(result)
