// =====================================================================
// Aufgaben für das Modul "Toleranzen"
// Alle Längen intern in µm (ganze Zahlen). Hilfsfunktionen aus engine.js.
// Aus dem Tabellenbuch stehen hier nur einzelne Lösungswerte für die Übungsfälle.
// Keine Seitenzahlen nennen: Das Modul soll mit jeder Auflage funktionieren.
// =====================================================================

// Lernnachweis mit Name, Ergebnis und Zeitstempel (Screenshot für die Lehrkraft)
const LERNNACHWEIS = { thema: 'Toleranzen' };

const UNLOCK_TEXT = {
    5: 'Was bedeutet Ø30 h6? Grundabmaß, Toleranzgrad und Mikrometer.',
    6: 'Abmaße mit dem Tabellenbuch bestimmen und Tims Welle prüfen.'
};

// ---------- Skizze für Modul 1 (Bohrung, nummeriert) ----------
const SVG_BOHRUNG = (function () {
    const c = (x, y, nr) => '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>' +
        '<text x="' + x + '" y="' + (y + 5) + '" fill="#fbbf24" font-size="15" font-weight="bold" text-anchor="middle" font-family="Segoe UI, Arial">' + nr + '</text>';
    const arrow = (x, y1, y2, col) => '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="2" marker-end="url(#arB)"/>';
    return '<svg viewBox="0 0 540 270" role="img" aria-label="Toleranzskizze einer Bohrung mit sechs Nummern">' +
        '<defs><marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e2e8f0"/></marker></defs>' +
        '<text x="270" y="22" fill="#38bdf8" font-size="15" font-weight="bold" text-anchor="middle" font-family="Segoe UI, Arial">Bohrung</text>' +
        '<line x1="20" y1="240" x2="520" y2="240" stroke="#64748b" stroke-width="2"/>' +
        '<line x1="20" y1="150" x2="520" y2="150" stroke="#38bdf8" stroke-width="2" stroke-dasharray="8 6"/>' +
        '<text x="24" y="142" fill="#38bdf8" font-size="14" font-family="Segoe UI, Arial">Nulllinie</text>' +
        '<rect x="250" y="60" width="130" height="50" fill="#a855f7" fill-opacity="0.35" stroke="#c084fc" stroke-width="2"/>' +
        '<line x1="100" y1="60" x2="250" y2="60" stroke="#64748b" stroke-dasharray="3 4"/>' +
        '<line x1="170" y1="110" x2="250" y2="110" stroke="#64748b" stroke-dasharray="3 4"/>' +
        '<line x1="380" y1="60" x2="510" y2="60" stroke="#64748b" stroke-dasharray="3 4"/>' +
        '<line x1="380" y1="110" x2="510" y2="110" stroke="#64748b" stroke-dasharray="3 4"/>' +
        arrow(45, 240, 152, '#e2e8f0') + c(68, 200, '1') +
        arrow(110, 240, 62, '#e2e8f0') + c(133, 175, '2') +
        arrow(180, 240, 112, '#e2e8f0') + c(203, 200, '3') +
        arrow(420, 150, 62, '#e2e8f0') + c(420, 175, '4') +
        arrow(460, 150, 112, '#e2e8f0') + c(460, 175, '5') +
        '<line x1="505" y1="62" x2="505" y2="108" stroke="#e2e8f0" stroke-width="2" marker-start="url(#arB)" marker-end="url(#arB)"/>' + c(505, 35, '6') +
        '</svg>';
})();

// ---------- Frei gewählte Toleranzen (Zufall) ----------
const NENN = [12, 16, 20, 25, 30, 36, 40, 45, 50, 60, 64, 80, 100, 120];
function freeTol(kinds) {
    const k = rnd(kinds || ['sym', 'pp', 'mm', 'pm', 'p0', 'm0']);
    const N = rnd(NENN) * 1000;
    const v = () => rnd([50, 100, 150, 200, 300, 400, 500]);
    const two = () => { const a = v(); let b = v(); while (b === a) b = v(); return [Math.max(a, b), Math.min(a, b)]; };
    let es, ei;
    if (k === 'sym') { const a = v(); es = a; ei = -a; }
    else if (k === 'pp') { [es, ei] = two(); }
    else if (k === 'mm') { const [a, b] = two(); es = -b; ei = -a; }
    else if (k === 'pm') { es = v(); ei = -v(); }
    else if (k === 'p0') { es = v(); ei = 0; }
    else { es = 0; ei = -v(); }
    const n = N / 1000;
    let txt;
    if (k === 'sym') txt = n + ' ±' + mm(es);
    else if (k === 'p0') txt = n + ' +' + mm(es);
    else if (k === 'm0') txt = n + ' ' + mm(ei);
    else txt = n + ' ' + mmS(es) + '/' + mmS(ei);
    return { k, N, n, es, ei, Go: N + es, Gu: N + ei, T: es - ei, txt };
}
function rechenweg(t) {
    return '<br>Höchstmaß = ' + t.n + ' mm + (' + mmS(t.es) + ' mm) = <strong>' + mm(t.Go) + ' mm</strong>' +
           '<br>Mindestmaß = ' + t.n + ' mm + (' + mmS(t.ei) + ' mm) = <strong>' + mm(t.Gu) + ' mm</strong>' +
           '<br>Toleranz = ' + mm(t.Go) + ' mm − ' + mm(t.Gu) + ' mm = <strong>' + mm(t.T) + ' mm</strong>';
}

