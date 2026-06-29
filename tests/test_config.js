// Tests for lang-switch-config.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const os = require('os');

function makeTempHome() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'lang-switch-test-'));
}

function loadConfig(tmpHome) {
  // Isolate state per test via env var
  process.env.LANG_SWITCH_HOME = tmpHome;
  // Clear require cache to get fresh module
  delete require.cache[require.resolve('../hooks/lang-switch-config')];
  return require('../hooks/lang-switch-config');
}

test('getState returns default when no state file', () => {
  const tmp = makeTempHome();
  const { getState, DEFAULT_STATE } = loadConfig(tmp);
  const state = getState();
  assert.equal(state.enabled, false);
  assert.equal(state.version, 1);
});

test('setState persists enabled=true', () => {
  const tmp = makeTempHome();
  const { getState, setState } = loadConfig(tmp);
  setState({ enabled: true });
  const state = getState();
  assert.equal(state.enabled, true);
});

test('setState persists enabled=false', () => {
  const tmp = makeTempHome();
  const { getState, setState } = loadConfig(tmp);
  setState({ enabled: true });
  setState({ enabled: false });
  const state = getState();
  assert.equal(state.enabled, false);
});

test('setState is atomic (tmp file used)', () => {
  const tmp = makeTempHome();
  const { getState, setState, STATE_PATH } = loadConfig(tmp);
  setState({ enabled: true });
  assert.equal(fs.existsSync(STATE_PATH + '.tmp'), false);
  assert.equal(getState().enabled, true);
});

test('getState handles corrupted file gracefully', () => {
  const tmp = makeTempHome();
  const { getState, DEFAULT_STATE, STATE_PATH } = loadConfig(tmp);
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, 'not json');
  const state = getState();
  assert.equal(state.enabled, DEFAULT_STATE.enabled);
});
