# math

สื่อการสอนคณิตศาสตร์แบบโต้ตอบระดับประถม (interactive HTML ไฟล์เดียวจบ)
ภาษาไทยพร้อมศัพท์คณิตอังกฤษกำกับ อ้างอิง Cambridge Primary Maths + Common Core

## แผนงาน

- [แผนสร้างสื่อคณิตศาสตร์ ป.3 (Grade 3 / Cambridge Stage 3)](docs/plan-math-g3.md) — 12 ชิ้น 4 หน่วย ครอบคลุมทั้งปี

## โครงสร้าง

```
docs/     เอกสารแผนงาน
media/    สื่อแต่ละชิ้น (1 โฟลเดอร์ = 1 สื่อ = 1 ลิงก์ Cloudflare Pages)
```

แต่ละโฟลเดอร์ใน `media/` มี `index.html` (สื่อ), `test.js` (ตรวจตรรกะคณิตศาสตร์),
และ `deploy.txt` (คำสั่ง deploy สำเร็จรูป)
