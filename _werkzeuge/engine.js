// =====================================================================
// Aufgaben-Engine für die Lernmodule (Aufbau wie die C#-Vorlage)
// Aufgabentypen: mc (Auswahl), num (Zahlen eingeben, auch mit Auswahlfeldern; tol = Spielraum),
//                match (Zuordnen), order (Reihenfolge)
// Eine Aufgabe ist ein Objekt oder eine Funktion, die ein Objekt liefert.
// Funktionen erzeugen bei jedem Öffnen neue Zahlen ("Neue Zahlen"-Knopf).
// Längen werden intern als ganze Zahlen in µm gespeichert (keine Rundungsfehler).
// Der Fortschritt wird im Browser gespeichert (localStorage) und nach einem Neuladen
// wiederhergestellt. Eigener Speicherplatz pro Datei, also pro Thema und Variante.
// =====================================================================

// Grundlagen-Module: Standard 1–4. Ein Thema kann in tasks.js BASIC_MODULES setzen (z. B. [1, 2, 3, 4, 5]).
const BASIC = (typeof BASIC_MODULES !== 'undefined') ? BASIC_MODULES : [1, 2, 3, 4];
let completedModules = new Set();
let basicQuizPassed = false;
let current = {};
let openNum = null;      // gerade geöffnetes Modul (oder null = Übersicht)

// Lernnachweis (nur wenn ein Thema in tasks.js LERNNACHWEIS setzt, z. B. { thema: 'Toleranzen' }):
// Name, Ergebnis beim ersten Versuch und Zeitstempel. Alles bleibt nur im Browser, nichts wird verschickt.
const NACHWEIS = (typeof LERNNACHWEIS !== 'undefined') ? LERNNACHWEIS : null;
let studentName = '';
let startedAt = null;    // Zeitpunkt der Namenseingabe
let fails = {};          // fails[modul][aufgabe] = true, wenn einmal falsch beantwortet (bleibt auch bei "Neue Zahlen")
let stats = {};          // stats[modul] = { ok, total, at } beim ersten Abschluss
let answered = false;    // schon eine Aufgabe beantwortet? Dann ist der Name fest.

// ---------- Hilfsfunktionen ----------
function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function pickN(arr, n) { return shuffle(arr).slice(0, n); }

// µm -> "24,9" (mm). dec = Nachkommastellen, sonst so wenig wie nötig (mind. 1)
function mm(um, dec) {
    if (dec === undefined) {
        const a = Math.abs(um);
        dec = (a % 100 === 0) ? 1 : (a % 10 === 0) ? 2 : 3;
    }
    return (um < 0 ? '−' : '') + (Math.abs(um) / 1000).toFixed(dec).replace('.', ',');
}
// mit Vorzeichen: +0,2 / −0,1 / 0
function mmS(um, dec) { return um === 0 ? '0' : (um > 0 ? '+' : '') + mm(um, dec); }
// µm mit Vorzeichen: +15 / −7 / 0
function umS(v) { return v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v); }
function num(n) { return String(n).replace('.', ','); }

function parseNum(s) {
    s = (s || '').trim().replace(/\s+/g, '').replace(/(mm|µm|um)$/i, '')
        .replace(/[−–]/g, '-').replace('±', '').replace(',', '.');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
}

const TYPE_LABEL = {
    mc: '✅ Auswählen',
    num: '🔢 Rechnen',
    match: '🔗 Zuordnen',
    order: '↕️ Reihenfolge'
};
const TYPE_NOTE = {
    mc: 'Klicke die richtige Antwort an.',
    num: 'Tippe deine Ergebnisse ein. Komma oder Punkt ist egal.',
    match: 'Wähle bei jeder Zeile die passende Antwort aus.',
    order: 'Bringe die Schritte mit ▲ und ▼ in die richtige Reihenfolge.'
};

