// =====================================================================
// Aufgaben für das Modul "Messen und Prüfen"
// Längen intern als ganze Zahlen in µm. Hilfsfunktionen aus engine.js (rnd, rint, pickN, mm, mmS).
// =====================================================================

// Lernnachweis mit Name, Ergebnis und Zeitstempel (Screenshot für die Lehrkraft)
const LERNNACHWEIS = { thema: 'Messen und Prüfen' };
// Module 1–5 sind Grundlagen, 6 und 7 Profi-Module
const BASIC_MODULES = [1, 2, 3, 4, 5];

const UNLOCK_TEXT = {
    6: 'Messwerte mit der Toleranz vergleichen: in Ordnung oder nicht?',
    7: 'Die Goldene Regel: Welches Messmittel ist genau genug?'
};

// ---------- Messschieber mit Nonius (Zufall) ----------
// v = Messwert in µm, teil = 10 (1/10-Nonius, 0,1 mm) oder 20 (1/20-Nonius, 0,05 mm)
function noniusSVG(v, teil) {
    const P = teil === 10 ? 36 : 22;                       // Pixel pro mm
    const d = teil === 10 ? 0.9 : 1.95;                    // Abstand der Noniusstriche in mm
    const nStr = teil;                                     // Anzahl Teilungen
    const vm = v / 1000;
    const a = Math.max(0, Math.floor(vm) - (teil === 10 ? 4 : 2));
    const span = teil === 10 ? 17 : 42;
    const X = x => 20 + (x - a) * P;
    const W = 40 + span * P;
    let s = '<svg viewBox="0 0 ' + W + ' 175" style="max-width:none; min-width:' + W + 'px" role="img" aria-label="Hauptskala und Nonius eines Messschiebers">';
    // Schiene mit Hauptskala
    s += '<rect x="0" y="12" width="' + W + '" height="68" fill="#cbd5e1"/>';
    for (let k = a; k <= a + span; k++) {
        const h = k % 10 === 0 ? 30 : (k % 5 === 0 ? 20 : 12);
        s += '<line x1="' + X(k) + '" y1="80" x2="' + X(k) + '" y2="' + (80 - h) + '" stroke="#0f172a" stroke-width="1.6"/>';
        if (k % 10 === 0) s += '<text x="' + X(k) + '" y="38" fill="#0f172a" font-size="18" font-weight="bold" text-anchor="middle" font-family="Segoe UI, Arial">' + (k / 10) + '</text>';
    }
    // Schieber mit Nonius
    const x0 = X(vm) - 1.5 * P, x1 = X(vm + nStr * d) + 1.5 * P;
    s += '<rect x="' + x0 + '" y="80" width="' + (x1 - x0) + '" height="72" fill="#94a3b8" stroke="#475569"/>';
    for (let i = 0; i <= nStr; i++) {
        const x = X(vm + i * d);
        const lang = teil === 10 ? (i % 5 === 0) : (i % 2 === 0);
        s += '<line x1="' + x + '" y1="80" x2="' + x + '" y2="' + (lang ? 104 : 94) + '" stroke="#0f172a" stroke-width="1.6"/>';
        const lab = teil === 10 ? (i % 5 === 0 ? String(i) : '') : (i % 2 === 0 ? String(i / 2) : '');
        if (lab) s += '<text x="' + x + '" y="124" fill="#0f172a" font-size="15" text-anchor="middle" font-family="Segoe UI, Arial">' + lab + '</text>';
    }
    s += '<text x="' + (x1 - 8) + '" y="145" fill="#1e293b" font-size="13" text-anchor="end" font-family="Segoe UI, Arial">' + (teil === 10 ? '1/10 mm' : '1/20 mm') + '</text>';
    s += '<text x="8" y="170" fill="#94a3b8" font-size="13" font-family="Segoe UI, Arial">Hauptskala oben (Zahlen = cm), Nonius unten</text>';
    return s + '</svg>';
}
function noniusTask(teil) {
    const v = teil === 10 ? rint(40, 1300) * 100 : rint(80, 2600) * 50;
    const voll = Math.floor(v / 1000);
    const rest = v - voll * 1000;
    const k = rest / (teil === 10 ? 100 : 50);             // Nummer des passenden Noniusstrichs
    return {
        type: 'num', newLabel: 'Neuer Messwert', svg: noniusSVG(v, teil),
        q: 'Lies den Messschieber ab (' + (teil === 10 ? '1/10-Nonius' : '1/20-Nonius') + ').',
        note: 'Schau genau hin: Nur ein Noniusstrich trifft exakt. Tipp: Mit Strg und + (am Handy mit zwei Fingern) vergrößern. Auf dem Handy kannst du die Skizze seitlich wischen.',
        fields: [
            { label: 'volle Millimeter (Nullstrich des Nonius)', unit: 'mm', ans: voll * 1000,
              errors: [{ v: (voll + 1) * 1000, msg: 'Nimm den Strich der Hauptskala links vom Nullstrich, nicht rechts davon.' }] },
            { label: 'Messwert', unit: 'mm', ans: v,
              errors: [{ v: voll * 1000 + k * 100, msg: 'Beim 1/20-Nonius ist jeder Strich nur 0,05 mm. Lies die Zahl am Nonius ab: 3 bedeutet 0,3 mm.' }] }
        ],
        hint: 'Volle mm: Wo steht der Nullstrich des Nonius auf der Hauptskala? Dann: Welcher Noniusstrich trifft genau einen Strich der Hauptskala?' +
              (teil === 20 ? ' Die Zahlen am Nonius sind Zehntel-mm, jeder Strich dazwischen 0,05 mm.' : ''),
        explanation: 'Der Nullstrich steht hinter <strong>' + voll + ' mm</strong>. ' +
            (rest === 0 ? 'Der Nullstrich trifft genau einen Strich: kein Rest. ' :
             'Der ' + k + '. Noniusstrich trifft einen Strich der Hauptskala: + ' + mm(rest, teil === 10 ? 1 : 2) + ' mm. ') +
            'Messwert: <strong>' + mm(v, teil === 10 ? 1 : 2) + ' mm</strong>.'
    };
}

