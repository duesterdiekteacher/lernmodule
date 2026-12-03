// =====================================================================
// Aufgaben für das Modul "Werkstoffbezeichnung" (SHK, Lernfeld 1)
// Handlungssituation: Lieferschein einer Sanierung prüfen.
// Hilfsfunktionen aus engine.js. Zahlen bei num-Feldern: ans in Tausendsteln
// (235 N/mm² -> 235000, 0,13 % -> 130, −20 °C -> -20000).
// Keine Seitenzahlen nennen, nur Tabellennamen. Keine ganzen Tabellen abschreiben:
// nur einzelne Werte als Lösungen.
// =====================================================================

// Lernnachweis mit Name, Ergebnis und Zeitstempel (Screenshot für die Lehrkraft)
const LERNNACHWEIS = { thema: 'Werkstoffbezeichnung (SHK)' };

const BASIC_MODULES = [1, 2, 3, 4, 5];
const UNLOCK_TEXT = {
    6: 'Prüfe den Lieferschein: Welche Position passt nicht zum Einsatzort?'
};

const T_STAHL = '„Übliche Stähle“';
const T_SYMB = '„Haupt- und Zusatzsymbole für Stähle“';
const T_CHEM = '„Stahlgruppen und chemische Zusammensetzung für Stähle“';
const T_GUSS = '„Kurznamen von Gusseisen“';
const BOOK_HINT = ' Die Tabelle findest du über das Inhalts- oder Sachwortverzeichnis.';