// ---------- Aufgabe vorbereiten ----------
function resolveTask(def) {
    const generated = (typeof def === 'function');
    const t = generated ? def() : JSON.parse(JSON.stringify(def));
    t.regen = generated;
    if (t.type === 'match') {
        const items = (t.shuffle === false) ? t.items : shuffle(t.items);
        // Auswahlliste mischen, damit ihre Reihenfolge nicht die Lösung verrät.
        // Nicht bei nur 2 Möglichkeiten (z. B. richtig/falsch) oder mit keepOptionOrder: true.
        let opts = t.options;
        if (t.keepOptionOrder !== true && opts.length > 2) {
            const sol = items.map(it => it.answer).join('|');
            let k = 0;
            do { opts = shuffle(t.options); k++; }
            while (k < 20 && opts.slice(0, items.length).join('|') === sol);
        }
        t.fields = items.map(it => ({ label: it.left, kind: 'select', options: opts, ans: it.answer, errors: it.errors }));
    }
    // typische Fehlerwerte, die zufällig gleich der Lösung sind, entfernen
    (t.fields || []).forEach(f => { if (f.errors) f.errors = f.errors.filter(e => e.v !== f.ans); });
    if (t.type === 'order') {
        let cur;
        do { cur = shuffle(t.steps.map((s, k) => k)); } while (cur.every((v, k) => v === k));
        t.cur = cur;
    }
    return t;
}

function qDiv(n, i) { return document.querySelector('.quiz-question[data-module="' + n + '"][data-question="' + i + '"]'); }

// ---------- Darstellung ----------
function renderTask(n, i) {
    const t = current[n][i];
    const id = n + '_' + i;
    let h = '<div class="quiz-question task-' + t.type + '" data-module="' + n + '" data-question="' + i + '">';
    h += '<div class="task-head"><span class="task-type">' + TYPE_LABEL[t.type] + '</span>' +
         (t.book ? '<span class="task-book">📘 Tabellenbuch</span>' : '') + '</div>';
    h += '<p>' + (i + 1) + '. ' + t.q + '</p>';
    if (t.svg) h += '<div class="sketch">' + t.svg + '</div>';
    h += '<div class="task-note">' + (t.note || TYPE_NOTE[t.type]) + '</div>';

    if (t.type === 'mc') {
        t.options.forEach((opt, j) => {
            h += '<div class="quiz-option" onclick="answerMC(' + n + ',' + i + ',' + j + ')">' +
                 '<input type="radio" name="q' + id + '" id="q' + id + '_' + j + '">' +
                 '<label for="q' + id + '_' + j + '">' + opt + '</label></div>';
        });
    } else if (t.type === 'order') {
        h += '<ol class="order-list">';
        t.cur.forEach((si, pos) => {
            h += '<li class="order-item"><span class="order-text">' + t.steps[si] + '</span>' +
                 '<span class="order-btns">' +
                 '<button type="button" onclick="moveStep(' + n + ',' + i + ',' + pos + ',-1)" aria-label="nach oben"' + (pos === 0 ? ' disabled' : '') + '>▲</button>' +
                 '<button type="button" onclick="moveStep(' + n + ',' + i + ',' + pos + ',1)" aria-label="nach unten"' + (pos === t.cur.length - 1 ? ' disabled' : '') + '>▼</button>' +
                 '</span></li>';
        });
        h += '</ol>';
    } else {
        h += '<div class="fields">';
        t.fields.forEach((f, k) => {
            const fid = 'in' + id + '_' + k;
            h += '<div class="field-row" id="row' + id + '_' + k + '">' +
                 '<label class="field-label" for="' + fid + '">' + f.label + '</label><div class="field-input">';
            if (f.kind === 'select') {
                h += '<select id="' + fid + '"><option value="">– bitte wählen –</option>' +
                     f.options.map(o => '<option>' + o + '</option>').join('') + '</select>';
            } else {
                if (f.prefix) h += '<span class="field-pre">' + f.prefix + '</span>';
                h += '<input type="text" inputmode="decimal" autocomplete="off" id="' + fid + '"' +
                     ' onkeydown="if(event.key===\'Enter\')checkTask(' + n + ',' + i + ')">';
                h += '<span class="field-unit">' + f.unit + '</span>';
            }
            h += '</div><div class="field-msg"></div></div>';
        });
        h += '</div>';
    }

    h += '<div class="task-buttons">';
    if (t.type !== 'mc') h += '<button type="button" class="btn-check" onclick="checkTask(' + n + ',' + i + ')">Prüfen</button>';
    if (t.regen) h += '<button type="button" class="btn-new" onclick="newTask(' + n + ',' + i + ')">🎲 ' + (t.newLabel || (t.type === 'num' ? 'Neue Zahlen' : 'Neue Aufgabe')) + '</button>';
    h += '</div>';
    h += '<div class="quiz-feedback" data-feedback="' + n + '-' + i + '"></div></div>';
    return h;
}

