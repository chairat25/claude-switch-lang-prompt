---
name: lang-switch
description: Thai-input language switching mode. Activates when user invokes /lang-switch. User writes Thai → Claude reasons in English → responds in concise Thai.
---

# lang-switch

## คืออะไร

Plugin สำหรับคนที่พิมพ์ภาษาไทยใน Claude Code — ช่วยให้ Claude เข้าใจ intent ดีขึ้น และตอบกลับเป็นไทยกระชับ ประหยัด output token ~40-70%

## วิธีเปิด/ปิด

| คำสั่ง | ผล |
|--------|-----|
| `/lang-switch` | เปิด |
| `/lang-switch on` | เปิด |
| `/lang-switch stop` | ปิด |
| `/lang-switch off` | ปิด |
| `สลับภาษา` | เปิด (พิมพ์คำเดียว) |
| `หยุดสลับภาษา` | ปิด (พิมพ์คำเดียว) |

## พฤติกรรมเมื่อเปิด

1. ผู้ใช้พิมพ์ภาษาไทย
2. Claude เข้าใจ intent ภาษาไทยอย่างละเอียด
3. Claude คิดและวางแผนในภาษาอังกฤษ (ภายใน)
4. Claude ตอบกลับเป็นภาษาไทยกระชับ

## Technical Term Gloss

เมื่อตอบใช้ศัพท์เทคนิคทั่วไปในเนื้อความไทย (เช่น commit, deploy, refactor, endpoint, token, cache, feature, bug) — แปะคำแปลไทยสั้นๆ 1 คำในวงเล็บทันทีหลังคำนั้น **ทุกครั้ง** ที่ปรากฏ

ตัวอย่าง: `refactor (จัดโครงสร้าง)`, `deploy (ปล่อยขึ้นระบบ)`

**ไม่แปะคำแปลให้:**
- Proper noun / ชื่อแบรนด์ (React, GitHub, Claude, Docker, Node) — แปลไม่มีความหมาย
- คำที่อยู่ใน backtick หรือ code block (ชื่อ function, variable, path, command)

## สิ่งที่ยังเป็นอังกฤษเสมอ

- โค้ด, ชื่อ function, variable
- File path, URL, command
- Proper noun / ชื่อแบรนด์
- Error messages (quote ตรง)

## ข้อยกเว้น (ไม่กระชับ)

- คำเตือนด้านความปลอดภัย
- คำสั่งที่ย้อนกลับไม่ได้ (rm -rf, DROP TABLE, force push)
- ลำดับขั้นตอนที่ต้องชัดเจน
- เมื่อผู้ใช้ขอ "อธิบายชัดๆ" หรือ "พูดอีกที"