// ---------- Allgemeintoleranzen ISO 2768-1 (einzelne Übungsfälle) ----------
const L = 'Längenmaß', K = 'gebrochene Kante';
const BEREICHE = ['0,5 bis 3', 'über 3 bis 6', 'über 6 bis 30', 'über 30 bis 120', 'über 120 bis 400', 'über 400 bis 1000', 'über 6'];
// n: Nennmaß in µm, a: Grenzabmaß in µm, eb/ea: typischer Fehler "bis einschließlich", et: Wert aus der Zeile Längenmaße
const ALLG_NORMAL = [
    { txt: '75', n: 75000, k: 'm', typ: L, ber: 'über 30 bis 120', a: 300 },
    { txt: '22', n: 22000, k: 'm', typ: L, ber: 'über 6 bis 30', a: 200 },
    { txt: '150', n: 150000, k: 'f', typ: L, ber: 'über 120 bis 400', a: 200 },
    { txt: '45', n: 45000, k: 'f', typ: L, ber: 'über 30 bis 120', a: 150 },
    { txt: '250', n: 250000, k: 'c', typ: L, ber: 'über 120 bis 400', a: 1200 },
    { txt: '50', n: 50000, k: 'c', typ: L, ber: 'über 30 bis 120', a: 800 },
    { txt: 'Ø40', n: 40000, k: 'm', typ: L, ber: 'über 30 bis 120', a: 300 },
    { txt: '10', n: 10000, k: 'c', typ: L, ber: 'über 6 bis 30', a: 500 },
    { txt: 'Ø16', n: 16000, k: 'f', typ: L, ber: 'über 6 bis 30', a: 100 },
    { txt: '200', n: 200000, k: 'v', typ: L, ber: 'über 120 bis 400', a: 2500 },
    { txt: '80', n: 80000, k: 'v', typ: L, ber: 'über 30 bis 120', a: 1500 },
    { txt: '5', n: 5000, k: 'c', typ: L, ber: 'über 3 bis 6', a: 300 }
];
const ALLG_KNIFFLIG = [
    { txt: '30', n: 30000, k: 'm', typ: L, ber: 'über 6 bis 30', a: 200, eb: 'über 30 bis 120', ea: 300 },
    { txt: '6', n: 6000, k: 'm', typ: L, ber: 'über 3 bis 6', a: 100, eb: 'über 6 bis 30', ea: 200 },
    { txt: '120', n: 120000, k: 'v', typ: L, ber: 'über 30 bis 120', a: 1500, eb: 'über 120 bis 400', ea: 2500 },
    { txt: '400', n: 400000, k: 'm', typ: L, ber: 'über 120 bis 400', a: 500, eb: 'über 400 bis 1000', ea: 800 },
    { txt: 'R5', n: 5000, k: 'm', typ: K, ber: 'über 3 bis 6', a: 500, et: 100 },
    { txt: 'R4', n: 4000, k: 'c', typ: K, ber: 'über 3 bis 6', a: 1000, et: 300 },
    { txt: 'Fase 2×45°', n: 2000, k: 'm', typ: K, ber: '0,5 bis 3', a: 200, et: 100 },
    { txt: 'Fase 1×45°', n: 1000, k: 'm', typ: K, ber: '0,5 bis 3', a: 200, et: 100 },
    { txt: 'R10', n: 10000, k: 'f', typ: K, ber: 'über 6', a: 1000, et: 100 },
    { txt: 'R1,5', n: 1500, k: 'c', typ: K, ber: '0,5 bis 3', a: 400, et: 200 }
];
const KLASSE = { f: 'f (fein)', m: 'm (mittel)', c: 'c (grob)', v: 'v (sehr grob)' };
function allgTask(pool) {
    const c = rnd(pool);
    const einschl = 'Achtung: „bis“ heißt „bis einschließlich“. ' + c.txt + ' gehört noch in den kleineren Bereich.';
    const kante = 'Das ist der Wert aus der Zeile Längenmaße. Rundungen und Fasen sind gebrochene Kanten. Dafür gibt es eine eigene Zeile.';
    const abErr = [];
    if (c.ea) abErr.push({ v: c.ea, msg: einschl });
    if (c.et) abErr.push({ v: c.et, msg: kante });
    return {
        type: 'num', book: true,
        q: 'Maß <strong>' + c.txt + '</strong> ohne Toleranzangabe. Im Schriftfeld steht <strong>ISO 2768-' + c.k + '</strong>. ' +
           'Bestimme die Werte mit der Tabelle „Allgemeintoleranzen“ in deinem Tabellenbuch.',
        fields: [
            { label: 'Anwendungsbereich', kind: 'select', options: [L, K, 'Winkelmaß'], ans: c.typ,
              errors: [{ v: L, msg: 'Rundungen (R) und Fasen sind gebrochene Kanten.' }, { v: K, msg: 'Längen und Durchmesser sind Längenmaße.' }] },
            { label: 'Nennmaßbereich', kind: 'select', options: BEREICHE, ans: c.ber, errors: c.eb ? [{ v: c.eb, msg: einschl }] : [] },
            { label: 'Grenzabmaße', prefix: '±', unit: 'mm', ans: c.a, errors: abErr },
            { label: 'Höchstmaß', unit: 'mm', ans: c.n + c.a },
            { label: 'Mindestmaß', unit: 'mm', ans: c.n - c.a,
              errors: [{ v: c.n, msg: 'Allgemeintoleranzen sind symmetrisch (±). Es geht genauso weit nach unten wie nach oben.' }] }
        ],
        hint: 'Toleranzklasse ' + KLASSE[c.k] + '. Suche zuerst den richtigen Teil der Tabelle, dann den Nennmaßbereich.',
        explanation: c.txt + ' ist ein' + (c.typ === L ? ' Längenmaß' : 'e gebrochene Kante') + ', Bereich „' + c.ber + '“, Klasse ' + c.k +
                     ' → <strong>±' + mm(c.a) + ' mm</strong>.<br>Höchstmaß ' + mm(c.n + c.a) + ' mm, Mindestmaß ' + mm(c.n - c.a) + ' mm.'
    };
}

