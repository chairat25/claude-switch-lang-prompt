# lang-switch

Claude Code plugin — พิมพ์ไทย → Claude คิดอังกฤษ → ตอบไทยกระชับ

ประหยัด output token ~40-70% เหมาะสำหรับผู้ใช้ที่สื่อสารกับ Claude ด้วยภาษาไทย

---

## วิธีติดตั้ง

```bash
# clone หรือ copy โปรเจคนี้ไปไว้ที่ใดก็ได้
# จากนั้น install เป็น local plugin

claude plugin install /path/to/claude-switch-lang-prompt
```

---

## วิธีใช้

### เปิด/ปิด

| คำสั่ง | ผล |
|--------|-----|
| `/lang-switch` | เปิด |
| `/lang-switch stop` | ปิด |
| `สลับภาษา` | เปิด (พิมพ์คำเดียว) |
| `หยุดสลับภาษา` | ปิด (พิมพ์คำเดียว) |

### พฤติกรรม

เมื่อเปิด และผู้ใช้พิมพ์ภาษาไทย:
- Claude รับ intent จากภาษาไทยอย่างครบถ้วน
- คิดและวางแผนภายในเป็นภาษาอังกฤษ
- ตอบกลับเป็นภาษาไทยกระชับ ตัดคำฟุ่มเฟือยออก

โค้ด / path / command / technical term → ยังเป็นอังกฤษเสมอ

---

## สถาปัตยกรรม

```
.claude-plugin/plugin.json      ← manifest
hooks/
  lang-switch-config.js         ← state helper (~/.lang-switch/state.json)
  lang-switch-session-start.js  ← SessionStart hook (inject instruction)
  lang-switch-prompt.js         ← UserPromptSubmit hook (Thai detection)
skills/lang-switch/SKILL.md     ← skill documentation
tests/
  test_config.js
  test_prompt_hook.js
```

---

## ทำไมไม่แปล input เป็นอังกฤษก่อนส่ง?

`UserPromptSubmit` hook เพิ่มได้แค่ `additionalContext` ไม่สามารถแทนที่ prompt ได้  
ถ้าใส่ EN translation ไปด้วย ทั้งไทยและอังกฤษถูกส่งไป = token เพิ่ม ~80% (แย่กว่าเดิม)  
รายละเอียดใน `docs/phase0/research-decision.md`

---

## Requirements

- Node.js >= 18
- Claude Code with plugin support
