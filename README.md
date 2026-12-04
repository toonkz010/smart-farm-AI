# Smart Rice Farm — Web App & Vercel Satellite Backend

เว็บแอปผู้ช่วยชาวนาอัจฉริยะ (แผนที่ดาวเทียม ตีขอบแปลง วิเคราะห์ NDVI พยากรณ์อากาศ จัดการน้ำ/ปุ๋ย/pH/พ่นยา คู่มือปฏิทินข้าว และบัญชีต้นทุน-กำไร) พร้อม Serverless API สำหรับดึงข้อมูล Sentinel-2 / Landsat จาก Google Earth Engine บน Vercel

## โครงสร้างไฟล์

- `index.html` — หน้าหลักของเว็บแอป (รองรับ GitHub Pages และ PWA)
- `assets/app.css` — สไตล์และการออกแบบ UI (Light/Dark Mode)
- `assets/app.js` — โลจิกแอปทั้งหมด (Firebase Auth/Firestore, แผนที่ Leaflet, ตีขอบแปลง, พยากรณ์อากาศ, ดาวเทียม, บัญชี, สมุดภาพ)
- `manifest.json` & `icon.svg` — ไฟล์ PWA สำหรับติดตั้งลงหน้าจอมือถือ
- `api/satellite-surface.js` — Vercel Serverless Function เชื่อม Google Earth Engine และตรวจสอบ Firebase ID Token

## 1. Deploy Backend บน Vercel

1. Push โปรเจกต์ขึ้น GitHub repository
2. ใน Vercel เลือก **New Project** แล้ว import repository นี้
3. Deploy เพื่อให้ Vercel ติดตั้งแพ็กเกจจาก `package.json` และเปิดเส้นทาง `/api/satellite-surface`

## 2. ตั้งค่า Environment Variables ใน Vercel

ใน Vercel Project Settings → Environment Variables เพิ่มค่าต่อไปนี้ (ห้าม commit ไฟล์ JSON key ลง GitHub):

| Name | Value |
| --- | --- |
| `EARTH_ENGINE_PROJECT` | `ai-smart-farm-2c987` |
| `EARTH_ENGINE_SERVICE_ACCOUNT` | JSON ของ Earth Engine service account ทั้งก้อน |
| `FIREBASE_ADMIN_SERVICE_ACCOUNT` | JSON ของ Firebase Admin service account จากโปรเจกต์ `ai-smart-farm-2c987` |
| `ALLOWED_ORIGIN` | Origin ของเว็บ เช่น `https://your-name.github.io` (ใส่หลายค่าได้โดยคั่นด้วยเครื่องหมายจุลภาค `,`) |

## 3. รูปแบบ API `/api/satellite-surface`

- `GET /api/satellite-surface?latitude=...&longitude=...` (พร้อม Header `Authorization: Bearer <Firebase ID Token>`) — ดึงค่าเฉลี่ย NDVI และ Land Surface Temperature
- `POST /api/satellite-surface` Body `{ "idToken": "...", "latitude": ..., "longitude": ... }` — ดึงค่าเฉลี่ย NDVI และ LST
- `POST /api/satellite-surface` Body `{ "action": "ndviMap", "idToken": "...", "boundaryPoints": [...], "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD" }` — สร้างชั้นแผนที่ NDVI รายพิกเซลและสถิติรายโซนจาก Sentinel-2
- `POST /api/satellite-surface` Body `{ "action": "ndviSeries", "idToken": "...", "boundaryPoints": [...], "latitude": ..., "longitude": ..., "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD" }` — ดึงชุดข้อมูลกราฟแนวโน้มค่าเฉลี่ย NDVI ย้อนหลังตามเวลา (สูงสุด 180 วัน)

## 4. เชื่อมต่อหน้าเว็บกับ Vercel

แก้ไขค่า `satelliteSurfaceConfig.endpoint` ใน `assets/app.js` ให้ชี้ไปที่โดเมน Vercel ของคุณ:

```js
const satelliteSurfaceConfig = {
  endpoint: 'https://YOUR-VERCEL-PROJECT.vercel.app/api/satellite-surface',
  defaultSource: 'Sentinel-2 / Landsat'
};
```

## ข้อจำกัดและความปลอดภัย

- ฟังก์ชันจะตรวจสอบ `ALLOWED_ORIGIN` และ Firebase ID Token ก่อนใช้โควตา Earth Engine ทุกครั้ง
- ห้ามเปิดเผย service-account JSON ใน GitHub, โค้ดฝั่งหน้าเว็บ หรือภาพหน้าจอ
- `soilMoisture` คงเป็น `null` เนื่องจาก Sentinel-2 และ Landsat ไม่ได้วัดความชื้นดินในเขตรากโดยตรง