// ---------- ISO-Toleranzen (einzelne Übungsfälle) ----------
// o = oberes Abmaß, u = unteres Abmaß in µm; bnd = Fehlerwert IT bei Bereichsgrenze
const ISO_FAELLE = [
    { a: 'Ø20 h7', n: 20, b: false, IT: 21, o: 0, u: -21, ber: '18 ... 30' },
    { a: 'Ø12 g6', n: 12, b: false, IT: 11, o: -6, u: -17, ber: '10 ... 18' },
    { a: 'Ø60 H7', n: 60, b: true, IT: 30, o: 30, u: 0, ber: '50 ... 80' },
    { a: 'Ø25 k6', n: 25, b: false, IT: 13, o: 15, u: 2, ber: '18 ... 30' },
    { a: 'Ø16 F8', n: 16, b: true, IT: 27, o: 43, u: 16, ber: '10 ... 18' },
    { a: 'Ø40 f7', n: 40, b: false, IT: 25, o: -25, u: -50, ber: '30 ... 50' },
    { a: 'Ø40 g6', n: 40, b: false, IT: 16, o: -9, u: -25, ber: '30 ... 50' },
    { a: 'Ø80 h6', n: 80, b: false, IT: 19, o: 0, u: -19, ber: '50 ... 80', bnd: 22 },
    { a: 'Ø10 H8', n: 10, b: true, IT: 22, o: 22, u: 0, ber: '6 ... 10', bnd: 27 },
    { a: 'Ø50 m6', n: 50, b: false, IT: 16, o: 25, u: 9, ber: '30 ... 50', bnd: 19 },
    { a: 'Ø100 H7', n: 100, b: true, IT: 35, o: 35, u: 0, ber: '80 ... 120' },
    { a: 'Ø45 k6', n: 45, b: false, IT: 16, o: 18, u: 2, ber: '30 ... 50' },
    { a: 'Ø20 G7', n: 20, b: true, IT: 21, o: 28, u: 7, ber: '18 ... 30' },
    { a: 'Ø18 h9', n: 18, b: false, IT: 43, o: 0, u: -43, ber: '10 ... 18', bnd: 52 }
];
function isoTask() {
    const c = rnd(ISO_FAELLE);
    const letter = c.a.split(' ')[1].replace(/[0-9]/g, '');
    const welleUnten = !c.b && letter >= 'j';           // Wellen j bis s: ei steht im Tabellenbuch
    const N = c.n * 1000;
    const oName = c.b ? 'ES (oberes Abmaß)' : 'es (oberes Abmaß)';
    const uName = c.b ? 'EI (unteres Abmaß)' : 'ei (unteres Abmaß)';
    const itErr = c.bnd ? [{ v: c.bnd, msg: 'Achtung: „bis“ heißt „bis einschließlich“. Ø' + c.n + ' gehört zum Bereich ' + c.ber + '.' }] : [];
    let oErr = [], uErr = [], weg;
    if (c.b) {
        oErr = [{ v: c.u - c.IT, msg: 'Bei Bohrungen A bis H steht EI im Tabellenbuch. Dann gilt ES = EI + IT.' }];
        weg = 'EI = ' + umS(c.u) + ' µm (Tabellenbuch), ES = EI + IT = ' + umS(c.u) + ' + ' + c.IT + ' = <strong>' + umS(c.o) + ' µm</strong>';
    } else if (welleUnten) {
        oErr = [{ v: c.u - c.IT, msg: 'Bei Wellen j bis s steht ei im Tabellenbuch. Dann gilt es = ei + IT.' }];
        weg = 'ei = ' + umS(c.u) + ' µm (Tabellenbuch), es = ei + IT = ' + umS(c.u) + ' + ' + c.IT + ' = <strong>' + umS(c.o) + ' µm</strong>';
    } else {
        uErr = [{ v: c.o + c.IT, msg: 'Bei Wellen a bis h steht es im Tabellenbuch. Dann gilt ei = es − IT.' }];
        weg = 'es = ' + umS(c.o) + ' µm (Tabellenbuch), ei = es − IT = ' + umS(c.o) + ' − ' + c.IT + ' = <strong>' + umS(c.u) + ' µm</strong>';
    }
    if (c.o !== 0) oErr.push({ v: -c.o, msg: 'Prüfe das Vorzeichen.' });
    if (c.u !== 0) uErr.push({ v: -c.u, msg: 'Prüfe das Vorzeichen.' });
    return {
        type: 'num', book: true,
        q: 'Bestimme für <strong>' + c.a + '</strong> die Grundtoleranz, die Abmaße und die Grenzmaße. ' +
           'Nimm dein Tabellenbuch (Grundtoleranzen und Grundabmaße).',
        note: 'Abmaße in µm mit Vorzeichen eingeben, z. B. −25 oder +15. Grenzmaße in mm.',
        fields: [
            { label: 'Grundtoleranz IT', unit: 'µm', ans: c.IT, errors: itErr },
            { label: oName, unit: 'µm', ans: c.o, errors: oErr },
            { label: uName, unit: 'µm', ans: c.u, errors: uErr },
            { label: 'Höchstmaß', unit: 'mm', ans: N + c.o },
            { label: 'Mindestmaß', unit: 'mm', ans: N + c.u }
        ],
        hint: c.a + ' ist eine ' + (c.b ? 'Bohrung' : 'Welle') + '. Nennmaßbereich ' + c.ber + '. Rechne das zweite Abmaß mit der Grundtoleranz aus.',
        explanation: 'IT = ' + c.IT + ' µm. ' + weg + '.<br>Höchstmaß ' + mm(N + c.o, 3) + ' mm, Mindestmaß ' + mm(N + c.u, 3) + ' mm.'
    };
}

// ---------- Tims Antriebswelle (fest, wie im Arbeitsblatt) ----------
const TIM = [
    { m: 'Ø30 h6', ist: 29992, Go: 30000, Gu: 29987 },
    { m: 'Ø25 g6', ist: 24996, Go: 24993, Gu: 24980 },
    { m: 'Ø6 H7', ist: 6008, Go: 6012, Gu: 6000 },
    { m: 'Ø40', ist: 40120, Go: 40300, Gu: 39700 },
    { m: '40', ist: 39820, Go: 40300, Gu: 39700 },
    { m: '15 ±0,1', ist: 15050, Go: 15100, Gu: 14900 },
    { m: '120', ist: 120200, Go: 120300, Gu: 119700 },
    { m: '10', ist: 10050, Go: 10200, Gu: 9800 },
    { m: 'Fase 1×45°', ist: 1100, Go: 1200, Gu: 800 }
];