// ---------- Messen und Toleranz (Zufall) ----------
function tolMass() {
    const k = rnd(['sym', 'sym', 'p0', 'm0']);
    const N = rnd([8, 12, 16, 20, 25, 30, 36, 40, 45, 56, 60, 80]) * 1000;
    const a = rnd([50, 100, 150, 200, 300]);
    let es, ei, txt;
    if (k === 'sym') { es = a; ei = -a; txt = (N / 1000) + ' ±' + mm(a); }
    else if (k === 'p0') { es = a; ei = 0; txt = (N / 1000) + ' +' + mm(a); }
    else { es = 0; ei = -a; txt = (N / 1000) + ' ' + mm(-a); }
    const Go = N + es, Gu = N + ei, T = es - ei;
    const lage = rnd(['in', 'in', 'drueber', 'drunter', 'grenze']);
    let I;
    if (lage === 'in') I = Gu + rint(1, T / 50 - 1) * 50;
    else if (lage === 'drueber') I = Go + rnd([50, 100, 150]);
    else if (lage === 'drunter') I = Gu - rnd([50, 100, 150]);
    else I = rnd([Go, Gu]);
    return { N, es, ei, txt, Go, Gu, T, I, ok: I >= Gu && I <= Go };
}

// ---------- Goldene Regel: Messmittel ----------
const MESSMITTEL = [
    { name: 'Stahlmaßstab (0,5 mm)', g: 500 },
    { name: 'Messschieber mit 1/10-Nonius (0,1 mm)', g: 100 },
    { name: 'Messschieber mit 1/20-Nonius (0,05 mm)', g: 50 },
    { name: 'Messschieber mit 1/50-Nonius (0,02 mm)', g: 20 },
    { name: 'Bügelmessschraube (0,01 mm)', g: 10 }
];

