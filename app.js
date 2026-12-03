
    (function() {
'use strict';

// ============================================================
// 0. GOOGLE KALKYLARK-KOPPLING (STYR INSTÄLLNINGAR FRÅN START)
// ============================================================
const GOOGLE_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/1rZZsDHA8axsQhNviKtdTb2mGO7HrL203Z8WfBcnPddg/export?format=csv&gid=204824830";

const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/a/macros/skola.lund.se/s/AKfycbylVW_JrXN6x3G0uOpvKG7D9Se2H1zj7k8ZZCbMteMfNvSvpQKsTl2AqWGbGjXpMg4/exec";

// ============================================================
// 1. KONSTANTER & KONFIGURATION
// ============================================================
const ADMIN_PASSWORD = "newton";
const STORAGE_CONFIG_KEY = "fysik1a_admin_config_v5";
const STORAGE_LB_KEY = "fysik1a_leaderboard_v4";

const ALL_AREAS = [
    "Rörelse & Krafter",
    "Energi, Arbete & Effekt",
    "Värme & Termodynamik",
    "Tryck & Arkimedes princip",
    "Impuls & Gravitation"
];

const DEFAULT_CONFIG = {
    "title": "Fysik 1a – Provutmaningen",
    "welcomeMessage": "",
    "countEnkel": 10,
    "countSvar": 10,
    "profileEnkel": "ec_default",
    "profileSvar": "ca_default",
    "exactRatio": 20,
    "activeAreas": [
"Rörelse & Krafter",
"Energi, Arbete & Effekt",
"Värme & Termodynamik",
"Tryck & Arkimedes princip",
"Impuls & Gravitation"
    ],
    "timeLimit": 0,
    "tolerance": 0.02,
    "showConstants": true,
    "showLeaderboard": true,
    "showSourceTag": true,
    "sheetCsvUrl": "https://docs.google.com/spreadsheets/d/1rZZsDHA8axsQhNviKtdTb2mGO7HrL203Z8WfBcnPddg/export?format=csv&gid=204824830",
    "appsScriptUrl": "https://script.google.com/a/macros/skola.lund.se/s/AKfycbylVW_JrXN6x3G0uOpvKG7D9Se2H1zj7k8ZZCbMteMfNvSvpQKsTl2AqWGbGjXpMg4/exec"
};

let config = loadLocalConfig();
let activeLbTab = "enkel";
let quizState = null;
let timerInterval = null;
let remoteLeaderboard = [];

// ============================================================
// 2. HJÄLPFUNKTIONER FÖR TAL, VÄRDESIFFROR & PARSNING
// ============================================================
function esc(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function roundToSigFigs(num, sigFigs) {
    if (!Number.isFinite(num) || num === 0) return 0;
    const n = Math.max(1, Math.min(8, Math.round(sigFigs)));
    const mult = Math.pow(10, n - 1 - Math.floor(Math.log10(Math.abs(num))));
    return Math.round(num * mult) / mult;
}

function formatSvNumber(num, sigFigs) {
    if (!Number.isFinite(num)) return "–";
    const rounded = sigFigs ? roundToSigFigs(num, sigFigs) : num;
    if (rounded === 0) return "0";
    const absVal = Math.abs(rounded);
    if (absVal >= 1e5 || absVal < 1e-3) {
        const exp = Math.floor(Math.log10(absVal));
        const mantissa = rounded / Math.pow(10, exp);
        const mantStr = sigFigs ? mantissa.toPrecision(sigFigs) : String(Number(mantissa.toFixed(3)));
        return `${mantStr.replace('.', ',')} · 10^${exp}`;
    }
    if (sigFigs) {
        const s = rounded.toPrecision(sigFigs);
        const plain = Number(s).toString();
        return plain.replace('.', ',');
    }
    return String(rounded).replace('.', ',');
}

function parseStudentNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    let s = String(raw).trim().toLowerCase();
    if (!s) return NaN;
    s = s.replace(/\s+/g, '');
    s = s.replace(/,/g, '.');
    s = s.replace(/[·*×]10\^?\(?([+-]?\d+)\)?/g, 'e$1');
    const val = Number(s);
    return Number.isFinite(val) ? val : NaN;
}

function evaluatePartAnswer(studentRaw, exactAnswer, sigFigs, tolerance) {
    const studentVal = parseStudentNumber(studentRaw);
    const targetRounded = roundToSigFigs(exactAnswer, sigFigs);
    if (!Number.isFinite(studentVal)) {
        return { isCorrect: false, studentVal: NaN, targetRounded, almostSigFig: false };
    }
    if (targetRounded === 0) {
        return {
            isCorrect: Math.abs(studentVal) <= 1e-9,
            studentVal,
            targetRounded,
            almostSigFig: false
        };
    }
    const studentRounded = roundToSigFigs(studentVal, sigFigs);
    const relDiff = Math.abs(studentVal - targetRounded) / Math.abs(targetRounded);
    const isExactSigMatch = studentRounded === targetRounded && relDiff <= Math.max(tolerance, 0.05);
    const isWithinTol = relDiff <= tolerance;
    const isCorrect = isExactSigMatch || isWithinTol;

    const rawDiff = Math.abs(studentVal - exactAnswer) / Math.abs(exactAnswer || 1);
    const almostSigFig = !isCorrect && rawDiff <= 0.03;

    return { isCorrect, studentVal, targetRounded, almostSigFig };
}

function normalizeSheetCsvUrl(url) {
    const u = String(url || "").trim();
    if (!u) return "";
    const idMatch = u.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (idMatch) {
        const docId = idMatch[1];
        const gidMatch = u.match(/[?&#]gid=(\d+)/);
        const gid = gidMatch ? gidMatch[1] : "0";
        return `https://docs.google.com/spreadsheets/d/${docId}/export?format=csv&gid=${gid}`;
    }
    return u;
}

function sanitizeConfig(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const c = { ...DEFAULT_CONFIG, ...src };
    c.title = String(c.title || DEFAULT_CONFIG.title).trim();
    c.welcomeMessage = String(c.welcomeMessage || "").trim();
    c.countEnkel = Math.max(1, Math.min(15, Number(c.countEnkel) || 5));
    c.countSvar = Math.max(1, Math.min(15, Number(c.countSvar) || 5));
    c.profileEnkel = ["e_only", "ec_default", "ca_default", "a_focus", "all"].includes(c.profileEnkel) ? c.profileEnkel : "ec_default";
    c.profileSvar = ["e_only", "ec_default", "ca_default", "a_focus", "all"].includes(c.profileSvar) ? c.profileSvar : "ca_default";
    c.exactRatio = Math.max(0, Math.min(100, Number(c.exactRatio) ?? 20));
    c.activeAreas = Array.isArray(c.activeAreas) && c.activeAreas.length > 0
        ? c.activeAreas.filter(a => ALL_AREAS.includes(a))
        : [...ALL_AREAS];
    if (c.activeAreas.length === 0) c.activeAreas = [...ALL_AREAS];
    c.timeLimit = Math.max(0, Math.min(120, Number(c.timeLimit) || 0));
    c.tolerance = [0.01, 0.02, 0.05].includes(Number(c.tolerance)) ? Number(c.tolerance) : 0.02;
    c.showConstants = c.showConstants !== false;
    c.showLeaderboard = c.showLeaderboard !== false;
    c.showSourceTag = c.showSourceTag !== false;
    c.sheetCsvUrl = normalizeSheetCsvUrl(c.sheetCsvUrl || GOOGLE_SHEET_CSV_URL);
    c.appsScriptUrl = String(c.appsScriptUrl || GOOGLE_APPS_SCRIPT_URL || "").trim();
    return c;
}

function loadLocalConfig() {
    try {
        const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (!parsed.sheetCsvUrl && GOOGLE_SHEET_CSV_URL) {
                parsed.sheetCsvUrl = GOOGLE_SHEET_CSV_URL;
            }
            if (!parsed.appsScriptUrl && GOOGLE_APPS_SCRIPT_URL) {
                parsed.appsScriptUrl = GOOGLE_APPS_SCRIPT_URL;
            }
            return sanitizeConfig(parsed);
        }
    } catch (_) {}
    return sanitizeConfig(DEFAULT_CONFIG);
}

function saveLocalConfig(newCfg) {
    config = sanitizeConfig(newCfg);
    try {
        localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
        return true;
    } catch (_) {
        return false;
    }
}

// ============================================================
// 3. GOOGLE KALKYLARK-SYNK (CSV + JSONP FALLBACK)
// ============================================================
function parseCsvRows(csvText) {
    const rows = [];
    let cur = "";
    let row = [];
    let inQuotes = false;
    for (let i = 0; i < csvText.length; i++) {
        const ch = csvText[i];
        const next = csvText[i + 1];
        if (ch === '"') {
            if (inQuotes && next === '"') {
                cur += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if ((ch === ',' || ch === ';') && !inQuotes) {
            row.push(cur.trim());
            cur = "";
        } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
            if (ch === '\r' && next === '\n') i++;
            row.push(cur.trim());
            if (row.some(cell => cell !== "")) rows.push(row);
            row = [];
            cur = "";
        } else {
            cur += ch;
        }
    }
    if (cur !== "" || row.length > 0) {
        row.push(cur.trim());
        if (row.some(cell => cell !== "")) rows.push(row);
    }
    return rows;
}

function applyRowsToConfig(rows) {
    const next = { ...config };
    let matchedKeys = 0;

    const parseBool = v => ["ja", "yes", "true", "1", "sant", "på"].includes(String(v).trim().toLowerCase());
    const parseNum = v => {
        const m = String(v).replace(',', '.').match(/-?\d+(\.\d+)?/);
        return m ? Number(m[0]) : NaN;
    };

    rows.forEach(r => {
        if (r.length < 2) return;
        const key = String(r[0] || "").trim().toLowerCase().replace(/\s+/g, '_');
        const val = String(r[1] || "").trim();
        if (!key || val === "" || key === "nyckel" || key === "inställning") return;

        if (key.includes("titel") || key === "title") {
            next.title = val;
            matchedKeys++;
        } else if (key.includes("välkomst") || key.includes("welcome") || key.includes("meddelande")) {
            next.welcomeMessage = val;
            matchedKeys++;
        } else if ((key.includes("enkel") || key.includes("easy")) && (key.includes("antal") || key.includes("count") || key.includes("uppgift"))) {
            const n = parseNum(val);
            if (Number.isFinite(n)) { next.countEnkel = n; matchedKeys++; }
        } else if ((key.includes("svår") || key.includes("svar") || key.includes("hard")) && (key.includes("antal") || key.includes("count") || key.includes("uppgift"))) {
            const n = parseNum(val);
            if (Number.isFinite(n)) { next.countSvar = n; matchedKeys++; }
        } else if ((key.includes("enkel") || key.includes("easy")) && (key.includes("profil") || key.includes("nivå"))) {
            next.profileEnkel = val;
            matchedKeys++;
        } else if ((key.includes("svår") || key.includes("svar") || key.includes("hard")) && (key.includes("profil") || key.includes("nivå"))) {
            next.profileSvar = val;
            matchedKeys++;
        } else if (key.includes("exakt") || key.includes("exact")) {
            const n = parseNum(val);
            if (Number.isFinite(n)) { next.exactRatio = n; matchedKeys++; }
        } else if (key.includes("område") || key.includes("area")) {
            const parts = val.split(/[|,]/).map(s => s.trim()).filter(Boolean);
            const valid = ALL_AREAS.filter(a => parts.some(p => a.toLowerCase().includes(p.toLowerCase()) || p.toLowerCase().includes(a.toLowerCase())));
            if (valid.length > 0) { next.activeAreas = valid; matchedKeys++; }
        } else if (key.includes("tid") || key.includes("time")) {
            const n = parseNum(val);
            if (Number.isFinite(n)) { next.timeLimit = n; matchedKeys++; }
        } else if (key.includes("tolerans") || key.includes("tolerance")) {
            const n = parseNum(val);
            if (Number.isFinite(n)) {
                next.tolerance = n > 1 ? n / 100 : n;
                matchedKeys++;
            }
        } else if (key.includes("konstant") || key.includes("constant")) {
            next.showConstants = parseBool(val);
            matchedKeys++;
        } else if (key.includes("topplista") || key.includes("leaderboard")) {
            next.showLeaderboard = parseBool(val);
            matchedKeys++;
        } else if (key.includes("tagg") || key.includes("source")) {
            next.showSourceTag = parseBool(val);
            matchedKeys++;
        } else if (key.includes("apps_script") || key.includes("script_url") || key.includes("webbapp")) {
            next.appsScriptUrl = val;
            matchedKeys++;
        }
    });

    if (matchedKeys > 0) {
        saveLocalConfig(next);
    }
    return matchedKeys;
}

function fetchSheetViaJsonp(csvUrl) {
    return new Promise((resolve, reject) => {
        const idMatch = csvUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        if (!idMatch) {
            reject(new Error("Ogiltig Google Kalkylark-länk."));
            return;
        }
        const docId = idMatch[1];
        const gidMatch = csvUrl.match(/[?&#]gid=(\d+)/);
        const gid = gidMatch ? gidMatch[1] : "0";
        const cbName = "__f1aSheetCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
        const script = document.createElement('script');
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error("Tidsgräns överskreds mot Google Kalkylark."));
        }, 7000);

        function cleanup() {
            clearTimeout(timer);
            delete window[cbName];
            if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[cbName] = function(resp) {
            cleanup();
            try {
                const table = resp && resp.table;
                if (!table || !Array.isArray(table.rows)) {
                    reject(new Error("Tomt svar från kalkylarket."));
                    return;
                }
                const rows = table.rows.map(r => (r.c || []).map(cell => (cell && cell.v !== null && cell.v !== undefined) ? String(cell.v) : ""));
                resolve(rows);
            } catch (e) {
                reject(e);
            }
        };

        script.onerror = function() {
            cleanup();
            reject(new Error("Kunde inte ladda Google Kalkylark (kontrollera delning)."));
        };

        script.src = `https://docs.google.com/spreadsheets/d/${docId}/gviz/tq?gid=${gid}&tqx=out:json;responseHandler:${cbName}&_cb=${Date.now()}`;
        document.head.appendChild(script);
    });
}

async function fetchConfigFromSheet(rawUrl, silent = true) {
    const csvUrl = normalizeSheetCsvUrl(rawUrl);
    const badge = document.getElementById('badge-config-source');
    const statusEl = document.getElementById('sheet-sync-status');
    if (!csvUrl) return false;

    let rows = null;
    let lastErr = null;

    try {
        const sep = csvUrl.includes('?') ? '&' : '?';
        const resp = await fetch(`${csvUrl}${sep}_cb=${Date.now()}`, { cache: 'no-store' });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const text = await resp.text();
        if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
            throw new Error("Kalkylarket kräver inloggning eller är inte publicerat.");
        }
        rows = parseCsvRows(text);
    } catch (err) {
        lastErr = err;
    }

    if (!rows || rows.length === 0) {
        try {
            rows = await fetchSheetViaJsonp(csvUrl);
        } catch (err) {
            lastErr = err;
        }
    }

    if (rows && rows.length > 0) {
        config.sheetCsvUrl = csvUrl;
        const count = applyRowsToConfig(rows);
        saveLocalConfig(config);
        renderStartScreen();
        if (!document.getElementById('view-admin').classList.contains('hidden')) {
            populateAdminForm();
        }
        if (badge) {
            badge.textContent = `📊 Synkad med Google Kalkylark (Enkel: ${config.countEnkel}, Svår: ${config.countSvar})`;
            badge.className = "px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 font-bold text-xs";
            badge.classList.remove('hidden');
        }
        if (!silent && statusEl) {
            statusEl.textContent = `✅ Synkad! Läste in ${count} inställningar (Enkel: ${config.countEnkel} uppgifter, Svår: ${config.countSvar} uppgifter).`;
            statusEl.className = "text-xs font-bold text-emerald-700";
            statusEl.classList.remove('hidden');
        }
        if (config.appsScriptUrl) {
            fetchRemoteLeaderboard(true);
        }
        return true;
    } else {
        if (badge) {
            badge.textContent = "⚠️ Kalkylark ej åtkomligt (kontrollera delning)";
            badge.className = "px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-bold text-xs";
            badge.classList.remove('hidden');
        }
        if (!silent && statusEl) {
            statusEl.textContent = "⚠️ Kunde inte läsa kalkylarket: " + (lastErr ? lastErr.message : "Kontrollera att arket är delat för alla med länken.");
            statusEl.className = "text-xs font-bold text-rose-600";
            statusEl.classList.remove('hidden');
        }
        return false;
    }
}

function downloadSheetTemplateCsv() {
    const rows = [
        ["Nyckel", "Värde", "Beskrivning"],
        ["titel", config.title, "Spelets rubrik"],
        ["valkomstmeddelande", config.welcomeMessage, "Valfri text på startskärmen"],
        ["antal_enkla_uppgifter", String(config.countEnkel), "Antal uppgifter i Enkel (1–15)"],
        ["antal_svara_uppgifter", String(config.countSvar), "Antal uppgifter i Svår (1–15)"],
        ["profil_enkel", config.profileEnkel, "e_only, ec_default, ca_default, a_focus eller all"],
        ["profil_svar", config.profileSvar, "e_only, ec_default, ca_default, a_focus eller all"],
        ["exakta_provfragor", String(config.exactRatio), "Andel exakta provfrågor i procent (0–100)"],
        ["arbetsomraden", config.activeAreas.join(", "), "Kommaseparerade områden"],
        ["tidsgrans", String(config.timeLimit), "Tidsgräns i minuter (0 = ingen)"],
        ["tolerans", String(config.tolerance * 100), "Avrundningstolerans i procent (1, 2 eller 5)"],
        ["visa_konstanter", config.showConstants ? "ja" : "nej", "ja eller nej"],
        ["visa_topplista", config.showLeaderboard ? "ja" : "nej", "ja eller nej"],
        ["visa_tagg", config.showSourceTag ? "ja" : "nej", "ja eller nej"]
    ];
    const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = "\uFEFF" + rows.map(r => r.map(escCsv).join(";")).join("\r\n");
    downloadTextFile("fysik1a_installningar_mall.csv", csv, "text/csv;charset=utf-8");
}

// ============================================================
// 4. UPPGIFTSBANK (FYSIK 1A – E/C/A-POÄNG & VÄRDESIFFROR)
// ============================================================
const QUESTION_BANK = window.QUESTION_BANK || [];

// ============================================================
// 5. PROVGENERATOR & URVAL ENLIGT NIVÅPROFIL
// ============================================================
function matchesProfile(eca, profile) {
    const [e, c, a] = eca;
    if (profile === "e_only") return e > 0 && c === 0 && a === 0;
    if (profile === "ec_default") return e > 0 && a === 0;
    if (profile === "ca_default") return (c > 0 || a > 0) && e === 0;
    if (profile === "a_focus") return a > 0;
    return true;
}

function buildQuizQuestions(level) {
    const count = level === "enkel" ? config.countEnkel : config.countSvar;
    const profile = level === "enkel" ? config.profileEnkel : config.profileSvar;
    const areas = config.activeAreas.length > 0 ? config.activeAreas : ALL_AREAS;

    let pool = QUESTION_BANK.filter(q => areas.includes(q.area) && matchesProfile(q.eca, profile));
    if (pool.length === 0) {
        pool = QUESTION_BANK.filter(q => areas.includes(q.area));
    }
    if (pool.length === 0) {
        pool = [...QUESTION_BANK];
    }

    const desiredExact = Math.round((count * config.exactRatio) / 100);
    const selectedTemplates = [];
    const usedIds = new Set();

    for (let i = 0; i < count; i++) {
        const targetArea = areas[i % areas.length];
        const wantExact = i < desiredExact;

        let candidates = pool.filter(q => q.area === targetArea && q.isExact === wantExact && !usedIds.has(q.id));
        if (candidates.length === 0) {
            candidates = pool.filter(q => q.area === targetArea && !usedIds.has(q.id));
        }
        if (candidates.length === 0) {
            candidates = pool.filter(q => !usedIds.has(q.id));
        }
        if (candidates.length === 0) {
            candidates = pool;
        }

        const chosen = randChoice(candidates);
        usedIds.add(chosen.id);
        selectedTemplates.push(chosen);
    }

    for (let i = selectedTemplates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [selectedTemplates[i], selectedTemplates[j]] = [selectedTemplates[j], selectedTemplates[i]];
    }

    return selectedTemplates.map((tpl, idx) => {
        const inst = tpl.generate();
        return {
            index: idx,
            templateId: tpl.id,
            area: tpl.area,
            isExact: tpl.isExact,
            eca: tpl.eca,
            text: inst.text,
            svg: inst.svg || "",
            parts: inst.parts.map((p, pIdx) => ({
                ...p,
                partIndex: pIdx,
                studentAnswer: ""
            }))
        };
    });
}

// ============================================================
// 6. VYHANTERING & STARTSKÄRM
// ============================================================
function showView(viewId) {
    ["view-start", "view-quiz", "view-result", "view-admin"].forEach(id => {
        document.getElementById(id).classList.toggle("hidden", id !== viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderStartScreen() {
    document.title = config.title;
    document.getElementById("hdr-title").textContent = config.title;
    document.getElementById("start-title").textContent = config.title;

    const welcomeEl = document.getElementById("start-welcome");
    welcomeEl.textContent = config.welcomeMessage
        ? config.welcomeMessage
        : "Välj svårighetsnivå nedan för att starta. Varje omgång slumpar nya fysikuppgifter och testar både räkning och värdesiffror. Facit visas först efter inlämning, då du även kan spara ditt resultat till klassens topplista.";

    const areasEl = document.getElementById("start-areas-pills");
    areasEl.innerHTML = config.activeAreas.map(a =>
        `<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-semibold text-xs">${esc(a)}</span>`
    ).join("");

    const timeEl = document.getElementById("start-timelimit-info");
    if (config.timeLimit > 0) {
        timeEl.textContent = `⏱ Tidsgräns: ${config.timeLimit} minuter (provet lämnas in automatiskt när tiden är slut)`;
        timeEl.classList.remove("hidden");
    } else {
        timeEl.classList.add("hidden");
    }

    document.getElementById("btn-toggle-constants").classList.toggle("hidden", !config.showConstants);
    if (!config.showConstants) {
        document.getElementById("constants-drawer").classList.add("hidden");
    }

    document.getElementById("leaderboard-section").classList.toggle("hidden", !config.showLeaderboard);
    renderLeaderboard();
}

// ============================================================
// 7. PROVFLÖDE, TIMER & RÄTTNING
// ============================================================
function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    document.getElementById("hdr-timer").classList.add("hidden");
}

function startTimer() {
    stopTimer();
    const timerEl = document.getElementById("hdr-timer");
    timerEl.classList.remove("hidden");
    const limitSec = config.timeLimit * 60;

    const tick = () => {
        if (!quizState || quizState.submitted) {
            stopTimer();
            return;
        }
        quizState.elapsedSeconds = Math.floor((Date.now() - quizState.startTime) / 1000);
        if (limitSec > 0) {
            const rem = Math.max(0, limitSec - quizState.elapsedSeconds);
            timerEl.textContent = `⏱ ${formatTime(rem)}`;
            if (rem <= 60) {
                timerEl.className = "px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-mono font-bold text-xs sm:text-sm";
            }
            if (rem === 0) {
                submitQuiz(true);
            }
        } else {
            timerEl.textContent = `⏱ ${formatTime(quizState.elapsedSeconds)}`;
            timerEl.className = "px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-mono font-bold text-xs sm:text-sm";
        }
    };

    tick();
    timerInterval = setInterval(tick, 1000);
}

function startQuiz(level) {
    const questions = buildQuizQuestions(level);
    quizState = {
        level,
        questions,
        currentIndex: 0,
        startTime: Date.now(),
        elapsedSeconds: 0,
        submitted: false,
        scoreSaved: false,
        result: null
    };
    showView("view-quiz");
    renderQuestion(0);
    startTimer();
}

function saveCurrentInputs() {
    if (!quizState) return;
    const q = quizState.questions[quizState.currentIndex];
    q.parts.forEach((p, idx) => {
        const inp = document.getElementById(`part-input-${idx}`);
        if (inp) p.studentAnswer = inp.value;
    });
}

function renderQuestion(idx) {
    if (!quizState) return;
    quizState.currentIndex = idx;
    const total = quizState.questions.length;
    const q = quizState.questions[idx];

    // Navigeringspiller
    const navEl = document.getElementById("quiz-nav-pills");
    navEl.innerHTML = quizState.questions.map((item, i) => {
        const hasAnswer = item.parts.some(p => String(p.studentAnswer || "").trim() !== "");
        const isActive = i === idx;
        let cls = "w-8 h-8 rounded-xl text-xs font-extrabold transition border ";
        if (isActive) {
            cls += "bg-indigo-600 text-white border-indigo-600 shadow-sm";
        } else if (hasAnswer) {
            cls += "bg-emerald-50 text-emerald-700 border-emerald-300";
        } else {
            cls += "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100";
        }
        return `<button type="button" data-q-jump="${i}" class="${cls}">${i + 1}</button>`;
    }).join("");

    navEl.querySelectorAll("[data-q-jump]").forEach(btn => {
        btn.addEventListener("click", () => {
            saveCurrentInputs();
            renderQuestion(Number(btn.dataset.qJump));
        });
    });

    document.getElementById("quiz-progress-text").textContent = `Uppgift ${idx + 1} av ${total}`;
    document.getElementById("q-area-badge").textContent = q.area;
    document.getElementById("q-level-badge").textContent = `(${q.eca.join("/")})`;
    document.getElementById("q-num-label").textContent = `Uppgift ${idx + 1}`;
    document.getElementById("q-text").textContent = q.text;

    const svgBox = document.getElementById("q-svg-container");
    if (q.svg) {
        svgBox.innerHTML = q.svg;
        svgBox.classList.remove("hidden");
    } else {
        svgBox.innerHTML = "";
        svgBox.classList.add("hidden");
    }

    const partsBox = document.getElementById("q-parts-container");
    partsBox.innerHTML = q.parts.map((p, pIdx) => `
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <label for="part-input-${pIdx}" class="text-sm sm:text-base font-bold text-slate-900">${esc(p.label)}</label>
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs">
                    Svara med ${p.sigFigs} värdesiffror (${p.eca.join("/")})
                </span>
            </div>
            <div class="flex items-center gap-2.5 max-w-md">
                <input type="text" id="part-input-${pIdx}" value="${esc(p.studentAnswer)}"
                    placeholder="Skriv tal (t.ex. 4,4)..."
                    class="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono outline-none focus:border-indigo-500">
                <span class="px-3 py-2.5 rounded-xl bg-slate-200/70 text-slate-700 font-bold text-xs sm:text-sm shrink-0">${esc(p.unit)}</span>
            </div>
        </div>
    `).join("");

    partsBox.querySelectorAll("input").forEach(inp => {
        inp.addEventListener("input", saveCurrentInputs);
    });

    document.getElementById("btn-prev-q").disabled = idx === 0;
    document.getElementById("btn-next-q").classList.toggle("hidden", idx === total - 1);
}

function submitQuiz(autoSubmitted = false) {
    if (!quizState || quizState.submitted) return;
    saveCurrentInputs();
    quizState.submitted = true;
    stopTimer();
    document.getElementById("modal-confirm-submit").classList.add("hidden");

    let earnedE = 0, earnedC = 0, earnedA = 0;
    let maxE = 0, maxC = 0, maxA = 0;

    quizState.questions.forEach(q => {
        q.parts.forEach(p => {
            const [pe, pc, pa] = p.eca;
            maxE += pe;
            maxC += pc;
            maxA += pa;
            const evalRes = evaluatePartAnswer(p.studentAnswer, p.exactAnswer, p.sigFigs, config.tolerance);
            p.evalRes = evalRes;
            if (evalRes.isCorrect) {
                earnedE += pe;
                earnedC += pc;
                earnedA += pa;
            }
        });
    });

    const totalEarned = earnedE + earnedC + earnedA;
    const totalMax = maxE + maxC + maxA;
    const percent = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;

    quizState.result = {
        earnedE, earnedC, earnedA,
        maxE, maxC, maxA,
        percent,
        ecaText: `${earnedE}/${earnedC}/${earnedA}`
    };

    // Uppdatera resultatvy
    document.getElementById("res-level-pill").textContent = quizState.level === "enkel" ? "Nivå: Enkel" : "Nivå: Svår";
    document.getElementById("res-summary-text").textContent =
        `${autoSubmitted ? "Tiden tog slut och provet lämnades in automatiskt. " : ""}Du klarade ${totalEarned} av ${totalMax} poäng på ${formatTime(quizState.elapsedSeconds)}.`;
    document.getElementById("res-percent").textContent = `${percent}%`;
    document.getElementById("res-eca").textContent = `(${earnedE}/${earnedC}/${earnedA})`;
    document.getElementById("res-eca-max").textContent = `av (${maxE}/${maxC}/${maxA})`;

    // Återställ namn/klass-formulär efter inlämning
    document.getElementById("res-input-name").value = "";
    document.getElementById("res-input-class").value = "";
    const saveBtn = document.getElementById("btn-save-score");
    saveBtn.disabled = false;
    saveBtn.classList.remove("opacity-50");
    document.getElementById("res-save-msg").classList.add("hidden");
    document.getElementById("res-save-lb-box").classList.toggle("hidden", !config.showLeaderboard);

    // Rendera facit
    const facitEl = document.getElementById("res-facit-list");
    facitEl.innerHTML = quizState.questions.map((q, idx) => {
        const sourceTag = config.showSourceTag
            ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${q.isExact ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-sky-50 text-sky-700 border border-sky-200'}">${q.isExact ? 'Exakt provuppgift' : 'Ny variant'}</span>`
            : "";

        const partsHtml = q.parts.map(p => {
            const ev = p.evalRes;
            const studentDisp = String(p.studentAnswer || "").trim() ? `${esc(p.studentAnswer)} ${esc(p.unit)}` : "Inget svar";
            const correctDisp = `${formatSvNumber(ev.targetRounded, p.sigFigs)} ${esc(p.unit)}`;
            const badgeCls = ev.isCorrect
                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                : "bg-rose-100 text-rose-800 border-rose-200";
            const badgeText = ev.isCorrect ? "✓ Rätt" : "✕ Fel";
            const sigNote = ev.almostSigFig
                ? `<p class="text-xs font-bold text-amber-700 mt-1">💡 Ditt tal ligger nära det oavrundade värdet, men kontrollera antalet värdesiffror (${p.sigFigs} st).</p>`
                : "";

            return `
                <div class="p-3.5 rounded-2xl border ${ev.isCorrect ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'} space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="font-bold text-sm text-slate-900">${esc(p.label)}</div>
                        <span class="px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${badgeCls}">${badgeText} (${p.eca.join("/")})</span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div class="p-2 rounded-xl bg-white border border-slate-200">
                            <span class="text-slate-500 font-semibold">Ditt svar:</span>
                            <span class="font-mono font-bold text-slate-800 ml-1">${studentDisp}</span>
                        </div>
                        <div class="p-2 rounded-xl bg-white border border-slate-200">
                            <span class="text-slate-500 font-semibold">Rätt svar (${p.sigFigs} värdesiffror):</span>
                            <span class="font-mono font-bold text-emerald-700 ml-1">${correctDisp}</span>
                        </div>
                    </div>
                    ${sigNote}
                    <div class="text-xs text-slate-600 bg-white/80 p-2.5 rounded-xl border border-slate-200/80 whitespace-pre-line font-mono">${esc(p.solution)}</div>
                </div>
            `;
        }).join("");

        return `
            <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-extrabold text-sm text-slate-900">Uppgift ${idx + 1}</span>
                        <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs">${esc(q.area)}</span>
                        ${sourceTag}
                    </div>
                    <span class="text-xs font-mono font-bold text-slate-500">(${q.eca.join("/")})</span>
                </div>
                <p class="text-sm text-slate-700">${esc(q.text)}</p>
                <div class="space-y-2.5">${partsHtml}</div>
            </div>
        `;
    }).join("");

    showView("view-result");
}

// ============================================================
// 8. TOPPLISTA (GEMENSAM GOOGLE SHEET + LOKAL BACKUP)
// ============================================================
const GOOGLE_APPS_SCRIPT_TEMPLATE = [
    'const SHEET_NAME = "Topplista";',
    '',
    'function getOrCreateSheet() {',
    '  const ss = SpreadsheetApp.getActiveSpreadsheet();',
    '  let sheet = ss.getSheetByName(SHEET_NAME);',
    '  if (!sheet) {',
    '    sheet = ss.insertSheet(SHEET_NAME);',
    '    sheet.appendRow(["Namn", "Klass", "Nivå", "Procent", "Poäng (E/C/A)", "Tid (s)", "Datum"]);',
    '    sheet.getRange(1, 1, 1, 7).setFontWeight("bold");',
    '  }',
    '  return sheet;',
    '}',
    '',
    'function doGet(e) {',
    '  const sheet = getOrCreateSheet();',
    '  const data = sheet.getDataRange().getValues();',
    '  const rows = [];',
    '  for (let i = 1; i < data.length; i++) {',
    '    if (!data[i][0]) continue;',
    '    rows.push({',
    '      name: String(data[i][0] || ""),',
    '      klass: String(data[i][1] || ""),',
    '      level: String(data[i][2] || "enkel").toLowerCase(),',
    '      percent: Number(data[i][3]) || 0,',
    '      ecaText: String(data[i][4] || "0/0/0"),',
    '      seconds: Number(data[i][5]) || 0,',
    '      date: String(data[i][6] || "")',
    '    });',
    '  }',
    '  const payload = JSON.stringify({ status: "ok", rows: rows });',
    '  const cb = e && e.parameter && e.parameter.callback;',
    '  if (cb) {',
    '    return ContentService.createTextOutput(cb + "(" + payload + ")")',
    '      .setMimeType(ContentService.MimeType.JAVASCRIPT);',
    '  }',
    '  return ContentService.createTextOutput(payload)',
    '    .setMimeType(ContentService.MimeType.JSON);',
    '}',
    '',
    'function doPost(e) {',
    '  const lock = LockService.getScriptLock();',
    '  lock.waitLock(10000);',
    '  try {',
    '    const body = JSON.parse(e.postData.contents);',
    '    const sheet = getOrCreateSheet();',
    '    sheet.appendRow([',
    '      String(body.name || ""),',
    '      String(body.klass || ""),',
    '      String(body.level || "enkel"),',
    '      Number(body.percent) || 0,',
    '      String(body.ecaText || "0/0/0"),',
    '      Number(body.seconds) || 0,',
    '      String(body.date || new Date().toISOString())',
    '    ]);',
    '    return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))',
    '      .setMimeType(ContentService.MimeType.JSON);',
    '  } finally {',
    '    lock.releaseLock();',
    '  }',
    '}'
].join('\n');

function loadLeaderboard() {
    try {
        const raw = localStorage.getItem(STORAGE_LB_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (_) {
        return [];
    }
}

function saveLeaderboard(entries) {
    try {
        localStorage.setItem(STORAGE_LB_KEY, JSON.stringify(entries));
    } catch (_) {}
}

function getMergedLeaderboard() {
    const local = loadLeaderboard();
    if (remoteLeaderboard.length === 0) return local;
    const seen = new Set();
    const merged = [];
    [...remoteLeaderboard, ...local].forEach(item => {
        const key = `${String(item.name).toLowerCase()}|${String(item.klass).toLowerCase()}|${item.level}|${item.percent}|${item.seconds}`;
        if (!seen.has(key)) {
            seen.add(key);
            merged.push(item);
        }
    });
    return merged;
}

function fetchLeaderboardViaJsonp(scriptUrl) {
    return new Promise((resolve, reject) => {
        const cbName = "__f1aLbCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
        const script = document.createElement('script');
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error("Tidsgräns överskreds."));
        }, 7000);

        function cleanup() {
            clearTimeout(timer);
            delete window[cbName];
            if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[cbName] = function(data) {
            cleanup();
            if (data && data.status === "ok" && Array.isArray(data.rows)) {
                resolve(data.rows);
            } else {
                reject(new Error("Ogiltigt svar från Apps Script."));
            }
        };

        script.onerror = function() {
            cleanup();
            reject(new Error("Kunde inte ladda Apps Script."));
        };

        const sep = scriptUrl.includes('?') ? '&' : '?';
        script.src = `${scriptUrl}${sep}callback=${cbName}&_cb=${Date.now()}`;
        document.head.appendChild(script);
    });
}

async function fetchRemoteLeaderboard(silent = true) {
    const url = String(config.appsScriptUrl || "").trim();
    const syncBadge = document.getElementById('lb-sync-badge');
    const refreshBtn = document.getElementById('btn-refresh-lb');

    if (!url) {
        syncBadge.classList.add('hidden');
        refreshBtn.classList.add('hidden');
        return false;
    }

    syncBadge.classList.remove('hidden');
    refreshBtn.classList.remove('hidden');

    let rows = null;
    let lastErr = null;

    try {
        const sep = url.includes('?') ? '&' : '?';
        const resp = await fetch(`${url}${sep}_cb=${Date.now()}`, { cache: 'no-store' });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const data = await resp.json();
        if (data && data.status === "ok" && Array.isArray(data.rows)) {
            rows = data.rows;
        }
    } catch (err) {
        lastErr = err;
    }

    if (!rows) {
        try {
            rows = await fetchLeaderboardViaJsonp(url);
        } catch (err) {
            lastErr = err;
        }
    }

    if (rows) {
        remoteLeaderboard = rows;
        syncBadge.textContent = `☁️ Gemensam lista (${rows.length} st)`;
        syncBadge.className = "px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]";
        renderLeaderboard();
        if (!silent) {
            const st = document.getElementById('apps-script-sync-status');
            st.textContent = `✅ Ansluten! Hämtade ${rows.length} resultat från kalkylarket.`;
            st.className = "text-xs font-bold text-emerald-700";
            st.classList.remove('hidden');
        }
        return true;
    } else {
        syncBadge.textContent = "⚠️ Topplista offline";
        syncBadge.className = "px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold text-[11px]";
        if (!silent) {
            const st = document.getElementById('apps-script-sync-status');
            st.textContent = "⚠️ Kunde inte nå webbappen: " + (lastErr ? lastErr.message : "Kontrollera URL och behörighet 'Alla'.");
            st.className = "text-xs font-bold text-rose-600";
            st.classList.remove('hidden');
        }
        return false;
    }
}

async function postScoreToSheet(entry) {
    const url = String(config.appsScriptUrl || "").trim();
    if (!url) return false;
    try {
        await fetch(url, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(entry)
        });
        setTimeout(() => fetchRemoteLeaderboard(true), 1500);
        return true;
    } catch (_) {
        return false;
    }
}

function renderLeaderboard() {
    const container = document.getElementById('leaderboard-list');
    const all = getMergedLeaderboard()
        .filter(e => e.level === activeLbTab)
        .sort((a, b) => (b.percent - a.percent) || (a.seconds - b.seconds));

    if (all.length === 0) {
        container.innerHTML = `<div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">Inga resultat registrerade på nivån <strong>${activeLbTab === "enkel" ? "Enkel" : "Svår"}</strong> ännu. Bli först!</div>`;
        return;
    }

    container.innerHTML = all.slice(0, 15).map((item, idx) => {
        const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
        return `
            <div class="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-7 text-center font-black text-sm shrink-0">${medal}</span>
                    <div class="min-w-0">
                        <div class="font-bold text-sm text-slate-900 truncate">${esc(item.name)}</div>
                        <div class="text-[11px] font-semibold text-slate-500">${esc(item.klass)} &nbsp;•&nbsp; (${esc(item.ecaText)})</div>
                    </div>
                </div>
                <div class="flex items-center gap-3 shrink-0">
                    <span class="text-xs font-mono text-slate-500">⏱ ${formatTime(item.seconds)}</span>
                    <span class="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 font-black text-xs">${item.percent}%</span>
                </div>
            </div>
        `;
    }).join("");
}

// ============================================================
// 9. ADMIN-PANEL, KODGENERERING & FILNEDLADDNING
// ============================================================
function populateAdminForm() {
    document.getElementById('adm-title').value = config.title;
    document.getElementById('adm-welcome').value = config.welcomeMessage || "";
    document.getElementById('adm-count-enkel').value = config.countEnkel;
    document.getElementById('adm-count-enkel-val').textContent = `${config.countEnkel} st`;
    document.getElementById('adm-count-svar').value = config.countSvar;
    document.getElementById('adm-count-svar-val').textContent = `${config.countSvar} st`;
    document.getElementById('adm-profile-enkel').value = config.profileEnkel;
    document.getElementById('adm-profile-svar').value = config.profileSvar;
    document.getElementById('adm-exact-ratio').value = config.exactRatio;
    document.getElementById('adm-exact-ratio-val').textContent = `${config.exactRatio} %`;
    document.getElementById('adm-timelimit').value = config.timeLimit;
    document.getElementById('adm-tolerance').value = String(config.tolerance);
    document.getElementById('adm-show-constants').checked = !!config.showConstants;
    document.getElementById('adm-show-lb').checked = !!config.showLeaderboard;
    document.getElementById('adm-show-source').checked = !!config.showSourceTag;
    document.getElementById('adm-sheet-url').value = config.sheetCsvUrl || "";
    document.getElementById('adm-apps-script-url').value = config.appsScriptUrl || "";

    document.getElementById('adm-areas-box').innerHTML = ALL_AREAS.map(a => {
        const chk = config.activeAreas.includes(a) ? 'checked' : '';
        return `<label class="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" value="${esc(a)}" ${chk} class="adm-area-chk w-4 h-4 accent-indigo-600"> ${esc(a)}
        </label>`;
    }).join("");

    document.getElementById('adm-areas-error').classList.add('hidden');
    document.getElementById('admin-save-status').classList.add('hidden');
    document.getElementById('share-code-status').classList.add('hidden');
    document.getElementById('sheet-sync-status').classList.add('hidden');
    document.getElementById('apps-script-copy-status').classList.add('hidden');
    document.getElementById('apps-script-sync-status').classList.add('hidden');
}

function readAdminFormConfig() {
    const selectedAreas = Array.from(document.querySelectorAll('.adm-area-chk:checked')).map(c => c.value);
    if (selectedAreas.length === 0) {
        document.getElementById('adm-areas-error').classList.remove('hidden');
        return null;
    }
    document.getElementById('adm-areas-error').classList.add('hidden');

    return sanitizeConfig({
        title: document.getElementById('adm-title').value.trim() || DEFAULT_CONFIG.title,
        welcomeMessage: document.getElementById('adm-welcome').value.trim(),
        countEnkel: Number(document.getElementById('adm-count-enkel').value),
        countSvar: Number(document.getElementById('adm-count-svar').value),
        profileEnkel: document.getElementById('adm-profile-enkel').value,
        profileSvar: document.getElementById('adm-profile-svar').value,
        exactRatio: Number(document.getElementById('adm-exact-ratio').value),
        activeAreas: selectedAreas,
        timeLimit: Math.max(0, Number(document.getElementById('adm-timelimit').value) || 0),
        tolerance: Number(document.getElementById('adm-tolerance').value),
        showConstants: document.getElementById('adm-show-constants').checked,
        showLeaderboard: document.getElementById('adm-show-lb').checked,
        showSourceTag: document.getElementById('adm-show-source').checked,
        sheetCsvUrl: document.getElementById('adm-sheet-url').value.trim(),
        appsScriptUrl: document.getElementById('adm-apps-script-url').value.trim()
    });
}

function encodeShareCode(cfg) {
    const json = JSON.stringify(cfg);
    const utf8Bytes = new TextEncoder().encode(json);
    let bin = "";
    utf8Bytes.forEach(b => { bin += String.fromCharCode(b); });
    return "F1A-" + btoa(bin);
}

function decodeShareCode(code) {
    const clean = String(code || "").trim().replace(/^F1A-/i, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return sanitizeConfig(JSON.parse(json));
}

function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function downloadStudentHtmlFile() {
    const formCfg = readAdminFormConfig() || config;
    saveLocalConfig(formCfg);

    let html = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
    const sheetConstBlock = `/*__SHEET_URL_START__*/\n        const GOOGLE_SHEET_CSV_URL = ${JSON.stringify(formCfg.sheetCsvUrl || "")};\n        /*__SHEET_URL_END__*/`;
    const scriptConstBlock = `/*__APPS_SCRIPT_URL_START__*/\n        const GOOGLE_APPS_SCRIPT_URL = ${JSON.stringify(formCfg.appsScriptUrl || "")};\n        /*__APPS_SCRIPT_URL_END__*/`;
    const defaultCfgBlock = `/*__DEFAULT_CONFIG_START__*/\n        const DEFAULT_CONFIG = ${JSON.stringify(formCfg, null, 12)};\n        /*__DEFAULT_CONFIG_END__*/`;

    html = html.replace(/\/\*__SHEET_URL_START__\*\/[\s\S]*?\/\*__SHEET_URL_END__\*\//, sheetConstBlock);
    html = html.replace(/\/\*__APPS_SCRIPT_URL_START__\*\/[\s\S]*?\/\*__APPS_SCRIPT_URL_END__\*\//, scriptConstBlock);
    html = html.replace(/\/\*__DEFAULT_CONFIG_START__\*\/[\s\S]*?\/\*__DEFAULT_CONFIG_END__\*\//, defaultCfgBlock);

    downloadTextFile("fysik_1a_provutmaningen_elev.html", html, "text/html;charset=utf-8");
}

function buildGitHubPagesFiles() {
    const formCfg = readAdminFormConfig() || config;
    saveLocalConfig(formCfg);

    const bodyClone = document.body.cloneNode(true);
    const scriptTag = bodyClone.querySelector('script');
    if (scriptTag) scriptTag.remove();

    const indexHtml = [
        '<!DOCTYPE html>',
        '<html lang="sv">',
        '<head>',
        '    <meta charset="UTF-8">',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        `    <title>${esc(formCfg.title)}</title>`,
        '    <script src="https://cdn.tailwindcss.com"><\/script>',
        '    <link rel="preconnect" href="https://fonts.googleapis.com">',
        '    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">',
        '    <link rel="stylesheet" href="style.css">',
        '</head>',
        '<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">',
        bodyClone.innerHTML.trim(),
        '    <script src="uppgifter.js"><\/script>',
        '    <script src="app.js"><\/script>',
        '</body>',
        '</html>'
    ].join('\n');

    const styleCss = [
        '/* ============================================================',
        '   STYLE.CSS – Redigera typsnitt, färger och animationer här',
        '   ============================================================ */',
        ':root {',
        '    --primary-color: #4f46e5;',
        '    --bg-color: #f8fafc;',
        '}',
        '',
        'body {',
        "    font-family: 'Inter', system-ui, -apple-system, sans-serif;",
        '    background-color: var(--bg-color);',
        '}',
        '',
        '.fade-in {',
        '    animation: fadeIn 0.25s ease-out;',
        '}',
        '',
        '@keyframes fadeIn {',
        '    from { opacity: 0; transform: translateY(6px); }',
        '    to { opacity: 1; transform: translateY(0); }',
        '}',
        '',
        'input[type="range"] {',
        '    accent-color: var(--primary-color);',
        '}'
    ].join('\n');

    const fullScript = document.querySelector('body > script').textContent;
    const qbMatch = fullScript.match(/const QUESTION_BANK = \[[\s\S]*?\n        \];/);
    const qbCode = qbMatch ? qbMatch[0].replace(/^        /gm, '') : 'const QUESTION_BANK = [];';

    const uppgifterJs = [
        '// ============================================================',
        '// UPPGIFTER.JS – Lägg till eller redigera fysikuppgifter här',
        '// ============================================================',
        'window.randInt = function(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; };',
        'window.randChoice = function(arr) { return arr[Math.floor(Math.random() * arr.length)]; };',
        'window.formatSvNumber = function(num, sigFigs) {',
        '    if (!Number.isFinite(num)) return "–";',
        '    const n = sigFigs ? Math.max(1, Math.min(8, Math.round(sigFigs))) : null;',
        '    const mult = n && num !== 0 ? Math.pow(10, n - 1 - Math.floor(Math.log10(Math.abs(num)))) : 1;',
        '    const rounded = n && num !== 0 ? Math.round(num * mult) / mult : num;',
        '    if (rounded === 0) return "0";',
        '    const absVal = Math.abs(rounded);',
        '    if (absVal >= 1e5 || absVal < 1e-3) {',
        '        const exp = Math.floor(Math.log10(absVal));',
        '        const mantissa = rounded / Math.pow(10, exp);',
        '        const mantStr = n ? mantissa.toPrecision(n) : String(Number(mantissa.toFixed(3)));',
        "        return `${mantStr.replace('.', ',')} · 10^${exp}`;",
        '    }',
        "    return (n ? Number(rounded.toPrecision(n)).toString() : String(rounded)).replace('.', ',');",
        '};',
        '',
        qbCode.replace('const QUESTION_BANK =', 'window.QUESTION_BANK =')
    ].join('\n');

    let appJs = fullScript
        .replace(/\/\*__SHEET_URL_START__\*\/[\s\S]*?\/\*__SHEET_URL_END__\*\//, `const GOOGLE_SHEET_CSV_URL = ${JSON.stringify(formCfg.sheetCsvUrl || "")};`)
        .replace(/\/\*__APPS_SCRIPT_URL_START__\*\/[\s\S]*?\/\*__APPS_SCRIPT_URL_END__\*\//, `const GOOGLE_APPS_SCRIPT_URL = ${JSON.stringify(formCfg.appsScriptUrl || "")};`)
        .replace(/\/\*__DEFAULT_CONFIG_START__\*\/[\s\S]*?\/\*__DEFAULT_CONFIG_END__\*\//, `const DEFAULT_CONFIG = ${JSON.stringify(formCfg, null, 4)};`)
        .replace(/const QUESTION_BANK = \[[\s\S]*?\n        \];/, 'const QUESTION_BANK = window.QUESTION_BANK || [];')
        .replace(/^        /gm, '');

    return { indexHtml, styleCss, uppgifterJs, appJs };
}

// ============================================================
// 10. HÄNDELSELYSSNARE
// ============================================================
document.getElementById('btn-toggle-constants').addEventListener('click', () => {
    document.getElementById('constants-drawer').classList.toggle('hidden');
});
document.getElementById('btn-close-constants').addEventListener('click', () => {
    document.getElementById('constants-drawer').classList.add('hidden');
});

document.getElementById('btn-start-enkel').addEventListener('click', () => startQuiz('enkel'));
document.getElementById('btn-start-svar').addEventListener('click', () => startQuiz('svar'));

document.getElementById('btn-prev-q').addEventListener('click', () => {
    if (quizState && quizState.currentIndex > 0) {
        saveCurrentInputs();
        renderQuestion(quizState.currentIndex - 1);
    }
});
document.getElementById('btn-next-q').addEventListener('click', () => {
    if (quizState && quizState.currentIndex < quizState.questions.length - 1) {
        saveCurrentInputs();
        renderQuestion(quizState.currentIndex + 1);
    }
});

document.getElementById('btn-submit-quiz').addEventListener('click', () => {
    saveCurrentInputs();
    const unanswered = quizState.questions.reduce((acc, q) =>
        acc + q.parts.filter(p => String(p.studentAnswer || "").trim() === "").length, 0);
    document.getElementById('confirm-submit-msg').textContent = unanswered > 0
        ? `Du har ${unanswered} obesvarad(e) deluppgift(er). Vill du ändå lämna in och se facit?`
        : "När du lämnar in rättas dina svar och facit visas.";
    document.getElementById('modal-confirm-submit').classList.remove('hidden');
});
document.getElementById('btn-cancel-submit').addEventListener('click', () => {
    document.getElementById('modal-confirm-submit').classList.add('hidden');
});
document.getElementById('btn-do-submit').addEventListener('click', () => submitQuiz(false));

// Spara till topplistan efter inlämning
document.getElementById('form-save-score').addEventListener('submit', async e => {
    e.preventDefault();
    if (!quizState || quizState.scoreSaved) return;
    const name = document.getElementById('res-input-name').value.trim();
    const klass = document.getElementById('res-input-class').value.trim();
    if (!name || !klass) return;

    const entry = {
        name,
        klass,
        level: quizState.level,
        percent: quizState.result.percent,
        ecaText: quizState.result.ecaText,
        seconds: quizState.elapsedSeconds,
        date: new Date().toISOString()
    };

    const list = loadLeaderboard();
    list.push(entry);
    saveLeaderboard(list);
    quizState.scoreSaved = true;

    const btn = document.getElementById('btn-save-score');
    btn.disabled = true;
    btn.classList.add('opacity-50');
    const msg = document.getElementById('res-save-msg');
    msg.textContent = "⏳ Sparar resultat...";
    msg.classList.remove('hidden');

    const sentRemote = await postScoreToSheet(entry);
    msg.textContent = sentRemote
        ? `✅ Sparat i klassens gemensamma topplista! ${name} (${klass}) är nu registrerad.`
        : `✅ Sparat lokalt! ${name} (${klass}) är nu registrerad på topplistan.`;
});

document.getElementById('btn-play-again').addEventListener('click', () => {
    if (quizState) startQuiz(quizState.level);
});
document.getElementById('btn-back-start').addEventListener('click', () => {
    renderStartScreen();
    showView('view-start');
});

// Topplisteflikar
document.querySelectorAll('.lb-tab').forEach(btn => {
    btn.addEventListener('click', () => {
        activeLbTab = btn.dataset.lbTab;
        document.querySelectorAll('.lb-tab').forEach(b => {
            const active = b.dataset.lbTab === activeLbTab;
            b.className = active
                ? "lb-tab px-3.5 py-1.5 rounded-lg text-xs font-bold transition bg-white text-slate-900 shadow-sm"
                : "lb-tab px-3.5 py-1.5 rounded-lg text-xs font-bold transition text-slate-600 hover:text-slate-900";
        });
        renderLeaderboard();
    });
});

// Lärarkod på startskärm
document.getElementById('btn-toggle-code-box').addEventListener('click', () => {
    document.getElementById('code-box').classList.toggle('hidden');
});
document.getElementById('btn-apply-teacher-code').addEventListener('click', () => {
    const msgEl = document.getElementById('code-box-msg');
    try {
        const decoded = decodeShareCode(document.getElementById('input-teacher-code').value);
        saveLocalConfig(decoded);
        renderStartScreen();
        msgEl.textContent = `✅ Inställningar aktiverade (Enkel: ${config.countEnkel} uppgifter, Svår: ${config.countSvar} uppgifter)!`;
        msgEl.className = "mt-1.5 text-xs font-bold text-emerald-700";
        msgEl.classList.remove('hidden');
    } catch (_) {
        msgEl.textContent = "⚠️ Ogiltig kod. Kontrollera att hela F1A-koden klistrades in.";
        msgEl.className = "mt-1.5 text-xs font-bold text-rose-600";
        msgEl.classList.remove('hidden');
    }
});

// Admin-inloggning
document.getElementById('btn-open-admin').addEventListener('click', () => {
    stopTimer();
    document.getElementById('input-admin-pwd').value = "";
    document.getElementById('admin-auth-err').classList.add('hidden');
    document.getElementById('modal-admin-auth').classList.remove('hidden');
    setTimeout(() => document.getElementById('input-admin-pwd').focus(), 50);
});
document.getElementById('btn-cancel-auth').addEventListener('click', () => {
    document.getElementById('modal-admin-auth').classList.add('hidden');
});
document.getElementById('form-admin-auth').addEventListener('submit', e => {
    e.preventDefault();
    const pwd = document.getElementById('input-admin-pwd').value.trim().toLowerCase();
    if (pwd === ADMIN_PASSWORD) {
        document.getElementById('modal-admin-auth').classList.add('hidden');
        populateAdminForm();
        showView('view-admin');
    } else {
        document.getElementById('admin-auth-err').classList.remove('hidden');
    }
});

document.getElementById('btn-close-admin').addEventListener('click', () => {
    renderStartScreen();
    showView('view-start');
});

// Reglage i Admin
document.getElementById('adm-count-enkel').addEventListener('input', e => {
    document.getElementById('adm-count-enkel-val').textContent = `${e.target.value} st`;
});
document.getElementById('adm-count-svar').addEventListener('input', e => {
    document.getElementById('adm-count-svar-val').textContent = `${e.target.value} st`;
});
document.getElementById('adm-exact-ratio').addEventListener('input', e => {
    document.getElementById('adm-exact-ratio-val').textContent = `${e.target.value} %`;
});

document.getElementById('btn-save-admin').addEventListener('click', () => {
    const newCfg = readAdminFormConfig();
    if (!newCfg) return;
    const ok = saveLocalConfig(newCfg);
    renderStartScreen();
    const st = document.getElementById('admin-save-status');
    st.textContent = ok
        ? "✅ Inställningarna är sparade i webbläsaren och aktiverade direkt!"
        : "⚠️ Ändringarna aktiverades för denna session (webbläsaren blockerade lokal lagring).";
    st.className = ok ? "text-xs font-bold text-emerald-700" : "text-xs font-bold text-amber-700";
    st.classList.remove('hidden');
});

document.getElementById('btn-reset-admin').addEventListener('click', () => {
    saveLocalConfig(DEFAULT_CONFIG);
    populateAdminForm();
    renderStartScreen();
    const st = document.getElementById('admin-save-status');
    st.textContent = "🔄 Återställd till standardinställningar.";
    st.className = "text-xs font-bold text-slate-700";
    st.classList.remove('hidden');
});

document.getElementById('btn-download-sheet-template').addEventListener('click', downloadSheetTemplateCsv);
document.getElementById('btn-test-sheet').addEventListener('click', () => {
    const url = document.getElementById('adm-sheet-url').value.trim();
    fetchConfigFromSheet(url, false);
});

document.getElementById('btn-copy-apps-script').addEventListener('click', () => {
    const ta = document.createElement('textarea');
    ta.value = GOOGLE_APPS_SCRIPT_TEMPLATE;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    const st = document.getElementById('apps-script-copy-status');
    st.textContent = "✅ Apps Script-koden är kopierad till urklipp!";
    st.classList.remove('hidden');
});

document.getElementById('btn-test-apps-script').addEventListener('click', () => {
    const url = document.getElementById('adm-apps-script-url').value.trim();
    config.appsScriptUrl = url;
    saveLocalConfig(config);
    fetchRemoteLeaderboard(false);
});

document.getElementById('btn-refresh-lb').addEventListener('click', () => {
    fetchRemoteLeaderboard(true);
});

document.getElementById('btn-download-student-html').addEventListener('click', downloadStudentHtmlFile);

document.getElementById('btn-gh-index').addEventListener('click', () => {
    downloadTextFile("index.html", buildGitHubPagesFiles().indexHtml, "text/html;charset=utf-8");
});
document.getElementById('btn-gh-style').addEventListener('click', () => {
    downloadTextFile("style.css", buildGitHubPagesFiles().styleCss, "text/css;charset=utf-8");
});
document.getElementById('btn-gh-questions').addEventListener('click', () => {
    downloadTextFile("uppgifter.js", buildGitHubPagesFiles().uppgifterJs, "application/javascript;charset=utf-8");
});
document.getElementById('btn-gh-app').addEventListener('click', () => {
    downloadTextFile("app.js", buildGitHubPagesFiles().appJs, "application/javascript;charset=utf-8");
});

document.getElementById('btn-create-share-code').addEventListener('click', () => {
    const formCfg = readAdminFormConfig() || config;
    const code = encodeShareCode(formCfg);
    const out = document.getElementById('adm-share-code-output');
    out.value = code;
    out.classList.remove('hidden');
    out.select();
    try { document.execCommand('copy'); } catch (_) {}
    const st = document.getElementById('share-code-status');
    st.textContent = "✅ Inställningskoden är skapad och kopierad till urklipp!";
    st.classList.remove('hidden');
});

document.getElementById('btn-export-lb-csv').addEventListener('click', () => {
    const list = getMergedLeaderboard();
    const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [["Namn", "Klass", "Nivå", "Procent", "Poäng (E/C/A)", "Tid (s)", "Datum"]];
    list.forEach(item => {
        rows.push([item.name, item.klass, item.level, item.percent, item.ecaText, item.seconds, item.date]);
    });
    const csv = "\uFEFF" + rows.map(r => r.map(escCsv).join(";")).join("\r\n");
    downloadTextFile("fysik1a_topplista.csv", csv, "text/csv;charset=utf-8");
});

document.getElementById('btn-clear-lb').addEventListener('click', () => {
    document.getElementById('modal-confirm-clear').classList.remove('hidden');
});
document.getElementById('btn-cancel-clear').addEventListener('click', () => {
    document.getElementById('modal-confirm-clear').classList.add('hidden');
});
document.getElementById('btn-do-clear').addEventListener('click', () => {
    saveLeaderboard([]);
    renderLeaderboard();
    document.getElementById('modal-confirm-clear').classList.add('hidden');
});

// Initiera vid sidstart
renderStartScreen();
if (config.sheetCsvUrl) {
    fetchConfigFromSheet(config.sheetCsvUrl, true);
}
if (config.appsScriptUrl) {
    fetchRemoteLeaderboard(true);
}
    })();
    