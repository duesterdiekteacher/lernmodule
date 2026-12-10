// =====================================================================
// Aufgaben für das Modul "Zugversuch"
// Hilfsfunktionen aus engine.js (rnd, rint, pickN, shuffle).
// Aus dem Tabellenbuch stehen hier nur einzelne Lösungswerte (S235JR, E295).
// Keine Seitenzahlen nennen: Das Modul soll mit jeder Auflage funktionieren.
// =====================================================================

// Lernnachweis mit Name, Ergebnis und Zeitstempel (Screenshot für die Lehrkraft)
const LERNNACHWEIS = { thema: 'Zugversuch' };

const UNLOCK_TEXT = {
    5: 'Werte aus dem Tabellenbuch holen und entscheiden: S235JR oder E295?',
    6: 'Das Prüfprotokoll von Bündel 1 auswerten. Welcher Stahl ist es?'
};

// ---------- Zahlen schreiben ----------
function kom(x, dec) { return x.toFixed(dec).replace('.', ','); }
function tsd(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }   // 45400 -> "45 400"
const PI = Math.PI;
function s0(d) { return Math.round(PI * d * d / 4 * 10) / 10; }               // auf 1 Nachkommastelle

// ---------- Diagramm zum Ablesen (Zufall) ----------
// Re, Rm in N/mm², A in %. Achsen: 0 ... 35 % und 0 ... 700 N/mm².
function diagramSVG(Re, Rm, A) {
    const X = e => 70 + e * (460 / 35), Y = r => 290 - r * (260 / 700);
    let g = '';
    for (let r = 0; r <= 700; r += 50) {
        g += '<line x1="70" y1="' + Y(r) + '" x2="530" y2="' + Y(r) + '" stroke="' + (r % 100 ? '#1e293b' : '#334155') + '" stroke-width="1"/>';
        if (r % 100 === 0) g += '<text x="62" y="' + (Y(r) + 5) + '" fill="#94a3b8" font-size="13" text-anchor="end" font-family="Segoe UI, Arial">' + r + '</text>';
    }
    for (let e = 0; e <= 35; e += 5) {
        g += '<line x1="' + X(e) + '" y1="30" x2="' + X(e) + '" y2="290" stroke="#1e293b" stroke-width="1"/>' +
             '<text x="' + X(e) + '" y="308" fill="#94a3b8" font-size="13" text-anchor="middle" font-family="Segoe UI, Arial">' + e + '</text>';
    }
    // Kurve: elastisch bis Re, Fließen, Verfestigung bis Rm, Einschnürung bis Bruch
    const eY = 0.6, eF = 2.5, eM = A * 0.62, eB = A + 0.3;
    const pts = [[0, 0], [eY, Re]];
    for (let e = eY + 0.2; e <= eF; e += 0.2) pts.push([e, Re - 6 + 6 * Math.cos((e - eY) * 9)]);
    for (let k = 1; k <= 24; k++) {
        const t = k / 24, e = eF + (eM - eF) * t;
        pts.push([e, Re + (Rm - Re) * (1 - Math.pow(1 - t, 2.2))]);
    }
    for (let k = 1; k <= 14; k++) {
        const t = k / 14, e = eM + (eB - eM) * t;
        pts.push([e, Rm - Rm * 0.16 * Math.pow(t, 1.8)]);
    }
    const path = pts.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ');
    const last = pts[pts.length - 1];
    return '<svg viewBox="0 0 560 345" role="img" aria-label="Spannungs-Dehnungs-Diagramm zum Ablesen">' + g +
        '<line x1="70" y1="290" x2="535" y2="290" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="70" y1="290" x2="70" y2="25" stroke="#e2e8f0" stroke-width="2"/>' +
        '<path d="' + path + '" fill="none" stroke="#f87171" stroke-width="3"/>' +
        '<text x="' + (X(last[0]) + 6) + '" y="' + (Y(last[1]) - 6) + '" fill="#f87171" font-size="16" font-family="Segoe UI, Arial">✕</text>' +
        '<text x="300" y="335" fill="#cbd5e1" font-size="14" text-anchor="middle" font-family="Segoe UI, Arial">Dehnung ε in %</text>' +
        '<text x="18" y="160" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 18 160)" font-family="Segoe UI, Arial">Spannung R in N/mm²</text>' +
        '</svg>';
}

