# Problem: Largest Prime Factor
# Source: https://projecteuler.net/problem=3
# Difficulty: 1%
# Topic: Math, Number Theory
# Status: ✅ Done

def largest_prime_factor(n):
    """Find the largest prime factor of a number.
    
    Args:
        n (int): The number to find the largest prime factor of.
        
    Returns:
        int: The largest prime factor of n.
        
    Examples:
        >>> largest_prime_factor(13195)
        29
        >>> largest_prime_factor(600851475143)
        6857
    """
    if n < 2:
        return None
    
    # Handle even numbers
    largest_factor = None
    while n % 2 == 0:
        largest_factor = 2
        n //= 2
    
    # Now check odd factors up to sqrt(n)
    d = 3
    while d * d <= n:
        if n % d == 0:
            largest_factor = d
            n //= d
        else:
            d += 2
    
    # If n is still greater than 1, it's prime and the largest factor
    return n if n > 1 else largest_factor


if __name__ == "__main__":
    # Test cases
    test_cases = [
        (10, 5),
        (17, 17),
        (13195, 29),
        (600851475143, 6857),
        (2, 2),
        (4, 2),
        (8, 2),
        (9, 3),
        (27, 3),
        (49, 7)
    ]
    
    for n, expected in test_cases:
        result = largest_prime_factor(n)
        assert result == expected, f"Failed for {n}: expected {expected}, got {result}"
    
    print("All test cases passed!")
