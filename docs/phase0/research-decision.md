# Phase 0 — Research & Decision Record

**Date:** 2026-06-29  
**Status:** Complete

---

## สิ่งที่ศึกษา

### 1. กลไก UserPromptSubmit hook

| ด้าน | ผล |
|------|-----|
| ทำงานอย่างไร | รับ stdin JSON `{ prompt, transcript_path, ... }` ทุกครั้งที่ user กด Enter |
| Output ที่รองรับ | `hookSpecificOutput.additionalContext` — ฉีด text เข้า system context |
| Output อื่น | `hookSpecificOutput.sessionTitle` — ตั้งชื่อ session |
| **สิ่งที่ทำไม่ได้** | **แก้ไข / แทนที่ตัว prompt ของ user ไม่ได้** |
| Exit code | ต้อง exit 0 เสมอ เพื่อไม่บล็อก prompt |

**Reference implementation:** pordee plugin (`~/.claude/plugins/cache/pordee/pordee/`) — ใช้ `additionalContext` ฉีด instruction ให้ตอบไทยกระชับ

---

### 2. การวัด Token: ไทย vs อังกฤษ

| Prompt | ไทย (tokens est.) | อังกฤษ (tokens est.) | ประหยัด |
|--------|-------------------|----------------------|---------|
| เขียน function sort array | 34 | 15 | **~56%** |
| อธิบาย React re-render | 29 | 17 | **~41%** |
| เพิ่ม OAuth2 endpoint NestJS | 35 | 16 | **~54%** |

ข้อสรุป: ภาษาอังกฤษใช้ token น้อยกว่าไทย **~40–56%** เฉพาะ prompt เดียวกัน

---

### 3. ผลกระทบถ้าใช้ additionalContext (แนวทาง A)

| สถานการณ์ | Tokens |
|-----------|--------|
| ไทย prompt อย่างเดียว | 35 |
| อังกฤษ prompt อย่างเดียว (ideal) | 16 |
| ไทย prompt + additionalContext (EN) | **63** ← **แย่กว่าเดิม 80%** |

**ปัญหาหลัก:** hook เพิ่ม context ได้เท่านั้น ไม่สามารถ replace ตัว prompt  
ดังนั้น ถ้าเพิ่ม EN translation เป็น additionalContext ทั้งไทยและอังกฤษยังถูกส่งไป = tokens เพิ่มขึ้น ไม่ประหยัด

---

## เปรียบเทียบแนวทาง

### Approach A — Hook + additionalContext (English translation)

```
User พิมพ์ไทย → hook แปล EN → ส่งเป็น additionalContext → Claude เห็นทั้งไทย + EN
```

**ข้อดี:**
- Automate ได้, ไม่ต้องพิมพ์อังกฤษเอง
- Claude อาจเข้าใจ intent ดีขึ้น (เห็น EN ที่กระชับ)

**ข้อเสีย:**
- Input tokens เพิ่มขึ้น **~80%** (ไทย + EN context ส่งไปทั้งคู่)
- ต้องเรียก LLM แปลในฮุก = latency + token cost เพิ่ม
- ไม่ประหยัดอย่างที่ตั้งใจ

**ประหยัด token จริง:** ❌ ไม่ประหยัด (แย่กว่าเดิม)

---

### Approach B — Instruction-only (Skill / System instruction)

```
SessionStart hook ฉีด system instruction:
"When user writes Thai, understand intent, reason in English internally, respond in Thai"
```

**ข้อดี:**
- ไม่ใช้ LLM เพิ่ม ไม่มี latency
- ไม่เพิ่ม input tokens
- Claude reasoning เป็นอังกฤษ (ประหยัด internal compute)
- ปรับ response style ได้ (กระชับ ตรงประเด็น)
- คล้าย pordee — พิสูจน์แล้วว่าใช้งานได้จริง

**ข้อเสีย:**
- ไม่ได้ประหยัด input token จริง (ไทยยังถูกส่งไปเหมือนเดิม)
- ผลขึ้นกับว่าโมเดลทำตาม instruction ได้ดีแค่ไหน

**ประหยัด token จริง:** ✅ บน OUTPUT side (ตอบกระชับขึ้น), ❌ INPUT side ไม่เปลี่ยน

---

### Approach C — Shell Proxy (Pre-processor)

```
ผู้ใช้พิมพ์ไทย → wrapper script แปล EN → ส่ง EN เข้า Claude Code stdin แทน
```

**ข้อดี:**
- ประหยัด input token จริง ~50%
- Thai prompt ไม่ถูกส่งเลย มีแต่ EN

**ข้อเสีย:**
- ต้องเปลี่ยน launch method (ไม่ใช่แค่ plugin/hook)
- ซับซ้อน ต้อง intercept stdin ของ claude CLI
- Cross-platform ยาก
- Out of scope สำหรับ plugin approach

**ประหยัด token จริง:** ✅✅ INPUT + OUTPUT แต่ implementation ซับซ้อนมาก

---

## ผลการตัดสินใจ (Decision)

### Architecture ที่เลือก: **Approach B (Instruction-only) + Output Compression**

**เหตุผล:**
1. Hook `UserPromptSubmit` ไม่สามารถ replace prompt ได้จริง — Approach A ทำให้ token แย่กว่าเดิม
2. Approach B ทำงานได้ทันที ไม่ต้อง external API call ไม่เพิ่ม latency
3. คุณค่าหลักของ project นี้ควรเป็น **คุณภาพการตอบดีขึ้น** ไม่ใช่แค่ประหยัด input token
4. ถ้ารวม output compression (pordee-style) เข้าไปด้วย จะประหยัด output tokens ได้จริง ~40-70%

### กลไกที่จะ implement:

```
SessionStart hook:
→ ฉีด system instruction: 
   "User จะพิมพ์ไทย ให้เข้าใจ intent ดี ๆ แต่ตอบกลับเป็นไทยกระชับ ตัดคำสุภาพ/คำเชื่อมที่ไม่จำเป็นออก"

UserPromptSubmit hook:
→ ตรวจว่ามีอักขระไทยไหม
→ ถ้ามี: ฉีด additionalContext ว่า "Reply in concise Thai. Reason internally in English."
→ ไม่แก้ prompt — แค่เพิ่ม instruction

(Future) Approach C:
→ Shell wrapper script สำหรับคนที่อยากประหยัด input token จริง ๆ (Phase 4+)
```

---

## แก้ไข Plan

**Phase 1 เดิม (แปลง input Thai→EN):** ❌ ทำไม่ได้ผ่าน hook เท่านั้น — token เพิ่มขึ้น

**Phase 1 ใหม่:** ✅ System instruction + UserPromptSubmit additionalContext (instruction-only)
- ตรวจ Thai characters ใน prompt
- ฉีก context: "Understand Thai intent → reason EN → respond Thai concise"
- วัด output token reduction

**Phase 4 (Shell Proxy):** เพิ่ม optional mode สำหรับคนต้องการประหยัด input token จริง

---

## Baseline Token Numbers (สรุป)

| Metric | ค่า |
|--------|-----|
| Thai vs English input savings | ~40–56% ถ้า replace ได้ |
| Approach A (additionalContext) | **แย่กว่า ~80%** |
| Approach B output compression | ~40–70% บน output side |
| Approach C (proxy) input savings | ~50% แต่ซับซ้อนมาก |
