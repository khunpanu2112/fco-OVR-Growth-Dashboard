/**
 * FCO Analytics Dashboard — Google Apps Script (v2 — verified against actual Sheet)
 * =====================================================================================
 * ตรวจสอบโครงสร้างจากไฟล์จริง _FCO__DAU_Planning___Tracking.xlsx แล้ว
 *
 * วิธีติดตั้ง:
 * 1. เปิด Google Sheet → Extensions → Apps Script
 * 2. วาง Code นี้ทั้งหมดแทน Code.gs เดิม
 * 3. บันทึก (Ctrl+S) → รัน testOutput() เพื่อตรวจสอบก่อน
 * 4. Deploy → New Deployment → Web App → Execute as: Me → Access: SEA org
 * 5. Copy URL → วางใน Dashboard
 * =====================================================================================
 *
 * COLUMN MAPPING (จาก Sheet จริง):
 *   Col A (idx 0) = merged section label
 *   Col B (idx 1) = section header (Forecast/Actual/Note ฯลฯ)
 *   Col C (idx 2) = sub-section (OVR Growth / Quantity Factor / User Count)
 *   Col D (idx 3) = group label (Non-Pay, Low, Mid, High-VIP)
 *   Col E (idx 4) = Jan-26  ← DATA START
 *   Col F (idx 5) = Feb-26
 *   Col G (idx 6) = Mar-26
 *   Col H (idx 7) = Apr-26
 *   Col I (idx 8) = May-26
 *   Col J (idx 9) = Jun-26
 *   Col K (idx 10) = Jul-26
 *   Col L (idx 11) = Aug-26
 *   Col M (idx 12) = Sep-26
 *   Col N (idx 13) = Oct-26
 *   Col O (idx 14) = Nov-26
 *   Col P (idx 15) = Dec-26
 */

// ── CONFIG ───────────────────────────────────────────────────────────────────
const SHEET_NAME = 'Main Dashboard';

const MONTHS_FULL = [
  'Jan-26','Feb-26','Mar-26','Apr-26',
  'May-26','Jun-26','Jul-26','Aug-26',
  'Sep-26','Oct-26','Nov-26','Dec-26'
];

// Col E = index 4 (0-based JS array slice)
const COL_E = 4;
const N_FULL = 12;   // Jan–Dec (12 months forecast/content)
const N_OVR  = 4;    // Jan–Apr (actual OVR data available)
const N_BEH  = 5;    // Jan–May (actual behavior data available)

