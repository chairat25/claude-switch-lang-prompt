// Tests for lang-switch-session-start.js instruction content
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildInstruction } = require('../hooks/lang-switch-session-start');

test('buildInstruction includes core Thai-input directives', () => {
  const text = buildInstruction();
  assert.match(text, /LANG-SWITCH ACTIVE/);
  assert.match(text, /Respond in concise Thai/);
});

test('buildInstruction includes technical term gloss rule', () => {
  const text = buildInstruction();
  assert.match(text, /Technical Term Gloss/);
  assert.match(text, /every time it appears/);
});

test('buildInstruction excludes proper nouns and brand names from gloss', () => {
  const text = buildInstruction();
  assert.match(text, /Do NOT gloss proper nouns/);
});

test('buildInstruction excludes code/backtick identifiers from gloss', () => {
  const text = buildInstruction();
  assert.match(text, /Do NOT gloss identifiers inside backticks/);
});

test('buildInstruction still lists code/paths/commands as English-only', () => {
  const text = buildInstruction();
  assert.match(text, /Keep in English \(never translate, never gloss\)/);
  assert.match(text, /File paths, URLs, commands/);
});
