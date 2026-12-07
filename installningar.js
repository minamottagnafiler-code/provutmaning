// ============================================================
// INSTALLNINGAR.JS – Alla spelets inställningar samlade på ett ställe
//
// Det finns ingen adminsida. Ändra värdena här nedanför, spara filen
// (Commit i GitHub) så gäller de för alla elever nästa gång sidan laddas.
// ============================================================
window.INSTALLNINGAR = {
    // Rubrik högst upp och på startskärmen
    title: "Fysik 1a – Provutmaningen",

    // Egen text på startskärmen. Lämna "" för standardtexten.
    welcomeMessage: "",

    // Antal uppgifter per omgång (1–15)
    countEnkel: 10,
    countSvar: 11,

    // Svårighetsprofil per nivå. Välj en av:
    //   "e_only"     = endast E-nivå
    //   "ec_default" = primärt E + lite C
    //   "ca_default" = C- och A-nivå
    //   "a_focus"    = fokus A-nivå
    //   "all"        = blandat (alla nivåer)
    profileEnkel: "ec_default",
    profileSvar: "ca_default",

    // Arbetsområden som eleverna kan välja bland på startskärmen.
    // Ta bort en rad för att området inte ska gå att välja.
    // Namnen måste stavas exakt som i uppgifter.js (fältet "area").
    activeAreas: [
        "Rörelse & Krafter",
        "Arbete, Energi & Effekt",
        "Kraftmoment & Jämvikt",
        "Tryck & Gaslagarna"
    ],

    // Förvalda områden: de som är ikryssade när eleven öppnar sidan.
    // Eleven kan själv kryssa i/ur. Lämna [] för att förvälja alla aktiva områden.
    // Exempel: defaultAreas: ["Rörelse & Krafter", "Kraftmoment & Jämvikt"],
    defaultAreas: [],

    // Tidsgräns i minuter (0 = ingen tidsgräns, max 120)
    timeLimit: 0,

    // Avrundningstolerans: 0.01 (strikt ±1 %), 0.02 (normal ±2 %) eller 0.05 (generös ±5 %)
    tolerance: 0.02,

    // Visa knappen "Konstanter" med formler (true = ja, false = nej)
    showConstants: true,

    // Visa klassens topplista (true = ja, false = nej)
    showLeaderboard: true,

    // Webbapp-länk till Apps Script som sparar den gemensamma topplistan i
    // Google Kalkylark. Lämna "" för att bara spara resultat i elevens webbläsare.
    appsScriptUrl: "https://script.google.com/a/macros/skola.lund.se/s/AKfycbylVW_JrXN6x3G0uOpvKG7D9Se2H1zj7k8ZZCbMteMfNvSvpQKsTl2AqWGbGjXpMg4/exec"
};