const RF = ['richtig', 'falsch'];
function richtigFalsch(all, n, expl, q) {
    return function () {
        return {
            type: 'match', q: q || 'Richtig oder falsch?', options: RF, items: pickN(all, n),
            hint: 'Rot markierte Aussagen hast du noch falsch eingeschätzt. Lies den Lerntext dazu noch einmal.',
            explanation: expl
        };
    };
}
function pct(x) { return num(x); }               // 0.13 -> "0,13"
function t1000(x) { return Math.round(x * 1000); }
function grad(t) { return (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ' °C'; }
const NUMS = ['1', '2', '3', '4', '5'];

// =====================================================================
// Skizze: Diagramm aus dem Zugversuch (Nummern zufällig verteilt)
// =====================================================================
const F = 'font-family="Segoe UI, Arial"';
function badge(x, y, n) {
    return '<circle cx="' + x + '" cy="' + y + '" r="15" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>' +
           '<text x="' + x + '" y="' + (y + 6) + '" fill="#fbbf24" font-size="16" font-weight="bold" text-anchor="middle" ' + F + '>' + n + '</text>';
}
const ZUG_BASE =
    '<defs><marker id="arZ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#94a3b8"/></marker></defs>' +
    '<rect x="62" y="40" width="68" height="218" fill="#0ea5e9" fill-opacity="0.12"/>' +
    '<rect x="130" y="40" width="300" height="218" fill="#f59e0b" fill-opacity="0.08"/>' +
    '<line x1="60" y1="260" x2="490" y2="260" stroke="#94a3b8" stroke-width="2" marker-end="url(#arZ)"/>' +
    '<line x1="60" y1="260" x2="60" y2="22" stroke="#94a3b8" stroke-width="2" marker-end="url(#arZ)"/>' +
    '<text x="275" y="288" fill="#cbd5e1" font-size="14" text-anchor="middle" ' + F + '>Verlängerung des Stabes</text>' +
    '<text x="20" y="150" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 20 150)" ' + F + '>Belastung in N/mm²</text>' +
    '<path d="M60 260 L130 110 L138 117 L146 109 L154 116 L162 112 C 220 72, 290 58, 330 60 C 370 62, 410 76, 430 96" fill="none" stroke="#38bdf8" stroke-width="3"/>' +
    '<circle cx="130" cy="110" r="5" fill="#f8fafc"/><circle cx="330" cy="60" r="5" fill="#f8fafc"/>' +
    '<path d="M424 90 L436 102 M436 90 L424 102" stroke="#f87171" stroke-width="3"/>';
// Positionen für die Nummern: elastisch, Re, plastisch, Rm, Bruch
const ZUG_POS = [[95, 215], [108, 92], [260, 170], [330, 32], [462, 96]];
const ZUG_TERMS = ['elastischer Bereich', 'Streckgrenze Re', 'plastischer Bereich', 'Zugfestigkeit Rm', 'Bruch'];
function zugDiagramTask() {
    const nums = shuffle(NUMS);
    let svg = '<svg viewBox="0 0 520 300" role="img" aria-label="Diagramm aus dem Zugversuch mit fünf Nummern">' + ZUG_BASE;
    ZUG_POS.forEach((p, k) => { svg += badge(p[0], p[1], nums[k]); });
    svg += '</svg>';
    const items = ZUG_TERMS.map((term, k) => ({ left: 'Nummer ' + nums[k], answer: term }))
        .sort((a, b) => a.left.localeCompare(b.left));
    return {
        type: 'match', shuffle: false, svg,
        q: 'Das Diagramm zeigt einen Zugversuch. Welcher Begriff gehört zu welcher Nummer?',
        options: ZUG_TERMS, items,
        hint: 'Zuerst steigt die Linie gerade an (elastisch). Am Knick ist die Streckgrenze. Der höchste Punkt ist die Zugfestigkeit. Am Ende reißt der Stab.',
        explanation: 'Gerader Anstieg = elastischer Bereich. Knick = Streckgrenze Re. Danach plastischer Bereich bis zum höchsten Punkt = Zugfestigkeit Rm. Am Ende: Bruch.'
    };
}

// =====================================================================
// Skizze: Pendelschlagwerk (Nummern zufällig verteilt)
// =====================================================================
const PENDEL_BASE =
    '<defs><marker id="arP" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#fbbf24"/></marker></defs>' +
    '<rect x="215" y="10" width="30" height="20" rx="4" fill="#475569"/>' +
    '<path d="M150 260 L310 260 L300 245 L160 245 z" fill="#334155"/>' +
    '<rect x="196" y="232" width="18" height="14" fill="#64748b"/><rect x="246" y="232" width="18" height="14" fill="#64748b"/>' +
    '<rect x="208" y="222" width="44" height="12" fill="#cbd5e1"/><path d="M226 234 L230 227 L234 234 z" fill="#0f172a"/>' +
    '<line x1="230" y1="32" x2="105" y2="160" stroke="#cbd5e1" stroke-width="5"/>' +
    '<circle cx="98" cy="168" r="20" fill="#94a3b8"/>' +
    '<line x1="230" y1="32" x2="335" y2="178" stroke="#64748b" stroke-width="4" stroke-dasharray="8 6"/>' +
    '<circle cx="341" cy="186" r="20" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6 5"/>' +
    '<line x1="40" y1="228" x2="40" y2="172" stroke="#fbbf24" stroke-width="2" marker-start="url(#arP)" marker-end="url(#arP)"/>' +
    '<line x1="30" y1="168" x2="76" y2="168" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 4"/>' +
    '<line x1="400" y1="228" x2="400" y2="190" stroke="#fbbf24" stroke-width="2" marker-start="url(#arP)" marker-end="url(#arP)"/>' +
    '<line x1="362" y1="186" x2="410" y2="186" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 4"/>' +
    '<line x1="30" y1="232" x2="420" y2="232" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 4"/>';
const PENDEL_POS = [[16, 200], [98, 120], [230, 285], [432, 210]];
const PENDEL_TERMS = ['Fallhöhe (Start)', 'Pendelhammer', 'Probe mit Kerbe', 'Steighöhe (nach dem Schlag)'];
function pendelTask() {
    const nums = shuffle(NUMS.slice(0, 4));
    let svg = '<svg viewBox="0 0 460 305" role="img" aria-label="Pendelschlagwerk mit vier Nummern">' + PENDEL_BASE;
    PENDEL_POS.forEach((p, k) => { svg += badge(p[0], p[1], nums[k]); });
    svg += '</svg>';
    const items = PENDEL_TERMS.map((term, k) => ({ left: 'Nummer ' + nums[k], answer: term }))
        .sort((a, b) => a.left.localeCompare(b.left));
    return {
        type: 'match', shuffle: false, svg,
        q: 'Die Skizze zeigt den Kerbschlagbiegeversuch. Welcher Begriff gehört zu welcher Nummer?',
        options: PENDEL_TERMS, items,
        hint: 'Links hängt der Hammer oben (Start). Rechts gestrichelt: so hoch schwingt er nach dem Schlag. Unten liegt die Probe.',
        explanation: 'Der Hammer startet links in der Fallhöhe. Er schlägt unten die Probe mit der Kerbe durch. Rechts schwingt er bis zur Steighöhe hoch. Je kleiner die Steighöhe, desto mehr Energie hat die Probe verbraucht.'
    };
}

// =====================================================================
// Kerbschlag-Symbole (für Modul 2 und 3)
// =====================================================================
const KS_W = { J: 27, K: 40, L: 60 };
const KS_T = { R: 20, '0': 0, '2': -20, '4': -40, '5': -50, '6': -60 };

// =====================================================================
// Stahlnamen nach chemischer Zusammensetzung (Modul 4)
// =====================================================================
const TEILER = { Cr: 4, Co: 4, Mn: 4, Ni: 4, Si: 4, W: 4, Al: 10, Cu: 10, Mo: 10, Nb: 10, Ti: 10, V: 10 };
const EL_NAME = { Cr: 'Chrom', Ni: 'Nickel', Mn: 'Mangan', Si: 'Silizium', Mo: 'Molybdän', V: 'Vanadium', Cu: 'Kupfer', Ti: 'Titan', Co: 'Cobalt', W: 'Wolfram' };
// Nur Namen, bei denen jedes Element eine Kennzahl hat
const NIEDRIG = [
    { n: '16Mo3', c: 16, el: [['Mo', 3]] },
    { n: '13CrMo4-5', c: 13, el: [['Cr', 4], ['Mo', 5]] },
    { n: '10CrMo9-10', c: 10, el: [['Cr', 9], ['Mo', 10]] },
    { n: '41Cr4', c: 41, el: [['Cr', 4]] },
    { n: '28Mn6', c: 28, el: [['Mn', 6]] },
    { n: '14MoV6-3', c: 14, el: [['Mo', 6], ['V', 3]] },
    { n: '46Si7', c: 46, el: [['Si', 7]] }
];
const HOCH = [
    { n: 'X5CrNi18-10', c: 5, el: [['Cr', 18], ['Ni', 10]] },
    { n: 'X2CrNi19-11', c: 2, el: [['Cr', 19], ['Ni', 11]] },
    { n: 'X5CrNiMo17-12-2', c: 5, el: [['Cr', 17], ['Ni', 12], ['Mo', 2]] },
    { n: 'X2CrNiMo17-12-2', c: 2, el: [['Cr', 17], ['Ni', 12], ['Mo', 2]] },
    { n: 'X20Cr13', c: 20, el: [['Cr', 13]] },
    { n: 'X6CrNiTi18-10', c: 6, el: [['Cr', 18], ['Ni', 10]], extra: 'Ti' }
];

// Werkstoffnummer -> Kurzname (einzelne Paare, stehen in der Tabelle „Übliche Stähle“)
const WNR = [
    ['1.4301', 'X5CrNi18-10'], ['1.4401', 'X5CrNiMo17-12-2'], ['1.4571', 'X6CrNiMoTi17-12-2'],
    ['1.4541', 'X6CrNiTi18-10'], ['1.5415', '16Mo3'], ['1.0345', 'P235GH'], ['1.0425', 'P265GH'],
    ['1.7218', '25CrMo4'], ['1.0917', 'DX51D']
];
function wnrSorte(w) {
    const g = parseInt(w.slice(2, 4), 10);
    if (g <= 19) return 'unlegierter Stahl';
    if (g >= 40 && g <= 45) return 'nichtrostender Stahl (Edelstahl)';
    return 'anderer legierter Stahl';
}

// =====================================================================
// Gusseisen (Modul 5)
// =====================================================================
const GRAFIT = { L: 'Lamellengrafit', S: 'Kugelgrafit', M: 'Temperkohle (Temperguss)' };
const GUSS = [
    { n: 'EN-GJL-150', g: 'L', rm: 150 }, { n: 'EN-GJL-200', g: 'L', rm: 200 }, { n: 'EN-GJL-250', g: 'L', rm: 250 },
    { n: 'EN-GJL-300', g: 'L', rm: 300 },
    { n: 'EN-GJS-400-15', g: 'S', rm: 400, a: 15 }, { n: 'EN-GJS-400-18-LT', g: 'S', rm: 400, a: 18 },
    { n: 'EN-GJS-500-7', g: 'S', rm: 500, a: 7 }, { n: 'EN-GJS-600-3', g: 'S', rm: 600, a: 3 },
    { n: 'EN-GJMW-350-4', g: 'M', rm: 350, a: 4 }, { n: 'EN-GJMW-400-5', g: 'M', rm: 400, a: 5 },
    { n: 'EN-GJMB-350-10', g: 'M', rm: 350, a: 10 }, { n: 'EN-GJMB-450-6', g: 'M', rm: 450, a: 6 }
];

// =====================================================================
const TASKS = {
// ---------------------------------------------------------------- Modul 1: Zugversuch
1: [
    zugDiagramTask,
    function () {
        const pool = [
            { left: 'Du ziehst an einer Feder und lässt los. Sie ist wieder so lang wie vorher.', answer: 'elastisch (unter Re)' },
            { left: 'Du biegst ein Lineal leicht. Es springt in seine Form zurück.', answer: 'elastisch (unter Re)' },
            { left: 'Eine Konsole biegt sich unter Last ein kleines bisschen. Ohne Last ist sie wieder gerade.', answer: 'elastisch (unter Re)' },
            { left: 'Du biegst eine Büroklammer auf. Sie bleibt aufgebogen.', answer: 'bleibend verformt (über Re)' },
            { left: 'Du biegst ein Kupferrohr mit der Biegezange.', answer: 'bleibend verformt (über Re)' },
            { left: 'Ein Blech wird an der Abkantbank gebogen.', answer: 'bleibend verformt (über Re)' },
            { left: 'Ein Spanngurt wird zu stark belastet und reißt.', answer: 'gerissen (über Rm)' },
            { left: 'Eine Gewindestange wird viel zu fest angezogen und reißt ab.', answer: 'gerissen (über Rm)' }
        ];
        const opts = ['elastisch (unter Re)', 'bleibend verformt (über Re)', 'gerissen (über Rm)'];
        const items = opts.map(o => rnd(pool.filter(p => p.answer === o)));
        const rest = pool.filter(p => items.indexOf(p) < 0);
        return {
            type: 'match', keepOptionOrder: true,
            q: 'Elastisch, bleibend verformt oder gerissen? Was passiert mit dem Werkstoff?',
            options: opts, items: shuffle(items.concat(pickN(rest, 2))),
            hint: 'Geht das Teil von selbst in seine alte Form zurück? Dann elastisch. Bleibt es verbogen? Dann über Re. Ist es kaputt? Dann über Rm.',
            explanation: 'Elastisch = federt zurück (unter Re). Bleibend verformt = bleibt verbogen (über Re). Gerissen = die Zugfestigkeit Rm wurde überschritten.'
        };
    },
    function () {
        const st = rnd([['S235JR', 235], ['S275J0', 275], ['S355J2', 355], ['P235GH', 235], ['P265GH', 265], ['E295', 295]]);
        const S = rnd([10, 12, 20, 25, 28, 50, 64, 78, 100, 113, 150]);
        const Fn = st[1] * S;
        return {
            type: 'num',
            q: 'Ein Stab aus <strong>' + st[0] + '</strong> hat einen Querschnitt von <strong>S = ' + S + ' mm²</strong>. ' +
               'Mit welcher Kraft F darf man höchstens ziehen, damit sich der Stab <strong>nicht bleibend</strong> verformt?',
            note: 'Lies die Streckgrenze Re aus dem Kurznamen ab. Dann gilt: F = Re · S.',
            fields: [
                { label: 'Streckgrenze Re', unit: 'N/mm²', ans: st[1] * 1000 },
                { label: 'Kraft F', unit: 'N', ans: Fn * 1000,
                  errors: [{ v: st[1] * 1000, msg: 'Das ist die Kraft für nur 1 mm². Multipliziere mit dem Querschnitt S.' }] }
            ],
            hint: 'Die Zahl im Kurznamen ist die Streckgrenze in N/mm². So viel Newton hält 1 mm². Der Stab hat ' + S + ' mm².',
            explanation: 'Re = ' + st[1] + ' N/mm² (Zahl im Namen). F = ' + st[1] + ' N/mm² · ' + S + ' mm² = <strong>' + Fn.toLocaleString('de-DE') + ' N</strong>.'
        };
    },
    {
        type: 'num', book: true,
        q: 'Suche die beiden Stähle in der Tabelle ' + T_STAHL + '. Trage die Streckgrenze R<sub>eH</sub> und die Bruchdehnung A ein.',
        note: 'Im Tabellenbuch heißt die Streckgrenze R<sub>eH</sub>.' + BOOK_HINT,
        fields: [
            { label: 'S235JR: Streckgrenze R<sub>eH</sub>', unit: 'N/mm²', ans: 235000 },
            { label: 'S235JR: Bruchdehnung A', unit: '%', ans: 26000, tol: 2000 },
            { label: 'P265GH: Streckgrenze R<sub>eH</sub>', unit: 'N/mm²', ans: 265000 },
            { label: 'P265GH: Bruchdehnung A', unit: '%', ans: 23000, tol: 2000 }
        ],
        hint: 'Suche die Zeile mit dem Kurznamen. R<sub>eH</sub> und A stehen in eigenen Spalten. Tipp: Die Streckgrenze steht auch im Namen.',
        explanation: 'S235JR: R<sub>eH</sub> = 235 N/mm², A ≈ 26 %. P265GH: R<sub>eH</sub> = 265 N/mm², A ≈ 23 %. Die Zahl im Namen ist die Streckgrenze.' +
                     '<br><span style="color:#94a3b8;">Steht bei A in deinem Buch ein etwas anderer Wert, ist das auch richtig.</span>'
    },
    {
        type: 'mc', book: true,
        q: 'Schau in der Tabelle ' + T_STAHL + ' nach: Welcher Stahl lässt sich am stärksten dehnen, bevor er reißt?',
        options: ['S235JR', 'P265GH', 'X5CrNi18-10'], correct: 2,
        hint: 'Vergleiche die Bruchdehnung A. Der größte Wert gewinnt.',
        explanation: 'X5CrNi18-10 (Edelstahl) hat mit etwa 45 % die größte Bruchdehnung. Darum lassen sich Edelstahlrohre gut verformen.'
    },
    function () {
        const pool = [
            { left: 'Ich bin die Maschine, die den Probestab auseinanderzieht.', answer: 'Zugprüfmaschine' },
            { left: 'Bis zu mir federt der Stahl zurück wie ein Gummiband.', answer: 'Streckgrenze Re' },
            { left: 'Ich bin die größte Belastung, die der Stahl aushält.', answer: 'Zugfestigkeit Rm' },
            { left: 'Ich sage, um wie viel Prozent der Stab beim Reißen länger geworden ist.', answer: 'Bruchdehnung A' },
            { left: 'Ich bin die Einheit von Re und Rm.', answer: 'N/mm²' }
        ];
        return {
            type: 'match', q: 'Wer bin ich?', options: pool.map(p => p.answer), items: pickN(pool, 4),
            hint: 'Lies im Lerntext nach: Re, Rm, A und die Einheit N/mm².',
            explanation: 'Zugprüfmaschine zieht. Re = Ende des elastischen Bereichs. Rm = größte Belastung. A = Verlängerung beim Reißen in %. Einheit: N/mm².'
        };
    },
    {
        type: 'mc',
        q: 'Warum wählt man ein Bauteil nach der Streckgrenze Re aus und <strong>nicht</strong> nach der Zugfestigkeit Rm?',
        options: ['Weil Rm im Tabellenbuch fehlt.',
                  'Weil sich das Bauteil schon ab Re bleibend verformt. Eine Konsole darf sich nicht verbiegen.',
                  'Weil Re immer größer ist als Rm.',
                  'Weil Re in Joule angegeben wird.'],
        correct: 1,
        hint: 'Was passiert mit dem Bauteil zwischen Re und Rm? Ist es dann noch brauchbar?',
        explanation: 'Über Re ist das Bauteil bleibend verbogen. Es reißt zwar noch nicht, ist aber trotzdem kaputt. Darum ist Re der wichtigste Wert.'
    }
],
// ---------------------------------------------------------------- Modul 2: Kerbschlagarbeit
2: [
    pendelTask,
    function () {
        const pool = [
            { left: 'Der Hammer schwingt nach dem Schlag nur wenig hoch.', answer: 'zäh' },
            { left: 'Der Hammer schwingt fast wieder so hoch wie am Start.', answer: 'spröde' },
            { left: 'Die Probe hat viel Energie verbraucht (viele Joule).', answer: 'zäh' },
            { left: 'Die Probe hat wenig Energie verbraucht (wenige Joule).', answer: 'spröde' },
            { left: 'Der Stahl verbiegt sich, bevor er bricht.', answer: 'zäh' },
            { left: 'Der Stahl bricht plötzlich wie Glas.', answer: 'spröde' }
        ];
        const items = [rnd(pool.filter(p => p.answer === 'zäh')), rnd(pool.filter(p => p.answer === 'spröde'))];
        return {
            type: 'match', q: 'Zäh oder spröde?', options: ['zäh', 'spröde'],
            items: shuffle(items.concat(pickN(pool.filter(p => items.indexOf(p) < 0), 2))),
            hint: 'Ein zäher Stahl bremst den Hammer stark. Er verbraucht viel Energie.',
            explanation: 'Viel Joule = zäh, der Hammer schwingt danach nur wenig hoch. Wenig Joule = spröde, der Hammer schwingt fast so hoch wie am Start.'
        };
    },
    function () {
        const L = rnd(['J', 'J', 'J', 'K', 'L']);
        const D = rnd(Object.keys(KS_T));
        const sym = L + D, W = KS_W[L], T = KS_T[D];
        const einsatz = rnd([0, -20, -20, -30]);
        const ok = T <= einsatz;
        return {
            type: 'num', book: true, newLabel: 'Neue Aufgabe',
            q: 'Entschlüssele das Kerbschlag-Symbol <strong>' + sym + '</strong>. Darf der Stahl bei <strong>' + grad(einsatz) + '</strong> eingebaut werden?',
            note: 'Tabelle ' + T_SYMB + ', kleine Tabelle „Gruppe 1“ mit der Spalte Kerbschlagarbeit.' + BOOK_HINT + ' Minus-Grade mit Minus eintippen, z. B. -20.',
            fields: [
                { label: 'Kerbschlagarbeit W<sub>kerb</sub>', unit: 'J', ans: W * 1000 },
                { label: 'Prüftemperatur', unit: '°C', ans: T * 1000,
                  errors: [{ v: -T * 1000, msg: 'Achte auf das Vorzeichen.' }] },
                { label: 'Geeignet für ' + grad(einsatz) + '?', kind: 'select', options: ['ja', 'nein'], ans: ok ? 'ja' : 'nein' }
            ],
            hint: 'Der Buchstabe zeigt die Joule, die Ziffer (oder R) die Prüftemperatur. Geeignet ist der Stahl nur, wenn er bei dieser Temperatur oder noch kälter geprüft wurde.',
            explanation: sym + ': mindestens <strong>' + W + ' J</strong> bei <strong>' + grad(T) + '</strong>. ' +
                         (ok ? 'Er wurde bei ' + grad(T) + ' geprüft. Das ist kalt genug für ' + grad(einsatz) + ': <strong>ja</strong>.'
                             : 'Er wurde nur bei ' + grad(T) + ' geprüft. Bei ' + grad(einsatz) + ' ist nicht sicher, dass er zäh bleibt: <strong>nein</strong>.')
        };
    },
    {
        type: 'order', book: true,
        q: 'Die Kälte-Rangliste: Alle vier Stähle werden bei −20 °C eingebaut. Sortiere sie. <strong>Oben</strong> steht der Stahl, der am sichersten gegen Sprödbruch ist.',
        note: 'Tabelle ' + T_SYMB + '. Bringe die Stähle mit ▲ und ▼ in die richtige Reihenfolge.',
        steps: ['S355K2', 'S235J2', 'S235J0', 'S235JR'],
        hint: 'Erst die Prüftemperatur vergleichen: Wurde bei −20 °C geprüft? Bei gleicher Temperatur gewinnt der Stahl mit mehr Joule (K = 40 J, J = 27 J).',
        explanation: 'S355K2: 40 J bei −20 °C. S235J2: 27 J bei −20 °C. S235J0: 27 J nur bei 0 °C. S235JR: 27 J nur bei +20 °C.'
    },
    {
        type: 'mc',
        q: 'Warum darf in einer kalten Tiefgarage (−20 °C) kein Stahl mit dem Symbol <strong>JR</strong> eingebaut werden?',
        options: ['Weil JR nur bei +20 °C geprüft ist. Bei −20 °C kann der Stahl spröde werden und plötzlich brechen.',
                  'Weil JR rostet.',
                  'Weil JR eine zu kleine Streckgrenze hat.',
                  'Weil JR nur für Druckbehälter erlaubt ist.'],
        correct: 0,
        hint: 'Was bedeutet das R? Und was passiert mit Stahl, wenn es kalt wird?',
        explanation: 'JR = 27 J bei +20 °C (Raumtemperatur). Je kälter, desto spröder wird Stahl. Für −20 °C braucht man mindestens J2.'
    },
    richtigFalsch([
        { left: 'Je kälter es ist, desto spröder wird Stahl.', answer: 'richtig' },
        { left: 'Die Kerbschlagarbeit gibt man in Joule an.', answer: 'richtig' },
        { left: 'Viel Joule bedeutet: Der Stahl ist spröde.', answer: 'falsch' },
        { left: 'Je kälter es ist, desto zäher wird Stahl.', answer: 'falsch' },
        { left: 'Beim Kerbschlagversuch wird die Probe langsam auseinandergezogen.', answer: 'falsch' },
        { left: 'S235J2 erreicht 27 J bei −20 °C.', answer: 'richtig' },
        { left: 'Bei K2 sind es 40 J statt 27 J.', answer: 'richtig' }
    ], 5, 'Kälte macht Stahl spröde. Viel Joule = zäh. Beim Kerbschlagversuch trifft ein Pendelhammer die Probe mit einem Schlag.')
],
// ---------------------------------------------------------------- Modul 3: Stähle nach Verwendung
3: [
    function () {
        const pool = {
            'Kurzname nach Verwendung': ['S355J2', 'P235GH', 'DX51D+Z', 'E295', 'L245', 'S275J0'],
            'unlegierter Stahl, chemisch (C)': ['C22', 'C35', 'C45E', 'C60'],
            'niedriglegierter Stahl, chemisch': ['16Mo3', '13CrMo4-5', '42CrMo4', '28Mn6'],
            'hochlegierter Stahl, chemisch (X)': ['X5CrNi18-10', 'X6CrNiMoTi17-12-2', 'X20Cr13'],
            'Werkstoffnummer': ['1.4301', '1.0345', '1.5415', '1.4571']
        };
        const opts = Object.keys(pool);
        return {
            type: 'match', keepOptionOrder: true,
            q: 'Benutze die Entscheidungshilfe: Welche Art von Bezeichnung liegt vor?',
            options: opts, items: shuffle(opts.map(o => ({ left: '<strong>' + rnd(pool[o]) + '</strong>', answer: o }))),
            hint: 'Schau auf den Anfang: S, P, E, L, D… = Verwendung. C + Zahl = unlegiert. Zahl + Symbole = niedriglegiert. X = hochlegiert. 1. und nur Zahlen = Werkstoffnummer.',
            explanation: 'Der Anfang verrät die Art: Buchstabe für die Verwendung, C, eine Zahl, X – oder „1.“ für eine Werkstoffnummer.'
        };
    },
    function () {
        const Re = rnd([235, 275, 355]);
        const sym = rnd(['JR', 'J0', 'J2', 'K2']);
        const plus = rnd(['', '', '+N']);
        const name = 'S' + Re + sym + plus;
        const W = KS_W[sym[0]], T = KS_T[sym[1]];
        const fields = [
            { label: 'Hauptsymbol S: Verwendung', kind: 'select',
              options: ['Stahl für den Stahlbau', 'Stahl für Druckbehälter', 'Maschinenbaustahl', 'Sonderstahl'], ans: 'Stahl für den Stahlbau',
              errors: [{ v: 'Sonderstahl', msg: 'S steht nicht für „Sonder“. Schau in der Tabelle nach.' }] },
            { label: 'Mindest-Streckgrenze Re', unit: 'N/mm²', ans: Re * 1000 },
            { label: sym + ': Kerbschlagarbeit', unit: 'J', ans: W * 1000 },
            { label: sym + ': Prüftemperatur', unit: '°C', ans: T * 1000, errors: [{ v: -T * 1000, msg: 'Achte auf das Vorzeichen.' }] }
        ];
        if (plus) fields.push({ label: '+N bedeutet', kind: 'select',
            options: ['normalgeglüht', 'mit Nickel', 'nichtrostend', 'neu'], ans: 'normalgeglüht' });
        return {
            type: 'num', book: true, newLabel: 'Neue Aufgabe',
            q: 'Entschlüssele den Kurznamen <strong>' + name + '</strong>.',
            note: 'Tabelle ' + T_SYMB + '. Lies von links nach rechts und schlage jeden Teil einzeln nach. Minus-Grade mit Minus eintippen.',
            fields,
            hint: 'S = Hauptsymbol, die Zahl = Streckgrenze, dann das Kerbschlag-Symbol' + (plus ? ', hinter dem + die Behandlung' : '') + '.',
            explanation: '<strong>' + name + '</strong>: Stahl für den Stahlbau, Re = ' + Re + ' N/mm², ' + W + ' J bei ' + grad(T) + (plus ? ', normalgeglüht (+N)' : '') + '.'
        };
    },
    function () {
        const Re = rnd([235, 265]);
        return {
            type: 'match', book: true, shuffle: false, newLabel: 'Neue Aufgabe',
            q: 'Was bedeuten die Teile von <strong>P' + Re + 'GH</strong>?',
            note: 'Tabelle ' + T_SYMB + '. Achtung: Das H steht hier in der Gruppe 2.',
            options: ['Stahl für Druckbehälter', 'Mindest-Streckgrenze ' + Re + ' N/mm²', 'andere Güte', 'für hohe Temperaturen',
                      'Stahl für den Stahlbau', 'Zugfestigkeit ' + Re + ' N/mm²', 'für Hohlprofile'],
            items: [
                { left: 'P', answer: 'Stahl für Druckbehälter' },
                { left: String(Re), answer: 'Mindest-Streckgrenze ' + Re + ' N/mm²',
                  errors: [{ v: 'Zugfestigkeit ' + Re + ' N/mm²', msg: 'Beim Stahl steht im Namen die Streckgrenze, nicht die Zugfestigkeit.' }] },
                { left: 'G', answer: 'andere Güte' },
                { left: 'H', answer: 'für hohe Temperaturen',
                  errors: [{ v: 'für Hohlprofile', msg: '„Für Hohlprofile“ steht in Gruppe 1. Das H hinter dem G gehört zu Gruppe 2. Zusammen mit P heißt es: für hohe Temperaturen.' }] }
            ],
            hint: 'P = Hauptsymbol. Die Zahl ist die Streckgrenze. G steht in Gruppe 1, H in Gruppe 2 (bei P).',
            explanation: 'P' + Re + 'GH: Stahl für Druckbehälter, Re = ' + Re + ' N/mm², andere Güte (G), für hohe Temperaturen (H). Darum passt er gut für Heizungsrohre.'
        };
    },
    {
        type: 'match', book: true, shuffle: false,
        q: 'Was bedeuten die Teile von <strong>DX51D+Z</strong>?',
        note: 'Tabelle ' + T_SYMB + ' und die kleine Tabelle mit den Zusatzsymbolen für Stahlerzeugnisse.',
        options: ['Flacherzeugnis, warm oder kalt gewalzt', 'Kennzahl (keine Streckgrenze)', 'für Schmelztauchüberzüge', 'feuerverzinkt',
                  'Streckgrenze 51 N/mm²', 'elektrolytisch verzinkt', 'Flacherzeugnis, nur kaltgewalzt'],
        items: [
            { left: 'DX', answer: 'Flacherzeugnis, warm oder kalt gewalzt',
              errors: [{ v: 'Flacherzeugnis, nur kaltgewalzt', msg: 'Nur kaltgewalzt wäre DC.' }] },
            { left: '51', answer: 'Kennzahl (keine Streckgrenze)',
              errors: [{ v: 'Streckgrenze 51 N/mm²', msg: 'Bei DC, DD und DX ist die Zahl nur eine zweistellige Kennzahl.' }] },
            { left: 'D', answer: 'für Schmelztauchüberzüge' },
            { left: '+Z', answer: 'feuerverzinkt',
              errors: [{ v: 'elektrolytisch verzinkt', msg: 'Elektrolytisch verzinkt wäre +ZE.' }] }
        ],
        hint: 'Bei DC, DD und DX steht keine Streckgrenze im Namen. Hinter dem + steht der Überzug.',
        explanation: 'DX51D+Z: Flacherzeugnis (Blech) zum Kaltumformen, Kennzahl 51, für Schmelztauchüberzüge (D), feuerverzinkt (+Z). Gut für Lüftungskanäle.'
    },
    richtigFalsch([
        { left: 'Zusatzsymbole für das Stahlerzeugnis stehen hinter einem Pluszeichen.', answer: 'richtig' },
        { left: 'Bei S355J2 ist 355 die Zugfestigkeit.', answer: 'falsch' },
        { left: 'P steht für Stähle für Druckbehälter.', answer: 'richtig' },
        { left: 'Bei DX51D ist 51 die Streckgrenze.', answer: 'falsch' },
        { left: 'S steht für Sonderstahl.', answer: 'falsch' },
        { left: 'Kurzname und Werkstoffnummer meinen denselben Stahl.', answer: 'richtig' },
        { left: 'E steht für Maschinenbaustähle.', answer: 'richtig' }
    ], 5, 'S = Stahlbau, P = Druckbehälter, E = Maschinenbau. Die Zahl dahinter ist die Streckgrenze (bei DC, DD, DX nur eine Kennzahl). Hinter dem + stehen Behandlung oder Überzug.')
],
// ---------------------------------------------------------------- Modul 4: chemisch + Werkstoffnummer
4: [
    function () {
        const els = pickN(['Cr', 'Ni', 'Mn', 'Si', 'Mo', 'V', 'Cu', 'Ti'], 2);
        return {
            type: 'num', book: true, newLabel: 'Neue Aufgabe',
            q: 'Durch welche Zahl teilt man? Suche die Teiler in der Tabelle ' + T_CHEM + ' (kleine Tabelle „Teiler“ darunter).',
            note: BOOK_HINT.trim(),
            fields: [{ label: 'Kohlenstoff (C)', unit: '', ans: 100000 }].concat(els.map(e => (
                { label: EL_NAME[e] + ' (' + e + ')', unit: '', ans: TEILER[e] * 1000 }))),
            hint: 'Kohlenstoff teilt man immer durch 100. Für die Legierungselemente steht der Teiler in der kleinen Tabelle.',
            explanation: 'Kohlenstoff: 100. ' + els.map(e => EL_NAME[e] + ': ' + TEILER[e]).join('. ') + '.'
        };
    },
    function () {
        const s = rnd(NIEDRIG);
        const fields = [{ label: 'Kohlenstoff C', unit: '%', ans: s.c * 10,
                          errors: [{ v: s.c * 1000, msg: 'Die Kohlenstoff-Zahl teilt man durch 100.' }] }];
        s.el.forEach(e => fields.push({ label: EL_NAME[e[0]] + ' (' + e[0] + ')', unit: '%', ans: Math.round(e[1] / TEILER[e[0]] * 1000),
            errors: [{ v: e[1] * 1000, msg: 'Bei niedriglegiertem Stahl musst du durch den Teiler teilen.' }] }));
        return {
            type: 'num', book: true, newLabel: 'Neue Aufgabe',
            q: 'Wie viel Prozent stecken in <strong>' + s.n + '</strong>? (niedriglegierter Stahl, kein X am Anfang)',
            note: 'Teiler aus der Tabelle ' + T_CHEM + '.' + BOOK_HINT,
            fields,
            hint: 'Erste Zahl : 100 = Kohlenstoff. Die Zahlen hinter den Symbolen gehören der Reihe nach zu den Elementen. Jede teilst du durch ihren Teiler.',
            explanation: s.n + ': C = ' + s.c + ' : 100 = <strong>' + pct(s.c / 100) + ' %</strong>' +
                s.el.map(e => '; ' + e[0] + ' = ' + e[1] + ' : ' + TEILER[e[0]] + ' = <strong>' + pct(e[1] / TEILER[e[0]]) + ' %</strong>').join('') + '.'
        };
    },
    function () {
        const s = rnd(HOCH);
        const fields = [{ label: 'Kohlenstoff C', unit: '%', ans: s.c * 10,
                          errors: [{ v: s.c * 1000, msg: 'Auch hier gilt: Kohlenstoff durch 100 teilen.' }] }];
        s.el.forEach(e => fields.push({ label: EL_NAME[e[0]] + ' (' + e[0] + ')', unit: '%', ans: e[1] * 1000,
            errors: [{ v: Math.round(e[1] / TEILER[e[0]] * 1000), msg: 'Bei X-Stählen gibt es keinen Teiler. Die Zahl ist direkt die Prozentzahl.' }] }));
        return {
            type: 'num', newLabel: 'Neue Aufgabe',
            q: 'Wie viel Prozent stecken in <strong>' + s.n + '</strong>? (hochlegierter Stahl, X am Anfang)',
            note: 'Regel 3: Hinter dem X sind die Zahlen der Elemente direkt die Prozente.',
            fields,
            hint: 'Kohlenstoff : 100. Die Zahlen hinter den Symbolen gehören der Reihe nach zu den Elementen – ohne Teiler.',
            explanation: s.n + ': C = ' + s.c + ' : 100 = <strong>' + pct(s.c / 100) + ' %</strong>' +
                s.el.map(e => ', ' + EL_NAME[e[0]] + ' <strong>' + e[1] + ' %</strong>').join('') +
                (s.extra ? ', dazu etwas ' + EL_NAME[s.extra] + ' (ohne Zahl)' : '') + '.'
        };
    },
    function () {
        const pool = ['1.0038', '1.0345', '1.0425', '1.0035', '1.4301', '1.4401', '1.4571', '1.4021', '1.5415', '1.7218', '1.8808'];
        const opts = ['unlegierter Stahl', 'nichtrostender Stahl (Edelstahl)', 'anderer legierter Stahl'];
        const items = opts.map(o => rnd(pool.filter(w => wnrSorte(w) === o)));
        const rest = pool.filter(w => items.indexOf(w) < 0);
        return {
            type: 'match', keepOptionOrder: true,
            q: 'Welche Stahlsorte ist das? Schau auf die Stahlgruppe (2. und 3. Ziffer).',
            options: opts,
            items: shuffle(items.concat(pickN(rest, 2))).map(w => ({ left: '<strong>' + w + '</strong>', answer: wnrSorte(w) })),
            hint: '1.00 bis 1.19 = unlegiert. 1.40 bis 1.45 = nichtrostend. Alles andere = anderer legierter Stahl.',
            explanation: 'Die Ziffern nach „1.“ sind die Stahlgruppe: 00–19 unlegiert, 40–45 nichtrostend, sonst anderer legierter Stahl.'
        };
    },
    function () {
        const pick = pickN(WNR, 4);
        return {
            type: 'match', book: true,
            q: 'Welcher Kurzname gehört zur Werkstoffnummer?',
            note: 'Tabelle ' + T_STAHL + ', erste Spalte.' + BOOK_HINT,
            options: WNR.map(w => w[1]), items: pick.map(w => ({ left: '<strong>' + w[0] + '</strong>', answer: w[1] })),
            hint: 'Suche die Nummer in der ersten Spalte. Der Kurzname steht in derselben Zeile.',
            explanation: pick.map(w => w[0] + ' = ' + w[1]).join(', ') + '.'
        };
    },
    richtigFalsch([
        { left: 'S355J2 hat eine Zugfestigkeit von 355 N/mm².', answer: 'falsch' },
        { left: 'X5CrNi18-10 enthält 5 % Kohlenstoff.', answer: 'falsch' },
        { left: '16Mo3 enthält 0,3 % Molybdän.', answer: 'richtig' },
        { left: 'Bei 1.4301 bedeutet die erste 1: Stahl.', answer: 'richtig' },
        { left: '13CrMo4-5 enthält 4 % Chrom.', answer: 'falsch' },
        { left: 'C35 enthält 0,35 % Kohlenstoff.', answer: 'richtig' },
        { left: '1.4571 ist ein unlegierter Stahl.', answer: 'falsch' },
        { left: 'X5CrNiMo17-12-2 enthält 17 % Chrom.', answer: 'richtig' }
    ], 5, 'S355J2: 355 ist die Streckgrenze. X5CrNi18-10: 0,05 % C. 13CrMo4-5: 4 : 4 = 1 % Cr. 1.4571: Gruppe 45 = nichtrostend.',
       'Fehler finden: Azubi Tim hat Bezeichnungen entschlüsselt. Hat er recht?')
],
// ---------------------------------------------------------------- Modul 5: Gusseisen
5: [
    function () {
        const pool = [
            { left: 'Buchstabe L', answer: 'Lamellengrafit' }, { left: 'Buchstabe S', answer: 'Kugelgrafit' },
            { left: 'Buchstabe M', answer: 'Temperkohle (Temperguss)' },
            { left: 'Grafit als dünne Blättchen, spröde', answer: 'Lamellengrafit' },
            { left: 'Grafit als kleine Kugeln, zäh fast wie Stahl', answer: 'Kugelgrafit' },
            { left: 'Grafit als Flocken, zäh und gut bearbeitbar', answer: 'Temperkohle (Temperguss)' },
            { left: 'Kesselglieder, Pumpengehäuse', answer: 'Lamellengrafit' },
            { left: 'Absperrklappen, Armaturen', answer: 'Kugelgrafit' },
            { left: 'Gewindefittings', answer: 'Temperkohle (Temperguss)' }
        ];
        const opts = Object.values(GRAFIT);
        const items = opts.map(o => rnd(pool.filter(p => p.answer === o)));
        return {
            type: 'match', q: 'Welche Grafitform passt?', options: opts,
            items: shuffle(items.concat(pickN(pool.filter(p => items.indexOf(p) < 0), 2))),
            hint: 'L = Lamellen (Blättchen), S = Kugeln (englisch: spheroidal), M = Temperkohle (Flocken).',
            explanation: 'L: Lamellengrafit, spröde, z. B. Kesselglieder. S: Kugelgrafit, zäh, z. B. Armaturen. M: Temperkohle, z. B. Gewindefittings.'
        };
    },
    function () {
        const g = rnd(GUSS);
        const zaeh = g.g === 'L' ? 'spröde' : 'zäh';
        const fields = [
            { label: 'Grafitstruktur', kind: 'select', options: Object.values(GRAFIT), ans: GRAFIT[g.g] },
            { label: 'Zugfestigkeit Rm', unit: 'N/mm²', ans: g.rm * 1000 }
        ];
        if (g.a) fields.push({ label: 'Bruchdehnung A', unit: '%', ans: g.a * 1000 });
        fields.push({ label: 'zäh oder spröde?', kind: 'select', options: ['zäh', 'spröde'], ans: zaeh });
        return {
            type: 'num', newLabel: 'Neue Aufgabe',
            q: 'Entschlüssele die Gusseisen-Bezeichnung <strong>' + g.n + '</strong>.',
            note: 'Aufbau: EN – GJ + Grafit – Rm – A – weitere Angaben. Bei Bedarf: Tabelle ' + T_GUSS + '.',
            fields,
            hint: 'Der Buchstabe nach GJ zeigt die Grafitform. Die erste Zahl ist die Zugfestigkeit Rm' + (g.a ? ', die zweite die Bruchdehnung A in %' : '') + '.',
            explanation: g.n + ': ' + GRAFIT[g.g] + ', Rm = ' + g.rm + ' N/mm²' + (g.a ? ', A = ' + g.a + ' %' : '') +
                (g.n.indexOf('GJMW') >= 0 ? ', W = weißer Temperguss' : g.n.indexOf('GJMB') >= 0 ? ', B = schwarzer Temperguss' : '') +
                (g.n.slice(-2) === 'LT' ? ', LT = für niedrige Temperatur' : '') + '. Das Gusseisen ist <strong>' + zaeh + '</strong>.'
        };
    },
    {
        type: 'num', book: true,
        q: 'Schlage in der Tabelle ' + T_GUSS + ' (kleine Tabelle „Übliche Gusseisenwerkstoffe“) die Bruchdehnung nach.',
        note: BOOK_HINT.trim(),
        fields: [
            { label: 'EN-GJL-200: Bruchdehnung A', kind: 'select', options: ['unter 1 %', 'etwa 7 %', 'etwa 18 %'], ans: 'unter 1 %' },
            { label: 'EN-GJS-400-18-LT: Bruchdehnung A', unit: '%', ans: 18000 },
            { label: 'Besser für eine Armatur mit Stößen und Frost:', kind: 'select', options: ['EN-GJL-200', 'EN-GJS-400-18-LT'], ans: 'EN-GJS-400-18-LT' }
        ],
        hint: 'Bei EN-GJS-400-18-LT steht A schon im Namen. Gusseisen mit Lamellengrafit dehnt sich fast gar nicht.',
        explanation: 'EN-GJL-200: A nur etwa 0,3 … 0,8 % – spröde. EN-GJS-400-18-LT: A = 18 %, zäh und für niedrige Temperatur (LT) geprüft. Darum passt GJS für die Armatur.'
    },
    function () {
        const all = [
            { d: 'Gusseisen mit Lamellengrafit, Zugfestigkeit 150 N/mm²', a: 'EN-GJL-150', w: ['EN-GJS-150', 'S150', 'EN-GJL-15'] },
            { d: 'Gusseisen mit Kugelgrafit, Zugfestigkeit 600 N/mm², Bruchdehnung 3 %', a: 'EN-GJS-600-3', w: ['EN-GJL-600-3', 'EN-GJS-3-600', 'EN-GJM-600-3'] },
            { d: 'Stahl für den Stahlbau, Streckgrenze 355 N/mm², 27 J bei −20 °C', a: 'S355J2', w: ['S355JR', 'P355J2', 'S355K2'] },
            { d: 'Hochlegierter Stahl mit 0,05 % C, 18 % Cr und 10 % Ni', a: 'X5CrNi18-10', w: ['5CrNi18-10', 'X50CrNi18-10', 'X5CrNi10-18'] },
            { d: 'Stahl für Druckbehälter, Streckgrenze 265 N/mm², andere Güte, für hohe Temperaturen', a: 'P265GH', w: ['S265GH', 'P265JR', 'E265GH'] },
            { d: 'Temperguss, weiß, Zugfestigkeit 400 N/mm², Bruchdehnung 5 %', a: 'EN-GJMW-400-5', w: ['EN-GJMB-400-5', 'EN-GJL-400-5', 'EN-GJMW-5-400'] }
        ];
        const t = rnd(all);
        const opts = shuffle([t.a].concat(t.w));
        return {
            type: 'mc', newLabel: 'Neue Aufgabe',
            q: 'Der Namens-Baukasten: Welcher Name passt zur Beschreibung?<br><em>' + t.d + '</em>',
            options: opts, correct: opts.indexOf(t.a),
            hint: 'Baue den Namen Teil für Teil von links nach rechts zusammen. Stahl: Hauptsymbol + Streckgrenze. Gusseisen: EN-GJ + Grafit + Rm + A.',
            explanation: 'Richtig ist <strong>' + t.a + '</strong>.'
        };
    },
    richtigFalsch([
        { left: 'Die Zahl im Namen von EN-GJL-200 ist die Zugfestigkeit.', answer: 'richtig' },
        { left: 'Die Zahl im Namen von S235JR ist die Zugfestigkeit.', answer: 'falsch' },
        { left: 'Das J in EN-GJS steht für Eisen (englisch: Iron).', answer: 'richtig' },
        { left: 'Gusseisen mit Lamellengrafit ist zäh und gut dehnbar.', answer: 'falsch' },
        { left: 'Gusseisen hat mehr als 2 % Kohlenstoff.', answer: 'richtig' },
        { left: 'LT bedeutet: für niedrige Temperatur.', answer: 'richtig' },
        { left: 'Das G in EN-GJL bedeutet: Gusswerkstoff.', answer: 'richtig' },
        { left: 'Gusseisen mit Kugelgrafit ist spröde wie Glas.', answer: 'falsch' }
    ], 5, 'Beim Gusseisen steht die Zugfestigkeit Rm im Namen, beim Stahl die Streckgrenze Re. Lamellengrafit = spröde, Kugelgrafit = zäh.')
],
// ---------------------------------------------------------------- Modul 6: Lieferschein prüfen (Profi)
6: [
    {
        type: 'order',
        q: 'Planen: Bringe die Arbeitsschritte für die Prüfung einer Position in die richtige Reihenfolge.',
        steps: ['Die Bezeichnung auf dem Lieferschein ablesen.',
                'Mit der Entscheidungshilfe bestimmen: Stahl oder Gusseisen? Kurzname oder Werkstoffnummer?',
                'Die passenden Tabellen im Tabellenbuch aufschlagen und die Bezeichnung Teil für Teil entschlüsseln.',
                'Das Ergebnis mit dem Einsatzort vergleichen (Temperatur, Wasser, Kälte, Stöße).',
                'Das Ergebnis eintragen und „passt“ oder „passt nicht“ ankreuzen.'],
        hint: 'Erst lesen, dann die Art bestimmen, dann nachschlagen. Erst danach vergleichen und eintragen.',
        explanation: 'Ablesen → Art bestimmen → nachschlagen → mit dem Einsatzort vergleichen → eintragen.'
    },
    {
        type: 'match', shuffle: false, keepOptionOrder: true,
        q: 'Entscheiden: Welche Tabelle brauchst du für jede Position?',
        options: ['Übliche Stähle', 'Haupt- und Zusatzsymbole für Stähle', 'Kurznamen von Gusseisen'],
        items: [
            { left: 'Pos. 1: P235GH', answer: 'Haupt- und Zusatzsymbole für Stähle' },
            { left: 'Pos. 2: 1.4401', answer: 'Übliche Stähle',
              errors: [{ v: 'Haupt- und Zusatzsymbole für Stähle', msg: 'Pos. 2 ist eine Werkstoffnummer. Den Kurznamen dazu findest du in der Tabelle „Übliche Stähle“.' }] },
            { left: 'Pos. 3: S235JR', answer: 'Haupt- und Zusatzsymbole für Stähle' },
            { left: 'Pos. 4: DX51D+Z', answer: 'Haupt- und Zusatzsymbole für Stähle' },
            { left: 'Pos. 5: EN-GJL-200', answer: 'Kurznamen von Gusseisen' },
            { left: 'Pos. 6: EN-GJS-400-18-LT', answer: 'Kurznamen von Gusseisen' },
            { left: 'Pos. 7: EN-GJMW-400-5', answer: 'Kurznamen von Gusseisen' }
        ],
        hint: 'EN-GJ… = Gusseisen. 1. und nur Zahlen = Werkstoffnummer. Buchstabe + Zahl = Stahl nach Verwendung.',
        explanation: 'Stahl-Kurznamen nach Verwendung: Haupt- und Zusatzsymbole. Werkstoffnummer: Übliche Stähle (dort steht 1.4401 = X5CrNiMo17-12-2). EN-GJ…: Gusseisen-Tabelle.'
    },
    {
        type: 'match', book: true,
        q: 'Ausführen: Was bedeutet die Bezeichnung?',
        options: ['Stahl für Druckbehälter, Re = 235 N/mm², für hohe Temperaturen',
                  'nichtrostender Stahl X5CrNiMo17-12-2',
                  'Stahl für den Stahlbau, Re = 235 N/mm², 27 J bei +20 °C',
                  'Blech zum Kaltumformen, feuerverzinkt',
                  'Gusseisen mit Lamellengrafit, Rm = 200 N/mm²',
                  'Gusseisen mit Kugelgrafit, Rm = 400 N/mm², A = 18 %, für niedrige Temperatur',
                  'weißer Temperguss, Rm = 400 N/mm², A = 5 %'],
        items: [
            { left: 'P235GH', answer: 'Stahl für Druckbehälter, Re = 235 N/mm², für hohe Temperaturen' },
            { left: '1.4401', answer: 'nichtrostender Stahl X5CrNiMo17-12-2' },
            { left: 'S235JR', answer: 'Stahl für den Stahlbau, Re = 235 N/mm², 27 J bei +20 °C' },
            { left: 'DX51D+Z', answer: 'Blech zum Kaltumformen, feuerverzinkt' },
            { left: 'EN-GJL-200', answer: 'Gusseisen mit Lamellengrafit, Rm = 200 N/mm²' },
            { left: 'EN-GJS-400-18-LT', answer: 'Gusseisen mit Kugelgrafit, Rm = 400 N/mm², A = 18 %, für niedrige Temperatur' },
            { left: 'EN-GJMW-400-5', answer: 'weißer Temperguss, Rm = 400 N/mm², A = 5 %' }
        ],
        hint: 'Nutze, was du in den Modulen 1 bis 5 gelernt hast. Geh Teil für Teil vor.',
        explanation: 'Alle sieben Positionen sind entschlüsselt. Jetzt kannst du sie mit dem Einsatzort vergleichen.'
    },
    {
        type: 'match', shuffle: false,
        q: 'Ausführen: Passt das Material zum Einsatzort?',
        options: ['passt', 'passt nicht'],
        items: [
            { left: 'Pos. 2: 1.4401 – Trinkwasserleitungen', answer: 'passt' },
            { left: 'Pos. 3: S235JR – Wandkonsolen in der Tiefgarage (bis −20 °C)', answer: 'passt nicht' },
            { left: 'Pos. 4: DX51D+Z – Blech für Lüftungskanäle im Keller', answer: 'passt' },
            { left: 'Pos. 5: EN-GJL-200 – Ersatzglieder für den Gliederkessel', answer: 'passt' },
            { left: 'Pos. 6: EN-GJS-400-18-LT – Absperrklappe draußen im Hof (Frost)', answer: 'passt' },
            { left: 'Pos. 7: EN-GJMW-400-5 – Gewindefittings am Heizungsverteiler', answer: 'passt' }
        ],
        hint: 'Achte auf Kälte und Wasser. Welcher Stahl ist nur bei +20 °C geprüft?',
        explanation: '1.4401 rostet nicht (Trinkwasser ok). DX51D+Z ist verzinkt (Lüftung ok). GJL für Kesselglieder ok. GJS-…-LT ist zäh und kältegeprüft (Frost ok). Temperguss für Fittings ok. <strong>S235JR</strong> ist nur bei +20 °C geprüft – für −20 °C passt er nicht.'
    },
    {
        type: 'num',
        q: 'Kontrollieren: Bei welcher Position wurde das falsche Material geliefert? Was muss nachbestellt werden?',
        note: 'Wähle in jeder Zeile die richtige Antwort aus.',
        fields: [
            { label: 'Falsche Position', kind: 'select', options: ['Pos. 1', 'Pos. 2', 'Pos. 3', 'Pos. 4', 'Pos. 5', 'Pos. 6', 'Pos. 7'], ans: 'Pos. 3' },
            { label: 'Zusatzsymbol mindestens', kind: 'select', options: ['JR', 'J0', 'J2'], ans: 'J2',
              errors: [{ v: 'J0', msg: 'J0 ist nur bei 0 °C geprüft. In der Tiefgarage wird es −20 °C kalt.' }] },
            { label: 'Kurzname für die Nachbestellung', kind: 'select', options: ['S235JR+N', 'S235J0', 'S235J2', 'P235GH'], ans: 'S235J2',
              errors: [{ v: 'S235JR+N', msg: '+N heißt nur normalgeglüht. Die Kerbschlagarbeit bei Kälte ändert das nicht.' }] }
        ],
        hint: 'Die Tiefgarage wird bis −20 °C kalt. Welche Ziffer steht für −20 °C?',
        explanation: 'Pos. 3 ist falsch. Für −20 °C braucht man mindestens <strong>J2</strong>. Nachbestellen: <strong>S235J2</strong>.'
    },
    {
        type: 'mc',
        q: 'Bewerten: Welche Rückmeldung an Herrn Brandl ist am besten?',
        options: ['Pos. 3 ist falsch. S235JR ist nur bei +20 °C auf Kerbschlagarbeit geprüft. In der Tiefgarage (−20 °C) könnten die Konsolen spröde werden und plötzlich brechen. Bitte S235J2 nachbestellen.',
                  'Pos. 3 ist falsch. Bitte etwas anderes bestellen.',
                  'Pos. 3 ist falsch, weil S235JR rostet. Bitte Edelstahl bestellen.',
                  'Alles passt. Wir können einbauen.'],
        correct: 0,
        hint: 'Eine gute Rückmeldung sagt: Welche Position? Warum gefährlich? Was nachbestellen?',
        explanation: 'Die erste Rückmeldung nennt die Position, die Gefahr (Sprödbruch bei Kälte) und die Nachbestellung (S235J2).'
    },
    richtigFalsch([
        { left: 'Die Zahl im Namen von S235JR ist die Zugfestigkeit.', answer: 'falsch' },
        { left: 'Die Zahl im Namen von EN-GJL-200 ist die Zugfestigkeit.', answer: 'richtig' },
        { left: 'Das H in P235GH bedeutet: für hohe Temperaturen.', answer: 'richtig' },
        { left: 'Werkstoffnummern von Stahl beginnen mit einer 1.', answer: 'richtig' },
        { left: 'Je kälter es ist, desto zäher wird Stahl.', answer: 'falsch' },
        { left: '1.4401 ist ein nichtrostender Stahl.', answer: 'richtig' }
    ], 5, 'Stahl: Streckgrenze im Namen. Gusseisen: Zugfestigkeit im Namen. Kälte macht Stahl spröde.', 'Kontrollieren: Richtig oder falsch?')
]
};
