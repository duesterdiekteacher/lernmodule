// =====================================================================
// Aufgaben für das Modul "Kerbschlagbiegeversuch"
// Hilfsfunktionen aus engine.js (rnd, rint, pickN, shuffle).
// Aus dem Tabellenbuch stehen hier nur einzelne Lösungswerte (Probenmaße, JR/J0/J2).
// Keine Seitenzahlen nennen: Das Modul soll mit jeder Auflage funktionieren.
// =====================================================================

// Lernnachweis mit Name, Ergebnis und Zeitstempel (Screenshot für die Lehrkraft)
const LERNNACHWEIS = { thema: 'Kerbschlagbiegeversuch' };

const UNLOCK_TEXT = {
    5: 'Aus Fallhöhe und Steighöhe die verbrauchte Schlagenergie berechnen.',
    6: 'Den Schadensfall klären: Warum ist die Halterung gebrochen?'
};

// ---------- Zahlen schreiben ----------
function kom(x, dec) { return x.toFixed(dec).replace('.', ','); }
function sub(n) { return String(n).replace(/\d/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]); }

// ---------- Versuchsreihe S235JR und S235J2 (Modul 6) ----------
// Kurve: 6 J (Tieflage) ... 130 J (Hochlage). JR erreicht 40 J bei +20 °C, J2 erreicht 40 J bei −20 °C.
function kvKurve(T, Tm) { return 6 + 124 / (1 + Math.exp(-(T - Tm) / 9)); }
const TM_JR = 20 + 9 * Math.log(124 / 34 - 1);
const TM_J2 = -20 + 9 * Math.log(124 / 34 - 1);
const KV_JR_M15 = Math.round(kvKurve(-15, TM_JR));   // ca. 7 J
const KV_J2_M15 = Math.round(kvKurve(-15, TM_J2));   // ca. 55 J

const SVG_REIHE = (function () {
    const X = T => 80 + (T + 60) * (440 / 100), Y = J => 280 - J * (250 / 140);
    let g = '';
    for (let J = 0; J <= 140; J += 10) {
        g += '<line x1="80" y1="' + Y(J) + '" x2="520" y2="' + Y(J) + '" stroke="' + (J % 20 ? '#1e293b' : '#334155') + '" stroke-width="1"/>';
        if (J % 20 === 0) g += '<text x="72" y="' + (Y(J) + 5) + '" fill="#94a3b8" font-size="13" text-anchor="end" font-family="Segoe UI, Arial">' + J + '</text>';
    }
    for (let T = -60; T <= 40; T += 5) {
        g += '<line x1="' + X(T) + '" y1="30" x2="' + X(T) + '" y2="280" stroke="' + (T % 10 ? '#1e293b' : '#334155') + '" stroke-width="1"/>';
        if (T % 10 === 0) g += '<text x="' + X(T) + '" y="298" fill="#94a3b8" font-size="13" text-anchor="middle" font-family="Segoe UI, Arial">' + T + '</text>';
    }
    function path(Tm) {
        const p = [];
        for (let T = -60; T <= 40; T += 1) p.push((p.length ? 'L' : 'M') + X(T).toFixed(1) + ',' + Y(kvKurve(T, Tm)).toFixed(1));
        return p.join(' ');
    }
    return '<svg viewBox="0 0 560 335" role="img" aria-label="Schlagenergie von S235JR und S235J2 über der Temperatur">' + g +
        '<line x1="80" y1="' + Y(27) + '" x2="520" y2="' + Y(27) + '" stroke="#a3e635" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<text x="515" y="' + (Y(27) - 6) + '" fill="#a3e635" font-size="13" text-anchor="end" font-family="Segoe UI, Arial">27 J</text>' +
        '<line x1="80" y1="280" x2="525" y2="280" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="80" y1="280" x2="80" y2="25" stroke="#e2e8f0" stroke-width="2"/>' +
        '<path d="' + path(TM_JR) + '" fill="none" stroke="#38bdf8" stroke-width="3"/>' +
        '<path d="' + path(TM_J2) + '" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="9 5"/>' +
        '<text x="420" y="150" fill="#38bdf8" font-size="15" font-weight="bold" font-family="Segoe UI, Arial">S235JR</text>' +
        '<text x="130" y="150" fill="#f59e0b" font-size="15" font-weight="bold" font-family="Segoe UI, Arial">S235J2</text>' +
        '<text x="300" y="325" fill="#cbd5e1" font-size="14" text-anchor="middle" font-family="Segoe UI, Arial">Prüftemperatur in °C</text>' +
        '<text x="22" y="155" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 22 155)" font-family="Segoe UI, Arial">Schlagenergie KV₂ in J</text>' +
        '</svg>';
})();

