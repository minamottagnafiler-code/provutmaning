(function() {
'use strict';

// ============================================================
// 1. KONSTANTER & STANDARDVÄRDEN (ändra inställningar i installningar.js, inte här)
// ============================================================
const STORAGE_LB_KEY = "fysik1a_leaderboard_v4";

// Arbetsområdena hämtas direkt från uppgiftsbanken (uppgifter.js), så att
// namnen alltid stämmer med de uppgifter som faktiskt finns.
const ALL_AREAS = [...new Set((window.QUESTION_BANK || []).map(q => q.area))];

const DEFAULT_CONFIG = {
    "title": "Fysik 1a – Provutmaningen",
    "welcomeMessage": "",
    "countEnkel": 10,
    "countSvar": 10,
    "profileEnkel": "ec_default",
    "profileSvar": "ca_default",
    "activeAreas": [...ALL_AREAS],
    "defaultAreas": [],
    "timeLimit": 0,
    "tolerance": 0.02,
    "showConstants": true,
    "showLeaderboard": true,
    "appsScriptUrl": ""
};

let config = sanitizeConfig(window.INSTALLNINGAR);
let selectedAreas = [...config.defaultAreas];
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

// Djurnamn som anonyma elever får i topplistan
const ANON_ANIMALS = [
    "🦊 Räv", "🐻 Björn", "🐺 Varg", "🦌 Älg", "🦉 Uggla", "🦔 Igelkott", "🦫 Bäver", "🐿️ Ekorre",
    "🐇 Hare", "🦦 Utter", "🦡 Grävling", "🐗 Vildsvin", "🦅 Örn", "🦆 Anka", "🦢 Svan", "🐸 Groda",
    "🐢 Sköldpadda", "🐬 Delfin", "🐳 Val", "🦭 Säl", "🐧 Pingvin", "🦒 Giraff", "🐘 Elefant", "🦘 Känguru",
    "🐨 Koala", "🐼 Panda", "🦁 Lejon", "🐯 Tiger", "🐆 Leopard", "🦓 Zebra", "🦛 Flodhäst", "🦏 Noshörning",
    "🐙 Bläckfisk", "🦀 Krabba", "🦋 Fjäril", "🐝 Bi", "🐞 Nyckelpiga", "🦜 Papegoja", "🦩 Flamingo", "🐪 Kamel"
];

function randomAnimalName() {
    return randChoice(ANON_ANIMALS);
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

function sanitizeConfig(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const c = { ...DEFAULT_CONFIG, ...src };
    c.title = String(c.title || DEFAULT_CONFIG.title).trim();
    c.welcomeMessage = String(c.welcomeMessage || "").trim();
    c.countEnkel = Math.max(1, Math.min(15, Number(c.countEnkel) || 5));
    c.countSvar = Math.max(1, Math.min(15, Number(c.countSvar) || 5));
    c.profileEnkel = ["e_only", "ec_default", "ca_default", "a_focus", "all"].includes(c.profileEnkel) ? c.profileEnkel : "ec_default";
    c.profileSvar = ["e_only", "ec_default", "ca_default", "a_focus", "all"].includes(c.profileSvar) ? c.profileSvar : "ca_default";
    c.activeAreas = Array.isArray(c.activeAreas) && c.activeAreas.length > 0
        ? c.activeAreas.filter(a => ALL_AREAS.includes(a))
        : [...ALL_AREAS];
    if (c.activeAreas.length === 0) c.activeAreas = [...ALL_AREAS];
    // Förvalda områden: måste vara aktiva. Tomt = alla aktiva områden.
    c.defaultAreas = Array.isArray(c.defaultAreas)
        ? c.defaultAreas.filter(a => c.activeAreas.includes(a))
        : [];
    if (c.defaultAreas.length === 0) c.defaultAreas = [...c.activeAreas];
    c.timeLimit = Math.max(0, Math.min(120, Number(c.timeLimit) || 0));
    c.tolerance = [0.01, 0.02, 0.05].includes(Number(c.tolerance)) ? Number(c.tolerance) : 0.02;
    c.showConstants = c.showConstants !== false;
    c.showLeaderboard = c.showLeaderboard !== false;
    c.appsScriptUrl = String(c.appsScriptUrl || "").trim();
    return c;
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
    const areas = selectedAreas.length > 0 ? [...selectedAreas] : [...config.activeAreas];

    let pool = QUESTION_BANK.filter(q => areas.includes(q.area) && matchesProfile(q.eca, profile));
    if (pool.length === 0) {
        pool = QUESTION_BANK.filter(q => areas.includes(q.area));
    }
    if (pool.length === 0) {
        pool = [...QUESTION_BANK];
    }

    const selectedTemplates = [];
    const usedIds = new Set();

    for (let i = 0; i < count; i++) {
        const targetArea = areas[i % areas.length];

        let candidates = pool.filter(q => q.area === targetArea && !usedIds.has(q.id));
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
    ["view-start", "view-quiz", "view-result"].forEach(id => {
        document.getElementById(id).classList.toggle("hidden", id !== viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAreaPicker() {
    const areasEl = document.getElementById("start-areas-pills");
    areasEl.innerHTML = config.activeAreas.map((a, i) => {
        const on = selectedAreas.includes(a);
        const cls = on
            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
            : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50";
        return `<button type="button" data-area-idx="${i}" aria-pressed="${on}" class="px-3.5 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition ${cls}">${on ? "✓ " : ""}${esc(a)}</button>`;
    }).join("");

    areasEl.querySelectorAll("[data-area-idx]").forEach(btn => {
        btn.addEventListener("click", () => {
            const area = config.activeAreas[Number(btn.dataset.areaIdx)];
            selectedAreas = selectedAreas.includes(area)
                ? selectedAreas.filter(x => x !== area)
                : [...selectedAreas, area];
            renderAreaPicker();
        });
    });

    const none = selectedAreas.length === 0;
    document.getElementById("start-areas-warning").classList.toggle("hidden", !none);
    document.getElementById("btn-start-enkel").disabled = none;
    document.getElementById("btn-start-svar").disabled = none;
}

function renderStartScreen() {
    document.title = config.title;
    document.getElementById("hdr-title").textContent = config.title;
    document.getElementById("start-title").textContent = config.title;

    const welcomeEl = document.getElementById("start-welcome");
    welcomeEl.textContent = config.welcomeMessage
        ? config.welcomeMessage
        : "Välj svårighetsnivå nedan för att starta. Varje omgång slumpar nya fysikuppgifter och testar både räkning och värdesiffror. Facit visas först efter inlämning, då du även kan spara ditt resultat till klassens topplista.";

    renderAreaPicker();

    const timeEl = document.getElementById("start-timelimit-info");
    if (config.timeLimit > 0) {
        timeEl.firstElementChild.textContent = `⏱ Tidsgräns: ${config.timeLimit} minuter (provet lämnas in automatiskt när tiden är slut)`;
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
    if (selectedAreas.length === 0) return;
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
    document.getElementById("res-input-anon").checked = false;
    const saveBtn = document.getElementById("btn-save-score");
    saveBtn.disabled = false;
    saveBtn.classList.remove("opacity-50");
    document.getElementById("res-save-msg").classList.add("hidden");
    document.getElementById("res-save-lb-box").classList.toggle("hidden", !config.showLeaderboard);

    // Rendera facit
    const facitEl = document.getElementById("res-facit-list");
    facitEl.innerHTML = quizState.questions.map((q, idx) => {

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

async function fetchRemoteLeaderboard() {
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
    try {
        const sep = url.includes('?') ? '&' : '?';
        const resp = await fetch(`${url}${sep}_cb=${Date.now()}`, { cache: 'no-store' });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const data = await resp.json();
        if (data && data.status === "ok" && Array.isArray(data.rows)) {
            rows = data.rows;
        }
    } catch (_) {}

    if (!rows) {
        try {
            rows = await fetchLeaderboardViaJsonp(url);
        } catch (_) {}
    }

    if (rows) {
        remoteLeaderboard = rows;
        syncBadge.textContent = `☁️ Gemensam lista (${rows.length} st)`;
        syncBadge.className = "px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]";
        renderLeaderboard();
        return true;
    } else {
        syncBadge.textContent = "⚠️ Topplista offline";
        syncBadge.className = "px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold text-[11px]";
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
        setTimeout(() => fetchRemoteLeaderboard(), 1500);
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
// 10. HÄNDELSELYSSNARE
// ============================================================
document.getElementById('btn-toggle-constants').addEventListener('click', () => {
    document.getElementById('constants-drawer').classList.toggle('hidden');
});
document.getElementById('btn-close-constants').addEventListener('click', () => {
    document.getElementById('constants-drawer').classList.add('hidden');
});

document.getElementById('btn-areas-all').addEventListener('click', () => {
    selectedAreas = [...config.activeAreas];
    renderAreaPicker();
});
document.getElementById('btn-areas-none').addEventListener('click', () => {
    selectedAreas = [];
    renderAreaPicker();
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

    const anonymous = document.getElementById('res-input-anon').checked;
    const displayName = anonymous ? randomAnimalName() : name;

    // Publik post: det här syns i topplistan (och sparas i elevens webbläsare).
    // "name" är alltid det som visas, alltså djuret om eleven valt anonym.
    const entry = {
        name: displayName,
        klass,
        level: quizState.level,
        percent: quizState.result.percent,
        ecaText: quizState.result.ecaText,
        seconds: quizState.elapsedSeconds,
        date: new Date().toISOString(),
        anonymous
    };

    // Post till kalkylarket: samma som ovan + elevens riktiga namn så att läraren ser det.
    // Apps Script ska bara skicka tillbaka de publika fälten (se apps-script.gs).
    const sheetEntry = { ...entry, realName: name };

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

    const sentRemote = await postScoreToSheet(sheetEntry);
    const shownAs = anonymous ? `Du syns som ${displayName}` : `${name} (${klass})`;
    msg.textContent = sentRemote
        ? `✅ Sparat i klassens gemensamma topplista! ${shownAs} är nu registrerad.`
        : `✅ Sparat lokalt! ${shownAs} är nu registrerad på topplistan.`;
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

document.getElementById('btn-refresh-lb').addEventListener('click', () => {
    fetchRemoteLeaderboard();
});

// Initiera vid sidstart
renderStartScreen();
if (config.appsScriptUrl) {
    fetchRemoteLeaderboard();
}
    })();
