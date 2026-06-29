#!/usr/bin/env node
// lang-switch — UserPromptSubmit hook.
// Reads stdin: { prompt, ... }
// If enabled and Thai chars detected: adds additionalContext reminder.
// Handles toggle commands: /lang-switch, หยุดสลับภาษา, etc.
// Always exits 0.

const { getState, setState, logError } = require('./lang-switch-config');

const THAI_RE = /[ก-๙]/;

// Code fences and slash commands should not be treated as Thai content
function stripCodeFences(text) {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
}

function parseTrigger(prompt) {
  const cleaned = stripCodeFences(prompt);
  const trimmed = cleaned.trim();

  // Slash commands
  const slashMatch = trimmed.match(/^\/lang-switch(?:\s+(\w+))?$/i);
  if (slashMatch) {
    const arg = (slashMatch[1] || '').toLowerCase();
    if (arg === 'stop' || arg === 'off') return { enabled: false };
    if (arg === 'on' || arg === '') return { enabled: true };
    return null;
  }

  // Thai keyword triggers — full line only
  if (trimmed === 'หยุดสลับภาษา') return { enabled: false };
  if (trimmed === 'สลับภาษา') return { enabled: true };

  return null;
}

function hasThai(prompt) {
  const cleaned = stripCodeFences(prompt);
  return THAI_RE.test(cleaned);
}

let input = '';
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input);
    const prompt = (data.prompt || '').toString();

    const trigger = parseTrigger(prompt);
    if (trigger) {
      const newState = setState(trigger);
      const msg = newState && newState.enabled
        ? 'LANG-SWITCH ON — Thai input mode active. Responding in concise Thai.'
        : 'LANG-SWITCH OFF — responding normally.';
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext: msg
        }
      }));
      process.exit(0);
    }

    const state = getState();
    if (state.enabled && hasThai(prompt)) {
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext:
            'LANG-SWITCH ACTIVE: User wrote in Thai. ' +
            'Reason in English internally. ' +
            'Respond in concise Thai. Keep code/paths/commands in English.'
        }
      }));
    }
  } catch (e) {
    logError(`prompt-hook: ${e.message}`);
  }
  process.exit(0);
});
