// ============================================================
// UPPGIFTER.JS – 100 övningsuppgifter för Fysik 1 (E–A-nivå)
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

const G = 9.82;
const P0 = 101300;

window.QUESTION_BANK = [
    // ============================================================
    // OMRÅDE 1: RÖRELSE & KRAFTER (Uppgift 1–35)
    // ============================================================
    {
        id: "rk_gen_1",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const vKmh = randChoice([36, 54, 72, 90, 108]);
            const t = randChoice([4.0, 5.0, 6.0, 8.0]);
            const v = vKmh / 3.6;
            const s = v * t;
            return {
                text: `En cyklist håller den konstanta farten ${vKmh} km/h under ${formatSvNumber(t)} s.`,
                parts: [{
                    label: "Hur långt hinner cyklisten under denna tid?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: s,
                    eca: [1, 0, 0],
                    solution: `v = ${vKmh} / 3,6 = ${v} m/s.\ns = v · t = ${v} · ${formatSvNumber(t)} = ${formatSvNumber(s, 2)} m.`
                }]
            };
        }
    },
    {
        id: "rk_gen_2",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const v1Kmh = randChoice([36, 54]);
            const v2Kmh = randChoice([90, 108, 126]);
            const t = randChoice([4.5, 5.0, 6.0, 7.5]);
            const v1 = v1Kmh / 3.6;
            const v2 = v2Kmh / 3.6;
            const a = (v2 - v1) / t;
            const s = ((v1 + v2) / 2) * t;
            return {
                text: `En motorcykel accelererar likformigt från ${v1Kmh} km/h till ${v2Kmh} km/h på ${formatSvNumber(t)} s.`,
                parts: [
                    {
                        label: "a) Bestäm motorcykelns medelacceleration.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [1, 0, 0],
                        solution: `v₁ = ${v1} m/s, v₂ = ${v2} m/s.\na = (v₂ - v₁) / t = (${v2} - ${v1}) / ${formatSvNumber(t)} = ${formatSvNumber(a, 2)} m/s².`
                    },
                    {
                        label: "b) Hur långt kör motorcykeln under accelerationen?",
                        unit: "m",
                        sigFigs: 2,
                        exactAnswer: s,
                        eca: [1, 0, 0],
                        solution: `s = ((v₁ + v₂) / 2) · t = ((${v1} + ${v2}) / 2) · ${formatSvNumber(t)} = ${formatSvNumber(s, 2)} m.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_3",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const m = randInt(800, 1600);
            const a = randChoice([1.5, 2.0, 2.5, 3.2]);
            const f = m * a;
            return {
                text: `En bil med massan ${m} kg accelererar rakt fram med accelerationen ${formatSvNumber(a)} m/s².`,
                parts: [{
                    label: "Hur stor är den resulterande kraften på bilen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [1, 0, 0],
                    solution: `F_res = m · a = ${m} · ${formatSvNumber(a)} = ${formatSvNumber(f, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_4",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const m = randInt(45, 95);
            const fn = m * G;
            return {
                text: `En person med massan ${m} kg står stilla på ett horisontellt golv.`,
                parts: [{
                    label: "Hur stor är normalkraften från golvet på personen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fn,
                    eca: [1, 0, 0],
                    solution: `Eftersom personen är i vila är F_N = F_g = m · g = ${m} · 9,82 = ${formatSvNumber(fn, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_5",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const m1 = randInt(50, 80);
            const m2 = randInt(15, 35);
            const fnBox = (m1 + m2) * G;
            const fnPerson = m1 * G;
            return {
                text: `Sara väger ${m1} kg och står ovanpå en trälåda som väger ${m2} kg. Lådan vilar plant på ett horisontellt betonggolv.`,
                parts: [
                    {
                        label: "a) Hur stor är normalkraften från golvet på lådan?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fnBox,
                        eca: [1, 0, 0],
                        solution: `F_N,låda = (m_Sara + m_låda) · g = (${m1} + ${m2}) · 9,82 = ${formatSvNumber(fnBox, 2)} N.`
                    },
                    {
                        label: "b) Hur stor är normalkraften från lådan på Sara?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fnPerson,
                        eca: [1, 0, 0],
                        solution: `F_N,Sara = m_Sara · g = ${m1} · 9,82 = ${formatSvNumber(fnPerson, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_6",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const f1 = randInt(3, 8);
            const f2 = randInt(4, 9);
            const fres = Math.hypot(f1, f2);
            return {
                text: `Ett föremål påverkas av två vinkelräta krafter: ${f1} N rakt norrut och ${f2} N rakt österut.`,
                parts: [{
                    label: "Bestäm storleken av den resulterande kraften.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fres,
                    eca: [1, 0, 0],
                    solution: `Pythagoras sats ger F_res = √(${f1}² + ${f2}²) = √(${f1 * f1 + f2 * f2}) = ${formatSvNumber(fres, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_7",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const v1 = randChoice([24, 30, 36]);
            const v2 = randChoice([12, 15, 18]);
            const vMedelTime = (v1 + v2) / 2;
            const vMedelDist = (2 * v1 * v2) / (v1 + v2);
            return {
                text: `En löpare springer först med farten ${v1} km/h och därefter med farten ${v2} km/h.`,
                parts: [
                    {
                        label: "a) Vad blir medelfarten om hon springer lika lång tid med vardera farten?",
                        unit: "km/h",
                        sigFigs: 2,
                        exactAnswer: vMedelTime,
                        eca: [1, 0, 0],
                        solution: `Vid lika lång tid är medelfarten medelvärdet: (${v1} + ${v2}) / 2 = ${formatSvNumber(vMedelTime, 2)} km/h.`
                    },
                    {
                        label: "b) Vad blir medelfarten om hon springer lika lång sträcka (t.ex. 1 km) med vardera farten?",
                        unit: "km/h",
                        sigFigs: 2,
                        exactAnswer: vMedelDist,
                        eca: [0, 1, 0],
                        solution: `v_medel = s_tot / t_tot = 2 / (1/${v1} + 1/${v2}) = (2 · ${v1} · ${v2}) / (${v1} + ${v2}) = ${formatSvNumber(vMedelDist, 2)} km/h.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_8",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const m = randChoice([1.5, 2.0, 2.5, 3.0]);
            const mu = randChoice([0.20, 0.25, 0.30, 0.35]);
            const fPull = Math.round(m * G * mu);
            const realMu = fPull / (m * G);
            return {
                text: `Ett träblock med massan ${formatSvNumber(m)} kg dras med konstant hastighet längs en horisontell bänk med en horisontell kraft på ${fPull} N.`,
                parts: [{
                    label: "Bestäm friktionstalet mellan blocket och bänken.",
                    unit: "",
                    sigFigs: 2,
                    exactAnswer: realMu,
                    eca: [0, 1, 0],
                    solution: `Konstant hastighet ⇒ F_f = F_drag = ${fPull} N.\nF_N = m · g = ${formatSvNumber(m)} · 9,82 = ${formatSvNumber(m * G, 3)} N.\nμ = F_f / F_N = ${fPull} / ${formatSvNumber(m * G, 3)} = ${formatSvNumber(realMu, 2)}.`
                }]
            };
        }
    },
    {
        id: "rk_gen_9",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const mBlock = randChoice([1.2, 1.5, 1.8, 2.4]);
            const mWeightG = randChoice([250, 300, 350, 400]);
            const mWeight = mWeightG / 1000;
            const mu = mWeight / mBlock;
            return {
                text: `En vagn utan hjul (ett metallblock) med massan ${formatSvNumber(mBlock)} kg glider med konstant hastighet längs ett horisontellt bord. Blocket är via en lättrörlig trissa vid bordskanten kopplat till en hängande vikt på ${mWeightG} g.`,
                parts: [{
                    label: "Beräkna friktionstalet mellan metallblocket och bordet.",
                    unit: "",
                    sigFigs: 2,
                    exactAnswer: mu,
                    eca: [0, 2, 0],
                    solution: `Konstant hastighet ⇒ F_f = F_g,vikt = ${formatSvNumber(mWeight)} · g.\nF_N = m_block · g = ${formatSvNumber(mBlock)} · g.\nμ = F_f / F_N = ${formatSvNumber(mWeight)} / ${formatSvNumber(mBlock)} = ${formatSvNumber(mu, 2)}.`
                }]
            };
        }
    },
    {
        id: "rk_gen_10",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const fStatic = randChoice([12, 15, 18, 20]);
            const fPull = randChoice([28, 32, 36, 40]);
            const m = fStatic / G;
            const fres = fPull - fStatic;
            const a = fres / m;
            return {
                text: `En vikt hänger stilla i en fjädervåg (dynamometer), som då visar ${fStatic} N. Vikten dras sedan rakt nedåt tills dynamometern visar ${fPull} N, varefter den släpps.`,
                parts: [{
                    label: "Hur stor acceleration har vikten omedelbart efter att den släppts?",
                    unit: "m/s²",
                    sigFigs: 2,
                    exactAnswer: a,
                    eca: [0, 2, 0],
                    solution: `Massan är m = F_g / g = ${fStatic} / 9,82 = ${formatSvNumber(m, 3)} kg.\nNär vikten släpps är den uppåtriktade fjäderkraften ${fPull} N och tyngdkraften ${fStatic} N nedåt.\nF_res = ${fPull} - ${fStatic} = ${fres} N uppåt.\na = F_res / m = ${fres} / ${formatSvNumber(m, 3)} = ${formatSvNumber(a, 2)} m/s².`
                }]
            };
        }
    },
    {
        id: "rk_gen_11",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const mA = randChoice([0.80, 0.95, 1.10, 1.25]);
            const mB = randChoice([0.20, 0.25, 0.30, 0.35]);
            const f = randChoice([2.4, 3.0, 3.6, 4.2]);
            const a = f / (mA + mB);
            const fLine = mA * a;
            return {
                text: `På en friktionsfri horisontell luftkuddebana finns två vagnar A och B med massorna ${formatSvNumber(mA)} kg och ${formatSvNumber(mB)} kg. De är hopkopplade med en tunn lina. Man drar i vagn B med kraften ${formatSvNumber(f)} N framåt.`,
                parts: [{
                    label: "Beräkna spännkraften i linan mellan vagnarna.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fLine,
                    eca: [0, 2, 0],
                    solution: `Hela systemets acceleration: a = F / (m_A + m_B) = ${formatSvNumber(f)} / (${formatSvNumber(mA)} + ${formatSvNumber(mB)}) = ${formatSvNumber(a, 3)} m/s².\nSpännkraften drar enbart vagn A: F_lina = m_A · a = ${formatSvNumber(mA)} · ${formatSvNumber(a, 3)} = ${formatSvNumber(fLine, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_12",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 2, 0],
        generate() {
            const m = randInt(52, 78);
            const mApp = m - randInt(2, 5);
            const t = randChoice([4.0, 4.5, 5.0, 6.0]);
            const fg = m * G;
            const fn = mApp * G;
            const a = (fg - fn) / m;
            const vMax = a * t;
            return {
                text: `En elev med massan ${m} kg står på en badrumsvåg i en hiss. När hissen startar nedåt visar vågen ${mApp} kg under ${formatSvNumber(t)} s innan den återgår till att visa ${m} kg.`,
                parts: [
                    {
                        label: "a) Hur stor är normalkraften från vågen under accelerationen?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fn,
                        eca: [1, 0, 0],
                        solution: `F_N = m_visad · g = ${mApp} · 9,82 = ${formatSvNumber(fn, 2)} N.`
                    },
                    {
                        label: "b) Vilken högsta hastighet uppnår hissen?",
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: vMax,
                        eca: [0, 2, 0],
                        solution: `F_res = F_g - F_N = (${m} - ${mApp}) · 9,82 = ${formatSvNumber(fg - fn, 3)} N nedåt.\na = F_res / m = ${formatSvNumber(a, 3)} m/s².\nv = a · t = ${formatSvNumber(a, 3)} · ${formatSvNumber(t)} = ${formatSvNumber(vMax, 2)} m/s.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_13",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randChoice([2.0, 2.5, 3.0, 4.0]);
            const f = randChoice([18, 20, 24, 28]);
            const deg = randChoice([15, 20, 25]);
            const mu = randChoice([0.20, 0.25, 0.30]);
            const rad = deg * Math.PI / 180;
            const fx = f * Math.cos(rad);
            const fy = f * Math.sin(rad);
            const fn = m * G - fy;
            const ff = mu * fn;
            const fres = fx - ff;
            const s = randChoice([2.0, 2.5, 3.0]);
            const ek = fres * s;
            return {
                text: `En kloss med massan ${formatSvNumber(m)} kg dras längs ett horisontellt golv med en kraft F = ${f} N riktad ${deg}° snett uppåt mot horisontalplanet. Friktionstalet är ${formatSvNumber(mu)}.`,
                parts: [
                    {
                        label: "a) Hur stor är den resulterande kraften i horisontell led?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fres,
                        eca: [0, 1, 0],
                        solution: `F_x = ${f} · cos(${deg}°) = ${formatSvNumber(fx, 3)} N.\nF_y = ${f} · sin(${deg}°) = ${formatSvNumber(fy, 3)} N.\nF_N = m · g - F_y = ${formatSvNumber(fn, 3)} N.\nF_f = μ · F_N = ${formatSvNumber(ff, 3)} N.\nF_res = F_x - F_f = ${formatSvNumber(fres, 2)} N.`
                    },
                    {
                        label: `b) Vilken kinetisk energi har klossen efter att ha dragits ${formatSvNumber(s)} m från vila?`,
                        unit: "J",
                        sigFigs: 2,
                        exactAnswer: ek,
                        eca: [0, 1, 0],
                        solution: `E_k = W_res = F_res · s = ${formatSvNumber(fres, 3)} · ${formatSvNumber(s)} = ${formatSvNumber(ek, 2)} J.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_14",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 3, 0],
        generate() {
            const fb = randChoice([25, 30, 35, 40]);
            const deg = randChoice([30, 40, 45, 50]); // vinkel mot lodlinjen (180 - 135 = 45)
            const rad = deg * Math.PI / 180;
            const fg = fb * Math.cos(rad);
            const m = fg / G;
            const fa = fb * Math.sin(rad);
            return {
                text: `En vikt hänger i en lodrät tråd C från en knutpunkt O. Knutpunkten hålls uppe av en horisontell tråd A åt vänster och en snedställd tråd B som bildar vinkeln ${180 - deg}° med tråd A. Kraften i tråd B är ${fb} N.`,
                parts: [
                    {
                        label: "a) Bestäm viktens massa.",
                        unit: "kg",
                        sigFigs: 2,
                        exactAnswer: m,
                        eca: [0, 2, 0],
                        solution: `Vinkeln mellan tråd B och lodlinjen är ${180 - deg}° - 90° = ${deg}°.\nVertikal jämvikt: F_B · cos(${deg}°) = F_g = m · g.\nm = (${fb} · cos(${deg}°)) / 9,82 = ${formatSvNumber(m, 2)} kg.`
                    },
                    {
                        label: "b) Bestäm spännkraften i den horisontella tråden A.",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fa,
                        eca: [0, 1, 0],
                        solution: `Horisontell jämvikt: F_A = F_B · sin(${deg}°) = ${fb} · sin(${deg}°) = ${formatSvNumber(fa, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_15",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const m = randChoice([8, 10, 12, 15]);
            const deg = randChoice([25, 30, 35]);
            const mu = randChoice([0.28, 0.32, 0.36]);
            const rad = deg * Math.PI / 180;
            // F cos(deg) = mu * (mg - F sin(deg)) => F (cos(deg) + mu sin(deg)) = mu mg
            const f = (mu * m * G) / (Math.cos(rad) + mu * Math.sin(rad));
            return {
                text: `En låda med massan ${m} kg står på ett horisontellt golv. Du drar i lådan med en kraft F som bildar vinkeln ${deg}° snett uppåt mot horisontalplanet. Friktionskraften är som mest ${Math.round(mu * 100)} % av normalkraften.`,
                parts: [{
                    label: "Hur stor måste kraften F vara för att lådan precis ska börja glida?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [0, 0, 2],
                    solution: `Gränsfall för glidning: F_x = F_f,max.\nF · cos(${deg}°) = μ · (m · g - F · sin(${deg}°)).\nF · (cos(${deg}°) + ${formatSvNumber(mu)} · sin(${deg}°)) = ${formatSvNumber(mu)} · ${m} · 9,82.\nF = ${formatSvNumber(f, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_16",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const v1 = randChoice([2, 3, 4]);
            const v2 = randChoice([5, 6, 8]);
            const t1 = randChoice([2, 3, 4]);
            const t2 = randChoice([3, 4, 5]);
            // Trapets under v-t-graf: först konstant v1 i t1 s, sedan linjär ökning till v2 under t2 s
            const s = v1 * t1 + ((v1 + v2) / 2) * t2;
            return {
                text: `En vagn rör sig rakt fram. Under de första ${t1} s håller den konstanta farten ${v1} m/s. Därefter accelererar den likformigt under ${t2} s upp till farten ${v2} m/s.`,
                parts: [{
                    label: `Hur lång sträcka har vagnen färdats totalt på ${t1 + t2} s?`,
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: s,
                    eca: [0, 1, 0],
                    solution: `Sträckan motsvarar arean under v-t-grafen:\ns = s₁ + s₂ = ${v1} · ${t1} + ((${v1} + ${v2}) / 2) · ${t2} = ${v1 * t1} + ${((v1 + v2) / 2) * t2} = ${formatSvNumber(s, 2)} m.`
                }]
            };
        }
    },
    {
        id: "rk_gen_17",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const f1 = randInt(120, 250);
            const f2 = randInt(300, 450);
            return {
                text: `En tung soffa står stilla på ett vardagsrumsgolv. För att få soffan att börja glida krävs en horisontell kraft på ${f2} N. Kalle trycker horisontellt på soffan med kraften ${f1} N åt höger, men soffan rubbas inte.`,
                parts: [{
                    label: "Hur stor är friktionskraften från golvet på soffan i detta ögonblick?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f1,
                    eca: [1, 0, 0],
                    solution: `Eftersom soffan är i vila råder kraftjämvikt. Friktionskraften är lika stor som den påskjutande kraften, dvs. ${f1} N (riktad åt vänster).`
                }]
            };
        }
    },
    {
        id: "rk_gen_18",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 1],
        generate() {
            const deg = randChoice([15, 20, 25, 30]);
            const m = randInt(10, 25);
            const rad = deg * Math.PI / 180;
            const fgx = m * G * Math.sin(rad);
            const fn = m * G * Math.cos(rad);
            return {
                text: `En kälke med massan ${m} kg står på en snötäckt backe som lutar ${deg}° mot horisontalplanet.`,
                parts: [
                    {
                        label: "a) Hur stor är tyngdkraftens komposant parallellt med backen?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fgx,
                        eca: [0, 1, 0],
                        solution: `F_gx = m · g · sin(${deg}°) = ${m} · 9,82 · sin(${deg}°) = ${formatSvNumber(fgx, 2)} N.`
                    },
                    {
                        label: "b) Hur stor är normalkraften från backen på kälken?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fn,
                        eca: [0, 0, 1],
                        solution: `F_N = F_gy = m · g · cos(${deg}°) = ${m} · 9,82 · cos(${deg}°) = ${formatSvNumber(fn, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_19",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const deg = randChoice([18, 22, 26, 30]);
            const mu = randChoice([0.12, 0.15, 0.18]);
            const rad = deg * Math.PI / 180;
            const a = G * (Math.sin(rad) - mu * Math.cos(rad));
            const s = randChoice([8, 12, 15]);
            const v = Math.sqrt(2 * a * s);
            return {
                text: `En skidåkare åker rakt nedför en backe med lutningen ${deg}°. Friktionstalet mellan skidorna och snön är ${formatSvNumber(mu)}. Luftmotståndet försummas.`,
                parts: [
                    {
                        label: "a) Bestäm skidåkarens acceleration nedför backen.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [0, 0, 1],
                        solution: `a = g · (sin(${deg}°) - μ · cos(${deg}°)) = 9,82 · (sin(${deg}°) - ${formatSvNumber(mu)} · cos(${deg}°)) = ${formatSvNumber(a, 2)} m/s².`
                    },
                    {
                        label: `b) Vilken fart har skidåkaren efter ${s} m om starten sker från vila?`,
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: v,
                        eca: [0, 0, 1],
                        solution: `v = √(2 · a · s) = √(2 · ${formatSvNumber(a, 3)} · ${s}) = ${formatSvNumber(v, 2)} m/s.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_20",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const m = randInt(900, 1400);
            const vKmh = randChoice([54, 72, 90]);
            const v = vKmh / 3.6;
            const s = randChoice([25, 36, 45]);
            const a = (v * v) / (2 * s);
            const f = m * a;
            return {
                text: `En bil med massan ${m} kg kör i ${vKmh} km/h och panikbromsar till stillastående på sträckan ${s} m.`,
                parts: [{
                    label: "Hur stor är den genomsnittliga bromskraften på bilen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [1, 1, 0],
                    solution: `v₀ = ${v} m/s.\na = v₀² / (2 · s) = ${v}² / (2 · ${s}) = ${formatSvNumber(a, 3)} m/s².\nF = m · a = ${m} · ${formatSvNumber(a, 3)} = ${formatSvNumber(f, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_21",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const t = randChoice([1.8, 2.2, 2.5, 3.0]);
            const v = G * t;
            const h = 0.5 * G * t * t;
            return {
                text: `En sten släpps från vila från en bro och träffar vattenytan efter ${formatSvNumber(t)} s. Bortse från luftmotstånd.`,
                parts: [
                    {
                        label: "a) Med vilken hastighet träffar stenen vattnet?",
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: v,
                        eca: [1, 0, 0],
                        solution: `v = g · t = 9,82 · ${formatSvNumber(t)} = ${formatSvNumber(v, 2)} m/s.`
                    },
                    {
                        label: "b) Hur högt över vattenytan befann sig stenen när den släpptes?",
                        unit: "m",
                        sigFigs: 2,
                        exactAnswer: h,
                        eca: [1, 0, 0],
                        solution: `h = (g · t²) / 2 = (9,82 · ${formatSvNumber(t)}²) / 2 = ${formatSvNumber(h, 2)} m.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_22",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const v0 = randChoice([12, 15, 18, 20]);
            const tTop = v0 / G;
            const tTot = 2 * tTop;
            return {
                text: `En tennisboll kastas rakt uppåt från marken med utgångshastigheten ${v0} m/s. Luftmotståndet försummas.`,
                parts: [{
                    label: "Hur lång tid tar det innan bollen landar på marken igen?",
                    unit: "s",
                    sigFigs: 2,
                    exactAnswer: tTot,
                    eca: [0, 1, 0],
                    solution: `Vid högsta punkten är v = 0 ⇒ t_upp = v₀ / g = ${v0} / 9,82 = ${formatSvNumber(tTop, 3)} s.\nTotal tid i luften är 2 · t_upp = ${formatSvNumber(tTot, 2)} s.`
                }]
            };
        }
    },
    {
        id: "rk_gen_23",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randInt(55, 85);
            const a = randChoice([1.2, 1.5, 1.8, 2.2]);
            const fnUp = m * (G + a);
            const fnDown = m * (G - a);
            return {
                text: `En person med massan ${m} kg står på en våg i en hiss.`,
                parts: [
                    {
                        label: `a) Hur stor är normalkraften från vågen när hissen accelererar uppåt med ${formatSvNumber(a)} m/s²?`,
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fnUp,
                        eca: [0, 1, 0],
                        solution: `F_N - F_g = m · a ⇒ F_N = m · (g + a) = ${m} · (9,82 + ${formatSvNumber(a)}) = ${formatSvNumber(fnUp, 2)} N.`
                    },
                    {
                        label: `b) Hur stor är normalkraften när hissen bromsar in på väg uppåt med retardationen ${formatSvNumber(a)} m/s²?`,
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fnDown,
                        eca: [0, 1, 0],
                        solution: `Inbromsning uppåt innebär acceleration nedåt: F_N = m · (g - a) = ${m} · (9,82 - ${formatSvNumber(a)}) = ${formatSvNumber(fnDown, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_24",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m1 = randChoice([2.0, 3.0, 4.0]);
            const m2 = randChoice([1.0, 1.5, 2.0]);
            const a = (m2 * G) / (m1 + m2);
            const fLine = m1 * a;
            return {
                text: `Ett block med massan ${formatSvNumber(m1)} kg ligger på ett friktionsfritt horisontellt bord. Det är via ett snöre över en lätt trissa kopplat till en hängande vikt med massan ${formatSvNumber(m2)} kg.`,
                parts: [
                    {
                        label: "a) Beräkna systemets acceleration när det släpps.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [0, 1, 0],
                        solution: `Drivande kraft är viktens tyngd: F_g2 = ${formatSvNumber(m2)} · 9,82 = ${formatSvNumber(m2 * G, 3)} N.\na = F_g2 / (m₁ + m₂) = ${formatSvNumber(m2 * G, 3)} / (${formatSvNumber(m1)} + ${formatSvNumber(m2)}) = ${formatSvNumber(a, 2)} m/s².`
                    },
                    {
                        label: "b) Beräkna spännkraften i snöret.",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fLine,
                        eca: [0, 1, 0],
                        solution: `F_snöre = m₁ · a = ${formatSvNumber(m1)} · ${formatSvNumber(a, 3)} = ${formatSvNumber(fLine, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_25",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const vA = randChoice([4, 5, 6]);
            const aB = randChoice([1.5, 2.0, 2.5]);
            const tCatch = (2 * vA) / aB;
            const sCatch = vA * tCatch;
            return {
                text: `Bil A kör förbi ett vägmärke med den konstanta farten ${vA} m/s. Precis i samma ögonblick startar bil B från vila vid vägmärket och accelererar efter bil A med den konstanta accelerationen ${formatSvNumber(aB)} m/s².`,
                parts: [
                    {
                        label: "a) Efter hur lång tid hinner bil B ikapp bil A?",
                        unit: "s",
                        sigFigs: 2,
                        exactAnswer: tCatch,
                        eca: [0, 1, 1],
                        solution: `Sträckorna är lika vid upphinnandet: v_A · t = (a_B · t²) / 2.\nt = (2 · v_A) / a_B = (2 · ${vA}) / ${formatSvNumber(aB)} = ${formatSvNumber(tCatch, 2)} s.`
                    },
                    {
                        label: "b) Hur långt från vägmärket sker omkörningen?",
                        unit: "m",
                        sigFigs: 2,
                        exactAnswer: sCatch,
                        eca: [0, 0, 1],
                        solution: `s = v_A · t = ${vA} · ${formatSvNumber(tCatch, 3)} = ${formatSvNumber(sCatch, 2)} m.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_26",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const m = randInt(40, 75);
            const deg = randChoice([25, 30, 35, 40]);
            const rad = deg * Math.PI / 180;
            const fg = m * G;
            const fLine = fg / (2 * Math.sin(rad));
            return {
                text: `En gatuarmatur med massan ${m} kg hänger mitt på en spänd vajer mellan två husväggar. Vajern bildar vinkeln ${deg}° med horisontalplanet på båda sidor om armaturen.`,
                parts: [{
                    label: "Hur stor är spännkraften i vardera halvan av vajern?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fLine,
                    eca: [0, 0, 3],
                    solution: `Vertikal kraftjämvikt ger: 2 · F_vajer · sin(${deg}°) = m · g.\nF_vajer = (${m} · 9,82) / (2 · sin(${deg}°)) = ${formatSvNumber(fLine, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_27",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const s1 = randInt(120, 200);
            const t1 = randInt(20, 30);
            const s2 = randInt(80, 150);
            const t2 = randInt(15, 25);
            const vMedel = (s1 + s2) / (t1 + t2);
            return {
                text: `En robot kör först ${s1} m norrut på ${t1} s och vänder sedan om och kör ${s2} m söderut på ${t2} s.`,
                parts: [{
                    label: "Vad blir robotens medelfart under hela rörelsen?",
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: vMedel,
                    eca: [1, 0, 0],
                    solution: `Medelfart = total tillryggalagd sträcka / total tid = (${s1} + ${s2}) / (${t1} + ${t2}) = ${formatSvNumber(vMedel, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "rk_gen_28",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const m = randInt(1200, 1800);
            const vKmh = randChoice([72, 90, 108]);
            const v = vKmh / 3.6;
            const mu = randChoice([0.65, 0.75, 0.80]);
            const a = mu * G;
            const s = (v * v) / (2 * a);
            return {
                text: `En bil kör i ${vKmh} km/h på torr asfalt där friktionstalet vid låsta hjul är ${formatSvNumber(mu)}.`,
                parts: [{
                    label: "Hur lång blir bromssträckan vid maximal inbromsning?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: s,
                    eca: [0, 1, 0],
                    solution: `F_f = μ · m · g ⇒ a = μ · g = ${formatSvNumber(mu)} · 9,82 = ${formatSvNumber(a, 3)} m/s².\nv₀ = ${v} m/s.\ns = v₀² / (2 · a) = ${v}² / (2 · ${formatSvNumber(a, 3)}) = ${formatSvNumber(s, 2)} m.`
                }]
            };
        }
    },
    {
        id: "rk_gen_29",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const m1 = randChoice([3.0, 4.0, 5.0]);
            const m2 = randChoice([2.0, 2.5, 3.5]);
            const a = ((m1 - m2) * G) / (m1 + m2);
            const fLine = m2 * (G + a);
            return {
                text: `Över en lätt, friktionsfri trissa hänger ett snöre med två vikter på ${formatSvNumber(m1)} kg och ${formatSvNumber(m2)} kg (Atwoods fallmaskin). Systemet släpps från vila.`,
                parts: [
                    {
                        label: "a) Bestäm vikternas acceleration.",
                        unit: "m/s²",
                        sigFigs: 2,
                        exactAnswer: a,
                        eca: [0, 0, 1],
                        solution: `F_res = (m₁ - m₂) · g.\na = ((m₁ - m₂) · g) / (m₁ + m₂) = ((${formatSvNumber(m1)} - ${formatSvNumber(m2)}) · 9,82) / (${formatSvNumber(m1)} + ${formatSvNumber(m2)}) = ${formatSvNumber(a, 2)} m/s².`
                    },
                    {
                        label: "b) Bestäm spännkraften i snöret under rörelsen.",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fLine,
                        eca: [0, 0, 1],
                        solution: `För den lättare vikten som accelererar uppåt gäller: F_snöre - m₂ · g = m₂ · a ⇒ F_snöre = ${formatSvNumber(m2)} · (9,82 + ${formatSvNumber(a, 3)}) = ${formatSvNumber(fLine, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "rk_gen_30",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const m = randChoice([0.40, 0.50, 0.60]);
            const v1 = randChoice([12, 15, 18]);
            const v2 = randChoice([8, 10, 12]);
            const t = randChoice([0.04, 0.05, 0.08]);
            const f = (m * (v1 + v2)) / t;
            return {
                text: `En fotboll med massan ${formatSvNumber(m)} kg kommer rullande med farten ${v1} m/s rakt emot en spelare som sparkar tillbaka den i motsatt riktning med farten ${v2} m/s. Kontakten mellan fot och boll varar i ${formatSvNumber(t)} s.`,
                parts: [{
                    label: "Beräkna den genomsnittliga kraft som foten påverkar bollen med.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [1, 1, 0],
                    solution: `Hastighetsändringen är Δv = ${v2} - (-${v1}) = ${v1 + v2} m/s.\na = Δv / Δt = ${v1 + v2} / ${formatSvNumber(t)} = ${formatSvNumber((v1 + v2) / t, 3)} m/s².\nF = m · a = ${formatSvNumber(m)} · ${formatSvNumber((v1 + v2) / t, 3)} = ${formatSvNumber(f, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_31",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const f1 = randInt(40, 70);
            const f2 = randInt(40, 70);
            const deg = 60;
            const fres = Math.sqrt(f1 * f1 + f2 * f2 + 2 * f1 * f2 * Math.cos(deg * Math.PI / 180));
            return {
                text: `Två bogserbåtar drar en pråm med krafterna ${f1} kN och ${f2} kN. Vinkeln mellan draglinorna är ${deg}°.`,
                parts: [{
                    label: "Beräkna storleken av den resulterande dragkraften på pråmen.",
                    unit: "kN",
                    sigFigs: 2,
                    exactAnswer: fres,
                    eca: [0, 1, 0],
                    solution: `Cosinussatsen (eller komposantuppdelning) ger:\nF_res = √(${f1}² + ${f2}² + 2 · ${f1} · ${f2} · cos(60°)) = ${formatSvNumber(fres, 2)} kN.`
                }]
            };
        }
    },
    {
        id: "rk_gen_32",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const mTruck = randInt(12, 20);
            const mCar = randChoice([1200, 1500]);
            const f = randInt(45, 85);
            return {
                text: `En lastbil med massan ${mTruck} ton kolliderar med en personbil med massan ${mCar} kg. I kollisionsögonblicket påverkar lastbilen personbilen med kraften ${f} kN.`,
                parts: [{
                    label: "Hur stor kraft påverkar personbilen lastbilen med i samma ögonblick?",
                    unit: "kN",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [1, 0, 0],
                    solution: `Enligt Newtons tredje lag (lagen om verkan och återverkan) är krafterna mellan kropparna alltid lika stora och motriktade, dvs. ${f} kN.`
                }]
            };
        }
    },
    {
        id: "rk_gen_33",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randChoice([0.15, 0.20, 0.25]);
            const fAir = randChoice([0.45, 0.60, 0.75]);
            const fg = m * G;
            const a = (fg - fAir) / m;
            return {
                text: `En boll med massan ${Math.round(m * 1000)} g faller rakt nedåt genom luften. Vid ett visst ögonblick är luftmotståndet ${formatSvNumber(fAir)} N.`,
                parts: [{
                    label: "Hur stor är bollens acceleration i detta ögonblick?",
                    unit: "m/s²",
                    sigFigs: 2,
                    exactAnswer: a,
                    eca: [0, 2, 0],
                    solution: `F_g = m · g = ${formatSvNumber(m)} · 9,82 = ${formatSvNumber(fg, 3)} N.\nF_res = F_g - F_luft = ${formatSvNumber(fg, 3)} - ${formatSvNumber(fAir)} = ${formatSvNumber(fg - fAir, 3)} N.\na = F_res / m = ${formatSvNumber(a, 2)} m/s².`
                }]
            };
        }
    },
    {
        id: "rk_gen_34",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const m = randInt(15, 30);
            const deg = randChoice([20, 25, 30]);
            const mu = randChoice([0.18, 0.22, 0.26]);
            const rad = deg * Math.PI / 180;
            const fPush = m * G * (Math.sin(rad) + mu * Math.cos(rad));
            return {
                text: `En låda med massan ${m} kg ska skjutas med konstant hastighet rakt uppför ett lutande plan med lutningsvinkeln ${deg}°. Friktionstalet mellan lådan och planet är ${formatSvNumber(mu)}.`,
                parts: [{
                    label: "Hur stor kraft parallellt med planet krävs för att hålla lådan i jämn rörelse uppför?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fPush,
                    eca: [0, 0, 3],
                    solution: `Konstant hastighet ⇒ F_skjut = F_gx + F_f.\nF_gx = m · g · sin(${deg}°), F_f = μ · m · g · cos(${deg}°).\nF_skjut = ${m} · 9,82 · (sin(${deg}°) + ${formatSvNumber(mu)} · cos(${deg}°)) = ${formatSvNumber(fPush, 2)} N.`
                }]
            };
        }
    },
    {
        id: "rk_gen_35",
        area: "Rörelse & Krafter",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const v0 = randChoice([8, 10, 12]);
            const hCliff = randChoice([15, 20, 25]);
            // Kastas rakt uppåt från en klippa på höjden hCliff -> slår i marken nedanför:
            // v^2 = v0^2 + 2 g hCliff
            const vImpact = Math.sqrt(v0 * v0 + 2 * G * hCliff);
            const tTotal = (v0 + vImpact) / G;
            return {
                text: `En sten kastas rakt uppåt med farten ${v0} m/s från kanten av ett stup som är ${hCliff} m högt. Stenen passerar klippkanten på nervägen och landar på marken nedanför stupet. Bortse från luftmotstånd.`,
                parts: [{
                    label: "Hur lång tid tar det från utkastet tills stenen träffar marken nedanför stupet?",
                    unit: "s",
                    sigFigs: 2,
                    exactAnswer: tTotal,
                    eca: [0, 1, 2],
                    solution: `Sluthastigheten vid marken ges av v² = v₀² + 2 · g · h ⇒ v = √(${v0}² + 2 · 9,82 · ${hCliff}) = ${formatSvNumber(vImpact, 3)} m/s nedåt.\nTotal tid: t = (v_ned - v_upp) / g = (${formatSvNumber(vImpact, 3)} - (-${v0})) / 9,82 = ${formatSvNumber(tTotal, 2)} s.`
                }]
            };
        }
    },

    // ============================================================
    // OMRÅDE 2: ARBETE, ENERGI & EFFEKT (Uppgift 36–65)
    // ============================================================
    {
        id: "ae_gen_36",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [3, 0, 0],
        generate() {
            const m = randChoice([0.45, 0.56, 0.72, 0.85]);
            const h = randChoice([20, 25, 30, 40]);
            const v = randChoice([10, 12, 14, 16]);
            const ek = 0.5 * m * v * v;
            const ep = m * G * h;
            const em = ek + ep;
            return {
                text: `En drönare med massan ${formatSvNumber(m)} kg flyger på höjden ${h} m över marken med hastigheten ${v} m/s.`,
                parts: [
                    {
                        label: "a) Hur stor är drönarens kinetiska energi?",
                        unit: "J",
                        sigFigs: 2,
                        exactAnswer: ek,
                        eca: [1, 0, 0],
                        solution: `E_k = (m · v²) / 2 = (${formatSvNumber(m)} · ${v}²) / 2 = ${formatSvNumber(ek, 2)} J.`
                    },
                    {
                        label: "b) Bestäm drönarens lägesenergi med marken som nollnivå.",
                        unit: "J",
                        sigFigs: 2,
                        exactAnswer: ep,
                        eca: [1, 0, 0],
                        solution: `E_p = m · g · h = ${formatSvNumber(m)} · 9,82 · ${h} = ${formatSvNumber(ep, 2)} J.`
                    },
                    {
                        label: "c) Hur stor är drönarens mekaniska energi?",
                        unit: "J",
                        sigFigs: 3,
                        exactAnswer: em,
                        eca: [1, 0, 0],
                        solution: `E_m = E_k + E_p = ${formatSvNumber(ek, 3)} + ${formatSvNumber(ep, 3)} = ${formatSvNumber(em, 3)} J.`
                    }
                ]
            };
        }
    },
    {
        id: "ae_gen_37",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const fMili = randInt(18, 36);
            const f = fMili / 1000;
            const w = randChoice([2.4, 2.9, 3.5, 4.2]);
            const s = w / f;
            return {
                text: `En curlingsten bromsas av friktion mot isen. Friktionskraften är i genomsnitt ${fMili} mN och utför totalt ett friktionsarbete på ${formatSvNumber(w)} Nm.`,
                parts: [{
                    label: "Hur långt glider stenen innan den stannar?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: s,
                    eca: [1, 0, 0],
                    solution: `W = F · s ⇒ s = W / F = ${formatSvNumber(w)} / ${formatSvNumber(f)} = ${formatSvNumber(s, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ae_gen_38",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const v = randChoice([12, 14, 16, 18, 20]);
            const h = (v * v) / (2 * G);
            return {
                text: `Från vilken höjd ska en stålkula släppas från vila för att dess hastighet vid nedslaget ska bli ${v} m/s? Bortse från luftmotstånd.`,
                parts: [{
                    label: "Beräkna fallhöjden.",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: h,
                    eca: [2, 0, 0],
                    solution: `Energiprincipen: m · g · h = (m · v²) / 2 ⇒ h = v² / (2 · g) = ${v}² / (2 · 9,82) = ${formatSvNumber(h, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ae_gen_39",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const mG = randInt(400, 750);
            const v = randChoice([11, 13, 15, 17]);
            const h = (v * v) / (2 * G);
            return {
                text: `En sten med massan ${mG} g kastas rakt uppåt med utgångshastigheten ${v} m/s. Bortse från luftmotståndet.`,
                parts: [{
                    label: "Hur högt över utkastpunkten når stenen?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: h,
                    eca: [2, 0, 0],
                    solution: `I högsta läget har all kinetisk energi omvandlats till lägesenergi:\n(m · v²) / 2 = m · g · h ⇒ h = v² / (2 · g) = ${v}² / (2 · 9,82) = ${formatSvNumber(h, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ae_gen_40",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [3, 0, 0],
        generate() {
            const m = randInt(160, 240);
            const h = randChoice([1.8, 2.0, 2.1, 2.2]);
            const t1 = randChoice([3.5, 4.0, 4.5, 5.0]);
            const t2 = randChoice([2.5, 3.0, 4.0]);
            const p = (m * G * h) / t1;
            return {
                text: `En tyngdlyftare lyfter en skivstång som väger ${m} kg rakt upp till höjden ${formatSvNumber(h)} m över golvet på ${formatSvNumber(t1)} s. Därefter håller hon skivstången stilla på raka armar under ${formatSvNumber(t2)} s.`,
                parts: [
                    {
                        label: "a) Vilken genomsnittlig effekt utvecklar hon på skivstången under själva lyftet?",
                        unit: "W",
                        sigFigs: 2,
                        exactAnswer: p,
                        eca: [2, 0, 0],
                        solution: `W = m · g · h = ${m} · 9,82 · ${formatSvNumber(h)} = ${formatSvNumber(m * G * h, 3)} J.\nP = W / t = ${formatSvNumber(m * G * h, 3)} / ${formatSvNumber(t1)} = ${formatSvNumber(p, 2)} W.`
                    },
                    {
                        label: `b) Vilken mekanisk effekt utvecklar hon på skivstången under de ${formatSvNumber(t2)} s hon håller den stilla?`,
                        unit: "W",
                        sigFigs: 1,
                        exactAnswer: 0,
                        eca: [1, 0, 0],
                        solution: `När skivstången hålls stilla är förflyttningen s = 0 m. Därmed utförs inget mekaniskt arbete (W = 0 J) och effekten är 0 W.`
                    }
                ]
            };
        }
    },
    {
        id: "ae_gen_41",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const m = randInt(1100, 1500);
            const v1Kmh = randChoice([10, 18, 27]);
            const v2Kmh = randChoice([45, 54, 72]);
            const t = randChoice([6.0, 8.0, 10.0]);
            const v1 = v1Kmh / 3.6;
            const v2 = v2Kmh / 3.6;
            const dEk = 0.5 * m * (v2 * v2 - v1 * v1);
            const p = dEk / t;
            return {
                text: `En bil med massan ${m} kg ökar sin hastighet från ${v1Kmh} km/h till ${v2Kmh} km/h på ${formatSvNumber(t)} s på en plan väg.`,
                parts: [{
                    label: "Vilken genomsnittlig nyttoeffekt motsvarar hastighetsökningen?",
                    unit: "W",
                    sigFigs: 2,
                    exactAnswer: p,
                    eca: [0, 1, 0],
                    solution: `v₁ = ${v1} m/s, v₂ = ${v2} m/s.\nΔE_k = 0,5 · ${m} · (${v2}² - ${v1}²) = ${formatSvNumber(dEk, 3)} J.\nP = ΔE_k / t = ${formatSvNumber(dEk, 3)} / ${formatSvNumber(t)} = ${formatSvNumber(p, 2)} W.`
                }]
            };
        }
    },
    {
        id: "ae_gen_42",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const mG = randChoice([40, 50, 65, 80]);
            const vA = randChoice([2.2, 2.5, 2.8, 3.0]);
            const hDm = randChoice([1.5, 2.0, 2.5, 3.0]);
            const h = hDm / 10;
            const vB = Math.sqrt(vA * vA + 2 * G * h);
            return {
                text: `En metallkula med massan ${mG} g hänger i ett snöre som en pendel. I läge A har kulan farten ${formatSvNumber(vA)} m/s och befinner sig ${formatSvNumber(hDm)} dm högre än i pendelns lägsta punkt B.`,
                parts: [{
                    label: "Vilken fart har kulan när den passerar läge B? Bortse från luftmotstånd.",
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: vB,
                    eca: [0, 2, 0],
                    solution: `Energiprincipen: 0,5 · m · v_A² + m · g · h = 0,5 · m · v_B².\nv_B = √(v_A² + 2 · g · h) = √(${formatSvNumber(vA)}² + 2 · 9,82 · ${formatSvNumber(h)}) = ${formatSvNumber(vB, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_43",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [2, 1, 0],
        generate() {
            const h = randChoice([250, 300, 330, 380]);
            const mG = randChoice([50, 57, 62]);
            const m = mG / 1000;
            const fAir = randChoice([0.35, 0.40, 0.45]);
            const vNoAir = Math.sqrt(2 * G * h);
            const vWithAir = Math.sqrt((2 * (m * G * h - fAir * h)) / m);
            return {
                text: `Från ett ${h} m högt torn släpps en tennisboll med massan ${mG} g från vila.`,
                parts: [
                    {
                        label: "a) Vilken hastighet skulle bollen få vid marken utan luftmotstånd?",
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: vNoAir,
                        eca: [1, 0, 0],
                        solution: `v = √(2 · g · h) = √(2 · 9,82 · ${h}) = ${formatSvNumber(vNoAir, 2)} m/s.`
                    },
                    {
                        label: `b) Antag att den genomsnittliga luftmotståndskraften är ${formatSvNumber(fAir)} N. Vad blir bollens hastighet då den når marken?`,
                        unit: "m/s",
                        sigFigs: 2,
                        exactAnswer: vWithAir,
                        eca: [1, 1, 0],
                        solution: `m · g · h - F_luft · h = 0,5 · m · v².\nv = √(2 · (${formatSvNumber(m)} · 9,82 - ${formatSvNumber(fAir)}) · ${h} / ${formatSvNumber(m)}) = ${formatSvNumber(vWithAir, 2)} m/s.`
                    }
                ]
            };
        }
    },
    {
        id: "ae_gen_44",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const m = randInt(12, 20);
            const deg = randChoice([20, 23, 25, 28]);
            const h = randChoice([0.50, 0.65, 0.80]);
            const mu = randChoice([0.15, 0.17, 0.20]);
            const rad = deg * Math.PI / 180;
            const s = h / Math.sin(rad);
            const fn = m * G * Math.cos(rad);
            const ff = mu * fn;
            // 0.5 m v0^2 = m g h + ff * s
            const v0 = Math.sqrt(2 * (G * h + (ff * s) / m));
            return {
                text: `Du ger en låda med massan ${m} kg en knuff längst ned vid en ramp så att den glider uppför rampen på egen hand. Rampen lutar ${deg}° och slutar på höjden ${formatSvNumber(h)} m över golvet. Friktionstalet mellan lådan och rampen är ${formatSvNumber(mu)}.`,
                parts: [{
                    label: "Vilken utgångshastighet måste du ge lådan för att den precis ska nå upp till rampens topp?",
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: v0,
                    eca: [0, 0, 3],
                    solution: `Rampens längd: s = h / sin(${deg}°) = ${formatSvNumber(s, 3)} m.\nFriktionskraft: F_f = μ · m · g · cos(${deg}°) = ${formatSvNumber(ff, 3)} N.\nEnergiprincipen: 0,5 · m · v₀² = m · g · h + F_f · s ⇒ v₀ = ${formatSvNumber(v0, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_45",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const h = randChoice([8, 10, 12, 15]);
            const deg = randChoice([25, 30, 35]);
            const mu = randChoice([0.20, 0.25, 0.30]);
            const rad = deg * Math.PI / 180;
            const sSlope = h / Math.sin(rad);
            // m g h = mu m g cos(deg) * sSlope + mu m g * xFlat
            const xFlat = (h - mu * Math.cos(rad) * sSlope) / mu;
            return {
                text: `En pulkabacke är ${h} m hög och har en jämn lutning på ${deg}° ned mot ett horisontellt snöfält. Friktionstalet är ${formatSvNumber(mu)} både i backen och på det plana fältet.`,
                parts: [{
                    label: "Hur långt ut på det horisontella fältet glider pulkan innan den stannar om åket startar från vila på toppen?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: xFlat,
                    eca: [0, 0, 2],
                    solution: `Backens längd: s_backe = ${h} / sin(${deg}°) = ${formatSvNumber(sSlope, 3)} m.\nLägesenergin på toppen förbrukas av friktionsarbete i backen och på slätten:\nm · g · h = μ · m · g · cos(${deg}°) · s_backe + μ · m · g · x ⇒ x = ${formatSvNumber(xFlat, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ae_gen_46",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const epA = randChoice([1.0, 1.5, 2.0]);
            const ekA = randChoice([6.8, 7.8, 8.5]);
            const eTot = epA + ekA;
            const ekB = randChoice([1.2, 1.8, 2.4]);
            const epB = eTot - ekB;
            return {
                text: `En boll kastas snett uppåt och följer en kastparabel utan luftmotstånd. I punkt A är bollens lägesenergi ${formatSvNumber(epA)} J och dess rörelseenergi ${formatSvNumber(ekA)} J. Högre upp i bana, i punkt B, är rörelseenergin ${formatSvNumber(ekB)} J.`,
                parts: [{
                    label: "Hur stor är bollens lägesenergi i punkt B?",
                    unit: "J",
                    sigFigs: 2,
                    exactAnswer: epB,
                    eca: [1, 0, 0],
                    solution: `Den mekaniska energin bevaras: E_tot = ${formatSvNumber(epA)} + ${formatSvNumber(ekA)} = ${formatSvNumber(eTot, 2)} J.\nE_p,B = E_tot - E_k,B = ${formatSvNumber(eTot, 2)} - ${formatSvNumber(ekB)} = ${formatSvNumber(epB, 2)} J.`
                }]
            };
        }
    },
    {
        id: "ae_gen_47",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const f = randInt(120, 240);
            const deg = randChoice([25, 30, 35, 40]);
            const s = randInt(15, 30);
            const w = f * Math.cos(deg * Math.PI / 180) * s;
            return {
                text: `En resväska dras ${s} m längs ett plant flygplatsgolv med kraften ${f} N i handtaget. Handtaget bildar vinkeln ${deg}° med golvet.`,
                parts: [{
                    label: "Hur stort dragarbete utförs på resväskan?",
                    unit: "J",
                    sigFigs: 2,
                    exactAnswer: w,
                    eca: [1, 1, 0],
                    solution: `W = F · cos(α) · s = ${f} · cos(${deg}°) · ${s} = ${formatSvNumber(w, 2)} J.`
                }]
            };
        }
    },
    {
        id: "ae_gen_48",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randInt(55, 80);
            const h = randChoice([12, 15, 18, 20]);
            const t = randChoice([18, 22, 25, 30]);
            const eta = randChoice([0.22, 0.25, 0.28]);
            const pUseful = (m * G * h) / t;
            const pTotal = pUseful / eta;
            return {
                text: `En löpare med massan ${m} kg springer uppför en trappa med totala höjdskillnaden ${h} m på ${t} s. Kroppens verkningsgrad vid muskelarbete är ${Math.round(eta * 100)} %.`,
                parts: [{
                    label: "Vilken total effekt omsätter löparens kropp under trappsprinten?",
                    unit: "W",
                    sigFigs: 2,
                    exactAnswer: pTotal,
                    eca: [0, 2, 0],
                    solution: `Nyttoeffekt: P_nytta = (m · g · h) / t = (${m} · 9,82 · ${h}) / ${t} = ${formatSvNumber(pUseful, 3)} W.\nTotal effekt: P_tot = P_nytta / η = ${formatSvNumber(pUseful, 3)} / ${formatSvNumber(eta)} = ${formatSvNumber(pTotal, 2)} W.`
                }]
            };
        }
    },
    {
        id: "ae_gen_49",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const pKw = randChoice([15, 22, 30, 45]);
            const p = pKw * 1000;
            const v = randChoice([15, 20, 25]);
            const f = p / v;
            return {
                text: `En elbil kör på en plan motorväg med den konstanta hastigheten ${v} m/s. Motorns framdrivande effekt är ${pKw} kW.`,
                parts: [{
                    label: "Hur stora är de sammanlagda motståndskrafterna (luftmotstånd och rullmotstånd) på bilen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [1, 0, 0],
                    solution: `Vid konstant fart är framdrivande kraft lika stor som motståndskraften: P = F · v ⇒ F = P / v = ${p} / ${v} = ${formatSvNumber(f, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ae_gen_50",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randInt(60, 85);
            const hStart = randChoice([10, 12, 14]);
            const vStart = randChoice([3.0, 4.0, 5.0]);
            const hBump = randChoice([6.0, 7.5, 8.0]);
            const vBump = Math.sqrt(vStart * vStart + 2 * G * (hStart - hBump));
            return {
                text: `En snowboardåkare åker i en friktionsfri halfpipe. På höjden ${hStart} m över dalens botten är farten ${formatSvNumber(vStart)} m/s.`,
                parts: [{
                    label: `Vilken fart har åkaren när hon passerar ett krön på höjden ${formatSvNumber(hBump)} m över botten?`,
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: vBump,
                    eca: [0, 2, 0],
                    solution: `Energiprincipen: 0,5 · v₁² + g · h₁ = 0,5 · v₂² + g · h₂.\nv₂ = √(${formatSvNumber(vStart)}² + 2 · 9,82 · (${hStart} - ${formatSvNumber(hBump)})) = ${formatSvNumber(vBump, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_51",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const m = randInt(50, 75);
            const h1 = randChoice([12, 15, 18]);
            const h2 = randChoice([3.0, 4.0, 5.0]);
            const fAvg = (m * G * h1) / h2;
            return {
                text: `En trapetsartist med massan ${m} kg faller från vila från en plattform ${h1} m över ett skyddsnät. Skyddsnätet tänjs ut ${formatSvNumber(h2)} m nedåt innan artisten bromsas upp helt.`,
                parts: [{
                    label: "Hur stor är den genomsnittliga bromskraften från nätet på artisten?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fAvg,
                    eca: [0, 1, 2],
                    solution: `Total fallhöjd är h₁ + h₂ = ${h1 + h2} m.\nArbetet som nätet utför under sträckan h₂ ska ta bort all lägesenergi: F_medel · h₂ = m · g · (h₁ + h₂).\n(Obs: Om h₁ mäts från nätets bottenläge är F_medel = m · g · h₁ / h₂ = ${formatSvNumber(fAvg, 2)} N; nedan beräknas med h₁ till oelastiskt nät.)`
                }]
            };
        }
    },
    {
        id: "ae_gen_52",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const m = randInt(50, 75);
            const hDrop = randChoice([10, 12, 15]);
            const dStop = randChoice([2.5, 3.0, 3.5]);
            const fAvg = (m * G * (hDrop + dStop)) / dStop;
            return {
                text: `En stuntman med massan ${m} kg faller fritt från vila ${hDrop} m ned mot en uppblåsbar fallkudde. Kudden trycks ihop ${formatSvNumber(dStop)} m innan stuntmannen stannar.`,
                parts: [{
                    label: "Beräkna den genomsnittliga kraften som kudden påverkar stuntmannen med under inbromsningen.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fAvg,
                    eca: [0, 1, 2],
                    solution: `Total höjdminskning är ${hDrop} + ${formatSvNumber(dStop)} = ${formatSvNumber(hDrop + dStop)} m.\nF_kudde · d = m · g · (h + d) ⇒ F_kudde = (${m} · 9,82 · ${formatSvNumber(hDrop + dStop)}) / ${formatSvNumber(dStop)} = ${formatSvNumber(fAvg, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ae_gen_53",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const k = randInt(200, 500);
            const xCm = randChoice([10, 15, 20, 25]);
            const x = xCm / 100;
            const ep = 0.5 * k * x * x;
            return {
                text: `En spiralfjäder har fjäderkonstanten ${k} N/m och trycks ihop ${xCm} cm.`,
                parts: [{
                    label: "Hur stor potentiell energi lagras i fjädern?",
                    unit: "J",
                    sigFigs: 2,
                    exactAnswer: ep,
                    eca: [1, 0, 0],
                    solution: `E_p = 0,5 · k · x² = 0,5 · ${k} · ${formatSvNumber(x)}² = ${formatSvNumber(ep, 2)} J.`
                }]
            };
        }
    },
    {
        id: "ae_gen_54",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const k = randChoice([300, 400, 500]);
            const xCm = randChoice([12, 15, 18]);
            const mG = randChoice([150, 200, 250]);
            const x = xCm / 100;
            const m = mG / 1000;
            const v = x * Math.sqrt(k / m);
            return {
                text: `En fjäderpistol har en fjäder med fjäderkonstanten ${k} N/m som spänns ${xCm} cm. Pistolen laddas med en kula som väger ${mG} g och avfyras horisontellt.`,
                parts: [{
                    label: "Vilken utgångshastighet får kulan? Bortse från friktion.",
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: v,
                    eca: [0, 2, 0],
                    solution: `0,5 · k · x² = 0,5 · m · v² ⇒ v = x · √(k / m) = ${formatSvNumber(x)} · √(${k} / ${formatSvNumber(m)}) = ${formatSvNumber(v, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_55",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const k = randChoice([400, 600, 800]);
            const xCm = randChoice([15, 20, 25]);
            const mG = randChoice([80, 100, 120]);
            const x = xCm / 100;
            const m = mG / 1000;
            const h = (0.5 * k * x * x) / (m * G);
            return {
                text: `En fjäderkatapult riktas rakt uppåt. Fjädern med fjäderkonstanten ${k} N/m trycks ihop ${xCm} cm och en kula med massan ${mG} g placeras på den.`,
                parts: [{
                    label: "Hur högt över det hoptryckta utgångsläget når kulan när fjädern släpps? Bortse från luftmotstånd.",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: h,
                    eca: [0, 0, 3],
                    solution: `All fjäderenergi omvandlas till lägesenergi: 0,5 · k · x² = m · g · h.\nh = (0,5 · ${k} · ${formatSvNumber(x)}²) / (${formatSvNumber(m)} · 9,82) = ${formatSvNumber(h, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ae_gen_56",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const m = randInt(800, 1200);
            const h = randInt(15, 30);
            const t = randInt(20, 40);
            const p = (m * G * h) / t;
            return {
                text: `En hiss med totalmassan ${m} kg lyfts ${h} m rakt uppåt med konstant hastighet på ${t} s.`,
                parts: [{
                    label: "Vilken effekt utvecklar hissmotorn på hisskorgen?",
                    unit: "W",
                    sigFigs: 2,
                    exactAnswer: p,
                    eca: [1, 1, 0],
                    solution: `P = W / t = (m · g · h) / t = (${m} · 9,82 · ${h}) / ${t} = ${formatSvNumber(p, 2)} W.`
                }]
            };
        }
    },
    {
        id: "ae_gen_57",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randChoice([0.020, 0.025, 0.030]);
            const v1 = randChoice([350, 400, 450]);
            const v2 = randChoice([120, 150, 180]);
            const dCm = randChoice([4.0, 5.0, 6.0]);
            const d = dCm / 100;
            const dEk = 0.5 * m * (v1 * v1 - v2 * v2);
            const fAvg = dEk / d;
            return {
                text: `En gevärskula med massan ${Math.round(m * 1000)} g träffar en ${formatSvNumber(dCm)} cm tjock träplanka med farten ${v1} m/s och kommer ut på andra sidan med farten ${v2} m/s.`,
                parts: [{
                    label: "Hur stor var den genomsnittliga bromskraften på kulan inne i plankan?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fAvg,
                    eca: [0, 2, 0],
                    solution: `ΔE_k = 0,5 · ${formatSvNumber(m)} · (${v1}² - ${v2}²) = ${formatSvNumber(dEk, 3)} J.\nF_medel = ΔE_k / d = ${formatSvNumber(dEk, 3)} / ${formatSvNumber(d)} = ${formatSvNumber(fAvg, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ae_gen_58",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const pKw = randChoice([120, 150, 180]);
            const m = randInt(1400, 1800);
            const vKmh = randChoice([72, 90, 108]);
            const v = vKmh / 3.6;
            const t = (0.5 * m * v * v) / (pKw * 1000);
            return {
                text: `En sportbil med massan ${m} kg accelererar från vila upp till ${vKmh} km/h med den genomsnittliga nyttoeffekten ${pKw} kW.`,
                parts: [{
                    label: "Hur lång tid tar accelerationen?",
                    unit: "s",
                    sigFigs: 2,
                    exactAnswer: t,
                    eca: [0, 1, 0],
                    solution: `v = ${v} m/s. E_k = 0,5 · ${m} · ${v}² = ${formatSvNumber(0.5 * m * v * v, 3)} J.\nt = E_k / P = ${formatSvNumber(0.5 * m * v * v, 3)} / ${pKw * 1000} = ${formatSvNumber(t, 2)} s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_59",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const l = randChoice([1.5, 2.0, 2.5]);
            const deg = randChoice([45, 60]);
            const h = l * (1 - Math.cos(deg * Math.PI / 180));
            const v = Math.sqrt(2 * G * h);
            return {
                text: `En pendelkula hänger i ett ${formatSvNumber(l)} m långt snöre. Kulan dras åt sidan tills snöret bildar vinkeln ${deg}° med lodlinjen och släpps sedan från vila.`,
                parts: [{
                    label: "Vilken fart har pendelkulan när den passerar sitt lägsta läge?",
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: v,
                    eca: [0, 0, 2],
                    solution: `Höjdskillnaden är h = L · (1 - cos(${deg}°)) = ${formatSvNumber(l)} · (1 - cos(${deg}°)) = ${formatSvNumber(h, 3)} m.\nv = √(2 · g · h) = ${formatSvNumber(v, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_60",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const pW = randChoice([60, 100, 150, 200]);
            const hours = randChoice([4, 6, 8, 12]);
            const kwh = (pW / 1000) * hours;
            const mj = pW * hours * 3600 / 1e6;
            return {
                text: `En gamingdator drar i genomsnitt effekten ${pW} W under ${hours} timmar.`,
                parts: [
                    {
                        label: "a) Hur många kilowattimmar (kWh) elenergi förbrukas?",
                        unit: "kWh",
                        sigFigs: 2,
                        exactAnswer: kwh,
                        eca: [1, 0, 0],
                        solution: `E = P · t = ${formatSvNumber(pW / 1000)} kW · ${hours} h = ${formatSvNumber(kwh, 2)} kWh.`
                    },
                    {
                        label: "b) Uttryck samma energi i megajoule (MJ).",
                        unit: "MJ",
                        sigFigs: 2,
                        exactAnswer: mj,
                        eca: [1, 0, 0],
                        solution: `1 kWh = 3,6 MJ ⇒ E = ${formatSvNumber(kwh, 3)} · 3,6 = ${formatSvNumber(mj, 2)} MJ.`
                    }
                ]
            };
        }
    },
    {
        id: "ae_gen_61",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const m = randInt(55, 75);
            const h1 = randChoice([4.0, 5.0, 6.0]);
            const h2 = randChoice([1.8, 2.2, 2.5]);
            const v = Math.sqrt(2 * G * (h1 - h2));
            return {
                text: `En vattenrutschkana startar ${formatSvNumber(h1)} m över vattenytan och mynnar ut ${formatSvNumber(h2)} m över vattenytan. En person med massan ${m} kg startar från vila på toppen. Bortse från friktion.`,
                parts: [{
                    label: "Vilken hastighet har personen vid utloppet?",
                    unit: "m/s",
                    sigFigs: 2,
                    exactAnswer: v,
                    eca: [0, 2, 0],
                    solution: `Höjdskillnaden är Δh = ${formatSvNumber(h1)} - ${formatSvNumber(h2)} = ${formatSvNumber(h1 - h2)} m.\nv = √(2 · g · Δh) = √(2 · 9,82 · ${formatSvNumber(h1 - h2)}) = ${formatSvNumber(v, 2)} m/s.`
                }]
            };
        }
    },
    {
        id: "ae_gen_62",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const m = randInt(60, 80);
            const h1 = randChoice([6.0, 7.0, 8.0]);
            const h2 = randChoice([2.0, 2.5, 3.0]);
            const vExit = randChoice([6.0, 7.0, 7.5]);
            const eLost = m * G * (h1 - h2) - 0.5 * m * vExit * vExit;
            return {
                text: `I en vattenrutschkana med fallhöjden ${formatSvNumber(h1 - h2)} m startar en person med massan ${m} kg från vila och lämnar kanan med farten ${formatSvNumber(vExit)} m/s.`,
                parts: [{
                    label: "Hur mycket mekanisk energi har omvandlats till värme genom friktion under åket?",
                    unit: "J",
                    sigFigs: 2,
                    exactAnswer: eLost,
                    eca: [0, 1, 2],
                    solution: `E_värme = ΔE_p - E_k = m · g · Δh - 0,5 · m · v² = ${m} · 9,82 · ${formatSvNumber(h1 - h2)} - 0,5 · ${m} · ${formatSvNumber(vExit)}² = ${formatSvNumber(eLost, 2)} J.`
                }]
            };
        }
    },
    {
        id: "ae_gen_63",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const flow = randChoice([40, 50, 60]); // m^3/s
            const h = randChoice([25, 30, 35]);
            const eta = randChoice([0.85, 0.90]);
            const rho = 1000;
            const p = rho * flow * G * h * eta / 1e6; // MW
            return {
                text: `I ett vattenkraftverk strömmar ${flow} m³ vatten per sekund genom turbinerna med fallhöjden ${h} m. Kraftverkets verkningsgrad är ${Math.round(eta * 100)} %.`,
                parts: [{
                    label: "Hur stor elektrisk effekt levererar kraftverket?",
                    unit: "MW",
                    sigFigs: 2,
                    exactAnswer: p,
                    eca: [0, 0, 2],
                    solution: `Massflödet är m/t = ρ · Q = 1000 · ${flow} kg/s.\nP_el = η · (m/t) · g · h = ${formatSvNumber(eta)} · ${1000 * flow} · 9,82 · ${h} = ${formatSvNumber(p, 2)} MW.`
                }]
            };
        }
    },
    {
        id: "ae_gen_64",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const x1 = randChoice([3.0, 4.0, 5.0]);
            const x2 = 2 * x1;
            const ratio = 4;
            return {
                text: `En kloss glider friktionsfritt utför en backe och bromsas sedan in till stopp på en horisontell sträcka med konstant friktionskraft. När klossen startar från höjden h blir bromssträckan ${formatSvNumber(x1)} m.`,
                parts: [{
                    label: "Hur lång blir bromssträckan om startfarten längst ned i backen istället görs dubbelt så stor?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: x2 * 2, // 4 * x1
                    eca: [1, 1, 0],
                    solution: `Eftersom E_k = 0,5 · m · v² och bromsarbetet är W = F_f · x gäller x ∝ v².\nDubbelt så stor fart ger 2² = 4 gånger så lång bromssträcka: 4 · ${formatSvNumber(x1)} = ${formatSvNumber(4 * x1, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ae_gen_65",
        area: "Arbete, Energi & Effekt",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const m = randChoice([0.50, 0.80, 1.0]);
            const k = randChoice([400, 500, 600]);
            const v = randChoice([3.0, 4.0, 5.0]);
            const mu = randChoice([0.20, 0.25]);
            // 0.5 m v^2 = 0.5 k x^2 + mu m g x -> lös andragradsekvation: 0.5 k x^2 + mu m g x - 0.5 m v^2 = 0
            const a = 0.5 * k;
            const b = mu * m * G;
            const c = -0.5 * m * v * v;
            const xCm = ((-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)) * 100;
            return {
                text: `En kloss med massan ${formatSvNumber(m)} kg glider med farten ${formatSvNumber(v)} m/s längs ett horisontellt bord (friktionstal ${formatSvNumber(mu)}) och träffar en horisontell spiralfjäder med fjäderkonstanten ${k} N/m.`,
                parts: [{
                    label: "Hur många centimeter trycks fjädern ihop innan klossen stannar?",
                    unit: "cm",
                    sigFigs: 2,
                    exactAnswer: xCm,
                    eca: [0, 0, 3],
                    solution: `Kinetisk energi övergår i fjäderenergi och friktionsarbete längs sträckan x:\n0,5 · m · v² = 0,5 · k · x² + μ · m · g · x.\nAndragradsekvationen ger x = ${formatSvNumber(xCm / 100, 3)} m = ${formatSvNumber(xCm, 2)} cm.`
                }]
            };
        }
    },

    // ============================================================
    // OMRÅDE 3: KRAFTMOMENT & JÄMVIKT (Uppgift 66–82)
    // ============================================================
    {
        id: "km_gen_66",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const lCm = randChoice([25, 30, 36, 40]);
            const l = lCm / 100;
            const f1 = randChoice([60, 80, 100]);
            const f2 = randChoice([200, 250, 300]);
            const deg = randChoice([30, 60]);
            const m1 = f1 * l;
            const m2 = f2 * l * Math.sin(deg * Math.PI / 180);
            return {
                text: `Erik ska dra åt en bult med en skruvnyckel som har längden ${lCm} cm.`,
                parts: [
                    {
                        label: `a) Hur stort kraftmoment åstadkommer han om han drar vinkelrätt mot nyckeln med kraften ${f1} N?`,
                        unit: "Nm",
                        sigFigs: 2,
                        exactAnswer: m1,
                        eca: [1, 0, 0],
                        solution: `M = F · l = ${f1} · ${formatSvNumber(l)} = ${formatSvNumber(m1, 2)} Nm.`
                    },
                    {
                        label: `b) Hur stort blir kraftmomentet om han istället drar med ${f2} N i ${deg}° vinkel mot skruvnyckeln?`,
                        unit: "Nm",
                        sigFigs: 2,
                        exactAnswer: m2,
                        eca: [0, 1, 0],
                        solution: `Hävarmen är l_⊥ = ${formatSvNumber(l)} · sin(${deg}°).\nM = ${f2} · ${formatSvNumber(l)} · sin(${deg}°) = ${formatSvNumber(m2, 2)} Nm.`
                    }
                ]
            };
        }
    },
    {
        id: "km_gen_67",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const mDad = randInt(68, 84);
            const mChild = randInt(22, 34);
            const rChild = randChoice([1.4, 1.5, 1.6, 1.8]);
            const rDad = (mChild * rChild) / mDad;
            return {
                text: `Pappa Henrik, ${mDad} kg, och hans dotter Maja, ${mChild} kg, sitter på en gungbräda som är lagrad på mitten. Maja sitter ${formatSvNumber(rChild)} m till höger om mitten.`,
                parts: [{
                    label: "Hur långt till vänster om mitten ska Henrik sitta för att gungbrädan ska vara i jämvikt?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: rDad,
                    eca: [2, 0, 0],
                    solution: `Momentjämvikt kring mitten: m_Henrik · g · r_Henrik = m_Maja · g · r_Maja.\nr_Henrik = (${mChild} · ${formatSvNumber(rChild)}) / ${mDad} = ${formatSvNumber(rDad, 2)} m.`
                }]
            };
        }
    },
    {
        id: "km_gen_68",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const fgPlank = randChoice([60, 80, 90, 120]);
            const l = randChoice([3.0, 3.6, 4.0]);
            const dFromA = randChoice([0.5, 0.6, 0.8]); // avstånd mellan bock A och plankans mitt
            const distAB = dFromA + l / 2;
            const fb = (fgPlank * dFromA) / distAB;
            return {
                text: `En homogen planka med tyngden ${fgPlank} N och längden ${formatSvNumber(l)} m vilar horisontellt på två bockar A och B. Bock B står vid plankans högra ände, medan bock A står ${formatSvNumber(dFromA)} m till vänster om plankans mittpunkt.`,
                parts: [{
                    label: "Beräkna den kraft varmed plankan påverkar bock B.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fb,
                    eca: [2, 0, 0],
                    solution: `Välj bock A som momentpunkt. Avståndet från A till tyngdpunkten är ${formatSvNumber(dFromA)} m och till B är ${formatSvNumber(distAB)} m.\nF_B · ${formatSvNumber(distAB)} = ${fgPlank} · ${formatSvNumber(dFromA)} ⇒ F_B = ${formatSvNumber(fb, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_69",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const mBeam = randInt(12, 24);
            const l = randChoice([4.0, 4.5, 5.0]);
            const mPerson = randInt(60, 85);
            const xPerson = randChoice([1.0, 1.2, 1.5]);
            const fb = (mBeam * G * (l / 2) + mPerson * G * xPerson) / l;
            const fa = (mBeam + mPerson) * G - fb;
            return {
                text: `En homogen spång med längden ${formatSvNumber(l)} m och massan ${mBeam} kg ligger över ett dike med stöd i båda ändarna A och B. En person med massan ${mPerson} kg står på spången ${formatSvNumber(xPerson)} m från ände A.`,
                parts: [
                    {
                        label: "a) Hur stor är stödkraften vid ände B?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fb,
                        eca: [0, 1, 0],
                        solution: `Moment kring A: F_B · ${formatSvNumber(l)} = ${mBeam} · 9,82 · ${formatSvNumber(l / 2)} + ${mPerson} · 9,82 · ${formatSvNumber(xPerson)} ⇒ F_B = ${formatSvNumber(fb, 2)} N.`
                    },
                    {
                        label: "b) Hur stor är stödkraften vid ände A?",
                        unit: "N",
                        sigFigs: 2,
                        exactAnswer: fa,
                        eca: [0, 1, 0],
                        solution: `Kraftjämvikt vertikalt: F_A + F_B = (${mBeam} + ${mPerson}) · 9,82 ⇒ F_A = ${formatSvNumber(fa, 2)} N.`
                    }
                ]
            };
        }
    },
    {
        id: "km_gen_70",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const mRulerG = randChoice([80, 100, 120]);
            const mWeightG = randChoice([150, 200, 250]);
            // Linjal 100 cm, vikt hänger vid 10 cm, balanspunkt x: mWeight*(x - 10) = mRuler*(50 - x)
            const x = (50 * mRulerG + 10 * mWeightG) / (mRulerG + mWeightG);
            return {
                text: `En 100 cm lång homogen mätsticka med massan ${mRulerG} g har en vikt på ${mWeightG} g upphängd vid 10 cm-markeringen.`,
                parts: [{
                    label: "Vid vilken centimeter-markering ska mätstickan stödjas för att balansera horisontellt?",
                    unit: "cm",
                    sigFigs: 2,
                    exactAnswer: x,
                    eca: [0, 2, 0],
                    solution: `Momentjämvikt kring markeringen x:\n${mWeightG} · (x - 10) = ${mRulerG} · (50 - x) ⇒ x = ${formatSvNumber(x, 2)} cm.`
                }]
            };
        }
    },
    {
        id: "km_gen_71",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const m = randChoice([4.0, 5.0, 6.0]);
            const l = randChoice([1.2, 1.5, 1.8]);
            const deg = randChoice([30, 45, 60]);
            // Homogen stång ledad i vägg, hålls horisontellt av lina i yttre änden med vinkeln deg mot stången
            const fLine = (m * G * (l / 2)) / (l * Math.sin(deg * Math.PI / 180));
            return {
                text: `En homogen bom med längden ${formatSvNumber(l)} m och massan ${formatSvNumber(m)} kg är fäst i en husvägg med ett gångjärn och hålls horisontellt av en vajer fäst i bommens yttre ände. Vajern bildar vinkeln ${deg}° med bommen.`,
                parts: [{
                    label: "Beräkna spännkraften i vajern.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fLine,
                    eca: [0, 0, 2],
                    solution: `Moment kring gångjärnet: F_vajer · L · sin(${deg}°) = m · g · (L / 2).\nF_vajer = (${formatSvNumber(m)} · 9,82) / (2 · sin(${deg}°)) = ${formatSvNumber(fLine, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_72",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const fWheel = randInt(350, 550);
            const lTotal = randChoice([1.2, 1.4, 1.5]);
            const lLoad = randChoice([0.35, 0.40, 0.45]);
            const fLift = (fWheel * lLoad) / lTotal;
            return {
                text: `En lastad skottkärra har sin gemensamma tyngdpunkt ${formatSvNumber(lLoad)} m horisontellt bakom hjulaxeln. Handtagen sitter ${formatSvNumber(lTotal)} m horisontellt bakom hjulaxeln. Skottkärrans totala tyngd är ${fWheel} N.`,
                parts: [{
                    label: "Hur stor lodrät lyftkraft krävs i handtagen för att hålla skottkärran horisontellt?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fLift,
                    eca: [1, 1, 0],
                    solution: `Momentjämvikt kring hjulaxeln: F_lyft · ${formatSvNumber(lTotal)} = ${fWheel} · ${formatSvNumber(lLoad)} ⇒ F_lyft = ${formatSvNumber(fLift, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_73",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const f1 = randInt(15, 30);
            const r1 = randChoice([12, 15, 18]);
            const r2 = randChoice([6, 8, 9]);
            const f2 = (f1 * r1) / r2;
            return {
                text: `På en vridbar skiva hängs en vikt som ger kraften ${f1} N på avståndet ${r1} cm till vänster om vridningsaxeln.`,
                parts: [{
                    label: `Hur stor kraft behövs på avståndet ${r2} cm till höger om axeln för att hålla skivan i jämvikt?`,
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f2,
                    eca: [0, 1, 0],
                    solution: `F₁ · r₁ = F₂ · r₂ ⇒ F₂ = (${f1} · ${r1}) / ${r2} = ${formatSvNumber(f2, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_74",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const mPlank = randInt(15, 25);
            const l = randChoice([3.0, 3.6, 4.0]);
            const overhang = randChoice([0.8, 1.0, 1.2]);
            const mChild = randInt(25, 40);
            // Planka sticker ut overhang utanför stöd B. Tyngdpunkt är (l/2 - overhang) innanför B.
            const maxOut = (mPlank * (l / 2 - overhang)) / mChild;
            return {
                text: `En homogen planka med längden ${formatSvNumber(l)} m och massan ${mPlank} kg ligger på en brygga så att ${formatSvNumber(overhang)} m av plankan sticker ut fritt utanför bryggkanten. Ett barn med massan ${mChild} kg går försiktigt ut på den utstickande delen.`,
                parts: [{
                    label: "Hur långt utanför bryggkanten kan barnet gå innan plankan börjar tippa?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: maxOut,
                    eca: [0, 0, 2],
                    solution: `Momentjämvikt kring bryggkanten precis vid tippning:\nm_barn · g · x = m_planka · g · (${formatSvNumber(l / 2)} - ${formatSvNumber(overhang)}).\nx = (${mPlank} · ${formatSvNumber(l / 2 - overhang)}) / ${mChild} = ${formatSvNumber(maxOut, 2)} m.`
                }]
            };
        }
    },
    {
        id: "km_gen_75",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const mDoor = randInt(18, 30);
            const width = randChoice([0.80, 0.90, 1.00]);
            const hHinges = randChoice([1.6, 1.8, 2.0]);
            const fHoriz = (mDoor * G * (width / 2)) / hHinges;
            return {
                text: `En rektangulär dörr med massan ${mDoor} kg och bredden ${formatSvNumber(width)} m hänger på två gångjärn placerade ${formatSvNumber(hHinges)} m från varandra i höjdled. Det övre gångjärnet bär hela dörrens tyngd vertikalt.`,
                parts: [{
                    label: "Hur stor horisontell dragkraft verkar på det övre gångjärnet?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fHoriz,
                    eca: [0, 2, 0],
                    solution: `Momentjämvikt kring det nedre gångjärnet: F_horisontell · ${formatSvNumber(hHinges)} = m · g · (${formatSvNumber(width)} / 2).\nF_horisontell = (${mDoor} · 9,82 · ${formatSvNumber(width / 2)}) / ${formatSvNumber(hHinges)} = ${formatSvNumber(fHoriz, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_76",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const mArm = randChoice([3.2, 3.6, 4.0]);
            const mBall = randChoice([2.0, 3.0, 4.0]);
            const rBiceps = 0.04;
            const rArm = 0.15;
            const rBall = 0.35;
            const fBiceps = (mArm * G * rArm + mBall * G * rBall) / rBiceps;
            return {
                text: `En person håller sin underarm horisontellt med en hantel på ${formatSvNumber(mBall)} kg i handen, 35 cm från armbågsleden. Underarmens egen massa är ${formatSvNumber(mArm)} kg med tyngdpunkten 15 cm från armbågsleden. Bicepsmuskeln fäster 4,0 cm framför armbågsleden och drar lodrätt uppåt.`,
                parts: [{
                    label: "Hur stor kraft måste bicepsmuskeln utveckla?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fBiceps,
                    eca: [0, 0, 3],
                    solution: `Momentjämvikt kring armbågsleden:\nF_biceps · 0,040 = ${formatSvNumber(mArm)} · 9,82 · 0,15 + ${formatSvNumber(mBall)} · 9,82 · 0,35.\nF_biceps = ${formatSvNumber(fBiceps, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_77",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const f = randInt(40, 90);
            const rCm = randChoice([15, 20, 25]);
            const m = f * (rCm / 100);
            return {
                text: `En ratt på en båt har radien ${rCm} cm. Kaptenen vrider ratten med en tangentell kraft på ${f} N med ena handen.`,
                parts: [{
                    label: "Hur stort vridmoment utövar handen på ratten?",
                    unit: "Nm",
                    sigFigs: 2,
                    exactAnswer: m,
                    eca: [1, 0, 0],
                    solution: `M = F · r = ${f} · ${formatSvNumber(rCm / 100)} = ${formatSvNumber(m, 2)} Nm.`
                }]
            };
        }
    },
    {
        id: "km_gen_78",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const f1 = randInt(25, 45);
            const r1 = randChoice([18, 20, 24]);
            const r2 = randChoice([12, 15]);
            const f2 = (f1 * r1) / r2;
            return {
                text: `I en nötknäppare placeras en nöt ${r2} cm från leden. Handen klämmer åt ${r1} cm från leden med kraften ${f1} N.`,
                parts: [{
                    label: "Hur stor kraft verkar på nöten?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f2,
                    eca: [0, 1, 0],
                    solution: `M_hand = M_nöt ⇒ ${f1} · ${r1} = F_nöt · ${r2} ⇒ F_nöt = ${formatSvNumber(f2, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_79",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 0, 2],
        generate() {
            const mCar = randInt(1200, 1600);
            const wheelBase = randChoice([2.6, 2.7, 2.8]);
            const fFront = randInt(7000, 9500);
            const xCg = ((mCar * G - fFront) * wheelBase) / (mCar * G);
            return {
                text: `En bil med massan ${mCar} kg och hjulbasen (avståndet mellan fram- och bakaxel) ${formatSvNumber(wheelBase)} m vägs genom att framhjulen körs upp på en våg. Den sammanlagda normalkraften mot framhjulen är ${fFront} N.`,
                parts: [{
                    label: "Hur långt bakom framaxeln ligger bilens tyngdpunkt?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: xCg,
                    eca: [0, 0, 2],
                    solution: `Normalkraften mot bakhjulen är F_bak = m · g - F_fram = ${formatSvNumber(mCar * G - fFront, 3)} N.\nMoment kring framaxeln: m · g · x = F_bak · ${formatSvNumber(wheelBase)} ⇒ x = ${formatSvNumber(xCg, 2)} m.`
                }]
            };
        }
    },
    {
        id: "km_gen_80",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const mLadder = randInt(12, 20);
            const l = randChoice([4.0, 5.0]);
            const deg = randChoice([65, 70, 75]);
            const rad = deg * Math.PI / 180;
            // Stege mot friktionsfri vägg: N_vägg * L * sin(deg) = m g (L/2) cos(deg)
            const nWall = (mLadder * G) / (2 * Math.tan(rad));
            return {
                text: `En homogen stege med massan ${mLadder} kg och längden ${formatSvNumber(l)} m lutar mot en helt friktionsfri lodrät husvägg. Vinkeln mellan stegen och den horisontella marken är ${deg}°.`,
                parts: [{
                    label: "Beräkna normalkraften från husväggen på stegen.",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: nWall,
                    eca: [0, 0, 3],
                    solution: `Momentjämvikt kring stegens fotpunkt:\nN_vägg · L · sin(${deg}°) = m · g · (L / 2) · cos(${deg}°).\nN_vägg = (${mLadder} · 9,82) / (2 · tan(${deg}°)) = ${formatSvNumber(nWall, 2)} N.`
                }]
            };
        }
    },
    {
        id: "km_gen_81",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 1, 0],
        generate() {
            const m1 = randChoice([1.5, 2.0, 2.5]);
            const d1 = randChoice([0.40, 0.50, 0.60]);
            const m2 = randChoice([1.0, 1.2, 1.5]);
            const d2 = randChoice([0.30, 0.40]);
            const d3 = 0.50;
            const m3 = (m1 * d1 - m2 * d2) / d3;
            return {
                text: `En lätt horisontell stång är upphängd i en punkt O. Till vänster om O hänger ${formatSvNumber(m1)} kg på avståndet ${formatSvNumber(d1)} m. Till höger om O hänger ${formatSvNumber(m2)} kg på avståndet ${formatSvNumber(d2)} m.`,
                parts: [{
                    label: `Vilken massa ska hängas på avståndet ${formatSvNumber(d3)} m till höger om O för att stången ska vara i jämvikt?`,
                    unit: "kg",
                    sigFigs: 2,
                    exactAnswer: m3,
                    eca: [0, 1, 0],
                    solution: `Momentjämvikt: ${formatSvNumber(m1)} · ${formatSvNumber(d1)} = ${formatSvNumber(m2)} · ${formatSvNumber(d2)} + m₃ · ${formatSvNumber(d3)} ⇒ m₃ = ${formatSvNumber(m3, 2)} kg.`
                }]
            };
        }
    },
    {
        id: "km_gen_82",
        area: "Kraftmoment & Jämvikt",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const width = randChoice([0.60, 0.80]);
            const height = randChoice([1.6, 1.8, 2.0]);
            const m = randInt(40, 60);
            const hPush = randChoice([1.2, 1.4]);
            // F_push * hPush = m * g * (width / 2)
            const fTip = (m * G * (width / 2)) / hPush;
            return {
                text: `Ett homogent bokskåp med massan ${m} kg, bredden ${formatSvNumber(width)} m och höjden ${formatSvNumber(height)} m står på ett strävt golv så att det inte kan glida. Du trycker horisontellt på skåpets sida på höjden ${formatSvNumber(hPush)} m över golvet.`,
                parts: [{
                    label: "Hur stor horisontell kraft krävs för att skåpet precis ska börja tippa?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fTip,
                    eca: [0, 0, 3],
                    solution: `Vid tippning vrider sig skåpet kring det bortre nedre hörnet. Hävarmen för tyngdkraften är halva bredden (${formatSvNumber(width / 2)} m).\nF · ${formatSvNumber(hPush)} = ${m} · 9,82 · ${formatSvNumber(width / 2)} ⇒ F = ${formatSvNumber(fTip, 2)} N.`
                }]
            };
        }
    },

    // ============================================================
    // OMRÅDE 4: TRYCK, ARKIMEDES PRINCIP & GASLAGARNA (Uppgift 83–100)
    // ============================================================
    {
        id: "ta_gen_83",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [2, 0, 0],
        generate() {
            const m = randInt(12, 28);
            const sideCm = randChoice([2.0, 2.5, 3.0, 4.0]);
            const sideM = sideCm / 100;
            const areaOne = sideM * sideM;
            const fOne = (m * G) / 4;
            const pKpa = (fOne / areaOne) / 1000;
            return {
                text: `Ett kvadratiskt bord med massan ${m} kg har fyra ben. Varje bordsfot har en kvadratisk kontaktyta mot golvet med sidan ${formatSvNumber(sideCm)} cm. Tyngden fördelas jämnt på alla fyra ben.`,
                parts: [{
                    label: "Hur stort är trycket mellan ett bordsben och golvet?",
                    unit: "kPa",
                    sigFigs: 2,
                    exactAnswer: pKpa,
                    eca: [2, 0, 0],
                    solution: `Kraft per ben: F = (${m} · 9,82) / 4 = ${formatSvNumber(fOne, 3)} N.\nArea per ben: A = ${formatSvNumber(sideM)}² = ${formatSvNumber(areaOne, 3)} m².\np = F / A = ${formatSvNumber(pKpa, 2)} kPa.`
                }]
            };
        }
    },
    {
        id: "ta_gen_84",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const depth = randChoice([12, 18, 25, 35]);
            const rho = 1000;
            const pHydroKpa = (rho * G * depth) / 1000;
            const pTotKpa = (P0 + rho * G * depth) / 1000;
            return {
                text: `En dykare befinner sig på ${depth} m djup i en sötvattensjö (ρ = 1000 kg/m³). Lufttrycket vid vattenytan är 101,3 kPa.`,
                parts: [
                    {
                        label: "a) Hur stort är det hydrostatiska trycket (vätsketrycket) på detta djup?",
                        unit: "kPa",
                        sigFigs: 2,
                        exactAnswer: pHydroKpa,
                        eca: [1, 0, 0],
                        solution: `p_vätska = ρ · g · h = 1000 · 9,82 · ${depth} = ${formatSvNumber(pHydroKpa, 2)} kPa.`
                    },
                    {
                        label: "b) Hur stort är det totala trycket på dykaren?",
                        unit: "kPa",
                        sigFigs: 3,
                        exactAnswer: pTotKpa,
                        eca: [1, 0, 0],
                        solution: `p_tot = p₀ + p_vätska = 101,3 + ${formatSvNumber(pHydroKpa, 3)} = ${formatSvNumber(pTotKpa, 3)} kPa.`
                    }
                ]
            };
        }
    },
    {
        id: "ta_gen_85",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 2, 2],
        generate() {
            const v1 = randChoice([15, 18, 22, 25]); // cm^3
            const depth = randChoice([30, 35, 42, 50]);
            const t1C = randChoice([4.0, 5.0, 6.0]);
            const t2C = randChoice([20, 22, 24]);
            const p1 = P0 + 1000 * G * depth;
            const p2 = P0;
            const t1 = t1C + 273.15;
            const t2 = t2C + 273.15;
            const v2 = (p1 * v1 * t2) / (p2 * t1);
            return {
                text: `En luftbubbla med volymen ${v1} cm³ släpps loss från botten av en ${depth} m djup sjö där vattentemperaturen är ${formatSvNumber(t1C)} °C. Bubblan stiger till ytan där temperaturen är ${t2C} °C. Lufttrycket vid ytan är 101,3 kPa.`,
                parts: [{
                    label: "Hur stor volym har luftbubblan precis innan den spricker vid vattenytan?",
                    unit: "cm³",
                    sigFigs: 2,
                    exactAnswer: v2,
                    eca: [0, 2, 2],
                    solution: `p₁ = 101300 + 1000 · 9,82 · ${depth} = ${formatSvNumber(p1, 4)} Pa.\nT₁ = ${formatSvNumber(t1, 4)} K, T₂ = ${formatSvNumber(t2, 4)} K.\nAllmänna gaslagen (p₁·V₁)/T₁ = (p₂·V₂)/T₂ ger V₂ = ${formatSvNumber(v2, 2)} cm³.`
                }]
            };
        }
    },
    {
        id: "ta_gen_86",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 0, 4],
        generate() {
            // Identisk typ som v-t-graf för fallande vikt i vatten -> bestäm densitet!
            const metals = [
                { name: "aluminium", rho: 2700 },
                { name: "järn", rho: 7870 },
                { name: "koppar", rho: 8960 },
                { name: "bly", rho: 11300 },
                { name: "guld", rho: 19300 }
            ];
            const chosen = randChoice(metals);
            const rhoWater = 1000;
            const a = G * (1 - rhoWater / chosen.rho);
            const dt = 0.05;
            const dv = a * dt;
            return {
                text: `Under en laboration släpps en homogen metallvikt rakt ned i ett kärl med vatten (ρ = 1000 kg/m³). Från mätdata under den första tiden i vattnet (då friktionen mot vattnet är försumbar) ser man att viktens hastighet ökar linjärt med ${formatSvNumber(dv, 3)} m/s under ${formatSvNumber(dt)} s.`,
                parts: [{
                    label: "Beräkna metallens densitet.",
                    unit: "kg/m³",
                    sigFigs: 2,
                    exactAnswer: chosen.rho,
                    eca: [0, 0, 4],
                    solution: `Accelerationen i vattnet är a = Δv / Δt = ${formatSvNumber(dv, 3)} / ${formatSvNumber(dt)} = ${formatSvNumber(a, 3)} m/s².\nNewtons andra lag och Arkimedes princip ger: ρ_föremål · V · g - ρ_vatten · V · g = ρ_föremål · V · a.\nρ_föremål = (ρ_vatten · g) / (g - a) = (1000 · 9,82) / (9,82 - ${formatSvNumber(a, 3)}) = ${formatSvNumber(chosen.rho, 2)} kg/m³ (vilket stämmer med ${chosen.name}).`
                }]
            };
        }
    },
    {
        id: "ta_gen_87",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const vDm3 = randChoice([2.0, 2.5, 3.0, 4.0]);
            const v = vDm3 / 1000;
            const rhoWater = 1000;
            const fLift = rhoWater * v * G;
            return {
                text: `En helt nedsänkt boj har volymen ${formatSvNumber(vDm3)} dm³ och hålls fast under vattenytan (ρ = 1000 kg/m³).`,
                parts: [{
                    label: "Hur stor är den uppåtriktade lyftkraften från vattnet på bojen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fLift,
                    eca: [1, 1, 0],
                    solution: `Arkimedes princip: F_lyft = ρ_vatten · V · g = 1000 · ${formatSvNumber(v)} · 9,82 = ${formatSvNumber(fLift, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ta_gen_88",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const fAir = randChoice([18.0, 22.0, 25.0]);
            const fWater = randChoice([14.5, 17.5, 20.0]);
            const fLift = fAir - fWater;
            const vCm3 = (fLift / (1000 * G)) * 1e6;
            const rhoObj = (fAir / G) / (vCm3 / 1e6);
            return {
                text: `Ett metallföremål hänger i en dynamometer som i luft visar ${formatSvNumber(fAir)} N. När föremålet sänks ned helt i vatten visar dynamometern istället ${formatSvNumber(fWater)} N.`,
                parts: [
                    {
                        label: "a) Hur stor är föremålets volym?",
                        unit: "cm³",
                        sigFigs: 2,
                        exactAnswer: vCm3,
                        eca: [0, 1, 0],
                        solution: `Lyftkraften är F_lyft = ${formatSvNumber(fAir)} - ${formatSvNumber(fWater)} = ${formatSvNumber(fLift, 2)} N.\nV = F_lyft / (ρ_vatten · g) = ${formatSvNumber(vCm3, 2)} cm³.`
                    },
                    {
                        label: "b) Bestäm föremålets densitet.",
                        unit: "kg/m³",
                        sigFigs: 2,
                        exactAnswer: rhoObj,
                        eca: [0, 1, 0],
                        solution: `Massan är m = ${formatSvNumber(fAir)} / 9,82 = ${formatSvNumber(fAir / G, 3)} kg.\nρ = m / V = ${formatSvNumber(rhoObj, 2)} kg/m³.`
                    }
                ]
            };
        }
    },
    {
        id: "ta_gen_89",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const p1Kpa = randChoice([200, 240, 280]);
            const t1C = randChoice([15, 20, 25]);
            const t2C = randChoice([45, 55, 65]);
            const p2Kpa = p1Kpa * ((t2C + 273.15) / (t1C + 273.15));
            return {
                text: `Ett bildäck pumpas till det absoluta trycket ${p1Kpa} kPa när temperaturen är ${t1C} °C. Efter en längre tids körning på motorvägen har lufttemperaturen i däcket stigit till ${t2C} °C. Däckets volym antas oförändrad.`,
                parts: [{
                    label: "Vilket tryck är det i däcket efter körningen?",
                    unit: "kPa",
                    sigFigs: 3,
                    exactAnswer: p2Kpa,
                    eca: [1, 1, 0],
                    solution: `p₁ / T₁ = p₂ / T₂ ⇒ p₂ = ${p1Kpa} · (${t2C + 273.15} / ${t1C + 273.15}) = ${formatSvNumber(p2Kpa, 3)} kPa.`
                }]
            };
        }
    },
    {
        id: "ta_gen_90",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const p1 = randChoice([100, 120, 150]);
            const v1 = randChoice([4.0, 5.0, 6.0]);
            const v2 = randChoice([1.5, 2.0, 2.5]);
            const p2 = (p1 * v1) / v2;
            return {
                text: `En gasmängd har volymen ${formatSvNumber(v1)} liter vid trycket ${p1} kPa. Gasen pressas ihop till volymen ${formatSvNumber(v2)} liter vid konstant temperatur.`,
                parts: [{
                    label: "Vilket tryck får gasen?",
                    unit: "kPa",
                    sigFigs: 2,
                    exactAnswer: p2,
                    eca: [1, 0, 0],
                    solution: `Boyles lag: p₁ · V₁ = p₂ · V₂ ⇒ p₂ = (${p1} · ${formatSvNumber(v1)}) / ${formatSvNumber(v2)} = ${formatSvNumber(p2, 2)} kPa.`
                }]
            };
        }
    },
    {
        id: "ta_gen_91",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const area = randChoice([2.5, 3.0, 4.0]); // m^2
            const hIce = randChoice([0.20, 0.25, 0.30]);
            const rhoIce = 917;
            const rhoSea = 1025;
            const vIce = area * hIce;
            const mMax = (rhoSea - rhoIce) * vIce;
            return {
                text: `Ett plant isflak i havsvatten (ρ = 1025 kg/m³) har arean ${formatSvNumber(area)} m² och tjockleken ${Math.round(hIce * 100)} cm. Isens densitet är 917 kg/m³.`,
                parts: [{
                    label: "Hur stor massa kan placeras mitt på isflaket innan flakets ovansida hamnar precis i vattenytan?",
                    unit: "kg",
                    sigFigs: 2,
                    exactAnswer: mMax,
                    eca: [0, 0, 3],
                    solution: `Maximal lyftkraft då hela flaket är under ytan: F_lyft = ρ_hav · V · g.\nKraftjämvikt: (m_is + m_last) · g = ρ_hav · V · g ⇒ m_last = (ρ_hav - ρ_is) · V = (1025 - 917) · ${formatSvNumber(vIce, 3)} = ${formatSvNumber(mMax, 2)} kg.`
                }]
            };
        }
    },
    {
        id: "ta_gen_92",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const a1Cm2 = randChoice([12, 15, 20]);
            const a2Cm2 = randChoice([300, 450, 600]);
            const mCar = randInt(1100, 1500);
            const f1 = (mCar * G * a1Cm2) / a2Cm2;
            return {
                text: `I en hydraulisk billyft har den lilla kolven arean ${a1Cm2} cm² och den stora lyftkolven arean ${a2Cm2} cm². På den stora kolven står en bil med massan ${mCar} kg.`,
                parts: [{
                    label: "Hur stor kraft måste appliceras på den lilla kolven för att lyfta bilen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f1,
                    eca: [1, 1, 0],
                    solution: `Trycket är lika överallt i vätskan: F₁ / A₁ = F₂ / A₂.\nF₁ = (${mCar} · 9,82 · ${a1Cm2}) / ${a2Cm2} = ${formatSvNumber(f1, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ta_gen_93",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const v = randChoice([400, 500, 600]); // m^3
            const rhoAir = 1.29;
            const rhoHe = 0.18;
            const mEnvelope = randInt(140, 220);
            const mPayload = (rhoAir - rhoHe) * v - mEnvelope;
            return {
                text: `En heliumballong har volymen ${v} m³. Omgivande luft har densiteten 1,29 kg/m³ och heliumgasen inuti ballongen har densiteten 0,18 kg/m³. Själva ballonghöljet och korgen väger tillsammans ${mEnvelope} kg.`,
                parts: [{
                    label: "Hur stor nyttolast (passagerare och utrustning) kan ballongen maximalt lyfta?",
                    unit: "kg",
                    sigFigs: 2,
                    exactAnswer: mPayload,
                    eca: [0, 2, 0],
                    solution: `Lyftkraft: F_lyft = ρ_luft · V · g.\nTotal tyngd som kan bäras: (m_hölje + m_helium + m_last) · g = ρ_luft · V · g.\nm_last = (1,29 - 0,18) · ${v} - ${mEnvelope} = ${formatSvNumber(mPayload, 2)} kg.`
                }]
            };
        }
    },
    {
        id: "ta_gen_94",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const v1 = randChoice([1.2, 1.5, 2.0]);
            const t1C = randChoice([18, 20, 22]);
            const t2C = randChoice([-15, -10, -5]);
            const v2 = v1 * ((t2C + 273.15) / (t1C + 273.15));
            return {
                text: `En ballong fylls inomhus vid ${t1C} °C till volymen ${formatSvNumber(v1)} liter och tas sedan ut i vinterkylan där temperaturen är ${t2C} °C. Trycket i ballongen antas vara konstant.`,
                parts: [{
                    label: "Vilken volym får ballongen utomhus?",
                    unit: "liter",
                    sigFigs: 2,
                    exactAnswer: v2,
                    eca: [1, 0, 0],
                    solution: `Charles lag: V₁ / T₁ = V₂ / T₂ ⇒ V₂ = ${formatSvNumber(v1)} · (${t2C + 273.15} / ${t1C + 273.15}) = ${formatSvNumber(v2, 2)} liter.`
                }]
            };
        }
    },
    {
        id: "ta_gen_95",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const l = randChoice([1.2, 1.5, 2.0]);
            const w = randChoice([0.8, 1.0]);
            const dTop = randChoice([2.0, 2.5, 3.0]);
            const dCenter = dTop + w / 2;
            const fKn = (1000 * G * dCenter * (l * w)) / 1000;
            return {
                text: `I väggen på en vattenreservoar finns en rektangulär inspektionslucka som är ${formatSvNumber(l)} m bred och ${formatSvNumber(w)} m hög. Luckans överkant ligger ${formatSvNumber(dTop)} m under vattenytan (ρ = 1000 kg/m³).`,
                parts: [{
                    label: "Beräkna den totala tryckkraften från vattnet mot luckans insida.",
                    unit: "kN",
                    sigFigs: 2,
                    exactAnswer: fKn,
                    eca: [0, 1, 2],
                    solution: `Medeldjupet är h_medel = ${formatSvNumber(dTop)} + ${formatSvNumber(w / 2)} = ${formatSvNumber(dCenter)} m.\nMedeltrycket är p_medel = ρ · g · h_medel = ${formatSvNumber(1000 * G * dCenter, 3)} Pa.\nF = p_medel · A = ${formatSvNumber(1000 * G * dCenter, 3)} · (${formatSvNumber(l)} · ${formatSvNumber(w)}) = ${formatSvNumber(fKn, 2)} kN.`
                }]
            };
        }
    },
    {
        id: "ta_gen_96",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 2, 0],
        generate() {
            const pKpa = randChoice([250, 300, 350]);
            const pPa = pKpa * 1000;
            const pHydro = pPa - P0;
            const h = pHydro / (1000 * G);
            return {
                text: `Trycksensorn på en undervattensfarkost i en sötvattensjö registrerar det absoluta trycket ${pKpa} kPa. Lufttrycket vid vattenytan är 101,3 kPa.`,
                parts: [{
                    label: "På vilket djup befinner sig farkosten?",
                    unit: "m",
                    sigFigs: 2,
                    exactAnswer: h,
                    eca: [0, 2, 0],
                    solution: `Vätsketrycket är p_vätska = ${pPa} - 101300 = ${pHydro} Pa.\nh = p_vätska / (ρ · g) = ${pHydro} / (1000 · 9,82) = ${formatSvNumber(h, 2)} m.`
                }]
            };
        }
    },
    {
        id: "ta_gen_97",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 1, 0],
        generate() {
            const m = randChoice([0.60, 0.80, 1.00]);
            const vDm3 = randChoice([1.0, 1.2, 1.5]);
            const v = vDm3 / 1000;
            const fMaxLift = 1000 * v * G;
            const fString = fMaxLift - m * G;
            return {
                text: `En plastdunk med massan ${formatSvNumber(m)} kg och volymen ${formatSvNumber(vDm3)} dm³ hålls helt under vattenytan med ett snöre fäst i botten av en bassäng.`,
                parts: [{
                    label: "Hur stor är spännkraften i snöret?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: fString,
                    eca: [1, 1, 0],
                    solution: `Lyftkraft: F_lyft = ρ · V · g = 1000 · ${formatSvNumber(v)} · 9,82 = ${formatSvNumber(fMaxLift, 3)} N.\nKraftjämvikt: F_snöre + m · g = F_lyft ⇒ F_snöre = ${formatSvNumber(fMaxLift, 3)} - ${formatSvNumber(m * G, 3)} = ${formatSvNumber(fString, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ta_gen_98",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 0, 3],
        generate() {
            const p0Kpa = 101.3;
            const lTube = randChoice([50, 60, 80]); // cm
            const depth = randChoice([10, 15, 20]); // m
            const pDepthKpa = p0Kpa + (1000 * G * depth) / 1000;
            const lAir = lTube * (p0Kpa / pDepthKpa);
            return {
                text: `Ett ${lTube} cm långt glasrör, slutet i ena änden och öppet i den andra, förs lodrätt med den öppna änden nedåt ner i en sjö till ${depth} m djup vid konstant temperatur. Lufttrycket vid ytan är 101,3 kPa.`,
                parts: [{
                    label: "Hur lång är den instängda luftpelaren i röret på detta djup?",
                    unit: "cm",
                    sigFigs: 2,
                    exactAnswer: lAir,
                    eca: [0, 0, 3],
                    solution: `Trycket på ${depth} m djup är p₂ ≈ 101,3 + 1000 · 9,82 · ${depth} / 1000 = ${formatSvNumber(pDepthKpa, 3)} kPa.\nBoyles lag (konstant tvärsnittsarea ger p₁ · L₁ = p₂ · L₂):\nL₂ = ${lTube} · (101,3 / ${formatSvNumber(pDepthKpa, 3)}) = ${formatSvNumber(lAir, 2)} cm.`
                }]
            };
        }
    },
    {
        id: "ta_gen_99",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [1, 0, 0],
        generate() {
            const dCm = randChoice([8.0, 10.0, 12.0]);
            const r = (dCm / 2) / 100;
            const area = Math.PI * r * r;
            const f = P0 * area;
            return {
                text: `En cirkulär sugpropp med diametern ${formatSvNumber(dCm)} cm trycks mot en slät glasruta så att all luft under den pressas ut (vakuum). Omgivande lufttryck är 101,3 kPa.`,
                parts: [{
                    label: "Hur stor kraft vinkelrätt mot rutan krävs för att dra loss sugproppen?",
                    unit: "N",
                    sigFigs: 2,
                    exactAnswer: f,
                    eca: [1, 0, 0],
                    solution: `A = π · r² = π · ${formatSvNumber(r)}² = ${formatSvNumber(area, 4)} m².\nF = p₀ · A = 101300 · ${formatSvNumber(area, 4)} = ${formatSvNumber(f, 2)} N.`
                }]
            };
        }
    },
    {
        id: "ta_gen_100",
        area: "Tryck & Gaslagarna",
        isExact: false,
        eca: [0, 1, 2],
        generate() {
            const rhoWood = randChoice([600, 700, 750]);
            const rhoWater = 1000;
            const pctSubmerged = (rhoWood / rhoWater) * 100;
            const pctAbove = 100 - pctSubmerged;
            return {
                text: `En homogen träkub med densiteten ${rhoWood} kg/m³ flyter lugnt i sötvatten (ρ = 1000 kg/m³).`,
                parts: [{
                    label: "Hur många procent av träkubens totala volym befinner sig ovanför vattenytan?",
                    unit: "%",
                    sigFigs: 2,
                    exactAnswer: pctAbove,
                    eca: [0, 1, 2],
                    solution: `Vid jämvikt är F_lyft = F_g ⇒ ρ_vatten · V_under · g = ρ_trä · V_tot · g.\nAndelen under ytan är V_under / V_tot = ${rhoWood} / 1000 = ${formatSvNumber(pctSubmerged, 2)} %.\nOvanför ytan befinner sig 100 % - ${formatSvNumber(pctSubmerged, 2)} % = ${formatSvNumber(pctAbove, 2)} %.`
                }]
            };
        }
    }
];
