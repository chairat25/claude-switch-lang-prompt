// Tests for lang-switch-prompt.js logic (extracted functions tested directly)
const { test } = require('node:test');
const assert = require('node:assert/strict');

// -- Inline copies of the pure functions from lang-switch-prompt.js --
const THAI_RE = /[ก-๙]/;

function stripCodeFences(text) {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
}

function parseTrigger(prompt) {
  const cleaned = stripCodeFences(prompt);
  const trimmed = cleaned.trim();

  const slashMatch = trimmed.match(/^\/lang-switch(?:\s+(\w+))?$/i);
  if (slashMatch) {
    const arg = (slashMatch[1] || '').toLowerCase();
    if (arg === 'stop' || arg === 'off') return { enabled: false };
    if (arg === 'on' || arg === '') return { enabled: true };
    return null;
  }

  if (trimmed === 'หยุดสลับภาษา') return { enabled: false };
  if (trimmed === 'สลับภาษา') return { enabled: true };

  return null;
}

function hasThai(prompt) {
  const cleaned = stripCodeFences(prompt);
  return THAI_RE.test(cleaned);
}
// -- End of extracted functions --

// parseTrigger tests
test('parseTrigger: /lang-switch enables', () => {
  assert.deepEqual(parseTrigger('/lang-switch'), { enabled: true });
});

test('parseTrigger: /lang-switch on enables', () => {
  assert.deepEqual(parseTrigger('/lang-switch on'), { enabled: true });
});

test('parseTrigger: /lang-switch stop disables', () => {
  assert.deepEqual(parseTrigger('/lang-switch stop'), { enabled: false });
});

test('parseTrigger: /lang-switch off disables', () => {
  assert.deepEqual(parseTrigger('/lang-switch off'), { enabled: false });
});

test('parseTrigger: Thai keyword สลับภาษา enables', () => {
  assert.deepEqual(parseTrigger('สลับภาษา'), { enabled: true });
});

test('parseTrigger: Thai keyword หยุดสลับภาษา disables', () => {
  assert.deepEqual(parseTrigger('หยุดสลับภาษา'), { enabled: false });
});

test('parseTrigger: regular Thai prompt returns null', () => {
  assert.equal(parseTrigger('ช่วยเขียน function ให้หน่อย'), null);
});

test('parseTrigger: English prompt returns null', () => {
  assert.equal(parseTrigger('write a sort function'), null);
});

test('parseTrigger: unknown subcommand returns null', () => {
  assert.equal(parseTrigger('/lang-switch foo'), null);
});

// hasThai tests
test('hasThai: detects Thai characters', () => {
  assert.equal(hasThai('ช่วยเขียน function'), true);
});

test('hasThai: returns false for pure English', () => {
  assert.equal(hasThai('write a function'), false);
});

test('hasThai: ignores Thai inside code fences', () => {
  assert.equal(hasThai('```\nconst ชื่อ = "test"\n```'), false);
});

test('hasThai: ignores Thai inside inline code', () => {
  assert.equal(hasThai('run `ทดสอบ` command'), false);
});

test('hasThai: detects Thai outside code fences', () => {
  assert.equal(hasThai('ช่วยดู ```code``` ให้หน่อย'), true);
});

test('hasThai: returns false for empty string', () => {
  assert.equal(hasThai(''), false);
});

// stripCodeFences tests
test('stripCodeFences: removes triple backtick blocks', () => {
  const result = stripCodeFences('```\nlet x = 1\n```');
  assert.equal(THAI_RE.test(result), false);
});

test('stripCodeFences: removes inline backtick', () => {
  const result = stripCodeFences('`ไทย`');
  assert.equal(THAI_RE.test(result), false);
});

test('stripCodeFences: preserves text outside fences', () => {
  const result = stripCodeFences('before ```code``` after');
  assert.ok(result.includes('before'));
  assert.ok(result.includes('after'));
});