// ---------- Gütegruppen (Werte aus der Tabelle "Haupt- und Zusatzsymbole für Stähle") ----------
const GUETE = { JR: 20, J0: 0, J2: -20 };
function tempText(T) { return (T > 0 ? '+' : T < 0 ? '−' : '') + Math.abs(T) + ' °C'; }

// =====================================================================
const TASKS = {
// ---------------------------------------------------------------- Modul 1
1: [
    {
        type: 'mc',
        q: 'Was prüft man mit dem Kerbschlagbiegeversuch?',
        options: ['Wie hart die Oberfläche eines Werkstoffs ist.',
                  'Wie zäh ein Werkstoff bei schlagartiger Belastung ist.',
                  'Wie viel Kraft ein Werkstoff bei langsamem Ziehen aushält.',
                  'Wie gut sich ein Werkstoff zerspanen lässt.'],
        correct: 1,
        hint: 'Ein Hammer schlägt die Probe mit einem Schlag durch.',
        explanation: 'Der Kerbschlagbiegeversuch prüft die Zähigkeit bei schlagartiger Belastung. Langsames Ziehen ist der Zugversuch.'
    },
    {
        type: 'match',
        q: 'Gehört die Beobachtung zu einem zähen oder zu einem spröden Bruch?',
        options: ['zäher Bruch', 'spröder Bruch'],
        items: [
            { left: 'Die Probe ist stark verformt.', answer: 'zäher Bruch' },
            { left: 'Die Bruchfläche glänzt und ist körnig.', answer: 'spröder Bruch' },
            { left: 'Es wurde viel Energie verbraucht.', answer: 'zäher Bruch' },
            { left: 'Die Bruchfläche ist matt und zerklüftet.', answer: 'zäher Bruch' },
            { left: 'Das Bauteil bricht plötzlich, fast wie Glas.', answer: 'spröder Bruch' },
            { left: 'Es wurde wenig Energie verbraucht.', answer: 'spröder Bruch' }
        ],
        hint: 'Zäh: verformt sich vorher. Spröde: bricht plötzlich.',
        explanation: 'Zäh: stark verformt, matt und zerklüftet, viel Energie. Spröde: kaum verformt, glänzend und körnig, wenig Energie.'
    },
    {
        type: 'mc',
        q: 'Die Halterung aus der Situation ist kaum verformt. Die Bruchfläche glänzt und ist körnig. Was für ein Bruch ist das?',
        options: ['ein zäher Bruch', 'ein spröder Bruch', 'ein Dauerbruch durch Rost', 'kein Bruch, nur eine Verformung'],
        correct: 1,
        hint: 'Schau in die Tabelle „So sieht der Bruch aus“.',
        explanation: 'Kaum Verformung und eine glänzende, körnige Bruchfläche zeigen einen Sprödbruch.'
    },
    function () {
        const all = [
            { left: 'Ein zäher Werkstoff verformt sich, bevor er bricht.', answer: 'richtig' },
            { left: 'Beim Kerbschlagbiegeversuch wird die Probe langsam auseinandergezogen.', answer: 'falsch' },
            { left: 'Ein Stahl mit guten Werten im Zugversuch kann trotzdem spröde brechen.', answer: 'richtig' },
            { left: 'Viel verbrauchte Schlagenergie bedeutet: Der Werkstoff ist spröde.', answer: 'falsch' },
            { left: 'Bei schlagartiger Belastung kommt es auf die Zähigkeit an.', answer: 'richtig' },
            { left: 'Einen Sprödbruch erkennt man an einer stark verformten Probe.', answer: 'falsch' },
            { left: 'Ein spröder Werkstoff verbraucht beim Bruch wenig Energie.', answer: 'richtig' }
        ];
        return {
            type: 'match', q: 'Richtig oder falsch?', options: ['richtig', 'falsch'], items: pickN(all, 5),
            hint: 'Rot markierte Aussagen hast du noch falsch eingeschätzt. Lies den Lerntext dazu noch einmal.',
            explanation: 'Merke: zäh = verformt sich, viel Energie. Spröde = kaum Verformung, wenig Energie. Der Zugversuch belastet langsam, nicht schlagartig.'
        };
    }
],
// ---------------------------------------------------------------- Modul 2
2: [
    {
        type: 'match', shuffle: false, svg: SVG_PENDEL,
        q: 'Beschrifte das Pendelschlagwerk. Welcher Begriff gehört zu welcher Nummer?',
        options: ['Pendelhammer', 'Skala', 'Schleppzeiger', 'Probe', 'Fallhöhe h₁', 'Steighöhe h₂'],
        items: [
            { left: 'Nummer 1', answer: 'Pendelhammer' },
            { left: 'Nummer 2', answer: 'Skala' },
            { left: 'Nummer 3', answer: 'Schleppzeiger' },
            { left: 'Nummer 4', answer: 'Probe' },
            { left: 'Nummer 5', answer: 'Fallhöhe h₁' },
            { left: 'Nummer 6', answer: 'Steighöhe h₂' }
        ],
        hint: 'Der Hammer startet rechts oben. Nach dem Schlag schwingt er nach links (gestrichelt).',
        explanation: '1 Pendelhammer, 2 Skala, 3 Schleppzeiger (rot), 4 Probe, 5 Fallhöhe h₁ (Start), 6 Steighöhe h₂ (nach dem Schlag).'
    },
    {
        type: 'order',
        q: 'Bringe die Schritte des Versuchs in die richtige Reihenfolge.',
        steps: [
            'Die Probe so auf die Widerlager legen, dass die Kerbe vom Hammer weg zeigt.',
            'Den Pendelhammer auf die Fallhöhe h₁ anheben und einrasten.',
            'Den Schleppzeiger auf null stellen.',
            'Den Hammer auslösen. Er schlägt die Probe mit einem Schlag durch.',
            'Der Hammer schwingt bis zur Steighöhe h₂ weiter.',
            'Die verbrauchte Schlagenergie am Schleppzeiger ablesen.'
        ],
        hint: 'Erst einlegen und vorbereiten. Dann schlagen. Dann ablesen.',
        explanation: 'Probe einlegen → Hammer anheben → Zeiger auf null → auslösen → Hammer schwingt bis h₂ → Energie ablesen.'
    },
    {
        type: 'match',
        q: 'Was sagt die Steighöhe h₂ über den Werkstoff?',
        options: ['zäh, viel Energie verbraucht', 'spröde, wenig Energie verbraucht'],
        items: [
            { left: 'Der Hammer schwingt nach dem Schlag fast so hoch wie am Start.', answer: 'spröde, wenig Energie verbraucht' },
            { left: 'Der Hammer schwingt nach dem Schlag nur wenig hoch.', answer: 'zäh, viel Energie verbraucht' },
            { left: 'Der Werkstoff bremst den Hammer stark.', answer: 'zäh, viel Energie verbraucht' },
            { left: 'Die Probe bricht ohne großen Widerstand.', answer: 'spröde, wenig Energie verbraucht' }
        ],
        hint: 'Was die Probe an Energie verbraucht, fehlt dem Hammer danach.',
        explanation: 'Kleine Steighöhe = viel Energie verbraucht = zäh. Große Steighöhe = wenig Energie verbraucht = spröde.'
    },
    {
        type: 'mc',
        q: 'Ein Mitschüler legt die Probe so ein, dass die Kerbe zum Hammer zeigt. Was ist richtig?',
        options: ['Das ist richtig so. Der Hammer soll genau in die Kerbe treffen.',
                  'Das ist falsch. Die Kerbe muss vom Hammer weg zeigen. Der Hammer trifft die Rückseite.',
                  'Das ist egal. Die Lage der Kerbe hat keinen Einfluss.',
                  'Das ist falsch. Die Kerbe muss nach oben zeigen.'],
        correct: 1,
        hint: 'Lies im Lerntext den ersten Schritt des Ablaufs.',
        explanation: 'Die Kerbe zeigt vom Hammer weg. Der Hammer trifft die gegenüberliegende Seite. Nur so sind die Ergebnisse vergleichbar.'
    }
],
// ---------------------------------------------------------------- Modul 3
3: [
    {
        type: 'match', shuffle: false, svg: SVG_PROBE,
        q: 'Welches Maß der Probe gehört zu welchem Buchstaben?',
        options: ['Länge l', 'Höhe h', 'Höhe unter dem Kerb hₖ', 'Kerbwinkel α'],
        items: [
            { left: 'Buchstabe a', answer: 'Länge l' },
            { left: 'Buchstabe b', answer: 'Höhe h' },
            { left: 'Buchstabe c', answer: 'Höhe unter dem Kerb hₖ' },
            { left: 'Buchstabe d', answer: 'Kerbwinkel α' }
        ],
        hint: 'hₖ ist die Höhe, die unter dem Kerb noch übrig bleibt. Der Winkel sitzt in der Kerbe.',
        explanation: 'a = Länge l, b = Höhe h, c = Höhe unter dem Kerb hₖ, d = Kerbwinkel α.'
    },
    {
        type: 'num', book: true,
        q: 'Suche die Tabelle „Kerbschlagproben“ (bei „Kerbschlagbiegeversuch nach Charpy“). Trage die Nennmaße ein, also ohne die ±-Werte.',
        note: 'Maße in mm bzw. Grad.',
        fields: [
            { label: 'Länge l (beide Proben)', unit: 'mm', ans: 55, scale: 1 },
            { label: 'Höhe unter dem Kerb hₖ beim U-Kerb', unit: 'mm', ans: 5, scale: 1 },
            { label: 'Höhe unter dem Kerb hₖ beim V-Kerb', unit: 'mm', ans: 8, scale: 1, errors: [{ v: 2, msg: 'Gesucht ist die Höhe, die unter dem Kerb übrig bleibt, nicht die Kerbtiefe.' }] },
            { label: 'Kerbwinkel α beim V-Kerb', unit: '°', ans: 45, scale: 1 }
        ],
        hint: 'Die Probe ist 10 mm hoch. hₖ ist das, was unter dem Kerb noch übrig ist.',
        explanation: 'l = 55 mm. U-Kerb: hₖ = 5 mm. V-Kerb: hₖ = 8 mm, α = 45°.'
    },
    function () {
        const kerb = rnd(['U', 'V']), R = rnd([2, 8]), Wmax = rnd([300, 300, 150]);
        const W = Wmax === 300 ? rint(12, 60) * 5 : rint(6, 28) * 5;
        const zeichen = 'K' + kerb + sub(R) + (Wmax === 300 ? '' : String(Wmax)) + ' = ' + W + ' J';
        return {
            type: 'num', newLabel: 'Neues Kurzzeichen',
            q: 'Entschlüssele das Kurzzeichen <strong>' + zeichen + '</strong>.',
            fields: [
                { label: 'Kerbform', kind: 'select', options: ['U-Kerb', 'V-Kerb'], ans: kerb + '-Kerb' },
                { label: 'Radius der Hammerfinne', unit: 'mm', ans: R, scale: 1 },
                { label: 'Arbeitsvermögen des Hammers', unit: 'J', ans: Wmax, scale: 1,
                  errors: [{ v: R, msg: 'Die tiefgestellte Zahl ist der Radius der Hammerfinne, nicht das Arbeitsvermögen.' },
                           { v: 0, msg: 'Steht keine weitere Zahl da, hat der Hammer 300 J.' }] },
                { label: 'verbrauchte Schlagenergie', unit: 'J', ans: W, scale: 1 }
            ],
            hint: 'Zweiter Buchstabe = Kerbform. Tiefgestellte Zahl = Radius. Weitere Zahl = Arbeitsvermögen (fehlt sie: 300 J). Hinter dem „=“: verbrauchte Energie.',
            explanation: '<strong>' + zeichen + '</strong>: ' + kerb + '-Kerb, Hammerfinne R = ' + R + ' mm, Arbeitsvermögen ' + Wmax + ' J' +
                         (Wmax === 300 ? ' (keine weitere Zahl)' : '') + ', verbrauchte Schlagenergie ' + W + ' J.'
        };
    },
    {
        type: 'mc',
        q: 'Im Werkstoffzeugnis steht <strong>KV₂ = 40 J</strong>. Ein Mitschüler sagt: „Der Hammer hatte also 2 J Arbeitsvermögen.“ Was stimmt?',
        options: ['Er hat recht.',
                  'Falsch. Die 2 ist der Radius der Hammerfinne. Da keine weitere Zahl folgt, hatte der Hammer 300 J.',
                  'Falsch. Die 2 bedeutet, dass zwei Proben geprüft wurden.',
                  'Falsch. Der Hammer hatte 40 J.'],
        correct: 1,
        hint: 'Schau in die Tabelle zum Kurzzeichen.',
        explanation: 'Die tiefgestellte 2 ist der Radius der Hammerfinne (2 mm). Fehlt eine weitere Zahl, hatte der Hammer 300 J. Verbraucht wurden 40 J.'
    }
],
// ---------------------------------------------------------------- Modul 4
4: [
    {
        type: 'match', shuffle: false, svg: SVG_KURVE,
        q: 'Wie heißen die Bereiche der Kurve?',
        options: ['Hochlage', 'Steilabfall (Übergangsbereich)', 'Tieflage'],
        items: [
            { left: 'Nummer 1', answer: 'Hochlage' },
            { left: 'Nummer 2', answer: 'Steilabfall (Übergangsbereich)' },
            { left: 'Nummer 3', answer: 'Tieflage' }
        ],
        hint: 'Oben = hohe Energie. Unten = niedrige Energie. Dazwischen fällt die Kurve steil ab.',
        explanation: '1 Hochlage (zäh), 2 Steilabfall (Übergang), 3 Tieflage (spröde).'
    },
    {
        type: 'match',
        q: 'Ist der Stahl in diesem Bereich zäh oder spröde?',
        options: ['zäh', 'spröde', 'geht von zäh nach spröde über'],
        keepOptionOrder: true,
        items: [
            { left: 'Hochlage', answer: 'zäh' },
            { left: 'Steilabfall', answer: 'geht von zäh nach spröde über' },
            { left: 'Tieflage', answer: 'spröde' }
        ],
        hint: 'Viel Energie = zäh. Wenig Energie = spröde.',
        explanation: 'Hochlage: zäh. Steilabfall: Übergang. Tieflage: spröde.'
    },
    {
        type: 'num', book: true,
        q: 'Suche die Tabelle „Haupt- und Zusatzsymbole für Stähle“. Bei welcher Prüftemperatur erreichen diese Gütegruppen mindestens 27 J?',
        note: 'Minuszeichen mit eintippen, z. B. -10.',
        fields: [
            { label: 'JR', unit: '°C', ans: 20, scale: 1 },
            { label: 'J0', unit: '°C', ans: 0, scale: 1 },
            { label: 'J2', unit: '°C', ans: -20, scale: 1, errors: [{ v: 20, msg: 'Achte auf das Vorzeichen: J2 wird unter null geprüft.' }] }
        ],
        hint: 'R steht für Raumtemperatur. Die 0 steht für 0 °C. J2 wird bei Frost geprüft.',
        explanation: 'JR: +20 °C, J0: 0 °C, J2: −20 °C – jeweils mindestens 27 J.'
    },
    function () {
        const g = rnd(Object.keys(GUETE));
        const Tmin = rnd([20, 10, 0, -10, -20, -30].filter(T => T !== GUETE[g]));
        const ok = Tmin >= GUETE[g];
        return {
            type: 'num', newLabel: 'Neuer Auftrag',
            q: 'Ein Bauteil aus <strong>S235' + g + '</strong> wird bei Temperaturen bis <strong>' + tempText(Tmin) + '</strong> eingesetzt. ' +
               'Ist die Prüftemperatur der Gütegruppe tief genug?',
            fields: [
                { label: 'Prüftemperatur von ' + g, unit: '°C', ans: GUETE[g], scale: 1 },
                { label: 'Die Gütegruppe ist', kind: 'select', options: ['geeignet', 'nicht geeignet'], ans: ok ? 'geeignet' : 'nicht geeignet' }
            ],
            hint: 'Geeignet ist die Gütegruppe, wenn sie bei der tiefsten Einsatztemperatur oder darunter geprüft ist.',
            explanation: g + ' wird bei ' + tempText(GUETE[g]) + ' geprüft. Einsatz bis ' + tempText(Tmin) + ': <strong>' + (ok ? 'geeignet' : 'nicht geeignet') + '</strong>' +
                         (ok ? '.' : ' – bei dieser Kälte kann der Stahl spröde brechen.')
        };
    },
    {
        type: 'mc',
        q: 'Welche Gütegruppe nimmst du für eine Halterung, die im Winter draußen bis −20 °C belastet wird?',
        options: ['S235JR', 'S235J0', 'S235J2', 'Das ist egal, die Festigkeit ist ja gleich.'],
        correct: 2,
        hint: 'Welche Gütegruppe wird bei −20 °C geprüft?',
        explanation: 'S235J2 erreicht mindestens 27 J noch bei −20 °C. JR und J0 sind nur bei +20 °C bzw. 0 °C geprüft.'
    }
],
// ---------------------------------------------------------------- Modul 5
5: [
    function () {
        const ham = rnd([{ F: 200, h1: 1.5 }, { F: 100, h1: 1.5 }, { F: 250, h1: 1.2 }, { F: 125, h1: 1.2 }]);
        const Wmax = Math.round(ham.F * ham.h1);
        const W = rint(Math.round(Wmax * 0.1 / 5), Math.round(Wmax * 0.8 / 5)) * 5;      // Vielfache von 5 J
        const dh = W / ham.F;                       // m, max. 3 Nachkommastellen
        const h2 = Math.round((ham.h1 - dh) * 1000) / 1000;
        return {
            type: 'num',
            q: 'Ein Pendelhammer hat die Gewichtskraft <strong>F = ' + ham.F + ' N</strong> und die Fallhöhe <strong>h₁ = ' + kom(ham.h1, 1) +
               ' m</strong>. Nach dem Schlag steigt er bis <strong>h₂ = ' + kom(h2, 3).replace(/0+$/, '').replace(/,$/, '') + ' m</strong>.',
            note: 'Rechne mit Metern. Runde W auf ganze J.',
            fields: [
                { label: 'Höhenunterschied h₁ − h₂', unit: 'm', ans: Math.round(dh * 1000) },
                { label: 'verbrauchte Schlagenergie W', unit: 'J', ans: W, scale: 1, tol: 1,
                  errors: [{ v: Math.round(ham.F * h2), msg: 'Du hast F · h₂ gerechnet. Gesucht ist F · (h₁ − h₂).' },
                           { v: W * 1000, msg: 'Rechne mit Metern, nicht mit Millimetern.' }] },
                { label: 'Arbeitsvermögen W<sub>max</sub>', unit: 'J', ans: Wmax, scale: 1 }
            ],
            hint: 'W = F · (h₁ − h₂). W<sub>max</sub> = F · h₁.',
            explanation: 'h₁ − h₂ = ' + kom(dh, 3).replace(/0+$/, '').replace(/,$/, '') + ' m. W = ' + ham.F + ' N · ' + kom(dh, 3).replace(/0+$/, '').replace(/,$/, '') +
                         ' m = <strong>' + W + ' J</strong>. W<sub>max</sub> = ' + ham.F + ' N · ' + kom(ham.h1, 1) + ' m = <strong>' + Wmax + ' J</strong>.'
        };
    },
    function () {
        const kerb = rnd(['U', 'V']), R = rnd([2, 8]);
        const ham = rnd([{ F: 200, h1: 1.5 }, { F: 100, h1: 1.5 }]);
        const Wmax = Math.round(ham.F * ham.h1);
        const W = rint(4, Math.round(Wmax * 0.8 / 5)) * 5;
        const h2 = Math.round((ham.h1 - W / ham.F) * 1000) / 1000;
        const richtig = 'K' + kerb + sub(R) + (Wmax === 300 ? '' : String(Wmax)) + ' = ' + W + ' J';
        const opts = shuffle([
            richtig,
            'K' + kerb + sub(R) + (Wmax === 300 ? '150' : '') + ' = ' + W + ' J',
            'K' + (kerb === 'U' ? 'V' : 'U') + sub(R) + (Wmax === 300 ? '' : String(Wmax)) + ' = ' + W + ' J',
            'K' + kerb + sub(R === 2 ? 8 : 2) + (Wmax === 300 ? '' : String(Wmax)) + ' = ' + W + ' J'
        ]);
        return {
            type: 'num', newLabel: 'Neue Aufgabe',
            q: 'Eine Probe mit <strong>' + kerb + '-Kerb</strong> wird mit einer Hammerfinne <strong>R = ' + R + ' mm</strong> geprüft. ' +
               'Hammer: F = ' + ham.F + ' N, h₁ = ' + kom(ham.h1, 1) + ' m. Nach dem Schlag: h₂ = ' + kom(h2, 3).replace(/0+$/, '').replace(/,$/, '') + ' m.',
            note: 'Runde auf ganze J.',
            fields: [
                { label: 'verbrauchte Schlagenergie W', unit: 'J', ans: W, scale: 1, tol: 1 },
                { label: 'Arbeitsvermögen W<sub>max</sub>', unit: 'J', ans: Wmax, scale: 1 },
                { label: 'Kurzzeichen', kind: 'select', options: opts, ans: richtig }
            ],
            hint: 'Erst W und W<sub>max</sub> rechnen. Beim Kurzzeichen: Bei 300 J steht keine weitere Zahl.',
            explanation: 'W = ' + ham.F + ' N · (' + kom(ham.h1, 1) + ' m − ' + kom(h2, 3).replace(/0+$/, '').replace(/,$/, '') + ' m) = ' + W + ' J. W<sub>max</sub> = ' + Wmax + ' J. Kurzzeichen: <strong>' + richtig + '</strong>.'
        };
    },
    {
        type: 'mc',
        q: 'Ein Mitschüler rechnet: W = 200 N · (1500 mm − 630 mm) = <strong>174 000 J</strong>. Was ist falsch?',
        options: ['Nichts, das Ergebnis ist richtig.',
                  'Er hat mit Millimetern gerechnet. In Metern kommt 174 J heraus.',
                  'Er hätte h₁ und h₂ addieren müssen.',
                  'Er hätte durch F teilen müssen.'],
        correct: 1,
        hint: '1 J = 1 N · m. Welche Längeneinheit braucht man also?',
        explanation: 'Mit 1,5 m und 0,63 m: W = 200 N · 0,87 m = 174 J. Mit mm wird das Ergebnis 1000-mal zu groß.'
    }
],
// ---------------------------------------------------------------- Modul 6
6: [
    {
        type: 'num', svg: SVG_REIHE,
        q: 'Lies im Diagramm die Schlagenergie beider Stähle bei <strong>−15 °C</strong> ab.',
        note: 'Ein Kästchen in der Höhe sind 10 J. Auf etwa 5 J genau ablesen reicht.',
        fields: [
            { label: 'S235JR bei −15 °C', unit: 'J', ans: KV_JR_M15, scale: 1, tol: 6 },
            { label: 'S235J2 bei −15 °C', unit: 'J', ans: KV_J2_M15, scale: 1, tol: 8 }
        ],
        hint: 'Geh bei −15 °C (zwischen −20 und −10) senkrecht nach oben bis zur Kurve. Dann waagerecht nach links.',
        explanation: 'S235JR: etwa <strong>' + KV_JR_M15 + ' J</strong> (Tieflage). S235J2: etwa <strong>' + KV_J2_M15 + ' J</strong> (noch über 27 J).'
    },
    {
        type: 'match', svg: SVG_REIHE,
        q: 'Ordne zu: In welchem Bereich liegt der Stahl bei der Temperatur?',
        options: ['Hochlage', 'Steilabfall', 'Tieflage'],
        keepOptionOrder: true,
        items: [
            { left: 'S235J2 bei +20 °C', answer: 'Hochlage' },
            { left: 'S235JR bei −15 °C', answer: 'Tieflage' },
            { left: 'S235J2 bei −15 °C', answer: 'Steilabfall' },
            { left: 'S235J2 bei −50 °C', answer: 'Tieflage' }
        ],
        hint: 'Oben flach = Hochlage. Steil = Steilabfall. Unten flach = Tieflage.',
        explanation: 'S235JR liegt bei −15 °C schon in der Tieflage. S235J2 ist bei −15 °C im Steilabfall, aber noch deutlich über 27 J.'
    },
    {
        type: 'num',
        q: 'Kläre den Schadensfall.',
        fields: [
            { label: 'Bei −15 °C ist S235JR', kind: 'select', options: ['zäh', 'spröde'], ans: 'spröde' },
            { label: 'Die 27 J von S235JR gelten bei', kind: 'select', options: ['+20 °C', '0 °C', '−20 °C'], ans: '+20 °C' },
            { label: 'Für die neue Halterung nimmt man', kind: 'select', options: ['S235JR', 'S235J2'], ans: 'S235J2' }
        ],
        hint: 'Schau, wo S235JR bei −15 °C im Diagramm liegt. Und welche Gütegruppe ist bei Frost geprüft?',
        explanation: 'S235JR ist bei −15 °C spröde. Seine 27 J gelten nur bei +20 °C. Beim Stoß ist die Halterung darum ohne Verformung gebrochen. ' +
                     'Die neue Halterung bekommt <strong>S235J2</strong>: Er erreicht 27 J noch bei −20 °C.'
    },
    {
        type: 'mc',
        q: 'Frau Schäfer fragt: „Woran hättest du auch ohne Versuch erkannt, dass es ein Sprödbruch war?“',
        options: ['An der Farbe des Lacks.',
                  'Die Halterung war kaum verformt und die Bruchfläche glänzt und ist körnig.',
                  'Die Halterung war stark verbogen.',
                  'Die Bruchfläche ist matt und zerklüftet.'],
        correct: 1,
        hint: 'Denk an die Tabelle aus Modul 1.',
        explanation: 'Kaum Verformung und eine glänzende, körnige Bruchfläche sind typisch für einen Sprödbruch.'
    }
]
};