// =====================================================================
const TASKS = {
// ---------------------------------------------------------------- Modul 1
1: [
    {
        type: 'match', shuffle: false, svg: SVG_UEBERSICHT,
        q: 'Die Übersicht zeigt die Arten des Prüfens. Welcher Begriff gehört zu welcher Nummer?',
        options: ['Subjektives Prüfen', 'Objektives Prüfen', 'Lehren', 'Messen'],
        items: [
            { left: 'Nummer 1', answer: 'Subjektives Prüfen' },
            { left: 'Nummer 2', answer: 'Objektives Prüfen' },
            { left: 'Nummer 3', answer: 'Lehren' },
            { left: 'Nummer 4', answer: 'Messen' }
        ],
        hint: 'Mit den Sinnen = subjektiv. Mit Prüfmitteln = objektiv. Zahlenwert = Messen.',
        explanation: '1 Subjektives Prüfen (Sinne), 2 Objektives Prüfen (Prüfmittel), 3 Lehren (gut oder Ausschuss), 4 Messen (Messwert).'
    },
    {
        type: 'mc',
        q: 'Was bedeutet <strong>Prüfen</strong>?',
        options: ['Ein Werkstück nach Zeichnung herstellen.',
                  'Feststellen, ob ein Gegenstand die geforderten Merkmale hat.',
                  'Ein Werkstück immer mit dem Messschieber messen.',
                  'Fehler am Werkstück nacharbeiten.'],
        correct: 1,
        hint: 'Prüfen vergleicht das Werkstück mit den Vorgaben.',
        explanation: 'Prüfen heißt: feststellen, ob der Gegenstand die geforderten Merkmale hat, z. B. Maß, Form oder Oberfläche.'
    },
    function () {
        const all = [
            { left: 'Sichtprüfung einer Schweißnaht', answer: 'subjektiv' },
            { left: 'Mit dem Finger über eine Kante fühlen', answer: 'subjektiv' },
            { left: 'Auf ein ungewöhnliches Motorgeräusch hören', answer: 'subjektiv' },
            { left: 'Riechen, ob Kühlschmierstoff verdorben ist', answer: 'subjektiv' },
            { left: 'Durchmesser mit dem Messschieber messen', answer: 'objektiv' },
            { left: 'Bohrung mit einem Grenzlehrdorn prüfen', answer: 'objektiv' },
            { left: 'Radius mit einer Radienlehre prüfen', answer: 'objektiv' },
            { left: 'Länge mit dem Stahlmaßstab messen', answer: 'objektiv' }
        ];
        return {
            type: 'match', q: 'Subjektiv oder objektiv geprüft?', options: ['subjektiv', 'objektiv'], items: pickN(all, 5),
            hint: 'Nur die Sinne = subjektiv. Ein Prüfmittel (Messgerät oder Lehre) = objektiv.',
            explanation: 'Sehen, fühlen, hören, riechen: subjektiv. Das Ergebnis hängt vom Prüfer ab. Mit Messgerät oder Lehre: objektiv.'
        };
    },
    {
        type: 'match',
        q: 'Messen oder Lehren? Ordne zu.',
        options: ['Messen', 'Lehren'],
        items: [
            { left: 'Das Ergebnis ist ein Zahlenwert, z. B. 24,95 mm.', answer: 'Messen' },
            { left: 'Das Ergebnis ist „gut“ oder „Ausschuss“.', answer: 'Lehren' },
            { left: 'Man vergleicht mit einem Messgerät.', answer: 'Messen' },
            { left: 'Man vergleicht mit einer Lehre.', answer: 'Lehren' }
        ],
        hint: 'Beim Lehren bekommst du keine Zahl.',
        explanation: 'Messen liefert einen Messwert (Zahl). Lehren sagt nur, ob das Teil passt: gut oder Ausschuss.'
    }
],
// ---------------------------------------------------------------- Modul 2
2: [
    function () {
        const all = [
            { left: 'Radienlehre', answer: 'Formlehre' },
            { left: 'Haarwinkel', answer: 'Formlehre' },
            { left: 'Gewindelehre (Gewindekamm)', answer: 'Formlehre' },
            { left: 'Satz Parallelendmaße', answer: 'Maßlehre' },
            { left: 'Grenzrachenlehre', answer: 'Grenzlehre' },
            { left: 'Grenzlehrdorn', answer: 'Grenzlehre' },
            { left: 'Stahlmaßstab', answer: 'Maßverkörperung' },
            { left: 'Messschieber', answer: 'anzeigendes Messgerät' },
            { left: 'Messuhr', answer: 'anzeigendes Messgerät' },
            { left: 'Bügelmessschraube', answer: 'anzeigendes Messgerät' }
        ];
        const pick = pickN(all, 6);
        return {
            type: 'match', newLabel: 'Neue Prüfmittel',
            q: 'Zu welcher Gruppe gehört das Prüfmittel?',
            options: ['Formlehre', 'Maßlehre', 'Grenzlehre', 'Maßverkörperung', 'anzeigendes Messgerät'], keepOptionOrder: true,
            items: pick,
            hint: 'Formlehren prüfen Formen (Winkel, Radius, Gewinde). Grenzlehren haben eine Gut- und eine Ausschussseite. Ein Messgerät mit Skala oder Anzeige zeigt einen Wert an.',
            explanation: pick.map(p => p.left + ': ' + p.answer).join('. ') + '.'
        };
    },
    {
        type: 'mc',
        q: 'Messschieber oder Schieblehre: Welche Bezeichnung ist richtig?',
        options: ['Schieblehre, weil man damit Lehren prüft.',
                  'Messschieber, weil man damit einen Zahlenwert misst. Eine Lehre liefert keinen Zahlenwert.',
                  'Beide sind gleich richtig.',
                  'Schieblehre, weil das Gerät einen Schieber hat.'],
        correct: 1,
        hint: 'Was ist das Ergebnis, wenn du mit dem Gerät arbeitest: eine Zahl oder nur gut/Ausschuss?',
        explanation: 'Mit dem Messschieber liest man einen Messwert ab. Also ist es ein Messgerät und keine Lehre. „Schieblehre“ sagt man oft, ist aber fachlich falsch.'
    },
    {
        type: 'match', shuffle: false,
        q: 'Du prüfst eine Welle mit der <strong>Grenzrachenlehre</strong>. Die Gutseite hat das Höchstmaß, die Ausschussseite das Mindestmaß. Was ist das Ergebnis?',
        options: ['gut', 'zu dick: nacharbeiten', 'zu dünn: Ausschuss'], keepOptionOrder: true,
        items: [
            { left: 'Gutseite geht drüber, Ausschussseite geht nicht drüber', answer: 'gut' },
            { left: 'Gutseite geht nicht drüber', answer: 'zu dick: nacharbeiten' },
            { left: 'Gutseite und Ausschussseite gehen drüber', answer: 'zu dünn: Ausschuss' }
        ],
        hint: 'Geht sogar die Ausschussseite (Mindestmaß) drüber, ist die Welle kleiner als das Mindestmaß.',
        explanation: 'Gut: Die Gutseite geht drüber, die Ausschussseite nicht. Geht die Gutseite nicht drüber, ist die Welle zu dick. Geht auch die Ausschussseite drüber, ist sie zu dünn.'
    },
    function () {
        const all = [
            { left: 'Formlehren prüft man nach dem Lichtspaltverfahren.', answer: 'richtig' },
            { left: 'Eine Grenzlehre zeigt das genaue Istmaß an.', answer: 'falsch' },
            { left: 'Parallelendmaße sind Maßverkörperungen. Man kann sie zu einem Maß zusammensetzen.', answer: 'richtig' },
            { left: 'Ein Stahlmaßstab ist ein anzeigendes Messgerät.', answer: 'falsch' },
            { left: 'Mit Grenzlehren prüft man schnell viele gleiche Teile.', answer: 'richtig' },
            { left: 'Eine Messuhr ist eine Formlehre.', answer: 'falsch' },
            { left: 'Mit dem Haarwinkel prüft man, ob ein Winkel stimmt.', answer: 'richtig' }
        ];
        return {
            type: 'match', q: 'Richtig oder falsch?', options: ['richtig', 'falsch'], items: pickN(all, 5),
            hint: 'Lehren liefern keine Zahl. Maßverkörperungen haben feste Striche oder feste Maße, aber keine bewegliche Anzeige.',
            explanation: 'Grenzlehren sagen nur gut oder Ausschuss. Maßverkörperungen (Maßstab, Endmaße) verkörpern ein Maß. Messuhr und Messschieber zeigen einen Wert an.'
        };
    }
],
// ---------------------------------------------------------------- Modul 3
3: [
    {
        type: 'match', shuffle: false, svg: SVG_MESSSCHIEBER,
        q: 'Benenne die Teile des Messschiebers.',
        options: ['Messschenkel für Außenmessung', 'Messschneiden für Innenmessung', 'Hauptskala', 'Nonius', 'Feststellschraube', 'Tiefenmessstange'],
        items: [
            { left: 'Nummer 1', answer: 'Messschenkel für Außenmessung' },
            { left: 'Nummer 2', answer: 'Messschneiden für Innenmessung' },
            { left: 'Nummer 3', answer: 'Hauptskala' },
            { left: 'Nummer 4', answer: 'Nonius' },
            { left: 'Nummer 5', answer: 'Feststellschraube' },
            { left: 'Nummer 6', answer: 'Tiefenmessstange' }
        ],
        hint: 'Die großen Schenkel unten fassen ein Werkstück von außen. Die kleinen Schneiden oben gehen in eine Bohrung.',
        explanation: '1 Messschenkel (außen), 2 Messschneiden (innen), 3 Hauptskala auf der Schiene, 4 Nonius auf dem Schieber, 5 Feststellschraube, 6 Tiefenmessstange.'
    },
    {
        type: 'order',
        q: 'Bringe die Schritte beim Messen eines Außendurchmessers in die richtige Reihenfolge.',
        steps: [
            'Messflächen und Werkstück sauber machen.',
            'Schieber öffnen und das Werkstück zwischen die unteren Messschenkel bringen.',
            'Den beweglichen Messschenkel mit gleichmäßiger, leichter Kraft an das Werkstück schieben.',
            'Den Schieber mit der Feststellschraube festklemmen.',
            'Volle Millimeter am Nullstrich des Nonius ablesen.',
            'Mit dem Nonius die Nachkommastellen ablesen.'
        ],
        hint: 'Erst sauber machen, dann anlegen, dann festklemmen, dann ablesen.',
        explanation: 'Sauber machen → anlegen → leicht andrücken → festklemmen → volle mm ablesen → Nonius ablesen.'
    },
    {
        type: 'match',
        q: 'Welchen Teil des Messschiebers nimmst du für die Messaufgabe?',
        options: ['Messschenkel für Außenmessung', 'Messschneiden für Innenmessung', 'Tiefenmessstange'],
        items: [
            { left: 'Durchmesser einer Welle', answer: 'Messschenkel für Außenmessung' },
            { left: 'Durchmesser einer Bohrung', answer: 'Messschneiden für Innenmessung' },
            { left: 'Tiefe einer Sacklochbohrung', answer: 'Tiefenmessstange' },
            { left: 'Breite einer Nut', answer: 'Messschneiden für Innenmessung' },
            { left: 'Dicke einer Platte', answer: 'Messschenkel für Außenmessung' }
        ],
        hint: 'Außen: unten die großen Schenkel. Innen: oben die Schneiden. Tiefe: die Stange am Ende.',
        explanation: 'Außenmaße (Welle, Platte): Messschenkel. Innenmaße (Bohrung, Nut): Messschneiden. Tiefen: Tiefenmessstange.'
    },
    function () { return noniusTask(10); }
],
// ---------------------------------------------------------------- Modul 4
4: [
    function () { return noniusTask(20); },
    function () { return noniusTask(20); },
    {
        type: 'match',
        q: 'Wie genau kann man mit dem Nonius ablesen?',
        options: ['0,1 mm', '0,05 mm', '0,02 mm', '1 mm'],
        items: [
            { left: '1/10-Nonius', answer: '0,1 mm' },
            { left: '1/20-Nonius', answer: '0,05 mm' },
            { left: '1/50-Nonius', answer: '0,02 mm' }
        ],
        hint: 'Teile 1 mm durch die Zahl unter dem Bruchstrich.',
        explanation: '1/10 mm = 0,1 mm. 1/20 mm = 0,05 mm. 1/50 mm = 0,02 mm.'
    },
    function () {
        const voll = rint(10, 90), k = rint(1, 19);
        const v = voll * 1000 + k * 50;
        const zahl = j => (j % 2 === 0 ? ' (Zahl ' + (j / 2) + ' am Nonius)' : '');
        const richtig = 'der ' + k + '. Strich' + zahl(k);
        const falsch = [k * 2, Math.round(k / 2), k + 1, k - 1].filter(j => j >= 1 && j <= 20 && j !== k)
            .map(j => 'der ' + j + '. Strich' + zahl(j)).filter((o, i, a) => a.indexOf(o) === i).slice(0, 3);
        const opts = shuffle([richtig].concat(falsch));
        return {
            type: 'mc', newLabel: 'Neue Aufgabe',
            q: 'Ein Messschieber mit 1/20-Nonius zeigt <strong>' + mm(v, 2) + ' mm</strong>. Welcher Noniusstrich trifft dann einen Strich der Hauptskala?',
            options: opts, correct: opts.indexOf(richtig),
            hint: 'Beim 1/20-Nonius ist jeder Strich 0,05 mm. Wie oft passt 0,05 mm in den Rest hinter dem Komma?',
            explanation: 'Rest: ' + mm(k * 50, 2) + ' mm. ' + mm(k * 50, 2) + ' : 0,05 = ' + k + '. Also trifft der ' + k + '. Strich.'
        };
    }
],
// ---------------------------------------------------------------- Modul 5
5: [
    function () {
        const all = [
            { left: 'Das Werkstück ist noch warm von der Bearbeitung.', answer: 'systematisch' },
            { left: 'Die Messflächen des Messschiebers sind abgenutzt.', answer: 'systematisch' },
            { left: 'Man drückt immer gleich zu fest.', answer: 'systematisch' },
            { left: 'Die Skala des Maßstabs ist ungenau.', answer: 'systematisch' },
            { left: 'Ein Span klebt am Werkstück.', answer: 'zufällig' },
            { left: 'Der Messschieber wird schief angesetzt (Kippfehler).', answer: 'zufällig' },
            { left: 'Man schaut schräg auf die Skala.', answer: 'zufällig' },
            { left: 'Man drückt mal fester, mal leichter.', answer: 'zufällig' },
            { left: 'Man misst einmal auf einem Grat, einmal daneben.', answer: 'zufällig' }
        ];
        return {
            type: 'match', newLabel: 'Neue Beispiele', q: 'Systematische oder zufällige Messabweichung?', options: ['systematisch', 'zufällig'], items: pickN(all, 6),
            hint: 'Systematisch: immer gleich, in dieselbe Richtung. Zufällig: mal so, mal so.',
            explanation: 'Temperatur, abgenutzte Messflächen, immer gleich falsche Messkraft: systematisch. Schmutz, Kippen, schräger Blick, wechselnde Kraft: zufällig.'
        };
    },
    {
        type: 'mc',
        q: 'Du misst eine Welle aus Stahl direkt nach dem Drehen. Sie ist noch <strong>warm</strong>. Der Messschieber hat 20 °C. Was passiert?',
        options: ['Der Messwert ist zu klein, weil die Welle geschrumpft ist.',
                  'Der Messwert ist zu groß, weil die warme Welle sich ausgedehnt hat.',
                  'Die Temperatur hat keinen Einfluss.',
                  'Der Messschieber zeigt gar nichts an.'],
        correct: 1,
        hint: 'Metall dehnt sich bei Wärme aus.',
        explanation: 'Warmer Stahl ist größer. Nach dem Abkühlen ist die Welle kleiner als gemessen. Darum misst man bei der Bezugstemperatur 20 °C.'
    },
    {
        type: 'mc', svg: SVG_PARALLAXE,
        q: 'Was ist ein <strong>Parallaxenfehler</strong>?',
        options: ['Ein Fehler, weil das Messgerät warm ist.',
                  'Ein Ablesefehler, weil man schräg auf die Skala schaut.',
                  'Ein Fehler, weil die Messflächen schmutzig sind.',
                  'Ein Fehler, weil man den Messschieber schief ansetzt.'],
        correct: 1,
        hint: 'Schau dir die Skizze an: Woher schaut das Auge?',
        explanation: 'Schaut man schräg auf eine Skala, liest man einen falschen Strich ab. Darum immer senkrecht auf die Skala schauen.'
    },
    {
        type: 'match',
        q: 'Was hilft gegen den Fehler?',
        options: ['senkrecht auf die Skala schauen', 'Werkstück abkühlen lassen', 'Werkstück und Messflächen säubern, entgraten', 'Messschieber gerade ansetzen, Schenkel weit aufs Werkstück', 'mit gleichmäßiger, leichter Kraft messen'],
        items: [
            { left: 'Parallaxenfehler', answer: 'senkrecht auf die Skala schauen' },
            { left: 'Werkstück zu warm', answer: 'Werkstück abkühlen lassen' },
            { left: 'Späne und Grat', answer: 'Werkstück und Messflächen säubern, entgraten' },
            { left: 'Kippfehler', answer: 'Messschieber gerade ansetzen, Schenkel weit aufs Werkstück' },
            { left: 'Messkraft schwankt', answer: 'mit gleichmäßiger, leichter Kraft messen' }
        ],
        hint: 'Überlege bei jedem Fehler, woher er kommt.',
        explanation: 'Gegen fast jeden Messfehler hilft sorgfältiges Arbeiten: sauber, gerade, senkrecht ablesen, gleichmäßige Kraft, 20 °C.'
    }
],
// ---------------------------------------------------------------- Modul 6
6: [
    {
        type: 'match', shuffle: false,
        q: 'Du hast ein Bauteil mit dem Messschieber gemessen. Liegen die Istmaße in der Toleranz?',
        options: ['i.O.', 'n.i.O.'],
        items: [
            { left: '56 ±0,2 &nbsp;→&nbsp; Istmaß 55,75', answer: 'n.i.O.' },
            { left: '30 ±0,2 &nbsp;→&nbsp; Istmaß 31,1', answer: 'n.i.O.' },
            { left: '4 +0,1 &nbsp;→&nbsp; Istmaß 4,0', answer: 'i.O.' },
            { left: '16 ±0,1 &nbsp;→&nbsp; Istmaß 15,9', answer: 'i.O.' },
            { left: '36 ±0,1 &nbsp;→&nbsp; Istmaß 36,0', answer: 'i.O.' }
        ].map(x => ({ left: x.left.replace(/&nbsp;/g, ' '), answer: x.answer })),
        hint: 'Rechne Höchstmaß und Mindestmaß aus. Genau auf dem Grenzmaß ist auch in Ordnung.',
        explanation: '56 ±0,2: 55,8 … 56,2, Istmaß 55,75 zu klein. 30 ±0,2: 29,8 … 30,2, 31,1 zu groß. 4 +0,1: 4,0 … 4,1, 4,0 ist genau das Mindestmaß. 16 ±0,1: 15,9 … 16,1, genau das Mindestmaß. 36 ±0,1: in Ordnung.'
    },
    function () {
        const t = tolMass();
        return {
            type: 'num', newLabel: 'Neues Maß',
            q: 'Maß in der Zeichnung: <strong>' + t.txt + '</strong>. Du misst <strong>' + mm(t.I, 2) + ' mm</strong>. Berechne die Grenzmaße und entscheide.',
            fields: [
                { label: 'Höchstmaß G<sub>o</sub>', unit: 'mm', ans: t.Go, errors: [{ v: t.N - t.es, msg: 'Prüfe das Vorzeichen: Nennmaß + oberes Abmaß.' }] },
                { label: 'Mindestmaß G<sub>u</sub>', unit: 'mm', ans: t.Gu, errors: [{ v: t.N - t.ei, msg: 'Prüfe das Vorzeichen: Ein Minus macht das Maß kleiner.' }] },
                { label: 'Toleranz T', unit: 'mm', ans: t.T, positive: true },
                { label: 'Ergebnis', kind: 'select', options: ['i.O.', 'n.i.O.'], ans: t.ok ? 'i.O.' : 'n.i.O.' }
            ],
            hint: 'Höchstmaß = Nennmaß + oberes Abmaß. Mindestmaß = Nennmaß + unteres Abmaß. Steht nur ein Abmaß da, ist das andere 0.',
            explanation: 'G<sub>o</sub> = ' + mm(t.Go) + ' mm, G<sub>u</sub> = ' + mm(t.Gu) + ' mm, T = ' + mm(t.T) + ' mm. Istmaß ' + mm(t.I, 2) + ' mm → <strong>' +
                         (t.ok ? 'i.O.' : 'n.i.O. (' + (t.I > t.Go ? 'zu groß' : 'zu klein') + ')') + '</strong>.'
        };
    },
    {
        type: 'mc',
        q: 'Das untere Abmaß ist immer negativ. Stimmt das?',
        options: ['Ja, das untere Abmaß hat immer ein Minus.',
                  'Nein. Es kann auch 0 oder positiv sein, z. B. bei 25 +0,3/+0,1.',
                  'Ja, sonst wäre es kein Abmaß.',
                  'Nein, es ist immer 0.'],
        correct: 1,
        hint: 'Denk an ein Maß, bei dem beide Abmaße ein Plus haben.',
        explanation: 'Bei 25 +0,3/+0,1 ist das untere Abmaß +0,1. Mindestmaß 25,1 mm. Auch das Mindestmaß kann also über dem Nennmaß liegen.'
    },
    {
        type: 'match',
        q: 'Abmaß oder Grenzmaß?',
        options: ['Abmaß', 'Grenzmaß'],
        items: [
            { left: '+0,2 mm (bei 30 ±0,2)', answer: 'Abmaß' },
            { left: '30,2 mm (bei 30 ±0,2)', answer: 'Grenzmaß' },
            { left: 'Höchstmaß', answer: 'Grenzmaß' },
            { left: 'Abweichung vom Nennmaß', answer: 'Abmaß' }
        ],
        hint: 'Ein Abmaß ist die Abweichung vom Nennmaß. Ein Grenzmaß ist ein ganzes Maß.',
        explanation: 'Abmaße (z. B. +0,2) sagen, wie weit man abweichen darf. Grenzmaße (Höchstmaß, Mindestmaß, z. B. 30,2 mm) sind die erlaubten Grenzen selbst.'
    }
],
// ---------------------------------------------------------------- Modul 7
7: [
    {
        type: 'mc',
        q: 'Was sagt die <strong>Goldene Regel der Messtechnik</strong>?',
        options: ['Man misst immer mit dem genauesten Messgerät.',
                  'Die Messgenauigkeit soll höchstens 1/10 der Toleranz sein, im äußersten Fall 1/5.',
                  'Die Messgenauigkeit soll so groß sein wie die Toleranz.',
                  'Man misst jedes Maß zehnmal.'],
        correct: 1,
        hint: 'Das Messgerät muss deutlich genauer sein als die Toleranz.',
        explanation: 'Die Unsicherheit des Messgeräts soll höchstens 1/10 der Toleranz sein. In der Fertigung reicht 1/5.'
    },
    function () {
        const T = rnd([50, 100, 200, 250, 400, 500, 600, 1000, 2600]);
        const a = T / 2;
        const N = rnd([20, 25, 35, 40, 50, 80, 120, 250]);
        const g5 = T / 5, g10 = T / 10;
        const best = MESSMITTEL.filter(m => m.g <= g5)[0];
        return {
            type: 'num', newLabel: 'Neues Maß',
            q: 'Das Maß <strong>' + N + ' ±' + mm(a) + '</strong> soll in der Fertigung gemessen werden. Berechne die Toleranz und die geforderte Messgenauigkeit. Wähle dann das <strong>einfachste</strong> Messmittel, das genau genug ist (1/5-Regel).',
            fields: [
                { label: 'Toleranz T', unit: 'mm', ans: T, positive: true, errors: [{ v: a, msg: 'Die Toleranz ist der ganze Bereich: oberes Abmaß − unteres Abmaß.' }] },
                { label: '1/10 der Toleranz', unit: 'mm', ans: g10 },
                { label: '1/5 der Toleranz', unit: 'mm', ans: g5 },
                { label: 'Messmittel', kind: 'select', options: MESSMITTEL.map(m => m.name), ans: best.name }
            ],
            hint: 'T = oberes Abmaß − unteres Abmaß. Das Messmittel darf höchstens 1/5 der Toleranz als Ablesegenauigkeit haben. Nimm das gröbste, das noch reicht.',
            explanation: 'T = ' + mm(T) + ' mm. 1/10 T = ' + mm(g10) + ' mm, 1/5 T = ' + mm(g5) + ' mm. Das einfachste Messmittel mit höchstens ' + mm(g5) + ' mm: <strong>' + best.name + '</strong>.'
        };
    },
    {
        type: 'num',
        q: 'Das Längenaußenmaß <strong>35 ±0,1</strong> soll in der Fertigung gemessen werden. Darf man einen Messschieber mit <strong>1/20-Nonius</strong> nehmen?',
        fields: [
            { label: 'Toleranz T', unit: 'mm', ans: 200 },
            { label: '1/5 der Toleranz', unit: 'mm', ans: 40 },
            { label: 'Ablesegenauigkeit 1/20-Nonius', unit: 'mm', ans: 50 },
            { label: 'Messschieber 1/20 erlaubt?', kind: 'select', options: ['ja', 'nein'], ans: 'nein' }
        ],
        hint: 'Vergleiche 1/5 der Toleranz mit der Ablesegenauigkeit. Das Messgerät muss gleich genau oder genauer sein.',
        explanation: 'T = 0,2 mm. 1/5 T = 0,04 mm. Der 1/20-Nonius kann nur 0,05 mm. 0,05 mm ist gröber als 0,04 mm. Also: <strong>nein</strong>. Besser: 1/50-Nonius oder Bügelmessschraube.'
    },
    {
        type: 'mc',
        q: 'Für ein Maß findest du kein Messmittel, das die Goldene Regel erfüllt. Was nun?',
        options: ['Einfach trotzdem messen. Das passt schon.',
                  'Man muss mit einem Eignungsnachweis zeigen, dass das Messgerät für die Aufgabe geeignet ist.',
                  'Das Maß wird nicht geprüft.',
                  'Die Toleranz in der Zeichnung ändern.'],
        correct: 1,
        hint: 'Man muss belegen, dass die Messung trotzdem verlässlich ist.',
        explanation: 'Dann braucht man einen Eignungsnachweis, z. B. eine Messsystemanalyse. Sie zeigt, ob das Messgerät die Aufgabe trotzdem sicher erfüllt.'
    }
]
};
