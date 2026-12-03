// ============================================================
// UPPGIFTER.JS – Lägg till eller redigera fysikuppgifter här
// ============================================================
window.randInt = function(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; };
window.randChoice = function(arr) { return arr[Math.floor(Math.random() * arr.length)]; };
window.formatSvNumber = function(num, sigFigs) {
    if (!Number.isFinite(num)) return "–";
    const n = sigFigs ? Math.max(1, Math.min(8, Math.round(sigFigs))) : null;
    const mult = n && num !== 0 ? Math.pow(10, n - 1 - Math.floor(Math.log10(Math.abs(num)))) : 1;
    const rounded = n && num !== 0 ? Math.round(num * mult) / mult : num;
    if (rounded === 0) return "0";
    const absVal = Math.abs(rounded);
    if (absVal >= 1e5 || absVal < 1e-3) {
        const exp = Math.floor(Math.log10(absVal));
        const mantissa = rounded / Math.pow(10, exp);
        const mantStr = n ? mantissa.toPrecision(n) : String(Number(mantissa.toFixed(3)));
        return `${mantStr.replace('.', ',')} · 10^${exp}`;
    }
    return (n ? Number(rounded.toPrecision(n)).toString() : String(rounded)).replace('.', ',');
};

window.QUESTION_BANK = [
    // --- OMRÅDE 1: RÖRELSE & KRAFTER ---
    {
        id: "rk_exact_1",
        area: "Rörelse & Krafter",
        isExact: true,
        eca: [2, 0, 0],
        generate() {
            return {
                text: "En bil kör med hastigheten 72 km/h på en rak landsväg och bromsar in jämnt till stillastående på 4,5 s.",
                parts: [
                    {
                        label: "a) Beräkna bilens retardation (beloppet av accelerationen).",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: 20 / 4.5,
                        eca: [1, 0, 0],
                        solution: "v₀ = 72 / 3,6 = 20 m/s, v = 0 m/s, t = 4,5 s.\na = |Δv| / Δt = 20 / 4,5 ≈ 4,44 m/s² → 4,4 m/s² (2 värdesiffror)."
                    },
                    {
                        label: "b) Hur lång är bromssträckan under inbromsningen?",
                        unit: "m",
                        sigFigs: 2,
                        exactAnswer: (20 / 2) * 4.5,
                        eca: [1, 0, 0],
                        solution: "Medelhastigheten är v_medel = (20 + 0) / 2 = 10 m/s.\ns = v_medel · t = 10 · 4,5 = 45 m (2 värdesiffror)."
                    }
                ]
            };
        }
    },
    {
        id: "rk_var_1",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const vKmh = randChoice([54, 72, 90, 108]);
            const v0 = vKmh / 3.6;
            const t = randChoice([3.2, 3.6, 4.0, 4.8, 5.2]);
            const a = v0 / t;
            const s = (v0 / 2) * t;
            return {
                text: `Ett tåg håller farten ${vKmh} km/h när föraren bromsar in med konstant retardation så att tåget stannar på ${formatSvNumber(t)} s.`,
                parts: [
                    {
                        label: "a) Bestäm beloppet av tågets acceleration.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [1, 0, 0],
                        solution: `v₀ = ${vKmh} / 3,6 = ${v0} m/s.\na = Δv / Δt = ${v0} / ${formatSvNumber(t)} = ${formatSvNumber(a, 2)} m/s² (2 värdesiffror).`
                    },
                    {
                        label: "b) Beräkna bromssträckan.",
                        unit: "m",
                        sigFigs: 2,
                        exactAnswer: s,
                        eca: [1, 0, 0],
                        solution: `s = ((v₀ + v) / 2) · t = (${v0} / 2) · ${formatSvNumber(t)} = ${formatSvNumber(s, 2)} m (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "rk_var_2",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const m = randChoice([12, 15, 18, 24]);
            const fPull = randChoice([65, 75, 85, 95]);
            const fFric = randChoice([18, 22, 25, 28]);
            const a = (fPull - fFric) / m;
            return {
                text: `En låda med massan ${m} kg dras horisontellt längs ett golv med en dragkraft på ${fPull} N. Friktionskraften mot golvet är ${fFric} N.`,
                parts: [
                    {
                        label: "a) Hur stor är den resulterande kraften på lådan?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fPull - fFric,
                        eca: [1, 0, 0],
                        solution: `F_res = F_drag − F_friktion = ${fPull} − ${fFric} = ${fPull - fFric} N (2 värdesiffror).`
                    },
                    {
                        label: "b) Beräkna lådans acceleration.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [0, 1, 0],
                        solution: `a = F_res / m = ${fPull - fFric} / ${m} = ${formatSvNumber(a, 2)} m/s² (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "rk_var_3",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 1],
        generate() {
            const m = randChoice([65, 70, 75, 80]);
            const a = randChoice([1.4, 1.6, 1.8, 2.2]);
            const g = 9.82;
            const nUp = m * (g + a);
            const nDown = m * (g - a);
            return {
                text: `En person med massan ${m} kg står på en badrumsvåg inne i en hiss. Hissen startar och accelererar med ${formatSvNumber(a)} m/s². (Använd g = 9,82 m/s².)`,
                parts: [
                    {
                        label: "a) Vilken normalkraft visar vågen när hissen accelererar uppåt?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: nUp,
                        eca: [0, 1, 0],
                        solution: `Uppåt: F_N − m·g = m·a ⇒ F_N = m·(g + a) = ${m} · (9,82 + ${formatSvNumber(a)}) ≈ ${formatSvNumber(nUp, 2)} N (2 värdesiffror).`
                    },
                    {
                        label: "b) Vilken normalkraft visar vågen när hissen bromsar in på väg uppåt med samma acceleration?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: nDown,
                        eca: [0, 1, 1],
                        solution: `Inbromsning uppåt innebär acceleration nedåt: F_N = m·(g − a) = ${m} · (9,82 − ${formatSvNumber(a)}) ≈ ${formatSvNumber(nDown, 2)} N (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "rk_var_4",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const m = randChoice([14, 16, 20, 25]);
            const angle = randChoice([22, 25, 30, 32]);
            const mu = randChoice([0.15, 0.18, 0.22]);
            const g = 9.82;
            const rad = (angle * Math.PI) / 180;
            const fgPar = m * g * Math.sin(rad);
            const fn = m * g * Math.cos(rad);
            const ff = mu * fn;
            const a = (fgPar - ff) / m;
            return {
                text: `En kloss med massan ${m} kg glider utför ett lutande plan med lutningsvinkeln ${angle}°. Friktionstalet mellan klossen och planet är ${formatSvNumber(mu)}.`,
                svg: `<svg viewBox="0 0 260 120" class="w-64 h-28 bg-slate-50 rounded-xl border border-slate-200 p-2">
                    <polygon points="20,100 230,100 230,30" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>
                    <rect x="125" y="45" width="32" height="20" rx="3" fill="#4f46e5" transform="rotate(-18.4 140 55)"/>
                    <text x="52" y="94" font-size="11" font-weight="bold" fill="#312e81">${angle}°</text>
                </svg>`,
                parts: [
                    {
                        label: "a) Beräkna tyngdkraftens komposant parallellt med planet.",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fgPar,
                        eca: [0, 1, 0],
                        solution: `F_g∥ = m·g·sin(${angle}°) = ${m} · 9,82 · sin(${angle}°) ≈ ${formatSvNumber(fgPar, 2)} N (2 värdesiffror).`
                    },
                    {
                        label: "b) Bestäm klossens acceleration utför planet.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [0, 0, 2],
                        solution: `F_N = m·g·cos(${angle}°) ≈ ${fn.toFixed(1)} N, F_f = μ·F_N ≈ ${ff.toFixed(1)} N.\na = (F_g∥ − F_f) / m ≈ ${formatSvNumber(a, 2)} m/s² (2 värdesiffror).`
                    }
                ]
            };
        }
    },

    // --- OMRÅDE 2: ENERGI, ARBETE & EFFEKT ---
    {
        id: "ea_exact_1",
        area: "Energi, Arbete & Effekt",
        isExact: true,
        eca: [2, 1, 0],
        generate() {
            return {
                text: "En robotdammsugare dras uppför en ramp med längden 1,8 m och höjden 0,45 m. Dammsugarens massa är 3,4 kg och dragkraften parallellt med rampen är 12 N.",
                svg: `<svg viewBox="0 0 260 115" class="w-64 h-28 bg-slate-50 rounded-xl border border-slate-200 p-2">
                    <line x1="25" y1="95" x2="225" y2="95" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="25" y1="95" x2="225" y2="35" stroke="#4f46e5" stroke-width="3"/>
                    <line x1="225" y1="35" x2="225" y2="95" stroke="#64748b" stroke-dasharray="4" stroke-width="1.5"/>
                    <circle cx="115" cy="60" r="11" fill="#10b981" stroke="#065f46" stroke-width="2"/>
                    <line x1="126" y1="57" x2="165" y2="45" stroke="#dc2626" stroke-width="2.5"/>
                    <text x="145" y="40" font-size="10" font-weight="bold" fill="#dc2626">F = 12 N</text>
                    <text x="230" y="70" font-size="10" fill="#475569">0,45 m</text>
                    <text x="95" y="88" font-size="10" fill="#4f46e5">1,8 m</text>
                </svg>`,
                parts: [
                    {
                        label: "a) Hur stort arbete uträttar dragkraften längs hela rampen?",
                        unit: "J",
                        sigFigs: 2,
                        exactAnswer: 12 * 1.8,
                        eca: [1, 0, 0],
                        solution: "W = F · s = 12 · 1,8 = 21,6 J → 22 J (2 värdesiffror)."
                    },
                    {
                        label: "b) Beräkna verkningsgraden vid lyftet uppför rampen.",
                        unit: "%",
                        sigFigs: 2,
                        exactAnswer: ((3.4 * 9.82 * 0.45) / (12 * 1.8)) * 100,
                        eca: [1, 1, 0],
                        solution: "E_nyttig = m·g·h = 3,4 · 9,82 · 0,45 ≈ 15,02 J.\nη = E_nyttig / W = 15,02 / 21,6 ≈ 0,696 → 70 % (2 värdesiffror)."
                    }
                ]
            };
        }
    },
    {
        id: "ea_var_1",
        area: "Energi, Arbete & Effekt",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const m = randChoice([850, 920, 1100, 1250]);
            const h = randChoice([14, 18, 22, 25]);
            const t = randChoice([12, 15, 16, 20]);
            const g = 9.82;
            const ePot = m * g * h;
            const p = ePot / t;
            return {
                text: `En bygghiss lyfter en last med massan ${m} kg rakt upp till höjden ${h} m med konstant fart på ${t} s.`,
                parts: [
                    {
                        label: "a) Hur mycket lägesenergi vinner lasten?",
                        unit: "kJ",
                        sigFigs: 2,
                        exactAnswer: ePot / 1000,
                        eca: [1, 0, 0],
                        solution: `ΔE_p = m·g·h = ${m} · 9,82 · ${h} ≈ ${Math.round(ePot)} J = ${formatSvNumber(ePot / 1000, 2)} kJ (2 värdesiffror).`
                    },
                    {
                        label: "b) Vilken lyfteffekt krävs (bortse från friktion)?",
                        unit: "kW",
                        sigFigs: 2,
                        exactAnswer: p / 1000,
                        eca: [1, 0, 0],
                        solution: `P = E / t = ${Math.round(ePot)} / ${t} ≈ ${formatSvNumber(p / 1000, 2)} kW (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "ea_var_2",
        area: "Energi, Arbete & Effekt",
        isExact: false,
        eca: [0, 2, 1],
        generate() {
            const h = randChoice([8.5, 11, 14, 16]);
            const vBottom = randChoice([11, 13, 15, 16]);
            const g = 9.82;
            const vIdeal = Math.sqrt(2 * g * h);
            const lossPercent = (1 - (vBottom * vBottom) / (2 * g * h)) * 100;
            return {
                text: `En cyklist rullar från vila nedför en backe med höjdskillnaden ${formatSvNumber(h)} m. Längst ned i backen har cyklisten farten ${vBottom} m/s.`,
                parts: [
                    {
                        label: "a) Vilken fart hade cyklisten haft längst ned om luftmotstånd och friktion varit försumbara?",
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: vIdeal,
                        eca: [0, 1, 0],
                        solution: `m·g·h = m·v²/2 ⇒ v = √(2·g·h) = √(2 · 9,82 · ${formatSvNumber(h)}) ≈ ${formatSvNumber(vIdeal, 2)} m/s (2 värdesiffror).`
                    },
                    {
                        label: "b) Hur många procent av den ursprungliga lägesenergin har omvandlats till värme?",
                        unit: "%",
                        sigFigs: 2,
                        exactAnswer: lossPercent,
                        eca: [0, 1, 1],
                        solution: `Andel kvar som rörelseenergi: v² / (2gh) = ${vBottom}² / (2 · 9,82 · ${formatSvNumber(h)}).\nFörlust = 1 − v²/(2gh) ≈ ${formatSvNumber(lossPercent, 2)} % (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "ea_var_3",
        area: "Energi, Arbete & Effekt",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const m = randChoice([0.45, 0.60, 0.75]);
            const k = randChoice([180, 220, 260]);
            const x = randChoice([0.12, 0.15, 0.18]);
            const g = 9.82;
            const h = (0.5 * k * x * x) / (m * g);
            return {
                text: `En vagn med massan ${formatSvNumber(m)} kg trycks mot en fjäder med fjäderkonstanten ${k} N/m så att fjädern trycks ihop ${formatSvNumber(x)} m. När vagnen släpps skjuts den uppför en friktionsfri ramp.`,
                parts: [
                    {
                        label: "a) Hur hög stighöjd (vertikalt) når vagnen innan den stannar?",
                        unit: "m",
                        sigFigs: 2,
                        exactAnswer: h,
                        eca: [0, 1, 2],
                        solution: `Fjäderenergi blir lägesenergi: ½·k·x² = m·g·h.\nh = (0,5 · ${k} · ${formatSvNumber(x)}²) / (${formatSvNumber(m)} · 9,82) ≈ ${formatSvNumber(h, 2)} m (2 värdesiffror).`
                    }
                ]
            };
        }
    },

    // --- OMRÅDE 3: VÄRME & TERMODYNAMIK ---
    {
        id: "vt_exact_1",
        area: "Värme & Termodynamik",
        isExact: true,
        eca: [2, 0, 0],
        generate() {
            return {
                text: "En vattenkokare med effekten 2,0 kW värmer 0,85 kg vatten från 18 °C till 100 °C. Vattnets specifika värmekapacitet är 4,18 kJ/(kg·K).",
                parts: [
                    {
                        label: "a) Hur mycket värmeenergi tas upp av vattnet?",
                        unit: "kJ",
                        sigFigs: 2,
                        exactAnswer: 4.18 * 0.85 * 82,
                        eca: [1, 0, 0],
                        solution: "ΔT = 100 − 18 = 82 K.\nE = c · m · ΔT = 4,18 · 0,85 · 82 ≈ 291,3 kJ → 290 kJ (2 värdesiffror)."
                    },
                    {
                        label: "b) Hur lång tid tar uppvärmningen om kokarens verkningsgrad är 88 %?",
                        unit: "s",
                        sigFigs: 2,
                        exactAnswer: (4.18 * 0.85 * 82) / (2.0 * 0.88),
                        eca: [1, 0, 0],
                        solution: "P_nyttig = 0,88 · 2,0 = 1,76 kW.\nt = E / P_nyttig = 291,3 / 1,76 ≈ 165,5 s → 170 s (2 värdesiffror)."
                    }
                ]
            };
        }
    },
    {
        id: "vt_var_1",
        area: "Värme & Termodynamik",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const m = randChoice([1.2, 1.5, 1.8, 2.4]);
            const t1 = randChoice([12, 15, 16]);
            const t2 = randChoice([65, 75, 85]);
            const e = 4.18 * m * (t2 - t1);
            return {
                text: `Hur mycket energi krävs för att värma ${formatSvNumber(m)} kg vatten från ${t1} °C till ${t2} °C? (c_vatten = 4,18 kJ/(kg·K))`,
                parts: [
                    {
                        label: "a) Beräkna den tillförda värmeenergin.",
                        unit: "kJ",
                        sigFigs: 2,
                        exactAnswer: e,
                        eca: [2, 0, 0],
                        solution: `ΔT = ${t2} − ${t1} = ${t2 - t1} K.\nE = c · m · ΔT = 4,18 · ${formatSvNumber(m)} · ${t2 - t1} ≈ ${formatSvNumber(e, 2)} kJ (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "vt_var_2",
        area: "Värme & Termodynamik",
        isExact: false,
        eca: [0, 2, 1],
        generate() {
            const mIce = randChoice([0.15, 0.20, 0.25]);
            const tWater = randChoice([22, 24, 26]);
            const mWater = randChoice([1.4, 1.6, 1.8]);
            const c = 4.18;
            const ls = 334;
            const tFinal = (c * mWater * tWater - ls * mIce) / (c * (mWater + mIce));
            return {
                text: `En isbit med massan ${formatSvNumber(mIce)} kg och temperaturen 0,0 °C läggs i en termos med ${formatSvNumber(mWater)} kg vatten som har temperaturen ${tWater} °C. All is smälter. (l_smält = 334 kJ/kg, c_vatten = 4,18 kJ/(kg·K))`,
                parts: [
                    {
                        label: "a) Beräkna blandningens sluttemperatur.",
                        unit: "°C",
                        sigFigs: 2,
                        exactAnswer: tFinal,
                        eca: [0, 2, 1],
                        solution: `Avgiven värme = Upptagen värme:\nc·m_vatten·(${tWater} − T) = l_s·m_is + c·m_is·(T − 0)\n4,18·${formatSvNumber(mWater)}·(${tWater} − T) = 334·${formatSvNumber(mIce)} + 4,18·${formatSvNumber(mIce)}·T\nT ≈ ${formatSvNumber(tFinal, 2)} °C (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "vt_var_3",
        area: "Värme & Termodynamik",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const mSteel = randChoice([0.40, 0.50, 0.60]);
            const tSteel = randChoice([240, 260, 280]);
            const mWater = randChoice([0.80, 1.0, 1.2]);
            const tWater = 18;
            const cS = 0.46;
            const cW = 4.18;
            const tEnd = (cS * mSteel * tSteel + cW * mWater * tWater) / (cS * mSteel + cW * mWater);
            return {
                text: `Ett glödande stålblock med massan ${formatSvNumber(mSteel)} kg och temperaturen ${tSteel} °C sänks ned i ${formatSvNumber(mWater)} kg vatten som håller ${tWater} °C i ett välisolerat kärl. (c_stål = 0,46 kJ/(kg·K), c_vatten = 4,18 kJ/(kg·K))`,
                parts: [
                    {
                        label: "a) Vilken jämviktstemperatur får vattnet och stålblocket?",
                        unit: "°C",
                        sigFigs: 2,
                        exactAnswer: tEnd,
                        eca: [0, 1, 2],
                        solution: `c_stål·m_stål·(${tSteel} − T) = c_vatten·m_vatten·(T − ${tWater})\nT = (0,46·${formatSvNumber(mSteel)}·${tSteel} + 4,18·${formatSvNumber(mWater)}·${tWater}) / (0,46·${formatSvNumber(mSteel)} + 4,18·${formatSvNumber(mWater)}) ≈ ${formatSvNumber(tEnd, 2)} °C (2 värdesiffror).`
                    }
                ]
            };
        }
    },

    // --- OMRÅDE 4: TRYCK & ARKIMEDES PRINCIP ---
    {
        id: "ta_exact_1",
        area: "Tryck & Arkimedes princip",
        isExact: true,
        eca: [2, 1, 0],
        generate() {
            return {
                text: "En dykare befinner sig på 15 m djup i en sötvattensjö där vattnets densitet är 1000 kg/m³. Lufttrycket vid vattenytan är 101,3 kPa.",
                parts: [
                    {
                        label: "a) Beräkna vätsketrycket (övertrycket) på 15 m djup.",
                        unit: "kPa",
                        sigFigs: 2,
                        exactAnswer: (1000 * 9.82 * 15) / 1000,
                        eca: [1, 0, 0],
                        solution: "p_vätska = ρ · g · h = 1000 · 9,82 · 15 = 147 300 Pa ≈ 150 kPa (2 värdesiffror)."
                    },
                    {
                        label: "b) Beräkna totaltrycket på dykaren på detta djup.",
                        unit: "kPa",
                        sigFigs: 2,
                        exactAnswer: 101.3 + (1000 * 9.82 * 15) / 1000,
                        eca: [1, 1, 0],
                        solution: "p_tot = p₀ + p_vätska = 101,3 + 147,3 = 248,6 kPa → 250 kPa (2 värdesiffror)."
                    }
                ]
            };
        }
    },
    {
        id: "ta_var_1",
        area: "Tryck & Arkimedes princip",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const volDm3 = randChoice([2.5, 3.2, 4.0, 4.5]);
            const volM3 = volDm3 / 1000;
            const fLift = 1000 * 9.82 * volM3;
            return {
                text: `En boj med volymen ${formatSvNumber(volDm3)} dm³ hålls helt nedsänkt under ytan i sötvatten (ρ = 1000 kg/m³).`,
                parts: [
                    {
                        label: "a) Hur stor är lyftkraften från vattnet på bojen?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fLift,
                        eca: [2, 0, 0],
                        solution: `V = ${formatSvNumber(volDm3)} dm³ = ${formatSvNumber(volM3)} m³.\nF_lyft = ρ · V · g = 1000 · ${formatSvNumber(volM3)} · 9,82 ≈ ${formatSvNumber(fLift, 2)} N (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "ta_var_2",
        area: "Tryck & Arkimedes princip",
        isExact: false,
        eca: [0, 2, 1],
        generate() {
            const fAir = randChoice([14.0, 16.5, 18.0]);
            const fWater = randChoice([11.2, 13.0, 14.2]);
            const fLift = fAir - fWater;
            const vol = fLift / (1000 * 9.82);
            const rhoObj = (fAir / 9.82) / vol;
            return {
                text: `Ett metallföremål vägs med en dynamometer och ger utslaget ${formatSvNumber(fAir, 3)} N i luft. När föremålet sänks ned helt i vatten (ρ = 1000 kg/m³) visar dynamometern ${formatSvNumber(fWater, 3)} N.`,
                parts: [
                    {
                        label: "a) Hur stor är lyftkraften på föremålet?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fLift,
                        eca: [0, 1, 0],
                        solution: `F_lyft = F_luft − F_vatten = ${formatSvNumber(fAir, 3)} − ${formatSvNumber(fWater, 3)} = ${formatSvNumber(fLift, 2)} N (2 värdesiffror).`
                    },
                    {
                        label: "b) Bestäm föremålets densitet.",
                        unit: "kg/m³",
                        sigFigs: 2,
                        exactAnswer: rhoObj,
                        eca: [0, 1, 1],
                        solution: `V = F_lyft / (ρ_vatten · g) ≈ ${vol.toExponential(2)} m³.\nm = F_luft / g ≈ ${(fAir / 9.82).toFixed(2)} kg ⇒ ρ = m / V ≈ ${formatSvNumber(rhoObj, 2)} kg/m³ (2 värdesiffror).`
                    }
                ]
            };
        }
    },

    // --- OMRÅDE 5: IMPULS & GRAVITATION ---
    {
        id: "ig_exact_1",
        area: "Impuls & Gravitation",
        isExact: true,
        eca: [2, 1, 0],
        generate() {
            return {
                text: "En fotboll med massan 0,43 kg kommer rullande med hastigheten 6,0 m/s mot en spelare som sparkar tillbaka bollen i motsatt riktning med hastigheten 14 m/s. Kontakten mellan fot och boll varar i 0,025 s.",
                parts: [
                    {
                        label: "a) Beräkna beloppet av bollens rörelsemängdsändring (impulsen).",
                        unit: "Ns",
                        sigFigs: 2,
                        exactAnswer: 0.43 * (14 + 6.0),
                        eca: [1, 1, 0],
                        solution: "Välj utgångsriktningen som positiv: v₁ = −6,0 m/s, v₂ = +14 m/s.\nΔp = m·(v₂ − v₁) = 0,43 · (14 − (−6,0)) = 0,43 · 20 = 8,6 Ns (2 värdesiffror)."
                    },
                    {
                        label: "b) Hur stor genomsnittlig kraft påverkar bollen under sparken?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: (0.43 * 20) / 0.025,
                        eca: [1, 0, 0],
                        solution: "F = Δp / Δt = 8,6 / 0,025 = 344 N → 340 N (2 värdesiffror)."
                    }
                ]
            };
        }
    },
    {
        id: "ig_var_1",
        area: "Impuls & Gravitation",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const m = randChoice([1200, 1400, 1500]);
            const v = randChoice([15, 18, 20, 22]);
            const p = m * v;
            return {
                text: `En bil med massan ${m} kg kör med hastigheten ${v} m/s längs en rak väg.`,
                parts: [
                    {
                        label: "a) Beräkna bilens rörelsemängd.",
                        unit: "kg·m/s",
                        sigFigs: 2,
                        exactAnswer: p,
                        eca: [2, 0, 0],
                        solution: `p = m · v = ${m} · ${v} = ${formatSvNumber(p, 2)} kg·m/s (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "ig_var_2",
        area: "Impuls & Gravitation",
        isExact: false,
        eca: [0, 2, 1],
        generate() {
            const m1 = randChoice([1.5, 2.0, 2.5]);
            const v1 = randChoice([4.0, 4.8, 5.2]);
            const m2 = randChoice([3.0, 3.5, 4.0]);
            const vAfter = (m1 * v1) / (m1 + m2);
            return {
                text: `På en friktionsfri luftkuddebana kolliderar en vagn med massan ${formatSvNumber(m1)} kg och farten ${formatSvNumber(v1)} m/s med en stillastående vagn som har massan ${formatSvNumber(m2)} kg. Vagnarna hakar i varandra vid krocken.`,
                parts: [
                    {
                        label: "a) Vilken gemensam hastighet får vagnarna direkt efter kollisionen?",
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: vAfter,
                        eca: [0, 2, 1],
                        solution: `Rörelsemängdens bevarande: m₁·v₁ = (m₁ + m₂)·v.\nv = (${formatSvNumber(m1)} · ${formatSvNumber(v1)}) / (${formatSvNumber(m1)} + ${formatSvNumber(m2)}) ≈ ${formatSvNumber(vAfter, 2)} m/s (2 värdesiffror).`
                    }
                ]
            };
        }
    },
    {
        id: "ig_var_3",
        area: "Impuls & Gravitation",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const mSat = randChoice([450, 600, 800]);
            const altKm = randChoice([400, 500, 600]);
            const rEarth = 6.37e6;
            const mEarth = 5.97e24;
            const G = 6.67e-11;
            const r = rEarth + altKm * 1000;
            const fGrav = (G * mEarth * mSat) / (r * r);
            return {
                text: `En satellit med massan ${mSat} kg kretsar på höjden ${altKm} km över jordytan. Jordens radie är 6,37·10⁶ m och jordens massa är 5,97·10²⁴ kg. (G = 6,67·10⁻¹¹ N·m²/kg²)`,
                parts: [
                    {
                        label: "a) Beräkna gravitationskraften som jorden utövar på satelliten.",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fGrav,
                        eca: [0, 1, 2],
                        solution: `r = 6,37·10⁶ + ${altKm}·10³ = ${(r / 1e6).toFixed(2)}·10⁶ m.\nF = G·M·m / r² = (6,67·10⁻¹¹ · 5,97·10²⁴ · ${mSat}) / r² ≈ ${formatSvNumber(fGrav, 2)} N (2 värdesiffror).`
                    }
                ]
            };
        }
    }
];