// ── VERIFIED ROW MAP (1-indexed, matches actual Sheet) ────────────────────────
const ROW = {
  // ── Forecast OVR ──────────────────────────────────────────────────────────
  F_NONPAY    : 4,   // OVR Forecast · Non-Pay     (cols E–P)
  F_LOW       : 5,   // OVR Forecast · Low
  F_MID       : 6,   // OVR Forecast · Mid
  F_HIGHVIP   : 7,   // OVR Forecast · High-VIP

  // ── Forecast Quantity Factor ───────────────────────────────────────────────
  FQF_NONPAY  : 9,   // QF Forecast · Non-Pay      (cols E–P)
  FQF_LOW     : 10,
  FQF_MID     : 11,
  FQF_HIGHVIP : 12,

  // ── Actual OVR (Jan–Apr available) ────────────────────────────────────────
  A_NONPAY    : 15,  // OVR Actual · Non-Pay       (cols E–H)
  A_LOW       : 16,
  A_MID       : 17,
  A_HIGHVIP   : 18,
  A_GAP       : 19,  // Gap = Forecast OVR High-VIP − Actual Non-Pay

  // ── Actual Quantity Factor (Jan–Apr) ──────────────────────────────────────
  AQF_NONPAY  : 21,
  AQF_LOW     : 22,
  AQF_MID     : 23,
  AQF_HIGHVIP : 24,

  // ── Actual User Count (Jan–Apr) ───────────────────────────────────────────
  // ⚠️  v1 script had these as 27–32 — CORRECTED to 26–31
  U_NONPAY    : 26,
  U_LOW       : 27,
  U_MID       : 28,
  U_HIGHVIP   : 29,
  U_A30       : 30,
  U_PUR       : 31,  // stored as decimal (0.42 = 42%)

  // ── Notes / KPI rows ──────────────────────────────────────────────────────
  NOTE        : 32,  // Event notes (ICON Meet & Greet, LNY, 25UCL, Songkran…)
  AVF_OVR     : 33,  // Actual vs Forecast (Non-pay OVR ratio)
  AVF_QF      : 34,  // Actual vs Forecast (Non-pay QF ratio)
  NPS         : 35,  // NPS score

  // ── Content Release (full schedule, Jan–Dec) ──────────────────────────────
  CR_ACTIVENESS_TEXT : 39,  // Main Activeness content name
  CR_ACTIVENESS_OVR  : 40,  // Main Activeness OVR value only
  CR_SUPPORT_TEXT    : 41,  // Support Monetize content name
  CR_SUPPORT_OVR     : 42,
  CR_MAIN_TEXT       : 43,  // Main Monetize content name
  CR_MAIN_OVR        : 44,

  // ── Rewards Value (full schedule Jan–Dec) ─────────────────────────────────
  RW_ACTIVENESS : 47,  // Main Activeness (Free Pass)    raw IDR/THB values
  RW_DIFF_ACT   : 48,  // Diff row (% change vs prev month, in col F onward)
  RW_SUPPORT    : 49,  // Support Monetize (Standard Pass)
  RW_DIFF_SUP   : 50,
  RW_MAIN       : 51,  // Main Monetize (Diamond Pack)
  RW_DIFF_MAIN  : 52,

  // ── In-Game Behavior ──────────────────────────────────────────────────────
  // Jan–May data available (N_BEH = 5)
  IG_PLAYMINS   : 57,  // Overall · Daily play mins

  IG_1V1_MATCH  : 59,  // 1v1 Rank · Daily matches
  IG_1V1_USER   : 60,  //           · Daily users
  IG_1V1_MPU    : 61,  //           · Matches per user

  IG_MAN_MATCH  : 63,  // Manager Rank · Daily matches
  IG_MAN_USER   : 64,
  IG_MAN_MPU    : 65,

  IG_ARC_MATCH  : 67,  // Arcade Mode · Daily matches
  IG_ARC_USER   : 68,
  IG_ARC_MPU    : 69,
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN HANDLER
// ─────────────────────────────────────────────────────────────────────────────
function doGet(e) {
  const callback = e && e.parameter && e.parameter.callback;

  try {
    const payload = JSON.stringify(buildData());

    // JSONP mode (bypasses CORS — used by FCO dashboard)
    if (callback) {
      return ContentService
        .createTextOutput(callback + '(' + payload + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    // Regular JSON (for direct browser test)
    return ContentService
      .createTextOutput(payload)
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    const errJson = JSON.stringify({ error: err.message, stack: err.stack });
    if (callback) {
      return ContentService
        .createTextOutput(callback + '(' + errJson + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService
      .createTextOutput(errJson)
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD DATA
// ─────────────────────────────────────────────────────────────────────────────
function buildData() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet "' + SHEET_NAME + '" not found.');

  // Load all values once (avoids multiple API round-trips)
  const all = sheet.getDataRange().getValues();

  // ── Helper: get slice of one row ──────────────────────────────────────────
  // r      = 1-indexed row number
  // start  = 0-indexed column start (COL_E = 4 → column E)
  // n      = number of columns to return
  // nullify = if true, replace empty strings with null
  function r(rowNum, start, n, nullify) {
    const arr = all[rowNum - 1].slice(start, start + n);
    return arr.map(function(v) {
      if (v === '' || v === undefined) return null;
      if (typeof v === 'object' && v instanceof Date) return null; // date header cell
      const num = parseFloat(v);
      return isNaN(num) ? (nullify ? null : v) : num;
    });
  }

  // ── Helper: pad array with null to length total ───────────────────────────
  function pad(arr, total) {
    const out = arr.slice();
    while (out.length < total) out.push(null);
    return out;
  }

  // ── Helper: round to 2 decimal places ────────────────────────────────────
  function round2(arr) {
    return arr.map(function(v) { return v !== null ? Math.round(v * 100) / 100 : null; });
  }

  // ── Helper: divide large reward values to billions (÷ 1,000,000,000) ──────
  function toBillion(arr) {
    return arr.map(function(v) { return v !== null ? Math.round(v / 1e9 * 100) / 100 : null; });
  }

  // ── Helper: convert PUR decimal → percentage ─────────────────────────────
  function toPercent(arr) {
    return arr.map(function(v) { return v !== null ? Math.round(v * 10000) / 100 : null; }); // e.g. 0.4182 → 41.82
  }

  // ── Determine how many months are actually available (detect non-null) ─────
  function countActual(rowNum) {
    const arr = all[rowNum - 1].slice(COL_E, COL_E + N_FULL);
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (v !== null && v !== '' && !(v instanceof Date) && !isNaN(parseFloat(v))) count = i + 1;
    }
    return count;
  }

  const nOVR = countActual(ROW.A_NONPAY);   // actual months available for OVR
  const nBeh = countActual(ROW.IG_PLAYMINS); // actual months available for behavior

  // ── Build output object ───────────────────────────────────────────────────
  return {
    meta: {
      updatedAt : new Date().toISOString(),
      sheet     : SHEET_NAME,
      nOVRActual: nOVR,
      nBehActual: nBeh,
      lastMonth : MONTHS_FULL[Math.max(0, nOVR - 1)],  // เช่น "Apr-26"
    },

    months     : MONTHS_FULL.slice(0, nOVR),   // actual months label
    monthsFull : MONTHS_FULL,                   // full 12-month label
    monthsBeh  : MONTHS_FULL.slice(0, nBeh),    // behavior actual months

    // ── Forecast OVR (12 months, rounded) ──────────────────────────────────
    ovrForecast: {
      nonPay  : round2(r(ROW.F_NONPAY,  COL_E, N_FULL)),
      low     : round2(r(ROW.F_LOW,     COL_E, N_FULL)),
      mid     : round2(r(ROW.F_MID,     COL_E, N_FULL)),
      highVip : round2(r(ROW.F_HIGHVIP, COL_E, N_FULL)),
    },

    // ── Actual OVR (padded to 12 with nulls) ───────────────────────────────
    ovrActual: {
      nonPay  : pad(round2(r(ROW.A_NONPAY,  COL_E, nOVR)), N_FULL),
      low     : pad(round2(r(ROW.A_LOW,     COL_E, nOVR)), N_FULL),
      mid     : pad(round2(r(ROW.A_MID,     COL_E, nOVR)), N_FULL),
      highVip : pad(round2(r(ROW.A_HIGHVIP, COL_E, nOVR)), N_FULL),
    },

    // ── OVR Gap ─────────────────────────────────────────────────────────────
    ovrGap    : round2(r(ROW.A_GAP, COL_E, nOVR)),

    // ── Actual vs Forecast ratios (as %) ───────────────────────────────────
    avfOvr    : r(ROW.AVF_OVR, COL_E, nOVR).map(function(v){ return v !== null ? Math.round(v*100) : null; }),
    avfQf     : r(ROW.AVF_QF,  COL_E, nOVR).map(function(v){ return v !== null ? Math.round(v*100) : null; }),

    // ── NPS ─────────────────────────────────────────────────────────────────
    nps       : r(ROW.NPS, COL_E, N_FULL),

    // ── Forecast Quantity Factor ─────────────────────────────────────────────
    qfForecast: {
      nonPay  : round2(r(ROW.FQF_NONPAY,  COL_E, N_FULL)),
      low     : round2(r(ROW.FQF_LOW,     COL_E, N_FULL)),
      mid     : round2(r(ROW.FQF_MID,     COL_E, N_FULL)),
      highVip : round2(r(ROW.FQF_HIGHVIP, COL_E, N_FULL)),
    },

    // ── Actual Quantity Factor (padded to 12) ───────────────────────────────
    qf: {
      nonPay  : pad(round2(r(ROW.AQF_NONPAY,  COL_E, nOVR)), N_FULL),
      low     : pad(round2(r(ROW.AQF_LOW,     COL_E, nOVR)), N_FULL),
      mid     : pad(round2(r(ROW.AQF_MID,     COL_E, nOVR)), N_FULL),
      highVip : pad(round2(r(ROW.AQF_HIGHVIP, COL_E, nOVR)), N_FULL),
    },

    // ── User Count ───────────────────────────────────────────────────────────
    users: {
      nonPay  : r(ROW.U_NONPAY,  COL_E, nOVR),
      low     : r(ROW.U_LOW,     COL_E, nOVR),
      mid     : r(ROW.U_MID,     COL_E, nOVR),
      highVip : r(ROW.U_HIGHVIP, COL_E, nOVR),
      a30     : r(ROW.U_A30,     COL_E, nOVR),
      pur     : toPercent(r(ROW.U_PUR, COL_E, nOVR)),  // e.g. [41.82, 35.49, ...]
    },

    // ── Event Notes ─────────────────────────────────────────────────────────
    notes     : all[ROW.NOTE - 1].slice(COL_E, COL_E + nOVR).map(function(v){ return v || null; }),

    // ── Content Release (12 months full) ────────────────────────────────────
    // OVR numbers only (text descriptions excluded to keep payload light)
    contentRelease: {
      mainActivenessOvr : r(ROW.CR_ACTIVENESS_OVR, COL_E, N_FULL),
      supportMonetizeOvr: r(ROW.CR_SUPPORT_OVR,    COL_E, N_FULL),
      mainMonetizeOvr   : r(ROW.CR_MAIN_OVR,        COL_E, N_FULL),
      // Content names (for table display)
      mainActivenessText : all[ROW.CR_ACTIVENESS_TEXT - 1].slice(COL_E, COL_E + N_FULL).map(function(v){ return String(v||'').replace(/\n/g,' '); }),
      supportMonetizeText: all[ROW.CR_SUPPORT_TEXT - 1].slice(COL_E, COL_E + N_FULL).map(function(v){ return String(v||'').replace(/\n/g,' '); }),
      mainMonetizeText   : all[ROW.CR_MAIN_TEXT - 1].slice(COL_E, COL_E + N_FULL).map(function(v){ return String(v||'').replace(/\n/g,' '); }),
    },

    // ── Rewards Value (÷ 1B for display, 12 months) ─────────────────────────
    rewards: {
      activeness : toBillion(r(ROW.RW_ACTIVENESS, COL_E, N_FULL)),
      supportMon : toBillion(r(ROW.RW_SUPPORT,    COL_E, N_FULL)),
      mainMon    : toBillion(r(ROW.RW_MAIN,        COL_E, N_FULL)),
      // Diff (% MoM change, starts Feb = index 1)
      diffActiveness : r(ROW.RW_DIFF_ACT,  COL_E + 1, N_FULL - 1).map(function(v){ return v !== null ? Math.round(v*100) : null; }),
      diffSupport    : r(ROW.RW_DIFF_SUP,  COL_E + 1, N_FULL - 1).map(function(v){ return v !== null ? Math.round(v*100) : null; }),
      diffMain       : r(ROW.RW_DIFF_MAIN, COL_E + 1, N_FULL - 1).map(function(v){ return v !== null ? Math.round(v*100) : null; }),
    },

    // ── In-Game Behavior ────────────────────────────────────────────────────
    behavior: {
      playMins : round2(r(ROW.IG_PLAYMINS, COL_E, nBeh)),
      rank1v1: {
        matches : round2(r(ROW.IG_1V1_MATCH, COL_E, nBeh)),
        users   : round2(r(ROW.IG_1V1_USER,  COL_E, nBeh)),
        mpu     : round2(r(ROW.IG_1V1_MPU,   COL_E, nBeh)),
      },
      manRank: {
        matches : round2(r(ROW.IG_MAN_MATCH, COL_E, nBeh)),
        users   : round2(r(ROW.IG_MAN_USER,  COL_E, nBeh)),
        mpu     : round2(r(ROW.IG_MAN_MPU,   COL_E, nBeh)),
      },
      arcade: {
        matches : round2(r(ROW.IG_ARC_MATCH, COL_E, nBeh)),
        users   : round2(r(ROW.IG_ARC_USER,  COL_E, nBeh)),
        mpu     : round2(r(ROW.IG_ARC_MPU,   COL_E, nBeh)),
      },
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// TEST — รัน function นี้ใน Apps Script Editor ก่อน Deploy
// ─────────────────────────────────────────────────────────────────────────────
function testOutput() {
  const data = buildData();
  Logger.log('=== META ===');
  Logger.log(JSON.stringify(data.meta));
  Logger.log('=== OVR Actual (Non-Pay) ===');
  Logger.log(JSON.stringify(data.ovrActual.nonPay));
  Logger.log('=== OVR Forecast (Non-Pay) ===');
  Logger.log(JSON.stringify(data.ovrForecast.nonPay));
  Logger.log('=== Users A30 ===');
  Logger.log(JSON.stringify(data.users.a30));
  Logger.log('=== Users PUR (%) ===');
  Logger.log(JSON.stringify(data.users.pur));
  Logger.log('=== Rewards Activeness (B) ===');
  Logger.log(JSON.stringify(data.rewards.activeness));
  Logger.log('=== Behavior Play Mins ===');
  Logger.log(JSON.stringify(data.behavior.playMins));
  Logger.log('=== Content Release Main Activeness OVR ===');
  Logger.log(JSON.stringify(data.contentRelease.mainActivenessOvr));
}
