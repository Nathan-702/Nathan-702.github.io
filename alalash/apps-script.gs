/**
 * alalash beauty 預約資料庫（Google Apps Script）
 * 使用方式：
 * 1. 建立一個新的 Google 試算表 → 上方選單「擴充功能」→「Apps Script」
 * 2. 把這整份程式碼貼上，取代原本的內容
 * 3. 把下一行的密碼改成你自己的管理員密碼（只有知道密碼的人能看預約紀錄、修改網站）
 * 4. 按「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *    執行身分：我　／　誰可以存取：所有人 → 部署 → 授權
 * 5. 複製「網頁應用程式網址」（/exec 結尾），貼到網站 config.js 的 api 欄位
 */
const ADMIN_PASSWORD = "請改成你的密碼";

const SHEET_BOOK = "預約紀錄";
const SHEET_CONTENT = "網站內容";
const SHEET_FILES = "檔案";   // Logo 與字型，切成多格存放
const COLS = [
  ["id","預約編號"],["created","建立時間"],["status","狀態"],["date","預約日期"],["time","預約時段"],
  ["services","服務項目"],["name","姓名"],["phone","電話"],["payment","付款方式"],["deposit","訂金"],
  ["last5","匯款後五碼"],["note","客人備註"],["adminNote","管理備註"],["agreed","同意預約須知"]
];
const STATUS = ["待確認","已確認","已完成","已取消"];
const TZ = "Asia/Taipei";

function doGet(e) {
  try {
    if (e && e.parameter && e.parameter.asset) return out({ ok: true, data: readAsset(e.parameter.asset) });
    const today = Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd");
    const taken = readBookings()
      .filter(b => b.status !== "已取消" && b.date >= today)
      .map(b => ({ date: b.date, time: b.time }));
    return out({ ok: true, content: readContent(), taken });
  } catch (err) { return out({ ok: false, error: String(err.message || err) }); }
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: "資料格式錯誤" }); }
  try {
    switch (b.action) {
      case "book": return out(book(b.data || {}));
      case "login": auth(b); return out({ ok: true });
      case "list": auth(b); return out({ ok: true, bookings: readBookings() });
      case "update": auth(b); updateBooking(b.id, b.patch || {}); return out({ ok: true });
      case "delete": auth(b); deleteBooking(b.id); return out({ ok: true });
      case "saveContent": auth(b); saveContent(b.content); return out({ ok: true });
      case "saveAsset": auth(b); saveAsset(b.name, b.data); return out({ ok: true });
      default: return out({ ok: false, error: "未知的操作" });
    }
  } catch (err) { return out({ ok: false, error: String(err.message || err) }); }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function auth(b) {
  if (ADMIN_PASSWORD === "請改成你的密碼") throw new Error("請先在 Apps Script 設定管理員密碼");
  if (String(b.password || "") !== ADMIN_PASSWORD) { Utilities.sleep(800); throw new Error("密碼錯誤"); }
}

function sheet(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (header) { sh.appendRow(header); sh.setFrozenRows(1); sh.getRange("1:1").setFontWeight("bold"); sh.getRange("A:Z").setNumberFormat("@"); }
  }
  return sh;
}
const bookSheet = () => sheet(SHEET_BOOK, COLS.map(c => c[1]));