// =====================================================================
const TASKS = {
// ---------------------------------------------------------------- Modul 1
1: [
    {
        type: 'match', shuffle: false, svg: SVG_BOHRUNG,
        q: 'Die Skizze zeigt das Toleranzfeld einer Bohrung. Welcher Begriff gehört zu welcher Nummer?',
        options: ['Nennmaß N', 'Höchstmaß G<sub>oB</sub>', 'Mindestmaß G<sub>uB</sub>', 'oberes Abmaß ES', 'unteres Abmaß EI', 'Toleranz T<sub>B</sub>'].map(s => s.replace(/<\/?sub>/g, '')),
        items: [
            { left: 'Nummer 1', answer: 'Nennmaß N' },
            { left: 'Nummer 2', answer: 'Höchstmaß GoB' },
            { left: 'Nummer 3', answer: 'Mindestmaß GuB' },
            { left: 'Nummer 4', answer: 'oberes Abmaß ES' },
            { left: 'Nummer 5', answer: 'unteres Abmaß EI' },
            { left: 'Nummer 6', answer: 'Toleranz TB' }
        ],
        hint: 'Höchst- und Mindestmaß beginnen unten am Bauteil. Die Abmaße beginnen an der Nulllinie.',
        explanation: 'Die Pfeile vom Bauteil aus sind Nennmaß, Höchstmaß und Mindestmaß. Die Pfeile von der Nulllinie aus sind die Abmaße. Die Höhe des Toleranzfeldes ist die Toleranz.'
    },
    {
        type: 'match',
        q: 'Wofür stehen die Kurzzeichen?',
        options: ['oberes Abmaß der Bohrung', 'unteres Abmaß der Bohrung', 'oberes Abmaß der Welle', 'unteres Abmaß der Welle'],
        items: [
            { left: 'ES', answer: 'oberes Abmaß der Bohrung' },
            { left: 'EI', answer: 'unteres Abmaß der Bohrung' },
            { left: 'es', answer: 'oberes Abmaß der Welle' },
            { left: 'ei', answer: 'unteres Abmaß der Welle' }
        ],
        hint: 'GROSSE Buchstaben = Bohrung, kleine Buchstaben = Welle. S steht für „oben“, I für „unten“.',
        explanation: 'Bohrung: ES und EI (groß). Welle: es und ei (klein).'
    },
    {
        type: 'mc',
        q: 'Warum gibt man in Zeichnungen Toleranzen an?',
        options: ['Damit die Zeichnung übersichtlicher aussieht.',
                  'Weil kein Teil ganz genau gefertigt werden kann und die Teile trotzdem passen sollen.',
                  'Damit der Prüfer weniger messen muss.',
                  'Damit jedes Teil so genau wie möglich gefertigt wird.'],
        correct: 1,
        hint: 'Denk an Maschine, Werkzeug und Mensch. Ganz genau geht es nie.',
        explanation: 'Abweichungen gibt es immer. Die Toleranz legt fest, wie groß sie sein dürfen. So passen die Teile und sind austauschbar.'
    },
    function () {
        const all = [
            { left: 'Die Toleranz kann auch negativ sein.', answer: 'falsch' },
            { left: 'Das Höchstmaß kann kleiner als das Nennmaß sein.', answer: 'richtig' },
            { left: 'Bei 20 ±0,1 beträgt die Toleranz 0,1 mm.', answer: 'falsch' },
            { left: 'Für Wellen schreibt man die Abmaße mit Großbuchstaben (ES, EI).', answer: 'falsch' },
            { left: 'Toleranzen sorgen dafür, dass Bauteile austauschbar sind.', answer: 'richtig' },
            { left: 'Das Nennmaß ist das Maß, das in der Zeichnung steht.', answer: 'richtig' },
            { left: 'Höchstmaß minus Mindestmaß ergibt die Toleranz.', answer: 'richtig' },
            { left: 'Das Mindestmaß ist immer kleiner als das Nennmaß.', answer: 'falsch' }
        ];
        return {
            type: 'match', q: 'Richtig oder falsch?', options: ['richtig', 'falsch'], items: pickN(all, 5),
            hint: 'Rot markierte Aussagen hast du noch falsch eingeschätzt. Lies den Lerntext dazu noch einmal.',
            explanation: 'Merke: Die Toleranz ist immer positiv. Höchstmaß und Mindestmaß können beide über oder unter dem Nennmaß liegen, z. B. bei 25 −0,1/−0,3.'
        };
    }
],
// ---------------------------------------------------------------- Modul 2
2: [
    function () {
        const t = freeTol();
        const errT = [];
        if (t.k === 'sym') errT.push({ v: t.es, msg: 'Die Toleranz ist der ganze Bereich von unten bis oben.' });
        if (t.es + t.ei !== t.T && t.es + t.ei > 0) errT.push({ v: t.es + t.ei, msg: 'Toleranz = oberes Abmaß − unteres Abmaß. Achte auf das Minus.' });
        return {
            type: 'num',
            q: 'Berechne für das Maß <strong>' + t.txt + '</strong> das Höchstmaß, das Mindestmaß und die Toleranz.',
            fields: [
                { label: 'Höchstmaß', unit: 'mm', ans: t.Go, errors: [{ v: t.N - t.es, msg: 'Prüfe das Vorzeichen: Nennmaß + oberes Abmaß.' }] },
                { label: 'Mindestmaß', unit: 'mm', ans: t.Gu, errors: [{ v: t.N - t.ei, msg: 'Prüfe das Vorzeichen: Ein Minus macht das Maß kleiner.' }] },
                { label: 'Toleranz', unit: 'mm', ans: t.T, positive: true, errors: errT }
            ],
            hint: 'Höchstmaß = Nennmaß + oberes Abmaß. Mindestmaß = Nennmaß + unteres Abmaß. Abmaße mit Vorzeichen einsetzen.' +
                  (t.k === 'p0' || t.k === 'm0' ? ' Steht nur ein Abmaß da, ist das andere 0.' : ''),
            explanation: rechenweg(t)
        };
    },
    function () {
        const t = freeTol(['mm', 'p0', 'm0']);
        return {
            type: 'num',
            q: 'Maß <strong>' + t.txt + '</strong>. Schreibe zuerst die beiden Abmaße mit Vorzeichen auf. Berechne dann Höchstmaß und Mindestmaß.',
            note: 'Abmaße mit Vorzeichen eingeben, z. B. −0,1. Ein Abmaß von null schreibst du als 0.',
            fields: [
                { label: 'oberes Abmaß', unit: 'mm', ans: t.es, errors: t.es ? [{ v: -t.es, msg: 'Prüfe das Vorzeichen.' }] : [] },
                { label: 'unteres Abmaß', unit: 'mm', ans: t.ei, errors: t.ei ? [{ v: -t.ei, msg: 'Prüfe das Vorzeichen.' }] : [] },
                { label: 'Höchstmaß', unit: 'mm', ans: t.Go },
                { label: 'Mindestmaß', unit: 'mm', ans: t.Gu }
            ],
            hint: 'Steht nur ein Abmaß da, ist das andere 0. Das obere Abmaß ist immer das größere.',
            explanation: 'Oberes Abmaß ' + mmS(t.es) + ' mm, unteres Abmaß ' + mmS(t.ei) + ' mm.' + rechenweg(t)
        };
    },
    function () {
        const t = freeTol(['pp', 'pm', 'mm']);
        return {
            type: 'num',
            q: 'Andersherum: Ein Maß hat das Nennmaß <strong>' + t.n + ' mm</strong>, das Höchstmaß <strong>' + mm(t.Go) +
               ' mm</strong> und das Mindestmaß <strong>' + mm(t.Gu) + ' mm</strong>. Wie groß sind die Abmaße?',
            note: 'Abmaße mit Vorzeichen eingeben, z. B. −0,1.',
            fields: [
                { label: 'oberes Abmaß', unit: 'mm', ans: t.es, errors: [{ v: -t.es, msg: 'Prüfe das Vorzeichen. Liegt das Höchstmaß über oder unter dem Nennmaß?' }] },
                { label: 'unteres Abmaß', unit: 'mm', ans: t.ei, errors: [{ v: -t.ei, msg: 'Prüfe das Vorzeichen. Liegt das Mindestmaß über oder unter dem Nennmaß?' }] }
            ],
            hint: 'Oberes Abmaß = Höchstmaß − Nennmaß. Unteres Abmaß = Mindestmaß − Nennmaß.',
            explanation: 'Oberes Abmaß = ' + mm(t.Go) + ' − ' + t.n + ' = <strong>' + mmS(t.es) + ' mm</strong>. Unteres Abmaß = ' +
                         mm(t.Gu) + ' − ' + t.n + ' = <strong>' + mmS(t.ei) + ' mm</strong>. Das Maß heißt also ' + t.txt + '.'
        };
    },
    {
        type: 'mc',
        q: 'Maß 20 ±0,1. Wie groß ist die Toleranz?',
        options: ['0,1 mm', '0,2 mm', '0 mm', '20,1 mm'],
        correct: 1,
        hint: 'Die Toleranz ist der ganze Bereich von unten bis oben.',
        explanation: '20,1 mm − 19,9 mm = 0,2 mm. Oder: 0,1 − (−0,1) = 0,2 mm.'
    }
],
// ---------------------------------------------------------------- Modul 3
3: [
    {
        type: 'mc',
        q: 'In der Zeichnung steht ein Maß ohne Toleranzangabe. Was gilt dafür?',
        options: ['Das Maß darf beliebig abweichen.', 'Das Maß muss ganz genau stimmen.',
                  'Es gilt die Allgemeintoleranz, die im Schriftfeld steht.', 'Es gilt immer ±0,1 mm.'],
        correct: 2,
        hint: 'Solche Maße heißen Freimaße. Schau ins Schriftfeld.',
        explanation: 'Für Freimaße gilt die Allgemeintoleranz nach ISO 2768. Die Klasse steht im Schriftfeld, z. B. ISO 2768-m.'
    },
    {
        type: 'match',
        q: 'Was bedeuten die Kurzzeichen der Toleranzklassen?',
        options: ['fein', 'mittel', 'grob', 'sehr grob'],
        items: [{ left: 'f', answer: 'fein' }, { left: 'm', answer: 'mittel' }, { left: 'c', answer: 'grob' }, { left: 'v', answer: 'sehr grob' }],
        hint: 'f und m sind leicht. c kommt vom englischen „coarse“ (grob), v von „very coarse“.',
        explanation: 'f = fein, m = mittel, c = grob, v = sehr grob.'
    },
    function () {
        const all = [
            { left: 'Ø40', answer: L }, { left: '120', answer: L }, { left: 'Ø6', answer: L },
            { left: 'R4', answer: K }, { left: 'Fase 1×45°', answer: K }, { left: 'R10', answer: K },
            { left: '30°', answer: 'Winkelmaß' }, { left: '45°', answer: 'Winkelmaß' }
        ];
        const items = shuffle([pickN(all.filter(x => x.answer === L), 2), pickN(all.filter(x => x.answer === K), 2),
                               pickN(all.filter(x => x.answer === 'Winkelmaß'), 1)].flat());
        return {
            type: 'match', q: 'In welchem Teil der Tabelle liest du ab?', options: [L, K, 'Winkelmaß'], items,
            hint: 'Durchmesser zählen zu den Längenmaßen. Rundungen (R) und Fasen sind gebrochene Kanten.',
            explanation: 'Längen und Durchmesser: Längenmaße. Rundungen und Fasen: gebrochene Kanten. Gradangaben: Winkelmaße.'
        };
    },
    function () { return allgTask(ALLG_NORMAL); },
    function () { return allgTask(ALLG_KNIFFLIG); }
],
// ---------------------------------------------------------------- Modul 4
4: [
    function () {
        const t = freeTol(['sym', 'pp', 'pm', 'mm']);
        const step = 10;
        const kinds = shuffle(['in', 'gross', 'klein', rnd(['Go', 'Gu'])]).slice(0, 3);
        const ist = kinds.map(k => {
            if (k === 'in') return { v: t.Gu + step * rint(1, Math.max(1, t.T / step - 1)), r: 'in Ordnung' };
            if (k === 'gross') return { v: t.Go + step * rint(1, 5), r: 'zu groß' };
            if (k === 'klein') return { v: t.Gu - step * rint(1, 5), r: 'zu klein' };
            return { v: k === 'Go' ? t.Go : t.Gu, r: 'in Ordnung', grenz: true };
        });
        const fields = [
            { label: 'Höchstmaß', unit: 'mm', ans: t.Go },
            { label: 'Mindestmaß', unit: 'mm', ans: t.Gu }
        ];
        ist.forEach(x => fields.push({
            label: 'Istmaß ' + mm(x.v, 2) + ' mm', kind: 'select', options: ['in Ordnung', 'zu groß', 'zu klein'], ans: x.r,
            errors: x.grenz ? [{ v: 'zu groß', msg: 'Genau auf dem Grenzmaß ist noch in Ordnung.' }, { v: 'zu klein', msg: 'Genau auf dem Grenzmaß ist noch in Ordnung.' }] : []
        }));
        return {
            type: 'num',
            q: 'Maß <strong>' + t.txt + '</strong>. Berechne zuerst die Grenzmaße. Prüfe dann die drei gemessenen Istmaße.',
            note: 'Zahlen eintippen, bei den Istmaßen auswählen.',
            fields,
            hint: 'Ein Maß ist in Ordnung, wenn gilt: Mindestmaß ≤ Istmaß ≤ Höchstmaß.',
            explanation: 'Grenzmaße: ' + mm(t.Gu) + ' mm bis ' + mm(t.Go) + ' mm.<br>' +
                         ist.map(x => mm(x.v, 2) + ' mm → ' + x.r).join('<br>')
        };
    },
    {
        type: 'match',
        q: 'Ein Maß passt nicht. Kann man das Teil nacharbeiten, oder ist es Ausschuss?',
        options: ['nacharbeiten', 'Ausschuss'],
        items: [
            { left: 'Welle zu dick', answer: 'nacharbeiten' }, { left: 'Welle zu dünn', answer: 'Ausschuss' },
            { left: 'Bohrung zu klein', answer: 'nacharbeiten' }, { left: 'Bohrung zu groß', answer: 'Ausschuss' }
        ],
        hint: 'Frage dich jedes Mal: Kann man noch Material wegnehmen?',
        explanation: 'Wo noch Material weg kann (Welle zu dick, Bohrung zu klein), wird nachgearbeitet. Material hinzufügen geht nicht. Dann ist das Teil Ausschuss.'
    },
    function () {
        const bohrung = Math.random() < 0.5;
        const N = rnd([6, 10, 16, 20, 25, 30, 40, 50]) * 1000;
        const T = rnd([9, 11, 13, 16, 18, 21, 25]);
        const o = rint(-25, 30), u = o - T;
        const Go = N + o, Gu = N + u;
        const gross = Math.random() < 0.5;
        const d = rint(1, 9);
        const ist = gross ? Go + d : Gu - d;
        const tun = (bohrung ? !gross : gross) ? 'nacharbeiten' : 'Ausschuss';
        return {
            type: 'num',
            q: 'Eine <strong>' + (bohrung ? 'Bohrung' : 'Welle') + '</strong> hat das Höchstmaß <strong>' + mm(Go, 3) +
               ' mm</strong> und das Mindestmaß <strong>' + mm(Gu, 3) + ' mm</strong>. Gemessen wurden <strong>' + mm(ist, 3) + ' mm</strong>.',
            fields: [
                { label: 'Das Istmaß ist ...', kind: 'select', options: ['in Ordnung', 'zu groß', 'zu klein'], ans: gross ? 'zu groß' : 'zu klein' },
                { label: 'Um wie viel?', unit: 'mm', ans: d },
                { label: 'Was tun?', kind: 'select', options: ['nacharbeiten', 'Ausschuss'], ans: tun }
            ],
            hint: 'Vergleiche das Istmaß mit dem Grenzmaß, das am nächsten liegt. Rechne den Unterschied aus.',
            explanation: mm(ist, 3) + ' mm liegt ' + (gross ? 'über dem Höchstmaß' : 'unter dem Mindestmaß') + '. Unterschied: <strong>' +
                         mm(d, 3) + ' mm</strong>. ' + (bohrung ? 'Bohrung ' : 'Welle ') + (gross ? 'zu groß' : 'zu klein') + ' → <strong>' + tun + '</strong>.'
        };
    },
    {
        type: 'mc',
        q: 'Mindestmaß 29,8 mm, Höchstmaß 30,2 mm. Das Istmaß ist genau 29,80 mm. Ist das Maß in Ordnung?',
        options: ['Nein, es ist zu klein.', 'Ja, das Mindestmaß ist noch erlaubt.', 'Nein, Grenzmaße sind verboten.', 'Das kann man nicht sagen.'],
        correct: 1,
        hint: 'In der Prüfregel steht „kleiner oder gleich“ (≤).',
        explanation: 'Das Mindestmaß ist das kleinste erlaubte Maß. Ein Istmaß genau auf dem Grenzmaß ist in Ordnung.'
    }
],
// ---------------------------------------------------------------- Modul 5
5: [
    {
        type: 'match',
        q: 'Am Beispiel <strong>Ø30 h6</strong>: Was legt welcher Teil fest?',
        options: ['Größe des Bauteils (Nennmaß)', 'Lage des Toleranzfeldes (Grundabmaß)', 'Größe der Toleranz (Toleranzgrad)'],
        items: [
            { left: '30', answer: 'Größe des Bauteils (Nennmaß)' },
            { left: 'h', answer: 'Lage des Toleranzfeldes (Grundabmaß)' },
            { left: '6', answer: 'Größe der Toleranz (Toleranzgrad)' }
        ],
        hint: 'Der Buchstabe sagt „wo“, die Zahl dahinter sagt „wie viel“.',
        explanation: '30 = Nennmaß, h = Grundabmaß (Lage), 6 = Toleranzgrad (Größe der Toleranz).'
    },
    function () {
        const B = ['H7', 'G7', 'F8', 'K6', 'M6', 'N7', 'H8', 'JS7', 'P7'];
        const W = ['h6', 'g6', 'f7', 'k6', 'm6', 'js6', 'h9', 'p6', 'r6'];
        const d = () => rnd([6, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80]);
        const nb = rint(2, 3);
        const items = shuffle([
            ...pickN(B, nb).map(x => ({ left: 'Ø' + d() + ' ' + x, answer: 'Bohrung' })),
            ...pickN(W, 5 - nb).map(x => ({ left: 'Ø' + d() + ' ' + x, answer: 'Welle' }))
        ]);
        return {
            type: 'match', q: 'Bohrung oder Welle?', options: ['Bohrung', 'Welle'], items,
            hint: 'Achte nur auf den Buchstaben: groß oder klein?',
            explanation: 'Großbuchstaben (H, G, K ...) stehen für Bohrungen. Kleinbuchstaben (h, g, k ...) für Wellen.'
        };
    },
    function () {
        const a = rint(2, 60), b = rint(100, 160), c = rint(5, 99);
        return {
            type: 'num',
            q: 'Rechne um. Denk daran: <strong>1 µm = 0,001 mm</strong>.',
            fields: [
                { label: a + ' µm =', unit: 'mm', ans: a, errors: [{ v: a * 10, msg: 'Eine Null zu wenig: 1 µm = 0,001 mm.' }, { v: Math.round(a / 10), msg: 'Eine Null zu viel.' }] },
                { label: b + ' µm =', unit: 'mm', ans: b, errors: [{ v: b * 10, msg: 'Eine Null zu wenig: 1 µm = 0,001 mm.' }] },
                { label: mm(c, 3) + ' mm =', unit: 'µm', ans: c }
            ],
            hint: 'Von µm zu mm: durch 1000 teilen, also das Komma um 3 Stellen nach links schieben.',
            explanation: a + ' µm = ' + mm(a, 3) + ' mm. ' + b + ' µm = ' + mm(b, 3) + ' mm. ' + mm(c, 3) + ' mm = ' + c + ' µm.'
        };
    },
    function () {
        const art = rnd(['grad', 'nenn', 'buchst']);
        const NS = [5, 8, 12, 25, 40, 60, 100];
        let A, B, corr, expl;
        if (art === 'grad') {
            const n = rnd(NS), L1 = rnd(['H', 'h', 'G', 'f']);
            const [g1, g2] = pickN([6, 7, 8, 9, 11], 2).sort((x, y) => x - y);
            A = 'Ø' + n + ' ' + L1 + g1; B = 'Ø' + n + ' ' + L1 + g2; corr = B;
            expl = 'Gleiches Nennmaß, aber ' + B + ' hat den größeren Toleranzgrad. Deshalb ist die Toleranz größer.';
        } else if (art === 'nenn') {
            const [n1, n2] = pickN(NS, 2).sort((x, y) => x - y);
            const tk = rnd(['H7', 'h6', 'g6', 'H8']);
            A = 'Ø' + n1 + ' ' + tk; B = 'Ø' + n2 + ' ' + tk; corr = B;
            expl = 'Gleiche Toleranzklasse, aber ' + B + ' hat das größere Nennmaß. Deshalb ist die Toleranz größer.';
        } else {
            const n = rnd(NS), g = rnd([6, 7, 8]);
            const [l1, l2] = pickN(['H', 'G', 'F', 'K'], 2);
            A = 'Ø' + n + ' ' + l1 + g; B = 'Ø' + n + ' ' + l2 + g; corr = 'beide gleich';
            expl = 'Gleiches Nennmaß und gleicher Toleranzgrad. Der Buchstabe ändert nur die Lage, nicht die Größe.';
        }
        const opts = shuffle([A, B]).concat(['beide gleich']);
        return {
            type: 'mc', q: 'Welches Maß hat die größere Toleranz? <strong>' + A + '</strong> oder <strong>' + B + '</strong>?',
            options: opts, correct: opts.indexOf(corr),
            hint: 'Vergleiche: Nennmaß, Buchstabe und Zahl. Was ist gleich, was ist anders?',
            explanation: expl
        };
    },
    function () {
        const bohr = Math.random() < 0.5;
        const n = rnd([10, 20, 25, 30, 40, 50, 60]);
        const g = rnd([6, 7, 8]);
        const opts = ['das Höchstmaß', 'das Mindestmaß', 'keines von beiden'];
        return {
            type: 'mc',
            q: '<strong>Ø' + n + ' ' + (bohr ? 'H' : 'h') + g + '</strong>: Welches Grenzmaß ist genau gleich dem Nennmaß ' + n + ' mm?',
            options: opts, correct: bohr ? 1 : 0,
            hint: 'Bei H und h ist das Grundabmaß 0. Bei der Bohrung H ist EI = 0, bei der Welle h ist es = 0.',
            explanation: bohr ? 'Bohrung H: EI = 0. Das Mindestmaß ist ' + n + ' mm, das Toleranzfeld liegt darüber.'
                              : 'Welle h: es = 0. Das Höchstmaß ist ' + n + ' mm, das Toleranzfeld liegt darunter.'
        };
    }
],
// ---------------------------------------------------------------- Modul 6
6: [
    {
        type: 'match',
        q: 'Welche Toleranzart hat welches Maß auf Tims Zeichnung?',
        options: ['frei gewählte Toleranz', 'Allgemeintoleranz', 'ISO-Toleranz'],
        items: TIM.map(x => ({
            left: x.m,
            answer: /[a-zA-Z]\d$/.test(x.m) ? 'ISO-Toleranz' : (x.m.indexOf('±') >= 0 ? 'frei gewählte Toleranz' : 'Allgemeintoleranz')
        })),
        hint: 'Buchstabe und Zahl = ISO-Toleranz. Abmaße direkt dahinter = frei gewählt. Gar keine Angabe = Allgemeintoleranz.',
        explanation: 'ISO-Toleranzen: Ø30 h6, Ø25 g6, Ø6 H7. Frei gewählt: 15 ±0,1. Alle anderen sind Freimaße mit Allgemeintoleranz ISO 2768-m.'
    },
    {
        type: 'order',
        q: 'In welcher Reihenfolge prüfst du ein Maß?',
        steps: [
            'Die Toleranzart des Maßes bestimmen.',
            'Die Abmaße ermitteln (aus der Zeichnung oder dem Tabellenbuch).',
            'Höchstmaß und Mindestmaß berechnen.',
            'Das Istmaß mit Höchst- und Mindestmaß vergleichen.',
            'Entscheiden: Ist das Maß in Ordnung?'
        ],
        hint: 'Bevor du rechnen kannst, musst du wissen, wo die Abmaße stehen. Die Entscheidung kommt ganz am Ende.',
        explanation: 'Toleranzart → Abmaße → Grenzmaße → Vergleich → Entscheidung.'
    },
    isoTask,
    {
        type: 'num', book: true,
        q: 'Jetzt Tims Welle: Bestimme Höchstmaß und Mindestmaß der drei ISO-Toleranzen mit deinem Tabellenbuch.',
        note: 'Alle Werte in mm mit drei Nachkommastellen, z. B. 29,987.',
        fields: [
            { label: 'Ø30 h6 Höchstmaß', unit: 'mm', ans: 30000 },
            { label: 'Ø30 h6 Mindestmaß', unit: 'mm', ans: 29987, errors: [{ v: 29979, msg: 'Das ist IT7. Bei h6 brauchst du IT6.' }] },
            { label: 'Ø25 g6 Höchstmaß', unit: 'mm', ans: 24993, errors: [{ v: 25007, msg: 'Prüfe das Vorzeichen: Bei g ist es negativ.' }] },
            { label: 'Ø25 g6 Mindestmaß', unit: 'mm', ans: 24980, errors: [{ v: 24994, msg: 'ei = es − IT. Beide Werte sind negativ.' }] },
            { label: 'Ø6 H7 Höchstmaß', unit: 'mm', ans: 6012, errors: [{ v: 6015, msg: 'Achtung: Ø6 gehört zum Bereich 3 ... 6, denn „bis“ heißt „bis einschließlich“.' }] },
            { label: 'Ø6 H7 Mindestmaß', unit: 'mm', ans: 6000 }
        ],
        hint: 'h6 und g6 sind Wellen (es steht im Tabellenbuch). H7 ist eine Bohrung (EI = 0).',
        explanation: 'Ø30 h6: es = 0, ei = −13 µm → 30,000 / 29,987 mm.<br>Ø25 g6: es = −7 µm, ei = −20 µm → 24,993 / 24,980 mm.<br>Ø6 H7: EI = 0, ES = +12 µm → 6,012 / 6,000 mm.'
    },
    {
        type: 'match', shuffle: false,
        q: 'Vergleiche Tims Istmaße mit den Grenzmaßen. Für die Freimaße gilt ISO 2768-m. Welche Maße sind in Ordnung?',
        options: ['in Ordnung', 'nicht in Ordnung'],
        items: TIM.map(x => ({ left: x.m + ' (Istmaß ' + mm(x.ist, x.ist % 10 ? 3 : 2) + ' mm)', answer: (x.ist >= x.Gu && x.ist <= x.Go) ? 'in Ordnung' : 'nicht in Ordnung' })),
        hint: 'Rechne für jedes Maß Höchst- und Mindestmaß aus. Für Ø40, 40 und 120 gilt ±0,3 mm, für 10 und die Fase ±0,2 mm.',
        explanation: '8 von 9 Maßen sind in Ordnung. Nur Ø25 g6 passt nicht: Istmaß 24,996 mm, Höchstmaß 24,993 mm.'
    },
    {
        type: 'num',
        q: 'Ø25 g6 ist nicht in Ordnung. Frau Keller fragt: „Müssen wir die Welle verschrotten?“',
        fields: [
            { label: 'Das Istmaß ist ...', kind: 'select', options: ['zu groß', 'zu klein'], ans: 'zu groß' },
            { label: 'Um wie viel?', unit: 'mm', ans: 3, errors: [{ v: 16, msg: 'Vergleiche mit dem Höchstmaß 24,993 mm, nicht mit dem Mindestmaß.' }] },
            { label: 'Was tun?', kind: 'select', options: ['nacharbeiten', 'verschrotten', 'so in die Montage geben'], ans: 'nacharbeiten',
              errors: [{ v: 'so in die Montage geben', msg: 'Auch 0,003 mm zu viel sind zu viel. Das Kugellager passt sonst nicht richtig.' }] }
        ],
        hint: 'Rechne Istmaß minus Höchstmaß. Und: Kann man von einer zu dicken Welle noch Material wegnehmen?',
        explanation: '24,996 − 24,993 = <strong>0,003 mm</strong> zu groß. Die Welle ist zu dick. Man kann sie nacharbeiten, z. B. schleifen.'
    },
    {
        type: 'mc',
        q: 'Warum bekommen nicht alle Maße der Welle eine enge ISO-Toleranz wie h6?',
        options: ['Weil enge Toleranzen teuer sind. Man toleriert nur so eng, wie es für die Funktion nötig ist.',
                  'Weil der Zeichner sonst zu viel schreiben müsste.',
                  'Weil ISO-Toleranzen nur für Bohrungen gelten.',
                  'Weil man enge Toleranzen nicht messen kann.'],
        correct: 0,
        hint: 'Denk an Maschinen, Messmittel und Arbeitszeit.',
        explanation: 'Enge Toleranzen brauchen genauere Maschinen, genauere Messmittel und mehr Zeit. Deshalb nur dort, wo es nötig ist, z. B. am Lagersitz.'
    }
]
};
