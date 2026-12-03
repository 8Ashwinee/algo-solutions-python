# Problem: Two Sum
# Source: https://leetcode.com/problems/two-sum/
# Difficulty: Easy
# Topic: Hash Table, Arrays

def twoSum(arr, target):
    """Return the indices of two numbers that add up to target, or [] if none."""

    seen = {}

    for i in range(len(arr)):
        if not seen:
            seen[arr[i]] = i
            continue

        to_find = target - arr[i]
        if to_find in seen:
            return [seen[to_find], i]
        else:
            seen[arr[i]] = i

    return []


print(twoSum([1, 2, 3, 5], 7))