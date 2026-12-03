# Problem: Are they the "same"?
# Source: https://www.codewars.com/kata/550498447451fbbd7600041c
# Difficulty: 6 kyu
# Note: Checks whether the second array contains the squares of all elements in the first array, preserving duplicate counts regardless of order.
from collections import Counter
def comp(array1, array2):
    """Return True if array2 contains the squared elements of array1 with matching counts."""
    if array1 is None or array2 is None:
        return False
    # Compare the whole multiset of squares, not just the number of matches:
    # [1, 2, 3] vs [1, 9] must be false even though two values line up.
    return Counter(x ** 2 for x in array1) == Counter(array2)

print(comp([1, 2, 3, 2], \
           [1, 4, 9, 4])) # True
print(comp([121, 144, 19, 161, 19, 144, 19, 11], [121, 14641, 20736, 361, 25921, 361, 20736, 361])) # True
print(comp([121, 144, 19, 161, 19, 144, 19, 11], [132, 14641, 20736, 361, 25921, 361, 20736, 361])) # False
print(comp([121, 144, 19, 161, 19, 144, 19, 11], [121, 14641, 20736, 361, 25921, 361, 20736]))      # False
print(comp([1, 2, 3], [1, 9])) # False
print(comp([], [])) # True