function setResult(n, i, ok, extra) {
    const t = current[n][i];
    const qd = qDiv(n, i);
    const fb = qd.querySelector('.quiz-feedback');
    fb.classList.add('show');
    fb.classList.toggle('correct', ok);
    fb.classList.toggle('wrong', !ok);
    qd.classList.toggle('correct', ok);
    qd.classList.toggle('wrong', !ok);
    fb.innerHTML = ok ? '✓ Richtig! ' + t.explanation
                      : '✗ Noch nicht ganz richtig. ' + (extra || '') + 'Hinweis: ' + t.hint;
    if (ok) qd.querySelectorAll('input[type=text], select').forEach(el => el.disabled = true);
}

// ---------- Antworten prüfen ----------
function noteAttempt(n, i, wrong) {
    if (restoring) return;
    answered = true;
    if (wrong) (fails[n] = fails[n] || [])[i] = true;
    if (NACHWEIS) updateNameBar();
}

function answerMC(n, i, j) {
    const t = current[n][i];
    const qd = qDiv(n, i);
    qd.querySelectorAll('input[type="radio"]').forEach((r, k) => { r.checked = (k === j); });
    t.picked = j;
    noteAttempt(n, i, j !== t.correct);
    setResult(n, i, j === t.correct);
    saveState();
}

function checkTask(n, i) {
    const t = current[n][i];
    const qd = qDiv(n, i);
    let ok = true, empty = false, wrongEntry = false;
    t.checked = true;

    if (t.type === 'order') {
        ok = t.cur.every((v, k) => v === k);
        noteAttempt(n, i, !ok);
        qd.querySelectorAll('.order-item').forEach((li, pos) => {
            li.classList.toggle('ok', t.cur[pos] === pos);
            li.classList.toggle('bad', t.cur[pos] !== pos);
        });
        setResult(n, i, ok);
        saveState();
        return;
    }

    t.fields.forEach((f, k) => {
        const row = document.getElementById('row' + n + '_' + i + '_' + k);
        const el = row.querySelector('input, select');
        const msgEl = row.querySelector('.field-msg');
        let good = false, msg = '';
        if (f.kind === 'select') {
            if (!el.value) { msg = 'Bitte wähle etwas aus.'; empty = true; }
            else {
                good = (el.value === f.ans);
                const e = !good && f.errors && f.errors.find(e => e.v === el.value);
                if (e) msg = e.msg;
            }
        } else {
            const v = parseNum(el.value);
            if (el.value.trim() === '') { msg = 'Bitte trage eine Zahl ein.'; empty = true; }
            else if (isNaN(v)) { msg = 'Das ist keine Zahl. Beispiel: 24,98'; }
            else {
                // scale: Stellen der Prüfung (Standard 1000 = drei Nachkommastellen; ans und tol in derselben Stufe)
                let x = (f.unit === 'µm') ? Math.round(v) : Math.round(v * (f.scale || 1000));
                if (f.prefix === '±') x = Math.abs(x);
                // tol: erlaubter Spielraum (gleiche Einheit wie ans), z. B. für Werte aus verschiedenen Tabellenbüchern
                good = f.tol ? Math.abs(x - f.ans) <= f.tol
                             : (x === f.ans) && (f.unit !== 'µm' || Math.abs(v - Math.round(v)) < 1e-9);
                if (!good) {
                    const e = f.errors && f.errors.find(e => e.v === x);
                    if (e) msg = e.msg;
                    else if (f.positive && x === -f.ans) msg = 'Die Toleranz ist immer positiv.';
                }
            }
        }
        row.classList.toggle('ok', good);
        row.classList.toggle('bad', !good);
        msgEl.textContent = msg;
        if (!good) ok = false;
        if (!good && el.value.trim() !== '') wrongEntry = true;
    });
    noteAttempt(n, i, wrongEntry);
    setResult(n, i, ok, empty ? 'Es fehlen noch Eingaben. ' : '');
    saveState();
}

function moveStep(n, i, pos, dir) {
    const t = current[n][i];
    const p2 = pos + dir;
    if (p2 < 0 || p2 >= t.cur.length) return;
    [t.cur[pos], t.cur[p2]] = [t.cur[p2], t.cur[pos]];
    t.checked = false;
    qDiv(n, i).outerHTML = renderTask(n, i);
    saveState();
}

function newTask(n, i) {
    current[n][i] = resolveTask(TASKS[n][i]);
    qDiv(n, i).outerHTML = renderTask(n, i);
    saveState();
}

