#!/usr/bin/env node
// lang-switch — shared state helper.
// State file: ~/.lang-switch/state.json
// LANG_SWITCH_HOME env var for test isolation.

const fs = require('fs');
const path = require('path');
const os = require('os');

const HOME_DIR = process.env.LANG_SWITCH_HOME || path.join(os.homedir(), '.lang-switch');
const STATE_PATH = path.join(HOME_DIR, 'state.json');
const ERROR_LOG_PATH = path.join(HOME_DIR, 'error.log');

const DEFAULT_STATE = Object.freeze({
  enabled: false,
  version: 1
});

function logError(msg) {
  try {
    fs.mkdirSync(HOME_DIR, { recursive: true });
    fs.appendFileSync(ERROR_LOG_PATH, `[${new Date().toISOString()}] ${msg}\n`);
  } catch (e) {
    // best-effort
  }
}

function getState() {
  try {
    if (!fs.existsSync(STATE_PATH)) return { ...DEFAULT_STATE };
    const raw = fs.readFileSync(STATE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_STATE.enabled,
      version: typeof parsed.version === 'number' ? parsed.version : DEFAULT_STATE.version,
      lastChanged: parsed.lastChanged || undefined
    };
  } catch (e) {
    logError(`getState: ${e.message}`);
    return { ...DEFAULT_STATE };
  }
}

function setState(patch) {
  try {
    fs.mkdirSync(HOME_DIR, { recursive: true });
    const current = getState();
    const merged = { ...current, ...patch, version: 1, lastChanged: new Date().toISOString() };
    const tmpPath = STATE_PATH + '.tmp';
    fs.writeFileSync(tmpPath, JSON.stringify(merged, null, 2));
    fs.renameSync(tmpPath, STATE_PATH);
    return merged;
  } catch (e) {
    logError(`setState: ${e.message}`);
    return null;
  }
}

module.exports = { STATE_PATH, ERROR_LOG_PATH, DEFAULT_STATE, getState, setState, logError };