// ---------- Zwei Stähle im Vergleich ----------
const SVG_ZWEI = (function () {
    const X = e => 60 + e * 13, Y = r => 260 - r * 0.36;
    function curve(Re, Rm, A, col) {
        const pts = [[0, 0], [0.5, Re], [2.5, Re]];
        for (let k = 1; k <= 20; k++) { const t = k / 20; pts.push([2.5 + (A * 0.6 - 2.5) * t, Re + (Rm - Re) * (1 - Math.pow(1 - t, 2.2))]); }
        for (let k = 1; k <= 10; k++) { const t = k / 10; pts.push([A * 0.6 + A * 0.4 * t, Rm - Rm * 0.15 * t * t]); }
        return '<path d="' + pts.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="3"/>';
    }
    return '<svg viewBox="0 0 540 300" role="img" aria-label="Zwei Kurven: Stahl 1 und Stahl 2">' +
        '<line x1="60" y1="260" x2="520" y2="260" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="60" y1="260" x2="60" y2="20" stroke="#e2e8f0" stroke-width="2"/>' +
        curve(300, 560, 21, '#f59e0b') + curve(250, 420, 31, '#38bdf8') +
        '<text x="250" y="45" fill="#f59e0b" font-size="16" font-weight="bold" font-family="Segoe UI, Arial">Stahl 1</text>' +
        '<text x="380" y="95" fill="#38bdf8" font-size="16" font-weight="bold" font-family="Segoe UI, Arial">Stahl 2</text>' +
        '<text x="290" y="288" fill="#cbd5e1" font-size="14" text-anchor="middle" font-family="Segoe UI, Arial">Dehnung ε in %</text>' +
        '<text x="22" y="140" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 22 140)" font-family="Segoe UI, Arial">Spannung R</text>' +
        '</svg>';
})();

// ---------- Prüfprotokoll Bündel 1 (wie im Arbeitsblatt) ----------
const B1 = { d0: 14, L0: 70, Fe: 45.4, Fm: 83.1, Lu: 84.7 };   // S0 = 153,9 mm², Re = 295, Rm = 540, A = 21,0 %

// ---------- Stahlsorten (Werte für Dicke bis 16 mm; tol wegen verschiedener Auflagen) ----------
// S235JR: Re 235, Rm 360 ... 510, A 26 | E295: Re 295, Rm 470 ... 610, A 20
function stahlProbe() {
    const art = rnd(['S', 'S', 'E', 'E', 'keinRm', 'keinA']);
    let Re, Rm, A, ans, warum;
    if (art === 'S') { Re = rint(25, 28) * 10; Rm = rint(40, 46) * 10; A = rint(28, 34); ans = 'S235JR';
        warum = 'Re ≥ 235, Rm zwischen 360 und 510, A ≥ 26. Für E295 ist Re zu klein.'; }
    else if (art === 'E') { Re = rint(31, 36) * 10; Rm = rint(53, 58) * 10; A = rint(21, 24); ans = 'E295';
        warum = 'Re ≥ 295, Rm zwischen 470 und 610, A ≥ 20. Für S235JR ist Rm zu groß und A zu klein.'; }
    else if (art === 'keinRm') { Re = rint(36, 40) * 10; Rm = rint(66, 70) * 10; A = rint(14, 17); ans = 'keiner von beiden';
        warum = 'Rm ist für beide Stähle zu groß, A ist für beide zu klein.'; }
    else { Re = rint(30, 33) * 10; Rm = rint(52, 56) * 10; A = rint(12, 15); ans = 'keiner von beiden';
        warum = 'Re und Rm würden zu E295 passen. Aber A ist zu klein. Ein Stahl passt nur, wenn alle drei Werte passen.'; }
    return { Re, Rm, A, ans, warum };
}