// ---------- Module öffnen und abschließen ----------
function openModule(moduleNum) {
    if (NACHWEIS && !studentName) { askName(); return; }
    if (moduleNum > BASIC.length && !basicQuizPassed) {
        alert('🔒 Dieses Modul ist noch gesperrt. Schließe zuerst die Module 1 bis ' + BASIC.length + ' ab!');
        return;
    }
    current = {};
    current[moduleNum] = TASKS[moduleNum].map(resolveTask);
    showModule(moduleNum);
    window.scrollTo(0, 0);
    saveState();
}

function showModule(moduleNum) {
    openNum = moduleNum;
    document.getElementById('module-grid').style.display = 'none';
    const module = modules[moduleNum];

    let html = '<div class="module-content active">' +
               '<h2>' + module.title + '</h2>' + module.content +
               '<div class="quiz-section"><h3>📝 Verständnis-Check</h3>';
    for (let i = 0; i < current[moduleNum].length; i++) html += renderTask(moduleNum, i);
    html += '</div>' +
            '<button class="btn btn-back" onclick="backToOverview()">← Übersicht</button>' +
            '<button class="btn" onclick="completeModule(' + moduleNum + ')">Modul abschließen →</button>' +
            '</div>';
    document.getElementById('module-content-container').innerHTML = html;
}

function completeModule(moduleNum) {
    for (let i = 0; i < current[moduleNum].length; i++) {
        const qd = qDiv(moduleNum, i);
        if (!qd || !qd.classList.contains('correct')) {
            alert('Aufgabe ' + (i + 1) + ' ist noch nicht richtig gelöst. Löse zuerst alle Aufgaben. Dann kannst du das Modul abschließen.');
            qd.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
    }
    completedModules.add(moduleNum);
    if (!stats[moduleNum]) {
        const total = TASKS[moduleNum].length;
        const bad = (fails[moduleNum] || []).filter(Boolean).length;
        stats[moduleNum] = { ok: total - bad, total: total, at: Date.now() };
    }
    checkUnlocks();
    updateProgress();
    saveState();
    alert('🎉 Modul ' + moduleNum + ' geschafft!');
    backToOverview();
}

function backToOverview() {
    openNum = null;
    current = {};
    document.getElementById('module-grid').style.display = 'grid';
    document.getElementById('module-content-container').innerHTML = '';
    window.scrollTo(0, 0);
    saveState();
}

function checkUnlocks(silent) {
    if (BASIC.every(m => completedModules.has(m)) && !basicQuizPassed) {
        basicQuizPassed = true;
        const profi = Object.keys(modules).map(Number).filter(m => m > BASIC.length);
        if (!silent) alert('🔓 Super! Du hast die Grundlagen geschafft. Die Profi-Module ' +
                         (profi.length > 1 ? profi.slice(0, -1).join(', ') + ' und ' + profi[profi.length - 1] : profi.join('')) + ' sind jetzt frei!');
        profi.forEach(m => {
            const card = document.getElementById('card-' + m);
            card.classList.remove('locked');
            card.querySelector('.module-description').textContent = UNLOCK_TEXT[m];
        });
    }
}

function updateProgress() {
    const total = Object.keys(modules).length;
    const bar = document.getElementById('progress');
    bar.style.width = (completedModules.size / total * 100) + '%';
    bar.textContent = completedModules.size + ' von ' + total + ' Modulen abgeschlossen';
    completedModules.forEach(m => {
        const card = document.getElementById('card-' + m);
        if (card) card.classList.add('completed');
    });
    if (completedModules.size === total) document.getElementById('badge').classList.add('show');
}

// ---------- Fortschritt speichern und wiederherstellen ----------
// Alles bleibt nur im Browser dieses Geräts. Nichts wird verschickt.
// Der Schlüssel enthält den Pfad der Datei (Thema + Variante) und einen Fingerabdruck
// der Aufgaben. Ändern sich Module oder Aufgabenzahl, wird ein alter Stand ignoriert.
const STORE_KEY = 'lernmodule:' + location.pathname + ':' +
    Object.keys(TASKS).map(n => n + '.' + TASKS[n].length).join('-') + ':b' + BASIC.length;
let restoring = false;
let resetting = false;   // beim Zurücksetzen nichts mehr speichern

function storageGet() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; }
}
function storageSet(v) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); return true; } catch (e) { return false; }
}

