//Problem: Valid Parentheses
//Source: https://leetcode.com/problems/valid-parentheses/
//Difficulty: Easy
//Note: Go implementation using a stack

package main

import "fmt"

func isValid(s string) bool {
    stack := make([]rune, 0)
    
    for _, char := range s {
        switch char {
        case '(', '[', '{':
            stack = append(stack, char)
        case ')':
            if len(stack) == 0 || stack[len(stack)-1] != '(' {
                return false
            }
            stack = stack[:len(stack)-1]
        case ']':
            if len(stack) == 0 || stack[len(stack)-1] != '[' {
                return false
            }
            stack = stack[:len(stack)-1]
        case '}':
            if len(stack) == 0 || stack[len(stack)-1] != '{' {
                return false
            }
            stack = stack[:len(stack)-1]
        }
    }
    
    return len(stack) == 0
}

func main() {
    testCases := []struct {
        input    string
        expected bool
    }{
        {"()", true},
        {"()[]{}", true},
        {"(]", false},
        {"([)]", false},
        {"{[]}", true},
        {"", true},
    }
    
    for _, tc := range testCases {
        result := isValid(tc.input)
        fmt.Printf("Input: %s, Expected: %v, Got: %v", tc.input, tc.expected, result)
        if result == tc.expected {
            fmt.Println(" ✓")
        } else {
            fmt.Println(" ✗")
        }
    }
}
