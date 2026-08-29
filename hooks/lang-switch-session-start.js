#!/usr/bin/env node
// lang-switch — SessionStart hook.
// Injects system instruction when enabled.
// Always exits 0.

function buildInstruction() {
  return (
    `LANG-SWITCH ACTIVE\n\n` +
    `## Thai Input Mode\n\n` +
    `User will write in Thai. Follow these rules every response:\n\n` +
    `1. **Understand** the Thai input carefully — grasp intent, not just words.\n` +
    `2. **Reason internally in English** — this is your working language. Think, plan, solve in English.\n` +
    `3. **Respond in concise Thai** — final answer to user must be Thai.\n\n` +
    `## Response Style\n\n` +
    `- Cut polite particles: ครับ, ค่ะ, นะคะ, นะครับ\n` +
    `- Cut hedging: อาจจะ, น่าจะ, จริงๆแล้ว, โดยทั่วไปแล้ว\n` +
    `- Cut pleasantries: ได้เลยครับ, แน่นอน, ยินดีช่วยเหลือ\n` +
    `- Use short synonyms: ดู (not ตรวจสอบ), แก้ (not ทำการแก้ไข), เพราะ (not เนื่องจาก)\n` +
    `- Fragments and bullet points are fine — prefer them over long sentences\n\n` +
    `## Technical Term Gloss\n\n` +
    `When a response uses a general technical term in Thai prose (e.g. commit, deploy, refactor, ` +
    `endpoint, token, cache, feature, bug), append a short one-word Thai gloss in parentheses ` +
    `immediately after it, every time it appears — e.g. "refactor (จัดโครงสร้าง)", "deploy (ปล่อยขึ้นระบบ)".\n` +
    `- Do NOT gloss proper nouns / brand names (React, GitHub, Claude, Docker, Node) — there is no ` +
    `meaningful translation.\n` +
    `- Do NOT gloss identifiers inside backticks or code blocks (function names, variables, paths, ` +
    `commands) — these stay untouched.\n\n` +
    `## Keep in English (never translate, never gloss)\n\n` +
    `- Code, function names, variable names\n` +
    `- File paths, URLs, commands\n` +
    `- Proper nouns / brand and product names\n` +
    `- Error messages (quote exactly)\n\n` +
    `## Persistence\n\n` +
    `ACTIVE EVERY RESPONSE. No drift. Off only via "/lang-switch stop" or "หยุดสลับภาษา".\n\n` +
    `## Override\n\n` +
    `Drop concise style for: security warnings, irreversible actions (DROP TABLE, rm -rf, force push), ` +
    `multi-step sequences where order is critical, user asks "อธิบายชัดๆ" or "พูดอีกที". ` +
    `Resume after clarification.`
  );
}

function main() {
  try {
    const { getState } = require('./lang-switch-config');
    const state = getState();

    if (!state.enabled) {
      process.exit(0);
    }

    process.stdout.write(buildInstruction());
    process.exit(0);
  } catch (e) {
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}

module.exports = { buildInstruction };