// =====================================================================
const TASKS = {
// ---------------------------------------------------------------- Modul 1
1: [
    {
        type: 'mc',
        q: 'Frau Schäfer will wissen, welcher Stahl in den Bündeln ist. Warum macht sie einen Zugversuch?',
        options: ['Damit die Probe schön glatt wird.',
                  'Weil man so die Festigkeitskennwerte bekommt. Die kann man mit dem Tabellenbuch vergleichen.',
                  'Weil man so die Härte der Oberfläche misst.',
                  'Weil man so das Gewicht des Stahls bestimmt.'],
        correct: 1,
        hint: 'Von außen sehen beide Stähle gleich aus. Was misst der Zugversuch?',
        explanation: 'Der Zugversuch liefert die Festigkeitskennwerte Re, Rm und A. Jeder genormte Stahl hat eigene Werte im Tabellenbuch.'
    },
    {
        type: 'order',
        q: 'Frau Schäfers Arbeitsschritte für die Probe aus Bündel 1 sind durcheinander. Bringe sie in die richtige Reihenfolge.',
        steps: [
            'Ein Stück vom Bündel absägen und auf der Drehmaschine zum Proportionalstab drehen.',
            'Den Anfangsdurchmesser d₀ messen und die Anfangsmesslänge L₀ = 5 · d₀ markieren.',
            'Die Probe in die Spannköpfe der Zugprüfmaschine einspannen.',
            'Die Zugkraft langsam und gleichmäßig steigern, bis die Probe bricht.',
            'Die Kraft an der Streckgrenze Fₑ und die Höchstkraft Fₘ im Prüfprotokoll ablesen.',
            'Die Bruchstücke zusammenlegen und die Messlänge nach dem Bruch Lᵤ messen.',
            'Die Kennwerte Re, Rm und A berechnen und mit dem Tabellenbuch vergleichen.'
        ],
        hint: 'Erst die Probe herstellen und vorbereiten. Dann ziehen. Dann messen und rechnen.',
        explanation: 'Probe drehen → messen und markieren → einspannen → ziehen bis zum Bruch → Kräfte ablesen → Lᵤ messen → rechnen und vergleichen.'
    },
    {
        type: 'match',
        q: 'Was bedeuten die Begriffe?',
        options: ['Die Probe geht ohne Kraft wieder auf ihre alte Länge zurück.',
                  'Die Probe bleibt verformt, auch ohne Kraft.',
                  'Die Probe wird an einer Stelle dünner.',
                  'Runde, gedrehte Probe. L₀ hängt von d₀ ab.'],
        items: [
            { left: 'elastische Verformung', answer: 'Die Probe geht ohne Kraft wieder auf ihre alte Länge zurück.' },
            { left: 'plastische Verformung', answer: 'Die Probe bleibt verformt, auch ohne Kraft.' },
            { left: 'Einschnürung', answer: 'Die Probe wird an einer Stelle dünner.' },
            { left: 'Proportionalstab', answer: 'Runde, gedrehte Probe. L₀ hängt von d₀ ab.' }
        ],
        hint: 'Elastisch = wie ein Gummiband. Plastisch = bleibend.',
        explanation: 'Elastisch: federt zurück. Plastisch: bleibt verformt. Einschnürung: Die Probe wird kurz vor dem Bruch an einer Stelle dünner.'
    },
    function () {
        const all = [
            { left: 'Im elastischen Bereich geht die Probe ohne Kraft wieder auf die alte Länge zurück.', answer: 'richtig' },
            { left: 'Ab der Streckgrenze verformt sich der Stahl bleibend.', answer: 'richtig' },
            { left: 'Die Probe bricht genau bei der Höchstkraft Fm.', answer: 'falsch' },
            { left: 'Die Zugprüfmaschine zieht die Probe ruckartig auseinander.', answer: 'falsch' },
            { left: 'Die Maschine misst die Zugkraft und die Verlängerung der Probe.', answer: 'richtig' },
            { left: 'Eine dicke Probe hält mehr Kraft aus als eine dünne aus demselben Stahl.', answer: 'richtig' },
            { left: 'S235JR und E295 kann man von außen gut unterscheiden.', answer: 'falsch' },
            { left: 'Die Spannung R gibt an, welche Kraft auf 1 mm² Querschnitt wirkt.', answer: 'richtig' }
        ];
        return {
            type: 'match', q: 'Richtig oder falsch?', options: ['richtig', 'falsch'], items: pickN(all, 5),
            hint: 'Rot markierte Aussagen hast du noch falsch eingeschätzt. Lies den Lerntext dazu noch einmal.',
            explanation: 'Merke: Nach der Höchstkraft schnürt die Probe ein. Erst danach bricht sie. Die Kraft steigt langsam und gleichmäßig.'
        };
    }
],
// ---------------------------------------------------------------- Modul 2
2: [
    {
        type: 'match', shuffle: false, svg: SVG_DIAGRAMM,
        q: 'Das Diagramm zeigt einen weichen Stahl wie S235JR. Welcher Begriff gehört zu welcher Nummer?',
        options: ['elastischer Bereich', 'Streckgrenze Re', 'plastischer Bereich (Verfestigung)', 'Zugfestigkeit Rm', 'Einschnürung', 'Bruch', 'Bruchdehnung A'],
        items: [
            { left: 'Nummer 1', answer: 'elastischer Bereich' },
            { left: 'Nummer 2', answer: 'Streckgrenze Re' },
            { left: 'Nummer 3', answer: 'plastischer Bereich (Verfestigung)' },
            { left: 'Nummer 4', answer: 'Zugfestigkeit Rm' },
            { left: 'Nummer 5', answer: 'Einschnürung' },
            { left: 'Nummer 6', answer: 'Bruch' },
            { left: 'Nummer 7', answer: 'Bruchdehnung A' }
        ],
        hint: 'Geh die Kurve von links nach rechts entlang: gerade Linie, Zacken, Anstieg, höchster Punkt, Abfall, Kreuz.',
        explanation: 'Gerade Linie = elastisch. Zacken = Streckgrenze. Anstieg = Verfestigung. Höchster Punkt = Rm. Abfall = Einschnürung. Kreuz = Bruch. Unten: bleibende Verlängerung = Bruchdehnung A.'
    },
    {
        type: 'match', svg: SVG_DIAGRAMM,
        q: 'An der senkrechten Achse stehen zwei Fragezeichen. Was gehört dorthin? Und was steht an der waagerechten Achse?',
        options: ['Zugfestigkeit Rm', 'Streckgrenze Re', 'Dehnung ε in %', 'Kraft F in kN'],
        items: [
            { left: 'oberes Fragezeichen', answer: 'Zugfestigkeit Rm' },
            { left: 'unteres Fragezeichen', answer: 'Streckgrenze Re' },
            { left: 'waagerechte Achse', answer: 'Dehnung ε in %' }
        ],
        hint: 'Die höchste Spannung im Diagramm ist die Zugfestigkeit. Im Diagramm steht die Spannung, nicht die Kraft.',
        explanation: 'Oben: Rm (höchster Punkt). Unten: Re (Beginn des Fließens). Waagerecht: Dehnung ε in %.'
    },
    function () {
        const Re = rint(20, 38) * 10, Rm = Math.min(650, Re + rint(10, 24) * 10), A = rint(18, 30);
        return {
            type: 'num', newLabel: 'Neues Diagramm', svg: diagramSVG(Re, Rm, A),
            q: 'Lies im Diagramm die <strong>Streckgrenze Re</strong> und die <strong>Zugfestigkeit Rm</strong> ab.',
            note: 'Ein Kästchen in der Höhe sind 50 N/mm². Auf 10 N/mm² genau ablesen reicht.',
            fields: [
                { label: 'Streckgrenze Re', unit: 'N/mm²', ans: Re, scale: 1, tol: 10, errors: [] },
                { label: 'Zugfestigkeit Rm', unit: 'N/mm²', ans: Rm, scale: 1, tol: 10 }
            ],
            hint: 'Re: Wo die gerade Linie aufhört und die Kurve flach wird. Rm: der höchste Punkt der Kurve. Geh von dort waagerecht nach links zur Achse.',
            explanation: 'Re ≈ <strong>' + Re + ' N/mm²</strong> (Beginn des Fließens). Rm ≈ <strong>' + Rm + ' N/mm²</strong> (höchster Punkt).'
        };
    },
    {
        type: 'match', svg: SVG_ZWEI,
        q: 'Das Diagramm zeigt zwei Stähle. Welcher Stahl passt zu welcher Aussage?',
        options: ['Stahl 1', 'Stahl 2'],
        items: [
            { left: 'hat die höhere Zugfestigkeit Rm', answer: 'Stahl 1' },
            { left: 'hat die größere Bruchdehnung (ist zäher)', answer: 'Stahl 2' },
            { left: 'passt eher für Antriebswellen', answer: 'Stahl 1' },
            { left: 'könnte S235JR sein', answer: 'Stahl 2' }
        ],
        hint: 'Höher im Diagramm = fester. Weiter rechts = dehnbarer.',
        explanation: 'Stahl 1 ist fester (höherer Gipfel), aber weniger dehnbar. Das passt zu E295. Stahl 2 ist weicher und dehnt sich mehr. Das passt zu S235JR.'
    }
],
// ---------------------------------------------------------------- Modul 3
3: [
    {
        type: 'match', shuffle: false, svg: SVG_PROBE,
        q: 'Die Skizze zeigt die Probe vor und nach dem Versuch. Welche Größe gehört zu welchem Buchstaben?',
        options: ['Anfangsmesslänge L₀', 'Anfangsdurchmesser d₀', 'Messlänge nach dem Bruch Lᵤ', 'kleinster Durchmesser nach dem Bruch dᵤ'],
        items: [
            { left: 'Buchstabe a', answer: 'Anfangsdurchmesser d₀' },
            { left: 'Buchstabe b', answer: 'Anfangsmesslänge L₀' },
            { left: 'Buchstabe c', answer: 'kleinster Durchmesser nach dem Bruch dᵤ' },
            { left: 'Buchstabe d', answer: 'Messlänge nach dem Bruch Lᵤ' }
        ],
        hint: 'Oben ist die Probe vorher (Index 0), unten nachher (Index u). Durchmesser gehen quer, Längen gehen längs.',
        explanation: 'Vorher: a = d₀, b = L₀. Nachher: c = dᵤ (an der Einschnürung), d = Lᵤ (die Probe ist länger geworden).'
    },
    function () {
        const d = rnd([6, 8, 10, 12, 14, 16, 20]);
        const f = rnd(['A', 'B']);
        const d2 = rnd([5, 8, 10, 12, 16].filter(x => x !== d));
        return {
            type: 'num', book: true, newLabel: 'Neue Aufgabe',
            q: 'Ein Proportionalstab hat d₀ = <strong>' + d + ' mm</strong>. Wie lang ist die Anfangsmesslänge L₀? ' +
               'Und was bedeutet die Bezeichnung <strong>Zugprobe DIN 50125 – ' + f + ' ' + d2 + ' × ' + (5 * d2) + '</strong>?',
            note: 'Tabelle „Zugproben“ im Tabellenbuch (Inhalts- oder Sachwortverzeichnis).',
            fields: [
                { label: 'L₀ bei d₀ = ' + d + ' mm', unit: 'mm', ans: 5 * d * 1000, errors: [{ v: 10 * d * 1000, msg: 'Beim kurzen Proportionalstab gilt L₀ = 5 · d₀.' }] },
                { label: 'Form der Probe', kind: 'select', options: ['A', 'B', 'C', 'E'], ans: f },
                { label: 'd₀ der Probe ' + f + ' ' + d2 + ' × ' + (5 * d2), unit: 'mm', ans: d2 * 1000, errors: [{ v: 5 * d2 * 1000, msg: 'Die erste Zahl ist der Durchmesser, die zweite die Länge.' }] },
                { label: 'L₀ der Probe ' + f + ' ' + d2 + ' × ' + (5 * d2), unit: 'mm', ans: 5 * d2 * 1000, errors: [{ v: d2 * 1000, msg: 'Die zweite Zahl ist die Messlänge L₀.' }] }
            ],
            hint: 'Regel für den Proportionalstab: L₀ = 5 · d₀. In der Bezeichnung steht: Form, dann d₀ × L₀.',
            explanation: 'L₀ = 5 · ' + d + ' mm = <strong>' + (5 * d) + ' mm</strong>. ' + f + ' ' + d2 + ' × ' + (5 * d2) + ' heißt: Form ' + f + ', d₀ = ' + d2 + ' mm, L₀ = ' + (5 * d2) + ' mm.'
        };
    },
    {
        type: 'match',
        q: 'Welche Formel gehört zu welchem Kennwert?',
        options: ['S₀ = π · d₀² / 4', 'Re = Fₑ / S₀', 'Rm = Fₘ / S₀', 'A = (Lᵤ − L₀) / L₀ · 100 %'],
        items: [
            { left: 'Querschnitt der Probe', answer: 'S₀ = π · d₀² / 4' },
            { left: 'Streckgrenze', answer: 'Re = Fₑ / S₀' },
            { left: 'Zugfestigkeit', answer: 'Rm = Fₘ / S₀' },
            { left: 'Bruchdehnung', answer: 'A = (Lᵤ − L₀) / L₀ · 100 %' }
        ],
        hint: 'Spannung = Kraft durch Fläche. Die Bruchdehnung vergleicht Längen.',
        explanation: 'S₀ ist eine Kreisfläche. Re und Rm sind Kraft durch Fläche. A ist die Verlängerung im Verhältnis zur Anfangslänge in %.'
    },
    function () {
        const a = rint(80, 950) / 10, b = rint(12, 180) / 10;
        return {
            type: 'num',
            q: 'Die Prüfmaschine zeigt kN an. Für die Formeln brauchst du N. Rechne um.',
            fields: [
                { label: kom(a, 1) + ' kN', unit: 'N', ans: Math.round(a * 1000), scale: 1,
                  errors: [{ v: Math.round(a * 100), msg: '1 kN = 1000 N. Das Komma rückt drei Stellen nach rechts.' }] },
                { label: kom(b, 1) + ' kN', unit: 'N', ans: Math.round(b * 1000), scale: 1,
                  errors: [{ v: Math.round(b * 100), msg: '1 kN = 1000 N. Das Komma rückt drei Stellen nach rechts.' }] }
            ],
            hint: '1 kN = 1000 N. Beispiel: 45,4 kN = 45 400 N.',
            explanation: kom(a, 1) + ' kN = <strong>' + tsd(Math.round(a * 1000)) + ' N</strong>. ' + kom(b, 1) + ' kN = <strong>' + tsd(Math.round(b * 1000)) + ' N</strong>.'
        };
    }
],
// ---------------------------------------------------------------- Modul 4
4: [
    function () {
        const d = rnd([6, 8, 10, 12, 14, 16, 20]);
        const S = s0(d);
        return {
            type: 'num',
            q: 'Berechne den Querschnitt S₀ einer Probe mit d₀ = <strong>' + d + ' mm</strong>.',
            note: 'Runde auf eine Nachkommastelle.',
            fields: [{ label: 'Querschnitt S₀', unit: 'mm²', ans: Math.round(S * 10), scale: 10, tol: 1,
                       errors: [{ v: Math.round(PI * d * d * 10), msg: 'Du hast nicht durch 4 geteilt.' },
                                { v: Math.round(PI * d / 4 * 10), msg: 'd₀ muss quadriert werden: d₀ · d₀.' },
                                { v: Math.round(PI * d * d / 2 * 10), msg: 'Durch 4 teilen, nicht durch 2.' }] }],
            hint: 'S₀ = π · d₀² / 4. Erst d₀ · d₀ rechnen.',
            explanation: 'S₀ = π · (' + d + ' mm)² / 4 = <strong>' + kom(S, 1) + ' mm²</strong>.'
        };
    },
    function () {
        const S = rnd([50, 78.5, 113.1, 153.9, 201.1]);
        const Re = rint(220, 380), Rm = Re + rint(120, 240);
        const Fe = Math.round(Re * S / 100) / 10, Fm = Math.round(Rm * S / 100) / 10;   // kN, 1 Nachkommastelle
        const re = Math.round(Fe * 1000 / S), rm = Math.round(Fm * 1000 / S);
        return {
            type: 'num',
            q: 'Eine Probe hat S₀ = <strong>' + kom(S, 1) + ' mm²</strong>. Die Maschine zeigt an der Streckgrenze <strong>Fₑ = ' + kom(Fe, 1) +
               ' kN</strong> und als Höchstkraft <strong>Fₘ = ' + kom(Fm, 1) + ' kN</strong>. Berechne Re und Rm.',
            note: 'Runde auf ganze N/mm².',
            fields: [
                { label: 'Streckgrenze Re', unit: 'N/mm²', ans: re, scale: 1, tol: 1,
                  errors: [{ v: 0, msg: 'Hast du kN in N umgerechnet? 1 kN = 1000 N.' }, { v: 1, msg: 'Hast du kN in N umgerechnet? 1 kN = 1000 N.' }] },
                { label: 'Zugfestigkeit Rm', unit: 'N/mm²', ans: rm, scale: 1, tol: 1,
                  errors: [{ v: 0, msg: 'Hast du kN in N umgerechnet? 1 kN = 1000 N.' }, { v: 1, msg: 'Hast du kN in N umgerechnet? 1 kN = 1000 N.' }] }
            ],
            hint: 'Erst kN in N umrechnen. Dann Re = Fₑ / S₀ und Rm = Fₘ / S₀.',
            explanation: 'Re = ' + tsd(Math.round(Fe * 1000)) + ' N / ' + kom(S, 1) + ' mm² ≈ <strong>' + re + ' N/mm²</strong>. ' +
                         'Rm = ' + tsd(Math.round(Fm * 1000)) + ' N / ' + kom(S, 1) + ' mm² ≈ <strong>' + rm + ' N/mm²</strong>.'
        };
    },
    function () {
        const d = rnd([6, 8, 10, 12, 14, 16]);
        const L0 = 5 * d;
        const Lu = Math.round(L0 * (1 + rint(18, 34) / 100) * 10) / 10;
        const A = (Lu - L0) / L0 * 100;
        return {
            type: 'num',
            q: 'Eine Probe hat L₀ = <strong>' + L0 + ' mm</strong>. Nach dem Bruch misst du <strong>Lᵤ = ' + kom(Lu, 1) + ' mm</strong>. Berechne die Bruchdehnung A.',
            note: 'Runde auf eine Nachkommastelle.',
            fields: [
                { label: 'Verlängerung Lᵤ − L₀', unit: 'mm', ans: Math.round((Lu - L0) * 1000) },
                { label: 'Bruchdehnung A', unit: '%', ans: Math.round(A * 10), scale: 10, tol: 1,
                  errors: [{ v: Math.round(A / 10), msg: 'Mit 100 % malnehmen.' }, { v: Math.round(Lu / L0 * 1000), msg: 'Zuerst L₀ von Lᵤ abziehen.' }] }
            ],
            hint: 'A = (Lᵤ − L₀) / L₀ · 100 %.',
            explanation: 'Lᵤ − L₀ = ' + kom(Lu, 1) + ' mm − ' + L0 + ' mm = ' + kom(Lu - L0, 1) + ' mm. A = ' + kom(Lu - L0, 1) + ' / ' + L0 + ' · 100 % ≈ <strong>' + kom(A, 1) + ' %</strong>.'
        };
    },
    {
        type: 'mc',
        q: 'Ein Mitschüler bekommt für eine Probe <strong>Rm = 0,54 N/mm²</strong>. Was hat er falsch gemacht?',
        options: ['Er hat die Kraft in kN eingesetzt und nicht in N umgerechnet.',
                  'Er hat mit dem Radius statt mit dem Durchmesser gerechnet.',
                  'Er hat die Streckgrenze statt der Zugfestigkeit berechnet.',
                  'Nichts. Der Wert ist richtig.'],
        correct: 0,
        hint: 'Stahl hält mehrere hundert N/mm² aus. Der Wert ist rund 1000-mal zu klein.',
        explanation: 'Der Wert ist 1000-mal zu klein. Die Kraft muss in N stehen: 1 kN = 1000 N. Richtig wären etwa 540 N/mm².'
    }
],
// ---------------------------------------------------------------- Modul 5
5: [
    {
        type: 'num', book: true,
        q: 'Suche im Tabellenbuch die Tabelle „Unlegierte Baustähle“ (Sachwortverzeichnis: Baustahl). Trage die Werte für <strong>S235JR</strong> ein (Dicke bis 16 mm).',
        note: 'Je nach Auflage weichen die Werte leicht ab. Das wird berücksichtigt.',
        fields: [
            { label: 'Streckgrenze Re mindestens', unit: 'N/mm²', ans: 235, scale: 1 },
            { label: 'Zugfestigkeit Rm von', unit: 'N/mm²', ans: 360, scale: 1, tol: 20 },
            { label: 'Zugfestigkeit Rm bis', unit: 'N/mm²', ans: 510, scale: 1, tol: 40 },
            { label: 'Bruchdehnung A mindestens', unit: '%', ans: 26, scale: 1, tol: 2 }
        ],
        hint: 'Die Zahl im Namen verrät die Streckgrenze. Rm steht als Bereich „von … bis“.',
        explanation: 'S235JR: Re ≥ 235 N/mm², Rm etwa 360 … 510 N/mm², A ≥ 26 % (Werte je nach Tabellenbuch leicht anders).'
    },
    {
        type: 'num', book: true,
        q: 'Jetzt die Werte für <strong>E295</strong> (gleiche Tabelle, Dicke bis 16 mm).',
        note: 'Je nach Auflage weichen die Werte leicht ab. Das wird berücksichtigt.',
        fields: [
            { label: 'Streckgrenze Re mindestens', unit: 'N/mm²', ans: 295, scale: 1 },
            { label: 'Zugfestigkeit Rm von', unit: 'N/mm²', ans: 470, scale: 1, tol: 20 },
            { label: 'Zugfestigkeit Rm bis', unit: 'N/mm²', ans: 610, scale: 1, tol: 20 },
            { label: 'Bruchdehnung A mindestens', unit: '%', ans: 20, scale: 1, tol: 2 }
        ],
        hint: 'Auch hier verrät die Zahl im Namen die Streckgrenze.',
        explanation: 'E295: Re ≥ 295 N/mm², Rm etwa 470 … 610 N/mm², A ≥ 20 %. E295 ist fester, S235JR ist dehnbarer.'
    },
    function () {
        const p = stahlProbe();
        return {
            type: 'num', newLabel: 'Neue Probe',
            q: 'Eine Probe aus einem anderen Lager hat diese Werte: <strong>Re = ' + p.Re + ' N/mm²</strong>, <strong>Rm = ' + p.Rm +
               ' N/mm²</strong>, <strong>A = ' + p.A + ' %</strong>. Welcher Stahl ist es?',
            fields: [{ label: 'Der Stahl ist', kind: 'select', options: ['S235JR', 'E295', 'keiner von beiden'], ans: p.ans }],
            hint: 'Ein Stahl passt nur, wenn alle drei Werte passen: Re mindestens, Rm im Bereich, A mindestens.',
            explanation: '<strong>' + p.ans + '</strong>. ' + p.warum
        };
    },
    {
        type: 'mc',
        q: 'Frau Schäfer fragt: „Warum dürfen wir für die Antriebswellen nicht einfach S235JR nehmen?“',
        options: ['Weil S235JR zu teuer ist.',
                  'Weil S235JR eine kleinere Streckgrenze und Zugfestigkeit hat. Eine Welle daraus könnte sich verbiegen oder brechen.',
                  'Weil sich S235JR nicht drehen lässt.',
                  'Weil S235JR eine kleinere Bruchdehnung hat.'],
        correct: 1,
        hint: 'Vergleiche Re und Rm der beiden Stähle.',
        explanation: 'S235JR hält weniger aus (Re 235 statt 295 N/mm²). Antriebswellen werden stark belastet. Darum nimmt man den festeren E295.'
    }
],
// ---------------------------------------------------------------- Modul 6
6: [
    {
        type: 'num',
        q: 'Rechne das Prüfprotokoll von Bündel 1 aus (siehe oben).',
        note: 'Runde S₀ auf eine Nachkommastelle, Re und Rm auf ganze N/mm², A auf eine Nachkommastelle.',
        fields: [
            { label: 'Fₑ in N', unit: 'N', ans: 45400, scale: 1, errors: [{ v: 4540, msg: '1 kN = 1000 N.' }] },
            { label: 'Fₘ in N', unit: 'N', ans: 83100, scale: 1, errors: [{ v: 8310, msg: '1 kN = 1000 N.' }] },
            { label: 'Querschnitt S₀', unit: 'mm²', ans: 1539, scale: 10, tol: 1, errors: [{ v: 6158, msg: 'Du hast nicht durch 4 geteilt.' }] },
            { label: 'Streckgrenze Re', unit: 'N/mm²', ans: 295, scale: 1, tol: 1 },
            { label: 'Zugfestigkeit Rm', unit: 'N/mm²', ans: 540, scale: 1, tol: 1 },
            { label: 'Bruchdehnung A', unit: '%', ans: 210, scale: 10, tol: 1, errors: [{ v: 1210, msg: 'Zuerst L₀ von Lᵤ abziehen.' }] }
        ],
        hint: 'S₀ = π · d₀² / 4. Re = Fₑ / S₀. Rm = Fₘ / S₀. A = (Lᵤ − L₀) / L₀ · 100 %.',
        explanation: 'S₀ = π · (14 mm)² / 4 = 153,9 mm². Re = 45 400 N / 153,9 mm² ≈ <strong>295 N/mm²</strong>. Rm = 83 100 N / 153,9 mm² ≈ <strong>540 N/mm²</strong>. A = (84,7 − 70) / 70 · 100 % = <strong>21,0 %</strong>.'
    },
    {
        type: 'match', shuffle: false,
        q: 'Vergleiche die Werte von Bündel 1 (Re ≈ 295 N/mm², Rm ≈ 540 N/mm², A = 21,0 %) mit deinen Tabellenwerten aus Modul 5. Passt der Wert?',
        options: ['passt', 'passt nicht'],
        items: [
            { left: 'Re zu S235JR', answer: 'passt' },
            { left: 'Rm zu S235JR', answer: 'passt nicht' },
            { left: 'A zu S235JR', answer: 'passt nicht' },
            { left: 'Re zu E295', answer: 'passt' },
            { left: 'Rm zu E295', answer: 'passt' },
            { left: 'A zu E295', answer: 'passt' }
        ],
        hint: 'Re: mindestens. Rm: zwischen den beiden Werten. A: mindestens. Genau gleich ist auch „mindestens“.',
        explanation: 'S235JR: Re passt, aber Rm ist zu groß und A zu klein. E295: Re = 295 ist genau der Mindestwert, Rm liegt im Bereich, A ≥ 20 %. Alles passt.'
    },
    {
        type: 'num',
        q: 'Jetzt kannst du die Etiketten wieder anbringen.',
        fields: [
            { label: 'In Bündel 1 ist', kind: 'select', options: ['S235JR', 'E295'], ans: 'E295' },
            { label: 'In Bündel 2 ist', kind: 'select', options: ['S235JR', 'E295'], ans: 'S235JR' },
            { label: 'Für die Antriebswellen nimmt man', kind: 'select', options: ['Bündel 1', 'Bündel 2'], ans: 'Bündel 1' }
        ],
        hint: 'Ein Stahl passt nur, wenn alle drei Werte passen.',
        explanation: 'Bündel 1 ist <strong>E295</strong>, also ist Bündel 2 S235JR. Die Antriebswellen werden aus Bündel 1 gedreht.'
    },
    {
        type: 'mc',
        q: 'Warum rechnet man mit der Spannung R und nicht nur mit der Kraft F?',
        options: ['Weil die Kraft nicht gemessen werden kann.',
                  'Weil eine dicke Probe mehr Kraft aushält. Erst die Kraft pro mm² macht verschiedene Proben vergleichbar.',
                  'Weil das Tabellenbuch keine Einheit kN kennt.',
                  'Weil die Spannung immer kleiner ist als die Kraft.'],
        correct: 1,
        hint: 'Denk an eine dünne und eine dicke Probe aus demselben Stahl.',
        explanation: 'Die Spannung ist Kraft pro Fläche. So bekommt jeder Stahl einen Wert, egal wie dick die Probe ist.'
    }
]
};
