// Tests for benchmark/token-count.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { countTokens, computeSavings } = require('../benchmark/token-count');

test('countTokens returns a positive integer for non-empty text', () => {
  const n = countTokens('สวัสดีครับ ผมชื่อทดสอบ');
  assert.ok(Number.isInteger(n));
  assert.ok(n > 0);
});

test('countTokens returns 0 for empty string', () => {
  assert.equal(countTokens(''), 0);
});

test('countTokens: repeated text has more tokens than a single occurrence', () => {
  const short = countTokens('deploy');
  const long = countTokens('deploy deploy deploy deploy deploy');
  assert.ok(long > short);
});

test('computeSavings: calculates percent saved correctly', () => {
  const result = computeSavings(100, 60);
  assert.equal(result.savedTokens, 40);
  assert.equal(result.savedPercent, 40);
});

test('computeSavings: handles zero before tokens without dividing by zero', () => {
  const result = computeSavings(0, 0);
  assert.equal(result.savedPercent, 0);
});

test('computeSavings: reports negative savings when after is larger than before', () => {
  const result = computeSavings(50, 80);
  assert.equal(result.savedTokens, -30);
  assert.equal(result.savedPercent, -60);
});
