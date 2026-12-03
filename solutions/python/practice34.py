# Problem: Sort an array containing 0s, 1s and 2s
# Source: https://www.geeksforgeeks.org/dsa/sort-an-array-of-0s-1s-and-2s/
# Difficulty: Medium
# Note: Sort the values in ascending order and cover edge cases with assertions.

def sort012(arr):
    res = []
    for i in range(3):
        res += [i] * arr.count(i)
    return res


print(sort012([0, 1, 2, 0, 1, 2]))
