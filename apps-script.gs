// ============================================================
// APPS-SCRIPT.GS – Backend för topplistan (Google Kalkylark)
//
// Den här filen körs INTE av GitHub. Den ska klistras in i Apps Script:
//   1. Öppna kalkylarket → Tillägg/Extensions → Apps Script
//   2. Ersätt koden med innehållet i den här filen och spara
//   3. Distribuera → Ny distribution → typ "Webbapp" med inställningarna:
//        Kör som:          Jag (ditt konto)
//        Vem har åtkomst:  Alla (Anyone)   <-- ska INTE vara "Alla inom skola.lund.se"
//                                              eller "Alla med Google-konto", annars
//                                              får eleverna 401/inloggningssida
//   4. Kopiera webbapp-URL:en (ska se ut som https://script.google.com/macros/s/.../exec,
//      utan "/a/macros/skola.lund.se/") och klistra in den som appsScriptUrl i installningar.js
//   5. Ändrar du koden senare: Distribuera → Hantera distributioner → Redigera →
//      Version: "Ny version" → Distribuera (URL:en är oförändrad)
//
// Resultaten sparas på fliken "Topplista" (skapas automatiskt).
// Kolumnen "Riktigt namn" ser bara du i kalkylarket – den skickas ALDRIG
// tillbaka till eleverna. Topplistan på sidan får bara kolumnen "Visningsnamn",
// som är djuret om eleven valt anonym.
// ============================================================

var SPREADSHEET_ID = "1rZZsDHA8axsQhNviKtdTb2mGO7HrL203Z8WfBcnPddg";
var SHEET_NAME = "Topplista";
var HEADERS = ["Datum", "Visningsnamn", "Riktigt namn", "Anonym", "Klass", "Nivå", "Procent", "E/C/A", "Sekunder"];

function getSheet_() {
  // openById fungerar även om scriptet inte är skapat inifrån kalkylarket
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Förhindrar att text som börjar med = + - @ tolkas som formel i kalkylarket
function safe_(v) {
  var s = String(v === undefined || v === null ? "" : v).slice(0, 60);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var level = d.level === "svar" ? "svar" : "enkel";
    var percent = Math.max(0, Math.min(100, Number(d.percent) || 0));
    var seconds = Math.max(0, Number(d.seconds) || 0);
    var anonymous = d.anonymous === true;
    var shownName = safe_(d.name);
    // Om eleven är anonym är "name" ett djur och "realName" det riktiga namnet.
    var realName = safe_(d.realName || d.name);

    getSheet_().appendRow([
      new Date(),
      shownName,
      realName,
      anonymous ? "Ja" : "Nej",
      safe_(d.klass),
      level,
      percent,
      safe_(d.ecaText),
      seconds
    ]);
    return json_({ status: "ok" });
  } catch (err) {
    return json_({ status: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var values = getSheet_().getDataRange().getValues();
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var r = values[i];
    // Medvetet bara publika fält – aldrig kolumnen "Riktigt namn" (r[2]).
    rows.push({
      date: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      name: String(r[1]),
      anonymous: r[3] === "Ja",
      klass: String(r[4]),
      level: String(r[5]),
      percent: Number(r[6]),
      ecaText: String(r[7]),
      seconds: Number(r[8])
    });
  }
  var payload = { status: "ok", rows: rows };
  var cb = e && e.parameter && e.parameter.callback;
  if (cb && /^[A-Za-z0-9_$.]+$/.test(cb)) {
    return ContentService.createTextOutput(cb + "(" + JSON.stringify(payload) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_(payload);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
