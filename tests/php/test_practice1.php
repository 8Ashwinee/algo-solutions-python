<?php

require_once __DIR__ . '/../../solutions/php/practice1.php';

$solution = new Solution();

$tests = [
    [521, 4],
    [111, 1],
    [123, 2],
    [886996, 0],
    [1, 1],
];

$failed = false;
foreach ($tests as [$input, $expected]) {
    $result = $solution->alternateDigitSum($input);

    if ($result !== $expected) {
        echo "FAILED: Input $input | Expected $expected | Got $result\n";
        $failed = true;
    } else {
        echo "PASSED: Input $input\n";
    }
}

if ($failed) {
    exit(1);
}