// Eingaben aus den Feldern in die Aufgaben-Objekte übernehmen
function captureInputs() {
    if (openNum === null || !current[openNum]) return;
    current[openNum].forEach((t, i) => {
        if (!t.fields) return;
        t.vals = t.fields.map((f, k) => {
            const el = document.getElementById('in' + openNum + '_' + i + '_' + k);
            return el ? el.value : '';
        });
    });
}

function saveState() {
    if (restoring || resetting) return;
    captureInputs();
    storageSet({
        v: 1,
        done: Array.from(completedModules),
        open: openNum,
        tasks: openNum !== null ? current[openNum] : null,
        y: openNum !== null ? Math.round(window.scrollY) : 0,
        name: studentName, start: startedAt, fails: fails, stats: stats, answered: answered
    });
}

function restoreTask(n, i) {
    const t = current[n][i];
    const qd = qDiv(n, i);
    if (!qd) return;
    if (t.type === 'mc') {
        if (typeof t.picked === 'number') answerMC(n, i, t.picked);
        return;
    }
    if (t.vals) t.vals.forEach((val, k) => {
        const el = document.getElementById('in' + n + '_' + i + '_' + k);
        if (el) el.value = val;
    });
    if (t.checked) checkTask(n, i);
}

function restoreState() {
    const st = storageGet();
    if (!st || st.v !== 1) return false;
    restoring = true;
    try {
        if (typeof st.name === 'string') studentName = st.name;
        startedAt = st.start || null;
        fails = st.fails || {};
        stats = st.stats || {};
        answered = !!st.answered;
        (st.done || []).forEach(m => { if (modules[m]) completedModules.add(m); });
        checkUnlocks(true);
        updateProgress();
        const n = st.open;
        if (n !== null && modules[n] && Array.isArray(st.tasks) && st.tasks.length === TASKS[n].length &&
            (n <= BASIC.length || basicQuizPassed)) {
            current = {};
            current[n] = st.tasks;
            showModule(n);
            for (let i = 0; i < st.tasks.length; i++) restoreTask(n, i);
            window.scrollTo(0, st.y || 0);
        }
    } catch (e) {
        // Gespeicherter Stand passt nicht: neu anfangen
        completedModules = new Set();
        basicQuizPassed = false;
        current = {};
        backToOverviewSilent();
    }
    restoring = false;
    saveState();
    return completedModules.size > 0 || openNum !== null;
}

function backToOverviewSilent() {
    openNum = null;
    document.getElementById('module-grid').style.display = 'grid';
    document.getElementById('module-content-container').innerHTML = '';
}

function resetProgress() {
    if (!confirm('Willst du wirklich von vorne anfangen? Dein ganzer Fortschritt in diesem Lernmodul wird gelöscht' +
                 (NACHWEIS ? ', auch dein Name und dein Lernnachweis.' : '.'))) return;
    resetting = true;
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    location.reload();
}

function showToast(text) {
    const el = document.createElement('div');
    el.className = 'save-toast';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('hide'), 3500);
    setTimeout(() => el.remove(), 4200);
}

(function initSaving() {
    const css = document.createElement('style');
    css.textContent =
        '.save-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;' +
        'margin:-15px 0 25px 0;font-size:15px;color:#94a3b8;}' +
        '.save-bar button{background:transparent;color:#94a3b8;border:1px solid #475569;border-radius:8px;' +
        'padding:8px 14px;font-size:15px;cursor:pointer;}' +
        '.save-bar button:hover{color:#f8fafc;border-color:#94a3b8;}' +
        '.save-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:1000;width:max-content;' +
        'background:#1e293b;color:#f8fafc;border:2px solid #10b981;border-radius:10px;padding:14px 20px;' +
        'font-size:16px;box-shadow:0 8px 24px rgba(0,0,0,.4);transition:opacity .6s;max-width:calc(100% - 32px);text-align:center;}' +
        '.save-toast.hide{opacity:0;}';
    document.head.appendChild(css);

    // Prüfen, ob der Browser speichern darf
    let canSave = false;
    try { localStorage.setItem('lernmodule:test', '1'); localStorage.removeItem('lernmodule:test'); canSave = true; } catch (e) {}

    const bar = document.querySelector('.progress-bar');
    if (canSave && bar) {
        const info = document.createElement('div');
        info.className = 'save-bar';
        info.innerHTML = '<span>💾 Dein Fortschritt wird auf diesem Gerät gespeichert.</span>' +
                         '<button type="button" onclick="resetProgress()">↺ Von vorne anfangen</button>';
        bar.insertAdjacentElement('afterend', info);
    }
    if (!canSave) return;

    // Eingaben merken, auch bevor "Prüfen" gedrückt wird
    let timer = null;
    document.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(saveState, 400); });
    document.addEventListener('change', saveState);
    let sTimer = null;
    window.addEventListener('scroll', () => {
        if (openNum === null) return;
        clearTimeout(sTimer); sTimer = setTimeout(saveState, 500);
    }, { passive: true });
    window.addEventListener('pagehide', saveState);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveState(); });

    if (restoreState()) showToast('👋 Willkommen zurück! Dein Fortschritt ist wieder da.');
})();