// 防止試算表把文字當成公式
function clean(v, max) {
  let s = String(v == null ? "" : v).trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function readBookings() {
  const v = bookSheet().getDataRange().getDisplayValues();
  return v.slice(1).filter(r => r[0]).map(r => {
    const o = {}; COLS.forEach((c, i) => o[c[0]] = r[i] || ""); return o;
  });
}

function book(d) {
  const need = ["date","time","services","name","phone","last5","note"];
  if (d.agreed !== true) throw new Error("請先勾選同意預約須知");
  for (const k of need) if (!String(d[k] || "").trim()) throw new Error("資料不完整");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !/^\d{1,2}:\d{2}$/.test(d.time)) throw new Error("日期或時段格式錯誤");
  if (!/^\d{5}$/.test(String(d.last5))) throw new Error("匯款後五碼需為 5 位數字");
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const busy = readBookings().some(b => b.status !== "已取消" && b.date === d.date && b.time === d.time);
    const c = readContent() || {};
    const blocked = (c.booked && c.booked[d.date] || []).includes(d.time) || (c.closedDates || []).includes(d.date);
    if (busy || blocked) throw new Error("這個時段剛剛被預約了，請選其他時段");
    const id = "A" + Utilities.formatDate(new Date(), TZ, "yyMMddHHmmss") + Math.floor(Math.random() * 90 + 10);
    const row = {
      id, created: Utilities.formatDate(new Date(), TZ, "yyyy/MM/dd HH:mm:ss"), status: "待確認",
      date: d.date, time: d.time, services: clean(d.services, 300), name: clean(d.name, 60), phone: clean(d.phone, 30),
      payment: clean(d.payment || "銀行轉帳", 30), deposit: clean(d.deposit, 10), last5: clean(d.last5, 5),
      note: clean(d.note, 500), adminNote: "",
      agreed: "已同意（" + Utilities.formatDate(new Date(), TZ, "yyyy/MM/dd HH:mm") + "）"
    };
    const sh = bookSheet();
    const r = sh.getLastRow() + 1;
    sh.getRange(r, 1, 1, COLS.length).setNumberFormat("@").setValues([COLS.map(c => row[c[0]])]);
    return { ok: true, id };
  } finally { lock.releaseLock(); }
}

function findRow(id) {
  const ids = bookSheet().getRange("A:A").getDisplayValues();
  for (let i = 1; i < ids.length; i++) if (ids[i][0] === id) return i + 1;
  throw new Error("找不到這筆預約");
}
function updateBooking(id, patch) {
  const sh = bookSheet(), r = findRow(id);
  if (patch.status != null) {
    if (!STATUS.includes(patch.status)) throw new Error("狀態不正確");
    sh.getRange(r, 3).setValue(patch.status);
  }
  if (patch.adminNote != null) sh.getRange(r, 13).setValue(clean(patch.adminNote, 500));
}
function deleteBooking(id) { bookSheet().deleteRow(findRow(id)); }

function readContent() {
  const s = sheet(SHEET_CONTENT).getRange("A1").getValue();
  if (!s) return null;
  try { return JSON.parse(s); } catch (x) { return null; }
}
function saveContent(c) {
  const s = JSON.stringify(c || {});
  if (s.length > 45000) throw new Error("內容太長了");
  sheet(SHEET_CONTENT).getRange("A1").setNumberFormat("@").setValue(s);
}

// ===== Logo 與字型檔 =====
const CHUNK = 45000;
function assetName(n) { n = String(n || ""); if (!/^[a-z0-9_-]{1,40}$/i.test(n)) throw new Error("檔名不正確"); return n; }
function saveAsset(name, data) {
  name = assetName(name); data = String(data || "");
  if (data.length > 4000000) throw new Error("檔案太大了");
  const sh = sheet(SHEET_FILES, ["名稱","序號","內容"]);
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const v = sh.getDataRange().getValues();
    for (let i = v.length - 1; i >= 1; i--) if (v[i][0] === name) sh.deleteRow(i + 1);
    const rows = [];
    for (let i = 0, k = 0; i < data.length; i += CHUNK, k++) rows.push([name, k, "~" + data.slice(i, i + CHUNK)]);  // 開頭加 ~ 避免被當成公式
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 3).setNumberFormat("@").setValues(rows);
  } finally { lock.releaseLock(); }
}
function readAsset(name) {
  name = assetName(name);
  const sh = sheet(SHEET_FILES, ["名稱","序號","內容"]);
  return sh.getDataRange().getValues().slice(1).filter(r => r[0] === name)
    .sort((a, b) => Number(a[1]) - Number(b[1])).map(r => String(r[2]).replace(/^~/, "")).join("") || null;
}
