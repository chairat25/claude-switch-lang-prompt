# Implementation Plan — claude-switch-lang-prompt

ปลั๊กอินช่วย **คุณภาพการตอบ + ประหยัด output token** สำหรับ Claude:
ผู้ใช้พิมพ์ไทย → instruction ช่วยให้ AI เข้าใจ intent ดีขึ้น → AI ตอบกลับเป็นไทยกระชับ

> **Phase 0 Discovery (2026-06-29):** `UserPromptSubmit` hook ไม่สามารถ replace prompt ได้  
> เพิ่มแค่ `additionalContext` ซึ่งถ้าใส่ EN translation ไป จะ **เพิ่ม** token ~80% (ไม่ประหยัด)  
> Architecture ปรับเป็น **Instruction-only + Output Compression** แทน  
> รายละเอียดใน `docs/phase0/research-decision.md`

---

## 🎯 หลักการหลัก (Core Principles)

1. **คุณภาพการตอบดีขึ้น** — Claude เข้าใจ intent ภาษาไทยผ่าน instruction ที่ดี
2. **ประหยัด output token** — ตอบกลับเป็นไทยกระชับ ตัดคำฟุ่มเฟือยออก (~40-70%)
3. **ใช้ได้ทุก device / ทุก system** — plugin-only, ไม่ผูกกับ OS ใด
4. **ผู้ใช้คุยไทยตลอด** — input ไทย, output ไทยกระชับ; EN เกิดขึ้นใน reasoning เท่านั้น
5. **โปร่งใส / ปิดเปิดได้** — toggle on/off ได้ตลอด

---

## Phase 0 — Research & Decision ✅ COMPLETE (2026-06-29)

**เป้าหมาย:** เลือกวิธี intercept ที่เหมาะ และวัดผลประหยัด token จริง

- [x] ศึกษากลไก `UserPromptSubmit` hook — รับ prompt แต่ **replace ไม่ได้** ทำได้แค่ `additionalContext`
- [x] เทียบ 3 แนวทาง:
  - ❌ **A) Hook + additionalContext** — เพิ่ม token ~80% (ไทย + EN ส่งไปทั้งคู่)
  - ✅ **B) Instruction-only** — ไม่เพิ่ม input token, ประหยัด output ~40-70%
  - ⚠️ **C) Shell Proxy** — ประหยัด input ~50% แต่ซับซ้อนมาก (Phase 4+)
- [x] วัด baseline: ไทย vs อังกฤษ ต่างกัน ~40-56% ต่อ prompt
- [x] ตัดสิน: ใช้ **Approach B** เป็นหลัก

**Output:** `docs/phase0/research-decision.md` — สรุปครบ พร้อมเดิน Phase 1

---

## Phase 1 — MVP: Instruction + Output Compression

**เป้าหมาย:** ใช้ instruction ให้ Claude เข้าใจไทยได้ดีขึ้น + ตอบกระชับ

- [ ] สร้าง plugin structure (`plugin.json`, `hooks/`, `skills/`)
- [ ] `SessionStart` hook ฉีก system instruction:
  - "User writes Thai → understand intent carefully → reason in English → respond in concise Thai"
  - ตัดคำสุภาพ/คำเชื่อมที่ไม่จำเป็น (pordee-style)
- [ ] `UserPromptSubmit` hook ตรวจ Thai chars:
  - ถ้ามีไทย: เพิ่ม `additionalContext` = "Respond in concise Thai. Reason in English."
  - ถ้าเป็น EN/code: ปล่อยผ่านเลย
- [ ] จัดการ edge case: code block, `/command`, path, ชื่อเฉพาะ — ไม่แตะ

**Output:** plugin ทำงานได้ ตอบไทยกระชับขึ้น วัดผลเทียบ baseline

---

## Phase 2 — Output ภาษาไทย (ขาออก)

**เป้าหมาย:** ผู้ใช้เห็นคำตอบเป็นไทยเสมอ แม้ภายในคุยอังกฤษ

- [ ] กำหนด instruction ให้โมเดล: "reasoning/ภายใน = อังกฤษ, คำตอบที่แสดง = ไทย"
- [ ] รักษา code block / คำสั่ง / ชื่อ technical ไว้เป็นต้นฉบับ (ไม่แปลมั่ว)
- [ ] ทดสอบความเป็นธรรมชาติของไทยที่ตอบกลับ (ไม่ใช่ไทยแปลแข็ง)
- [ ] รองรับกรณีผู้ใช้ขอให้ตอบอังกฤษเฉพาะครั้ง

**Output:** บทสนทนา ผู้ใช้↔ไทย, ภายใน↔อังกฤษ ลื่นไหล

---

## Phase 3 — Toggle & Config (ควบคุม / ตั้งค่า)

**เป้าหมาย:** เปิด/ปิด และปรับพฤติกรรมได้

- [ ] คำสั่ง toggle เปิด/ปิดปลั๊กอินกลางบทสนทนา
- [ ] config: ภาษาเป้าหมาย input (default en), ภาษา output (default th)
- [ ] โหมด "สรุปกระชับ" vs "แปลตรง"
- [ ] รายงานประมาณ token ที่ประหยัดได้ (optional)

**Output:** ผู้ใช้ปรับแต่งได้ตามชอบ

---

## Phase 4 — Cross-platform & Packaging (ใช้ได้ทุกที่)

**เป้าหมาย:** ติดตั้งง่าย ใช้ได้ทุก device/system

- [ ] แพ็กเป็น Claude plugin / skill ที่ติดตั้งได้มาตรฐาน
- [ ] ทดสอบบนหลาย OS (mac/win/linux) และหลาย client (CLI/desktop)
- [ ] เขียน README วิธีติดตั้ง + ตัวอย่างใช้งาน
- [ ] กำหนดให้ไม่พึ่ง dependency เฉพาะ OS

**Output:** ติดตั้งครั้งเดียว ใช้ได้ทุกเครื่อง

---

## Phase 5 — Quality & Measurement (วัดผล / ปรับปรุง)

**เป้าหมาย:** พิสูจน์ว่าประหยัด token จริง และคุณภาพคำตอบดีขึ้น

- [ ] เก็บสถิติ token ก่อน/หลังใช้ปลั๊กอิน
- [ ] ทดสอบชุด prompt ไทยจริง วัดว่าคำตอบ "ตรงเจตนา" ขึ้นไหม
- [ ] เก็บเคสที่แปลผิดเจตนา → ปรับ prompt แปลง
- [ ] เขียน test ครอบ edge cases (โค้ดปน, ภาษาผสม, คำสั่ง)

**Output:** ตัวเลขยืนยันประหยัด token + คุณภาพคำตอบ

---

## ⚠️ ความเสี่ยง / ข้อควรระวัง

- การแปลง "สรุปเจตนา" อาจ **ตกหล่นรายละเอียด** → ต้องมีโหมดแปลตรงสำรอง
- output ของ assistant แก้ทีหลังยาก → ควบคุมที่ instruction ตอนสร้าง ไม่ใช่ post-process
- โค้ด/ชื่อเฉพาะ/path ต้องไม่ถูกแปล
- ถ้าใช้ LLM แปลในฮุก จะมีต้นทุน token เพิ่มขาแปล → ต้องชั่งกับที่ประหยัดได้