// ---------- Lernnachweis ----------
function escHtml(x) {
    return String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtTime(ms, withSec) {
    const d = new Date(ms);
    const p = v => String(v).padStart(2, '0');
    const tage = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    return tage[d.getDay()] + ', ' + p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' +
           p(d.getHours()) + ':' + p(d.getMinutes()) + (withSec ? ':' + p(d.getSeconds()) : '') + ' Uhr';
}
function nameLocked() { return answered || completedModules.size > 0; }

function closeOverlay(id) { const el = document.getElementById(id); if (el) el.remove(); }

function askName() {
    if (document.getElementById('name-overlay')) return;
    const parts = studentName ? studentName.split(' ') : ['', ''];
    const ov = document.createElement('div');
    ov.className = 'ln-overlay';
    ov.id = 'name-overlay';
    ov.innerHTML =
        '<div class="ln-dialog" role="dialog" aria-labelledby="ln-name-h">' +
        '<h2 id="ln-name-h">👤 Wie heißt du?</h2>' +
        '<p>Dein Name steht am Ende auf deinem <strong>Lernnachweis</strong>.</p>' +
        '<p class="ln-small">Der Name bleibt nur auf diesem Gerät. Er wird nicht verschickt. ' +
        'Nach der ersten Aufgabe kannst du ihn nicht mehr ändern.</p>' +
        '<label for="ln-vor">Vorname</label><input id="ln-vor" type="text" autocomplete="given-name" maxlength="40" value="' + escHtml(parts[0] || '') + '">' +
        '<label for="ln-nach">Nachname</label><input id="ln-nach" type="text" autocomplete="family-name" maxlength="40" value="' + escHtml(parts.slice(1).join(' ')) + '">' +
        '<div class="ln-msg" id="ln-msg"></div>' +
        '<div class="ln-btns">' +
        (studentName ? '<button type="button" class="ln-sec" onclick="closeOverlay(\'name-overlay\')">Abbrechen</button>' : '') +
        '<button type="button" onclick="saveName()">Los geht\'s →</button></div></div>';
    document.body.appendChild(ov);
    ov.querySelectorAll('input').forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') saveName(); }));
    setTimeout(() => document.getElementById('ln-vor').focus(), 50);
}

function saveName() {
    const clean = v => v.trim().replace(/\s+/g, ' ');
    const vor = clean(document.getElementById('ln-vor').value);
    const nach = clean(document.getElementById('ln-nach').value);
    const okName = v => /^[A-Za-zÀ-ÖØ-öø-ÿĀ-žḀ-ỿ][A-Za-zÀ-ÖØ-öø-ÿĀ-žḀ-ỿ' .-]*[A-Za-zÀ-ÖØ-öø-ÿĀ-žḀ-ỿ.]$/.test(v);
    const msg = document.getElementById('ln-msg');
    if (!okName(vor) || !okName(nach)) {
        msg.textContent = 'Bitte gib deinen Vornamen und deinen Nachnamen ein. Nur Buchstaben.';
        return;
    }
    studentName = vor + ' ' + nach;
    if (!startedAt) startedAt = Date.now();
    closeOverlay('name-overlay');
    updateNameBar();
    saveState();
}

function updateNameBar() {
    const el = document.getElementById('ln-who');
    if (!el) return;
    el.innerHTML = studentName ? '👤 <strong>' + escHtml(studentName) + '</strong>' +
        (nameLocked() ? '' : ' <button type="button" class="ln-link" onclick="askName()">ändern</button>')
        : '👤 <button type="button" class="ln-link" onclick="askName()">Namen eingeben</button>';
}

let clockTimer = null;
function showNachweis() {
    if (!studentName) { askName(); return; }
    captureInputs();
    const nums = Object.keys(modules).map(Number).sort((a, b) => a - b);
    const total = nums.length;
    const done = nums.filter(m => completedModules.has(m));
    let okSum = 0, taskSum = 0;
    done.forEach(m => { if (stats[m]) { okSum += stats[m].ok; taskSum += stats[m].total; } });
    const variante = document.title.split('–').pop().trim();
    const pct = Math.round(done.length / total * 100);

    let rows = '';
    nums.forEach(m => {
        const st = stats[m];
        const isDone = completedModules.has(m);
        const title = modules[m].title.replace(/^Modul \d+:\s*/, '');
        rows += '<tr class="' + (isDone ? 'ln-done' : 'ln-open') + '">' +
            '<td class="ln-nr">' + (isDone ? '✅' : '⬜') + ' ' + m + '</td>' +
            '<td>' + escHtml(title) + '</td>' +
            '<td class="ln-res">' + (isDone ? (st ? st.ok + ' / ' + st.total : '–') : '') + '</td>' +
            '<td class="ln-time">' + (isDone ? (st ? fmtTime(st.at) : 'abgeschlossen') : 'offen') + '</td></tr>';
    });

    const ov = document.createElement('div');
    ov.className = 'ln-overlay';
    ov.id = 'nachweis-overlay';
    ov.innerHTML =
        '<div class="ln-wrap">' +
        '<div class="ln-card' + (done.length === total ? ' ln-all' : '') + '">' +
        '<div class="ln-head"><span>📄 Lernnachweis</span><span>' + escHtml(NACHWEIS.thema) + ' · ' + escHtml(variante) + '</span></div>' +
        '<div class="ln-name">' + escHtml(studentName) + '</div>' +
        '<div class="ln-progress"><div class="ln-progress-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="ln-big">' + (done.length === total ? '🏅 ' : '') + done.length + ' von ' + total + ' Modulen abgeschlossen</div>' +
        (taskSum ? '<div class="ln-score">Beim ersten Versuch richtig: <strong>' + okSum + ' von ' + taskSum + ' Aufgaben</strong> (' +
                   Math.round(okSum / taskSum * 100) + ' %)</div>' : '') +
        '<table class="ln-table"><thead><tr><th>Modul</th><th></th><th>1. Versuch</th><th>Abgeschlossen</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="ln-foot">' +
        (startedAt ? '<div>Begonnen: ' + fmtTime(startedAt) + '</div>' : '') +
        '<div>Nachweis erstellt: <strong id="ln-clock">' + fmtTime(Date.now(), true) + '</strong></div></div>' +
        '</div>' +
        '<p class="ln-hint">📸 Mach jetzt einen Screenshot von dieser Karte und gib ihn bei deiner Lehrkraft ab.</p>' +
        '<button type="button" class="ln-close" onclick="closeNachweis()">Schließen</button>' +
        '</div>';
    document.body.appendChild(ov);
    clearInterval(clockTimer);
    clockTimer = setInterval(() => {
        const c = document.getElementById('ln-clock');
        if (c) c.textContent = fmtTime(Date.now(), true); else clearInterval(clockTimer);
    }, 1000);
}
function closeNachweis() { clearInterval(clockTimer); closeOverlay('nachweis-overlay'); updateNameBar(); }

(function initNachweis() {
    if (!NACHWEIS) return;
    const css = document.createElement('style');
    css.textContent =
        '.ln-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:0 0 25px 0;font-size:16px;color:#cbd5e1;}' +
        '.ln-bar .ln-open-btn{background:#10b981;color:#fff;border:none;border-radius:8px;padding:10px 16px;font-size:16px;font-weight:bold;cursor:pointer;}' +
        '.ln-bar .ln-open-btn:hover{background:#059669;}' +
        '.ln-link{background:none;border:none;color:#38bdf8;text-decoration:underline;cursor:pointer;font-size:15px;padding:0 4px;}' +
        '.ln-overlay{position:fixed;inset:0;background:rgba(2,6,23,.85);z-index:2000;overflow-y:auto;display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;}' +
        '.ln-dialog{background:#1e293b;border:2px solid #38bdf8;border-radius:14px;padding:26px;max-width:420px;width:100%;margin-top:6vh;color:#f8fafc;}' +
        '.ln-dialog h2{margin:0 0 12px 0;font-size:24px;}' +
        '.ln-dialog p{margin:0 0 10px 0;font-size:17px;line-height:1.5;}' +
        '.ln-dialog .ln-small{font-size:15px;color:#94a3b8;}' +
        '.ln-dialog label{display:block;margin:14px 0 4px 0;font-weight:bold;}' +
        '.ln-dialog input{width:100%;box-sizing:border-box;padding:12px;font-size:18px;border-radius:8px;border:2px solid #475569;background:#0f172a;color:#f8fafc;}' +
        '.ln-dialog input:focus{outline:none;border-color:#38bdf8;}' +
        '.ln-msg{color:#f87171;min-height:22px;margin-top:10px;font-size:15px;}' +
        '.ln-btns{display:flex;gap:10px;justify-content:flex-end;margin-top:8px;}' +
        '.ln-btns button,.ln-close{background:#38bdf8;color:#0f172a;border:none;border-radius:8px;padding:12px 20px;font-size:17px;font-weight:bold;cursor:pointer;}' +
        '.ln-btns .ln-sec{background:transparent;color:#cbd5e1;border:1px solid #475569;}' +
        '.ln-wrap{max-width:640px;width:100%;text-align:center;}' +
        '.ln-card{background:linear-gradient(160deg,#1e3a8a 0%,#0f172a 70%);border:3px solid #38bdf8;border-radius:16px;padding:22px;color:#f8fafc;text-align:left;box-shadow:0 10px 30px rgba(0,0,0,.5);}' +
        '.ln-card.ln-all{border-color:#fbbf24;background:linear-gradient(160deg,#7c2d92 0%,#0f172a 70%);}' +
        '.ln-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;font-size:15px;color:#bae6fd;font-weight:bold;text-transform:uppercase;letter-spacing:.04em;}' +
        '.ln-name{font-size:34px;font-weight:bold;margin:14px 0 14px 0;line-height:1.15;word-break:break-word;}' +
        '.ln-progress{height:14px;background:#334155;border-radius:7px;overflow:hidden;}' +
        '.ln-progress-fill{height:100%;background:linear-gradient(90deg,#10b981,#34d399);}' +
        '.ln-big{font-size:20px;font-weight:bold;margin:10px 0 4px 0;}' +
        '.ln-score{font-size:17px;color:#e2e8f0;margin-bottom:6px;}' +
        '.ln-table{width:100%;border-collapse:collapse;margin:12px 0;font-size:15px;}' +
        '.ln-table th{text-align:left;color:#94a3b8;font-weight:normal;font-size:13px;padding:4px 6px;border-bottom:1px solid #475569;}' +
        '.ln-table td{padding:6px;border-bottom:1px solid #334155;vertical-align:top;}' +
        '.ln-table .ln-nr{white-space:nowrap;}' +
        '.ln-table .ln-res{white-space:nowrap;text-align:center;}' +
        '.ln-table .ln-time{font-size:13px;color:#cbd5e1;}' +
        '.ln-table tr.ln-open td{color:#64748b;}' +
        '.ln-foot{font-size:14px;color:#cbd5e1;line-height:1.6;}' +
        '.ln-foot strong{color:#fbbf24;font-size:16px;}' +
        '.ln-hint{color:#e2e8f0;font-size:17px;margin:16px 0 12px 0;line-height:1.5;}' +
        '@media (max-width:520px){.ln-name{font-size:26px;}.ln-card{padding:16px;}.ln-table{font-size:13px;}.ln-table td,.ln-table th{padding:4px 3px;}' +
        '.ln-table th:nth-child(2),.ln-table td:nth-child(2){display:none;}.ln-table .ln-time{font-size:12px;}}';
    document.head.appendChild(css);

    const bar = document.createElement('div');
    bar.className = 'ln-bar';
    bar.innerHTML = '<span id="ln-who"></span>' +
        '<button type="button" class="ln-open-btn" onclick="showNachweis()">📄 Lernnachweis anzeigen</button>';
    const anchor = document.querySelector('.save-bar') || document.querySelector('.progress-bar');
    if (anchor) anchor.insertAdjacentElement('afterend', bar);

    const badge = document.getElementById('badge');
    if (badge) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ln-open-btn';
        b.style.cssText = 'margin-top:20px;background:#fff;color:#7c2d92;border:none;border-radius:10px;padding:14px 22px;font-size:18px;font-weight:bold;cursor:pointer;';
        b.textContent = '📄 Lernnachweis anzeigen';
        b.onclick = showNachweis;
        badge.appendChild(b);
    }
    updateNameBar();
    if (!studentName) askName();
})();
