# FCO Analytics Dashboard

> **Sport-brand themed analytics dashboard** สำหรับติดตาม OVR Growth, Content Efficiency และ In-Game Behavior ของเกม FCO Football — เชื่อมต่อกับ Google Sheets แบบ Live ผ่าน Google Apps Script

![Dashboard Theme](https://img.shields.io/badge/Theme-LaLiga%20Sport%20Brand-E8472D?style=flat-square&logoColor=white)
![Data Source](https://img.shields.io/badge/Data-Google%20Sheets-34A853?style=flat-square&logo=google-sheets&logoColor=white)
![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-181717?style=flat-square&logo=github&logoColor=white)
![License](https://img.shields.io/badge/Access-SEA%20Org-6B2FD4?style=flat-square)

---

## 📁 ไฟล์ในโปรเจค

```
fco-dashboard/
├── fc26_dashboard.html        ← Dashboard หลัก (เปิดใน browser ได้เลย)
├── fc26_apps_script_v2.gs    ← Google Apps Script (ติดตั้งใน Google Sheet)
└── README.md                  ← คู่มือนี้
```

---

## 🚀 วิธีติดตั้ง (ครั้งแรก)

### Step 1 — ติดตั้ง Apps Script ใน Google Sheet

1. เปิด Google Sheet **`_FCO__DAU_Planning___Tracking.xlsx`**
2. ไปที่ **Extensions → Apps Script**
3. ลบโค้ดเดิมทั้งหมดใน `Code.gs`
4. วางโค้ดจากไฟล์ **`fc26_apps_script_v2.gs`** แทน
5. กด **Save** (Ctrl+S)

### Step 2 — ทดสอบ Script ก่อน Deploy

1. ใน Apps Script Editor เลือก function **`testOutput`**
2. กด ▶ **Run**
3. ตรวจสอบ **Execution log** — ควรเห็น JSON ข้อมูล OVR, Users, Behavior

```
=== META ===
{"updatedAt":"2026-04-xx","sheet":"Main Dashboard","nOVRActual":4,"lastMonth":"Apr-26"}
=== OVR Actual (Non-Pay) ===
[122, 122.7, 123.8, 124.2, null, null, ...]
```

### Step 3 — Deploy เป็น Web App

1. คลิก **Deploy → New Deployment**
2. ตั้งค่าดังนี้:

| Setting | ค่า |
|---|---|
| **Type** | Web App |
| **Execute as** | Me |
| **Who has access** | Anyone within Garena (SEA org) |

3. คลิก **Authorize access** → เลือก Garena account → Allow
4. คลิก **Deploy** → **Copy Deployment URL**

> ⚠️ URL จะมีรูปแบบ:
> `https://script.google.com/a/macros/garena.../exec`

### Step 4 — เปิด Dashboard

1. เปิดไฟล์ **`fc26_dashboard.html`** ใน browser
   - หรือใช้ GitHub Pages URL (ดู [Deploy บน GitHub Pages](#-deploy-บน-github-pages))
2. วาง **Deployment URL** ในช่อง input บน header
3. กด **CONNECT**
4. รอ 2-3 วินาที → สถานะเปลี่ยนเป็น 🔴 **LIVE**

---

## 📊 หน้า Dashboard

### Season Summary — [เดือนล่าสุด]

5 KPI Cards ที่อัปเดตตามเดือนจริงอัตโนมัติ:

| # | Card | ข้อมูลที่แสดง |
|---|---|---|
| 1 | **OVR Actual vs Forecast** | % เทียบ Forecast แยก 4 กลุ่ม (Non-Pay / Low / Mid / High-VIP) |
| 2 | **OVR Growth MoM** | OVR ที่เพิ่ม/ลด vs เดือนก่อน แยก 4 กลุ่ม |
| 3 | **NPS Score** | คะแนน NPS เดือนล่าสุด + เทียบเดือนก่อน |
| 4 | **Rewards Value % MoM** | % การเปลี่ยนแปลงมูลค่า Free Pass / Standard / Diamond |
| 5 | **Daily Play Mins** | เวลาเล่นเฉลี่ยต่อวัน + % เปลี่ยนแปลง |

> 💡 เมื่อใส่ค่า Actual ของเดือนใหม่ใน Sheet ครบ → ทุก card จะสลับเป็นเดือนใหม่อัตโนมัติเมื่อ refresh

---

### Charts (ส่วนล่าง)

| Section | Chart | ประเภท | คำอธิบาย |
|---|---|---|---|
| OVR Growth | OVR by Group | Line | Forecast (เส้นประ) vs Actual (เส้นทึบ) ทั้ง 4 กลุ่ม Jan–Dec |
| OVR Growth | Quantity Factor | Line | จำนวนนักเตะ OVR ที่เพิ่มได้ต่อเดือน Forecast vs Actual |
| OVR Growth | User Count | Stacked Bar | จำนวนผู้เล่นแต่ละกลุ่ม (Actual) |
| Rewards Value | Rewards by Type | Bar | มูลค่า Free Pass / Standard / Diamond แต่ละเดือน (หน่วย B) |
| In-Game Behavior | Daily Play Mins | Line | เวลาเล่นเฉลี่ยต่อวัน |
| In-Game Behavior | Daily Matches | Bar | จำนวนแมตช์ต่อวัน 3 โหมด (1v1 / Manager / Arcade) |
| In-Game Behavior | Matches per User | Line | ความถี่การเล่นต่อผู้เล่น |
| In-Game Behavior | Daily Active Users | Line | จำนวน Daily Users ใน 3 โหมด |
| OVR Gap | OVR Gap | Bar | ช่องว่าง OVR ระหว่าง Forecast กับ Actual |
| Schedule | Content Release | Table | กำหนดการปล่อย Content ทุกประเภท Jan–Dec |

---

## 🔄 Auto-Refresh

- Dashboard จะ **refresh ข้อมูลอัตโนมัติทุก 5 นาที** หลังจากกด CONNECT
- ไม่ต้องรีโหลด browser ด้วยตัวเอง
- ถ้าต้องการ refresh ด้วยมือ → กด **CONNECT** อีกครั้ง

---

## 🌐 Deploy บน GitHub Pages

1. Push ไฟล์ขึ้น GitHub repo
2. ไปที่ **Settings → Pages**
3. Source: **Deploy from branch → main**
4. รอ 2-3 นาที → ได้ URL:
   ```
   https://[username].github.io/fco-dashboard/fc26_dashboard.html
   ```
5. แชร์ link ให้ทีมใช้งานได้เลย

> ✅ GitHub Pages ใช้ HTTPS → JSONP ทำงานได้ปกติ ไม่มีปัญหา CORS

---

## ❓ Troubleshooting

### ERROR: Failed to fetch / TIMEOUT

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `TIMEOUT` | URL ผิด หรือไม่ได้ login | เปิด URL ตรงๆ ใน browser ก่อน |
| `cannot load` | ไม่ได้ login Garena Workspace | Login Garena Google account ใน browser |
| `SCRIPT ERROR` | Apps Script รัน error | ดู error message + รัน `testOutput()` ใน editor |
| `PARSE ERROR` | Response format ผิด | Re-deploy Apps Script เป็น New version |

### ทดสอบ URL ด้วย browser

เปิด URL ตรงๆ ในแท็บใหม่:

```
# ทดสอบ JSON
https://script.google.com/a/macros/garena.../exec

# ทดสอบ JSONP
https://script.google.com/a/macros/garena.../exec?callback=test
```

**ต้องเห็น JSON** ขึ้นมาในหน้า browser → ถึงจะ connect จาก Dashboard ได้

### อัปเดต Apps Script หลัง Sheet มีการเปลี่ยนโครงสร้าง

1. แก้ค่า `ROW.*` ใน `fc26_apps_script_v2.gs` ให้ตรงกับแถวใหม่
2. รัน `testOutput()` ตรวจสอบ
3. **Deploy → Edit → New version → Deploy**
   > ⚠️ ต้อง deploy เป็น **New version** ทุกครั้ง ไม่งั้นจะยังใช้โค้ดเดิม

---

## 🗺️ โครงสร้าง Google Sheet (Main Dashboard)

> Row map สำหรับ Apps Script — ถ้า Sheet มีการเพิ่ม/ลบแถว ต้องอัปเดตค่าเหล่านี้ใน `fc26_apps_script_v2.gs`

| ตัวแปร | แถวใน Sheet | ข้อมูล |
|---|---|---|
| `F_NONPAY` – `F_HIGHVIP` | 4–7 | Forecast OVR (Jan–Dec) |
| `FQF_NONPAY` – `FQF_HIGHVIP` | 9–12 | Forecast Quantity Factor |
| `A_NONPAY` – `A_HIGHVIP` | 15–18 | Actual OVR |
| `A_GAP` | 19 | OVR Gap |
| `AQF_NONPAY` – `AQF_HIGHVIP` | 21–24 | Actual Quantity Factor |
| `U_NONPAY` – `U_HIGHVIP` | 26–29 | User Count |
| `U_A30` / `U_PUR` | 30–31 | A30 / PUR |
| `NPS` | 35 | NPS Score |
| `CR_ACTIVENESS_OVR` | 40 | Content Release OVR (Free Pass) |
| `CR_SUPPORT_OVR` | 42 | Content Release OVR (Standard) |
| `CR_MAIN_OVR` | 44 | Content Release OVR (Diamond) |
| `RW_ACTIVENESS` – `RW_MAIN` | 47, 49, 51 | Rewards Value |
| `IG_PLAYMINS` | 57 | Daily Play Mins |
| `IG_1V1_*` | 59–61 | 1v1 Rank metrics |
| `IG_MAN_*` | 63–65 | Manager Rank metrics |
| `IG_ARC_*` | 67–69 | Arcade Mode metrics |

**Column:** ข้อมูลเริ่มที่ **Column E** (Jan-26) → **Column P** (Dec-26)

---

## 👥 Player Groups

| Group | คำอธิบาย | Monthly Top-up |
|---|---|---|
| **Non-Pay** | ผู้เล่นสายฟรี ไม่เติมเงิน | $0 |
| **Low** | ผู้เล่นเติมเงินน้อย | $1–$10 |
| **Mid** | ผู้เล่นเติมเงินปานกลาง | $11–$100 |
| **High-VIP** | ผู้เล่นเติมเงินสูง | >$100 |

---

## 📝 Glossary

| คำ | ความหมาย |
|---|---|
| **OVR** | Overall Rating — ค่าพลังรวมของทีม 11+7 นักเตะ |
| **QF** | Quantity Factor — จำนวนนักเตะที่สามารถ upgrade OVR ได้ในเดือนนั้น |
| **A30** | Active users ใน 30 วันที่ผ่านมา |
| **PUR** | Paying User Rate — สัดส่วนผู้เล่นที่เติมเงิน |
| **MoM** | Month-over-Month — เทียบกับเดือนก่อนหน้า |
| **NPS** | Net Promoter Score — คะแนนความพึงพอใจผู้เล่น |
| **Main Activeness** | คอนเทนต์กิจกรรมสายฟรี (Free Pass) |
| **Support Monetize** | คอนเทนต์สายเติมเงินระดับกลาง (Standard Pass) |
| **Main Monetize** | คอนเทนต์สายเติมเงินสูงสุด (Diamond Pack) |

---

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | HTML5 + CSS3 + Vanilla JS |
| Charts | [Chart.js 4.4.1](https://www.chartjs.org/) |
| Fonts | [Anton](https://fonts.google.com/specimen/Anton) + [DM Sans](https://fonts.google.com/specimen/DM+Sans) (Google Fonts) |
| Data Layer | Google Apps Script (Web App) |
| Data Source | Google Sheets (Garena Workspace) |
| Auth Method | JSONP (bypasses CORS for org-restricted Sheets) |
| Hosting | GitHub Pages |

---

*FCO Analytics Dashboard — Built for SEA Game Operations Team*
