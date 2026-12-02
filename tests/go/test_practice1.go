package main

import "testing"

func TestIsValid(t *testing.T) {
	cases := []struct {
		name  string
		input string
		want  bool
	}{
		// valid
		{"empty string", "", true},
		{"one round pair", "()", true},
		{"one square pair", "[]", true},
		{"one curly pair", "{}", true},
		{"three pairs in a row", "()[]{}", true},
		{"same pair repeated", "()()()", true},
		{"nested mixed", "{[]}", true},
		{"nested same type", "((()))", true},
		{"deeply nested mixed", "{[({})]}", true},
		{"nested and sequential", "([]){}[()]", true},

		// invalid: wrong closing bracket
		{"wrong closer", "(]", false},
		{"interleaved round and square", "([)]", false},
		{"interleaved curly and square", "{[}]", false},
		{"closed in wrong order", "{(})", false},

		// invalid: single brackets
		{"single open round", "(", false},
		{"single open square", "[", false},
		{"single open curly", "{", false},
		{"single close round", ")", false},
		{"single close square", "]", false},
		{"single close curly", "}", false},

		// invalid: unbalanced
		{"closer before opener", ")(", false},
		{"extra opener at start", "((", false},
		{"extra opener at end", "()(", false},
		{"extra closer at end", "())", false},
		{"unclosed nested", "{[(", false},
		{"only closers", ")]}", false},
		{"valid prefix then stray closer", "()]", false},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := isValid(tc.input); got != tc.want {
				t.Errorf("isValid(%q) = %v, want %v", tc.input, got, tc.want)
			}
		})
	}
}
