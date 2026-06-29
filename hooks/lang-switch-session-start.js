#!/usr/bin/env node
// lang-switch — SessionStart hook.
// Injects system instruction when enabled.
// Always exits 0.

try {
  const { getState } = require('./lang-switch-config');
  const state = getState();

  if (!state.enabled) {
    process.exit(0);
  }

  const instruction =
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
    `## Keep in English (never translate)\n\n` +
    `- Code, function names, variable names\n` +
    `- File paths, URLs, commands\n` +
    `- Technical terms without a standard Thai equivalent\n` +
    `- Error messages (quote exactly)\n\n` +
    `## Persistence\n\n` +
    `ACTIVE EVERY RESPONSE. No drift. Off only via "/lang-switch stop" or "หยุดสลับภาษา".\n\n` +
    `## Override\n\n` +
    `Drop concise style for: security warnings, irreversible actions (DROP TABLE, rm -rf, force push), ` +
    `multi-step sequences where order is critical, user asks "อธิบายชัดๆ" or "พูดอีกที". ` +
    `Resume after clarification.`;

  process.stdout.write(instruction);
  process.exit(0);
} catch (e) {
  process.exit(0);
}
