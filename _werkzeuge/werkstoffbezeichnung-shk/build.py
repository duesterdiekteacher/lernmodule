# -*- coding: utf-8 -*-
"""Erzeugt die drei Varianten des Lernmoduls "Werkstoffbezeichnung" (SHK) nach dem Aufbau der C#-Vorlage."""
import json, re, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "werkstoffbezeichnung-shk")
TEMPLATE = os.path.join(REPO, "csharp-vererbung", "csharp_vererbung_schulung_v6.html")
ENGINE = open(os.path.join(HERE, "..", "engine.js"), encoding="utf-8").read()
TASKS_JS = open(os.path.join(HERE, "tasks.js"), encoding="utf-8").read()

tpl = open(TEMPLATE, encoding="utf-8").read()
css = tpl[tpl.index("<style>") + 7:tpl.index("</style>")]
# Anpassungen: schmale Handys, Tabellen scrollbar, SVG skalierbar
css = css.replace("grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));",
                  "grid-template-columns: repeat(auto-fit, minmax(min(350px, 100%), 1fr));")
css += """
        .table-wrap { overflow-x: auto; }
        .table-wrap table { min-width: 420px; }
        .sketch {
            text-align: center;
            margin: 25px 0;
            background: #0f172a;
            padding: 20px;
            border-radius: 10px;
            border: 2px solid #334155;
        }
        .sketch svg { width: 100%; max-width: 560px; height: auto; }
        .sketch .caption { font-size: 14px; color: #94a3b8; margin: 10px 0 0 0; }
        .book-box {
            background: #3b2a0a;
            border-left: 5px solid #f59e0b;
            padding: 20px;
            margin: 25px 0;
            border-radius: 5px;
        }
        .book-box h4 { color: #fbbf24; margin-bottom: 10px; font-size: 18px; }
        .book-box p { color: #fde68a; font-size: 16px; margin-bottom: 0; }
        .formula {
            font-family: 'Consolas', 'Courier New', monospace;
            background: #0f172a;
            border: 1px solid #334155;
            border-radius: 8px;
            padding: 15px 20px;
            margin: 15px 0;
            color: #e2e8f0;
            font-size: 18px;
            line-height: 1.9;
        }
        .ok { color: #4ade80; font-weight: bold; }
        .nok { color: #f87171; font-weight: bold; }
        .header .book-hint {
            display: inline-block;
            margin-top: 15px;
            background: #3b2a0a;
            border: 1px solid #f59e0b;
            color: #fde68a;
            padding: 8px 16px;
            border-radius: 8px;
            font-size: 17px;
        }
        .progress-fill { min-width: fit-content; padding: 0 14px; white-space: nowrap; }
        @media (max-width: 600px) {
            .sketch { overflow-x: auto; padding: 15px 10px; }
            .sketch svg { min-width: 500px; }
            .module-content { padding: 22px 16px; }
            .header h1 { font-size: 32px; }
            .module-content h2 { font-size: 26px; }
        }
"""
css += """
        /* ---------- Aufgabentypen ---------- */
        .task-head { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
        .task-type, .task-book {
            font-size: 13px; font-weight: 600; padding: 3px 10px; border-radius: 999px;
            background: #0f172a; border: 1px solid #475569; color: #cbd5e1;
        }
        .task-book { border-color: #f59e0b; color: #fde68a; background: #3b2a0a; }
        .task-note { color: #94a3b8; font-size: 15px; margin: -5px 0 12px 0; }
        .quiz-question .sketch { margin: 10px 0 15px 0; }
        .fields { display: flex; flex-direction: column; gap: 10px; }
        .field-row {
            display: grid; grid-template-columns: minmax(150px, 1fr) minmax(170px, 1.3fr);
            gap: 4px 14px; align-items: center;
            background: #273449; border: 2px solid transparent; border-radius: 8px; padding: 10px 12px;
        }
        .field-row.ok { border-color: #22c55e; }
        .field-row.bad { border-color: #ef4444; }
        .field-label { color: #f1f5f9; font-size: 17px; }
        .field-input { display: flex; align-items: center; gap: 8px; }
        .field-input input, .field-input select {
            background: #0f172a; color: #f8fafc; border: 2px solid #475569; border-radius: 6px;
            font-size: 18px; padding: 8px 10px; font-family: inherit;
        }
        .field-input input { width: 9em; font-family: 'Consolas', 'Courier New', monospace; }
        .field-input select { width: 100%; max-width: 320px; font-size: 16px; }
        .field-input input:focus, .field-input select:focus { outline: none; border-color: #38bdf8; }
        .field-input input:disabled, .field-input select:disabled { opacity: 0.85; }
        .field-pre, .field-unit { color: #cbd5e1; font-size: 17px; }
        .field-msg { grid-column: 1 / -1; color: #fecaca; font-size: 15px; }
        .field-msg:empty { display: none; }
        .order-list { list-style: decimal; margin-left: 28px; }
        .order-item {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            background: #273449; border: 2px solid transparent; border-radius: 8px;
            padding: 8px 10px; margin-bottom: 8px; color: #f1f5f9;
        }
        .order-item.ok { border-color: #22c55e; }
        .order-item.bad { border-color: #ef4444; }
        .order-btns { display: flex; gap: 6px; flex-shrink: 0; }
        .order-btns button {
            background: #334155; color: #f8fafc; border: 1px solid #64748b; border-radius: 6px;
            width: 38px; height: 34px; font-size: 15px; cursor: pointer;
        }
        .order-btns button:hover:not(:disabled) { background: #475569; }
        .order-btns button:disabled { opacity: 0.3; cursor: default; }
        .task-buttons { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
        .btn-check, .btn-new {
            border: none; border-radius: 8px; padding: 10px 20px; font-size: 16px; font-weight: bold; cursor: pointer;
        }
        .btn-check { background: #0ea5e9; color: white; }
        .btn-check:hover { background: #0284c7; }
        .btn-new { background: #334155; color: #f1f5f9; border: 1px solid #64748b; }
        .btn-new:hover { background: #475569; }
        .quiz-feedback { line-height: 1.6; }
        @media (max-width: 600px) {
            .field-row { grid-template-columns: 1fr; }
            .field-input input { width: 100%; }
            .quiz-section { padding: 18px 10px; }
            .quiz-question { padding: 14px 10px; }
        }
"""

def table(head, rows):
    h = "<div class=\"table-wrap\"><table><tr>" + "".join(f"<th>{c}</th>" for c in head) + "</tr>"
    for r in rows:
        h += "<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>"
    return h + "</table></div>"

css += """
        /* ---------- Werkstoffgruppen (Fehler finden) ---------- */
        .groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; text-align: left; }
        .group { background: #1e293b; border: 2px solid #475569; border-radius: 10px; padding: 10px; }
        .group-name { font-weight: bold; font-size: 15px; margin-bottom: 6px; }
        .group-item { background: #273449; border-radius: 6px; padding: 5px 8px; margin-top: 5px; font-size: 15px; color: #f1f5f9; }
        .quiz-question .sketch:has(.groups) { padding: 12px; }
"""

css += """
        .name-parts { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 20px 0 10px 0; }
        .name-part { background: #0f172a; border: 2px solid #38bdf8; border-radius: 8px; padding: 8px 14px;
                     font-family: 'Consolas', 'Courier New', monospace; font-size: 24px; font-weight: bold; color: #f8fafc; text-align: center; }
        .name-part small { display: block; font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; font-weight: normal; color: #94a3b8; margin-top: 4px; max-width: 150px; }
        .name-part.p2 { border-color: #fbbf24; } .name-part.p3 { border-color: #22c55e; } .name-part.p4 { border-color: #a855f7; }
        .situation { background: #1e3a5f; border-left: 5px solid #38bdf8; padding: 18px 20px; border-radius: 5px; margin: 20px 0; }
        .situation p { margin-bottom: 10px; }
"""

F = 'font-family="Segoe UI, Arial"'

def svg_zug():
    lab = lambda x, y, t, c="#f8fafc", a="middle": f'<text x="{x}" y="{y}" fill="{c}" font-size="14" text-anchor="{a}" {F}>{t}</text>'
    return ('<div class="sketch"><h4 style="color:#38bdf8; margin-bottom:10px;">Diagramm aus dem Zugversuch</h4>'
            '<svg viewBox="0 0 520 300" role="img" aria-label="Diagramm aus dem Zugversuch mit elastischem Bereich, Streckgrenze, plastischem Bereich, Zugfestigkeit und Bruch">'
            '<defs><marker id="arZt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#94a3b8"/></marker></defs>'
            '<rect x="62" y="40" width="68" height="218" fill="#0ea5e9" fill-opacity="0.12"/>'
            '<rect x="130" y="40" width="300" height="218" fill="#f59e0b" fill-opacity="0.08"/>'
            '<line x1="60" y1="260" x2="490" y2="260" stroke="#94a3b8" stroke-width="2" marker-end="url(#arZt)"/>'
            '<line x1="60" y1="260" x2="60" y2="22" stroke="#94a3b8" stroke-width="2" marker-end="url(#arZt)"/>'
            f'<text x="275" y="288" fill="#cbd5e1" font-size="14" text-anchor="middle" {F}>Verlängerung des Stabes</text>'
            f'<text x="20" y="150" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 20 150)" {F}>Belastung in N/mm²</text>'
            '<path d="M60 260 L130 110 L138 117 L146 109 L154 116 L162 112 C 220 72, 290 58, 330 60 C 370 62, 410 76, 430 96" fill="none" stroke="#38bdf8" stroke-width="3"/>'
            '<circle cx="130" cy="110" r="5" fill="#f8fafc"/><circle cx="330" cy="60" r="5" fill="#f8fafc"/>'
            '<path d="M424 90 L436 102 M436 90 L424 102" stroke="#f87171" stroke-width="3"/>'
            + lab(96, 235, "elastisch", "#7dd3fc") + lab(280, 235, "plastisch (bleibend verformt)", "#fcd34d")
            + lab(142, 140, "Streckgrenze Re", "#f8fafc", "start") + lab(330, 46, "Zugfestigkeit Rm") + lab(452, 120, "Bruch", "#fca5a5") +
            '</svg><p class="caption">Blau: Der Stab federt zurück. Gelb: Der Stab bleibt länger.</p></div>')

def svg_pendel():
    return ('<div class="sketch"><h4 style="color:#38bdf8; margin-bottom:10px;">Kerbschlagbiegeversuch (Pendelschlagwerk)</h4>'
            '<svg viewBox="0 0 460 305" role="img" aria-label="Pendelschlagwerk: Hammer startet links oben, schlägt die Probe durch und schwingt rechts weniger hoch">'
            '<defs><marker id="arPt" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#fbbf24"/></marker></defs>'
            '<rect x="215" y="10" width="30" height="20" rx="4" fill="#475569"/>'
            '<path d="M150 260 L310 260 L300 245 L160 245 z" fill="#334155"/>'
            '<rect x="196" y="232" width="18" height="14" fill="#64748b"/><rect x="246" y="232" width="18" height="14" fill="#64748b"/>'
            '<rect x="208" y="222" width="44" height="12" fill="#cbd5e1"/><path d="M226 234 L230 227 L234 234 z" fill="#0f172a"/>'
            '<line x1="230" y1="32" x2="105" y2="160" stroke="#cbd5e1" stroke-width="5"/><circle cx="98" cy="168" r="20" fill="#94a3b8"/>'
            '<line x1="230" y1="32" x2="335" y2="178" stroke="#64748b" stroke-width="4" stroke-dasharray="8 6"/>'
            '<circle cx="341" cy="186" r="20" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6 5"/>'
            '<line x1="40" y1="228" x2="40" y2="172" stroke="#fbbf24" stroke-width="2" marker-start="url(#arPt)" marker-end="url(#arPt)"/>'
            '<line x1="30" y1="168" x2="76" y2="168" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 4"/>'
            '<line x1="400" y1="228" x2="400" y2="190" stroke="#fbbf24" stroke-width="2" marker-start="url(#arPt)" marker-end="url(#arPt)"/>'
            '<line x1="362" y1="186" x2="410" y2="186" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 4"/>'
            '<line x1="30" y1="232" x2="420" y2="232" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 4"/>'
            f'<text x="98" y="130" fill="#f8fafc" font-size="14" text-anchor="middle" {F}>Pendelhammer</text>'
            f'<text x="48" y="150" fill="#fcd34d" font-size="14" {F}>Fallhöhe</text>'
            f'<text x="452" y="214" fill="#fcd34d" font-size="14" text-anchor="end" {F}>Steighöhe</text>'
            f'<text x="230" y="290" fill="#f8fafc" font-size="14" text-anchor="middle" {F}>Probe mit Kerbe</text>'
            '</svg><p class="caption">Links: Start. Rechts gestrichelt: so hoch schwingt der Hammer nach dem Schlag.</p></div>')

SKETCH_ZUG = svg_zug()
SKETCH_PENDEL = svg_pendel()

def parts(*ps):
    h = '<div class="name-parts">'
    for k, (code, txt) in enumerate(ps):
        h += f'<div class="name-part p{k % 4 + 1}">{code}<small>{txt}</small></div>'
    return h + '</div>'

BOOK = lambda txt: f'<div class="book-box"><h4>📘 Nimm dein Tabellenbuch</h4><p>{txt}</p></div>'
VERZ = "Du findest sie über das Inhalts- oder Sachwortverzeichnis (Kapitel „Eisenwerkstoffe“)."

SITUATION = """
<div class="situation">
<p><strong>Die Situation:</strong> Du bist Azubi bei der Firma Schneider Haustechnik. Ihr saniert die Heizzentrale und die Trinkwasserleitungen in einem großen Mehrfamilienhaus mit Tiefgarage.</p>
<p>Die Lieferung vom Großhändler ist da. Auf dem Lieferschein stehen aber nur Abkürzungen und Nummern. Dein Meister, Herr Brandl, sagt:</p>
<p><em>„Prüf bitte die Lieferung, bevor wir etwas einbauen. Bei einer Position stimmt etwas nicht. Denk dran: In der Tiefgarage wird es im Winter bis zu −20 °C kalt.“</em></p>
</div>
"""

LIEFERSCHEIN = table(["Pos.", "Bezeichnung", "Bauteil", "Einsatzort"], [
    ["1", "<strong>P235GH</strong>", "Stahlrohre", "Heizungsleitungen in der Heizzentrale (bis 90 °C)"],
    ["2", "<strong>1.4401</strong>", "Edelstahlrohre mit Pressfittings", "Trinkwasserleitungen im ganzen Haus"],
    ["3", "<strong>S235JR</strong>", "Wandkonsolen für Rohrleitungen", "Tiefgarage (im Winter bis −20 °C)"],
    ["4", "<strong>DX51D+Z</strong>", "Blech für Lüftungskanäle", "Lüftung im Keller"],
    ["5", "<strong>EN-GJL-200</strong>", "Ersatzglieder für den Gliederkessel", "Heizzentrale"],
    ["6", "<strong>EN-GJS-400-18-LT</strong>", "Absperrklappe", "Außenleitung im Hof (Frost möglich)"],
    ["7", "<strong>EN-GJMW-400-5</strong>", "Gewindefittings (Temperguss)", "Heizungsverteiler"]])

TABELLEN = table(["Kurz", "Name der Tabelle im Tabellenbuch", "Das findest du dort"], [
    ["T1", "Übliche Stähle", "R<sub>m</sub>, R<sub>eH</sub>, A; Werkstoffnummer → Kurzname"],
    ["T2", "Haupt- und Zusatzsymbole für Stähle", "S, P, DX …; Kerbschlagarbeit JR, J2 …; +N, +Z …"],
    ["T3", "Stahlgruppen und chemische Zusammensetzung für Stähle", "C, X …; die Teiler"],
    ["T4", "Kurznamen von Gusseisen (mit Hinweisen auf mechanische Eigenschaften)", "Aufbau des Namens, L, S, M …, übliche Gusseisen"]])

ENTSCHEIDUNG = table(["Die Bezeichnung …", "Art", "Tabelle"], [
    ["beginnt mit S, P, E, L, DC, DD oder DX und einer Zahl (S235JR)", "Kurzname nach Verwendung", "T2"],
    ["beginnt mit C und einer Zahl (C22)", "unlegierter Stahl, chemisch", "T3"],
    ["beginnt mit einer Zahl, dann chemische Symbole (16Mo3)", "niedriglegierter Stahl, chemisch", "T3"],
    ["beginnt mit X (X5CrNi18-10)", "hochlegierter Stahl, chemisch", "T3"],
    ["beginnt mit 1. und hat nur Zahlen (1.4301)", "Werkstoffnummer", "T1"],
    ["beginnt mit EN-GJ (EN-GJL-200)", "Gusseisen", "T4"]])

# ---------------------------------------------------------------- Inhalte
M = {}

M[1] = dict(
 card=("📈", "Modul 1: Zugversuch und Streckgrenze", "Was bedeutet die Zahl 235 in S235JR? Re, Rm und A."),
 title="Modul 1: Zugversuch und Streckgrenze",
 full=f"""
{SITUATION}
<p>Um den Lieferschein zu prüfen, lernst du in den Modulen 1 bis 5 das Wichtigste. In Modul 6 prüfst du dann die Lieferung.</p>
{BOOK("Du brauchst vier Tabellen aus dem Kapitel „Eisenwerkstoffe – Stahl“ und „Eisenwerkstoffe – Gusseisen“. " + VERZ + " Zu jeder Tabelle gehören auch die kleinen Tabellen direkt daneben oder darunter.")}
{TABELLEN}

<h3>Wie viel hält ein Stahl aus?</h3>
<p>Bevor man einen Stahl einbaut, muss man wissen: Wie viel hält er aus? Das prüft man mit dem <strong>Zugversuch</strong>.</p>
<p>Aus dem Stahl wird ein runder <strong>Probestab</strong> gedreht. Eine <strong>Zugprüfmaschine</strong> spannt ihn an beiden Enden ein. Dann zieht sie ihn langsam auseinander, bis er reißt. Die Maschine misst die Kraft und die Verlängerung. Daraus zeichnet sie ein Diagramm.</p>
{SKETCH_ZUG}
<h3>Was passiert mit dem Stab?</h3>
<ul>
<li><strong>Elastisch:</strong> Zuerst dehnt sich der Stab nur ein bisschen. Lässt man los, geht er zurück – wie ein Gummiband.</li>
<li><strong>Streckgrenze R<sub>e</sub>:</strong> Ab hier bleibt der Stab länger, auch wenn man loslässt. Er ist <strong>bleibend verformt</strong> – wie eine aufgebogene Büroklammer. Das nennt man <strong>plastisch</strong>.</li>
<li><strong>Zugfestigkeit R<sub>m</sub>:</strong> die größte Belastung, die der Stahl aushält. Danach wird der Stab an einer Stelle dünner und reißt.</li>
<li><strong>Bruchdehnung A:</strong> Um wie viel Prozent ist der Stab bis zum Reißen länger geworden? Große Bruchdehnung = gut verformbar. Kleine Bruchdehnung = spröde.</li>
</ul>

<h3>Die Einheit N/mm²</h3>
<p>R<sub>e</sub> und R<sub>m</sub> gibt man in <strong>N/mm²</strong> an. Das heißt: So viel Kraft in Newton hält 1 mm² Querschnitt aus.</p>
<div class="formula">R<sub>e</sub> = 235 N/mm² → 1 mm² hält 235 N aus (etwa 23,5 kg)<br>Für einen ganzen Stab: F = R<sub>e</sub> · S &nbsp;<span style="color:#94a3b8;">(S = Querschnitt in mm²)</span></div>

<h3>Warum ist die Streckgrenze so wichtig?</h3>
<p>Eine Konsole oder ein Rohr darf sich im Betrieb <strong>nicht bleibend verbiegen</strong>. Darum ist die Streckgrenze der wichtigste Wert für die Auswahl. Bei vielen Stählen steht sie sogar im Namen:</p>
{parts(("S", "Stahlbau"), ("235", "R<sub>e</sub> = 235 N/mm²"), ("JR", "kommt in Modul 2"))}
<div class="info-box"><h4>📘 Hinweis zum Tabellenbuch</h4><p>Dort heißt die Streckgrenze meistens <strong>R<sub>eH</sub></strong> (obere Streckgrenze). Für dich gilt: R<sub>eH</sub> ist die Streckgrenze.</p></div>
""",
 short=f"""
{SITUATION}
{TABELLEN}
{SKETCH_ZUG}
<ul>
<li><strong>Elastisch:</strong> federt zurück wie ein Gummiband.</li>
<li><strong>Streckgrenze R<sub>e</sub> (im Buch: R<sub>eH</sub>):</strong> ab hier bleibend verformt.</li>
<li><strong>Zugfestigkeit R<sub>m</sub>:</strong> größte Belastung, danach reißt der Stab.</li>
<li><strong>Bruchdehnung A:</strong> Verlängerung bis zum Reißen in %. Groß = gut verformbar.</li>
</ul>
<div class="formula">Einheit N/mm²: so viel Newton hält 1 mm². &nbsp; F = R<sub>e</sub> · S</div>
<p>Bauteile wählt man nach <strong>R<sub>e</sub></strong> aus. Im Namen S235JR steht R<sub>e</sub> = 235 N/mm².</p>
""",
 quiz_content=SITUATION + TABELLEN,
)

M[2] = dict(
 card=("🔨", "Modul 2: Kerbschlagarbeit", "Zäh oder spröde? Was bedeutet JR in S235JR?"),
 title="Modul 2: Kerbschlagarbeit",
 full=f"""
<h3>Ein plötzlicher Schlag</h3>
<p>Beim Zugversuch wird der Stahl langsam gezogen. Manche Bauteile bekommen aber einen <strong>plötzlichen Schlag</strong>. Zum Beispiel fährt ein Auto in der Tiefgarage gegen eine Rohrkonsole. Dann ist wichtig: Ist der Stahl zäh oder spröde?</p>
<ul>
<li><strong>zäh:</strong> Der Stahl verbiegt sich, bevor er bricht. Man sieht den Schaden rechtzeitig.</li>
<li><strong>spröde:</strong> Der Stahl bricht plötzlich und ohne Vorwarnung – wie Glas.</li>
</ul>

<h3>Der Kerbschlagbiegeversuch</h3>
<p>Eine Probe bekommt eine kleine <strong>Kerbe</strong> (Einschnitt). Ein schwerer <strong>Pendelhammer</strong> wird hochgezogen und losgelassen. Er schlägt die Probe durch und schwingt auf der anderen Seite wieder hoch.</p>
{SKETCH_PENDEL}
<ul>
<li><strong>Zäher Stahl</strong> bremst den Hammer stark. Der Hammer schwingt danach nur wenig hoch. Es wurde <strong>viel Energie</strong> verbraucht.</li>
<li><strong>Spröder Stahl</strong> bricht leicht. Der Hammer schwingt fast so hoch wie am Start. Es wurde <strong>wenig Energie</strong> verbraucht.</li>
</ul>
<p>Die verbrauchte Energie heißt <strong>Kerbschlagarbeit</strong>. Im Tabellenbuch: <strong>W<sub>kerb</sub></strong>. Die Einheit ist <strong>Joule (J)</strong>.</p>
<div class="info-box"><h4>🧠 Merke</h4><p>Viel Joule = zäh. Wenig Joule = spröde.</p></div>

<h3>Achtung Kälte!</h3>
<p>Je <strong>kälter</strong> es ist, desto <strong>spröder</strong> wird Stahl. Darum prüft man die Proben bei verschiedenen Temperaturen. Ein Zusatzsymbol im Namen zeigt, welche Kerbschlagarbeit bei welcher Temperatur sicher erreicht wird.</p>
<h3>Beispiel: So entschlüsselst du J2</h3>
{table(["Schritt", "So gehst du vor", "Ergebnis"], [
  ["1. Tabelle suchen", "Tabelle „Haupt- und Zusatzsymbole für Stähle“. Darin die kleine Tabelle „Gruppe 1“ mit der Spalte Kerbschlagarbeit.", "–"],
  ["2. Buchstabe", "Der Buchstabe zeigt die Kerbschlagarbeit. Suche J in der Kopfzeile.", "J → 27 J"],
  ["3. Ziffer", "Die Ziffer (oder das R) zeigt die Prüftemperatur. Lies in der Zeile von J2 ganz rechts ab.", "2 → −20 °C"],
  ["4. Ergebnis", "Satz bilden.", "mindestens 27 J bei −20 °C"]])}
<p>Ein Stahl ist für einen Einsatzort nur geeignet, wenn er bei dieser Temperatur <strong>oder kälter</strong> geprüft wurde.</p>
""",
 short=f"""
{SKETCH_PENDEL}
<ul>
<li><strong>zäh</strong> = verbiegt sich vor dem Bruch. <strong>spröde</strong> = bricht plötzlich wie Glas.</li>
<li>Kerbschlagarbeit W<sub>kerb</sub> in <strong>Joule</strong>: viel Joule = zäh, wenig Joule = spröde.</li>
<li>Je <strong>kälter</strong>, desto spröder wird Stahl.</li>
</ul>
<p><strong>Beispiel J2:</strong> J → 27 J, 2 → −20 °C. Also mindestens 27 J bei −20 °C. Tabelle „Haupt- und Zusatzsymbole für Stähle“, kleine Tabelle „Gruppe 1“.</p>
""",
 quiz_content=BOOK("Für dieses Modul brauchst du die Tabelle „Haupt- und Zusatzsymbole für Stähle“ (kleine Tabelle „Gruppe 1“). " + VERZ),
)

M[3] = dict(
 card=("🏷️", "Modul 3: Stähle nach Verwendung", "S235JR, P235GH und DX51D+Z entschlüsseln. Die Entscheidungshilfe."),
 title="Modul 3: Kurznamen von Stählen nach Verwendung",
 full=f"""
<h3>Kurzname und Werkstoffnummer</h3>
<p>Jeder genormte Stahl hat einen <strong>Kurznamen</strong> und eine <strong>Werkstoffnummer</strong>. Beide meinen denselben Stahl. Beispiel: X5CrNi18-10 und 1.4301 sind derselbe Edelstahl.</p>
<p>Es gibt zwei Arten von Kurznamen:</p>
<ul>
<li><strong>nach Verwendung:</strong> Wofür ist der Stahl, und wie fest ist er? Beispiel: S235JR. <em>(dieses Modul)</em></li>
<li><strong>nach chemischer Zusammensetzung:</strong> Woraus besteht der Stahl? Beispiel: X5CrNi18-10. <em>(Modul 4)</em></li>
</ul>

<h3>Entscheidungshilfe: Welche Bezeichnung liegt vor?</h3>
{ENTSCHEIDUNG}

<h3>Kurznamen nach Verwendung</h3>
<p>Der Name hat immer den gleichen Aufbau. Lies ihn von links nach rechts:</p>
{parts(("S", "Hauptsymbol: Verwendung"), ("235", "Kennzahl: R<sub>e</sub> in N/mm²"), ("JR", "Zusatzsymbol Gruppe 1"), ("+N", "Zusatzsymbol Erzeugnis"))}
{table(["Teil", "Bedeutung beim Beispiel S235JR+N"], [
  ["S", "Stahl für den Stahlbau"],
  ["235", "Mindest-Streckgrenze R<sub>e</sub> = 235 N/mm²"],
  ["JR", "Kerbschlagarbeit 27 J bei +20 °C"],
  ["+N", "Behandlung: normalgeglüht"]])}
<p>Andere Hauptsymbole sind z. B. <strong>P</strong> (Druckbehälter) oder <strong>DX</strong> (Flacherzeugnis, also Blech). Alle Hauptsymbole und Zusatzsymbole stehen in der Tabelle „Haupt- und Zusatzsymbole für Stähle“.</p>
<div class="info-box"><h4>⚠️ Merke</h4><p>Zusatzsymbole für das Stahlerzeugnis (Behandlung, Überzug) stehen <strong>immer hinter einem Pluszeichen</strong>, z. B. +N oder +Z.</p></div>
<div class="info-box"><h4>⚠️ Zwei Stolperfallen</h4><p>Bei <strong>DC, DD und DX</strong> ist die Zahl keine Streckgrenze, sondern nur eine Kennzahl.<br>Manche Buchstaben gibt es in Gruppe 1 und Gruppe 2 mit verschiedener Bedeutung. Das <strong>H</strong> in P235G<strong>H</strong> steht in Gruppe 2: für hohe Temperaturen.</p></div>
""",
 short=f"""
{ENTSCHEIDUNG}
{parts(("S", "Verwendung"), ("235", "R<sub>e</sub> in N/mm²"), ("JR", "Gruppe 1"), ("+N", "Erzeugnis"))}
<ul>
<li>S = Stahlbau, P = Druckbehälter, DX = Flacherzeugnis (Blech).</li>
<li>Bei DC, DD, DX ist die Zahl nur eine Kennzahl.</li>
<li>Hinter dem + stehen Behandlung oder Überzug (+N normalgeglüht, +Z feuerverzinkt).</li>
<li>H in P235GH (Gruppe 2): für hohe Temperaturen.</li>
</ul>
""",
 quiz_content=ENTSCHEIDUNG + BOOK("Tabelle „Haupt- und Zusatzsymbole für Stähle“. " + VERZ),
)

M[4] = dict(
 card=("🧪", "Modul 4: Chemische Namen und Werkstoffnummern", "16Mo3, X5CrNi18-10 und 1.4301 entschlüsseln. Mit Teilern rechnen."),
 title="Modul 4: Chemische Kurznamen und Werkstoffnummern",
 full=f"""
<h3>Kurznamen nach chemischer Zusammensetzung</h3>
<p>Diese Namen sagen, <strong>woraus</strong> der Stahl besteht: wie viel <strong>Kohlenstoff (C)</strong> und welche <strong>Legierungselemente</strong>, z. B. Chrom (Cr), Nickel (Ni), Molybdän (Mo). Es gibt drei Regeln.</p>
<div class="formula"><strong>Regel 1 – Kohlenstoff:</strong> Die erste Zahl : 100 = Kohlenstoff in %<br>
<strong>Regel 2 – niedriglegiert (kein X):</strong> Zahl hinter dem Symbol : Teiler = Gehalt in %<br>
<strong>Regel 3 – hochlegiert (X am Anfang):</strong> Zahl hinter dem Symbol = direkt %</div>
{BOOK("Die Teiler stehen in der Tabelle „Stahlgruppen und chemische Zusammensetzung für Stähle“ (kleine Tabelle „Teiler“ darunter). " + VERZ)}
<p>Die Zahlen gehören der Reihe nach zu den Elementen. Bei 13CrMo4-5 gehört die 4 zu Cr und die 5 zu Mo.</p>
<h3>Beispiele</h3>
{table(["Kurzname", "Art", "Rechnung und Ergebnis"], [
  ["C22", "unlegiert (C)", "Kohlenstoff: 22 : 100 = 0,22 % C"],
  ["16Mo3", "niedriglegiert", "C: 16 : 100 = 0,16 %; Mo: 3 : 10 = 0,3 %"],
  ["X5CrNi18-10", "hochlegiert (X)", "C: 5 : 100 = 0,05 %; Cr 18 % und Ni 10 % (direkt ablesen)"]])}

<h3>Werkstoffnummern</h3>
<p>Die Werkstoffnummer besteht nur aus Zahlen, z. B. <strong>1.4301</strong>.</p>
{parts(("1", "Stahl"), ("43", "Stahlgruppe"), ("01", "Zählnummer"))}
<p>Die erste <strong>1</strong> bedeutet immer: Stahl. Die nächsten zwei Ziffern sind die <strong>Stahlgruppe</strong>. Merke dir:</p>
<ul>
<li><strong>1.00… bis 1.19…</strong> → unlegierter Stahl</li>
<li><strong>1.40… bis 1.45…</strong> → nichtrostender Stahl (Edelstahl)</li>
<li>alle anderen → anderer legierter Stahl</li>
</ul>
<p>Den Kurznamen zur Werkstoffnummer findest du in der Tabelle <strong>„Übliche Stähle“</strong> (erste Spalte). Beispiel: 1.4301 = X5CrNi18-10.</p>
""",
 short=f"""
<div class="formula">C-Zahl : 100 = % Kohlenstoff<br>kein X: Zahl : Teiler = %<br>mit X: Zahl = direkt %</div>
<p><strong>Beispiele:</strong> 16Mo3 → 0,16 % C, 0,3 % Mo. X5CrNi18-10 → 0,05 % C, 18 % Cr, 10 % Ni.</p>
<p><strong>Werkstoffnummer 1.4301:</strong> 1 = Stahl, 43 = Stahlgruppe, 01 = Zählnummer. 1.00–1.19 unlegiert, 1.40–1.45 nichtrostend, sonst anderer legierter Stahl.</p>
{BOOK("Teiler: Tabelle „Stahlgruppen und chemische Zusammensetzung für Stähle“. Kurzname zur Nummer: Tabelle „Übliche Stähle“.")}
""",
 quiz_content=BOOK("Teiler: Tabelle „Stahlgruppen und chemische Zusammensetzung für Stähle“. Kurzname zur Nummer: Tabelle „Übliche Stähle“. " + VERZ),
)

M[5] = dict(
 card=("🫖", "Modul 5: Bezeichnung von Gusseisen", "EN-GJL-200, EN-GJS-400-18-LT und Temperguss entschlüsseln."),
 title="Modul 5: Bezeichnung von Gusseisen",
 full=f"""
<h3>Was ist Gusseisen?</h3>
<p>Gusseisen ist Eisen mit viel Kohlenstoff (<strong>mehr als 2 %</strong>). Man gießt es flüssig in eine Form. So kann man komplizierte Bauteile herstellen: Kesselglieder, Pumpengehäuse, Armaturen und Fittings.</p>
<p>Ein Teil des Kohlenstoffs liegt als <strong>Grafit</strong> vor. Die Form des Grafits bestimmt die Eigenschaften:</p>
{table(["Buchstabe", "Grafitform", "Eigenschaften", "Im SHK z. B."], [
  ["<strong>L</strong>", "Lamellengrafit: dünne Blättchen", "wirken wie viele kleine Kerben → <strong>spröde</strong>, kaum dehnbar; dämpft Schwingungen, gut gießbar", "Kesselglieder, Pumpengehäuse"],
  ["<strong>S</strong>", "Kugelgrafit: kleine Kugeln", "<strong>zäh</strong> und dehnbar, fast wie Stahl", "Armaturen, Absperrklappen"],
  ["<strong>M</strong>", "Temperkohle: Flocken (Temperguss)", "<strong>zäh</strong> und gut bearbeitbar", "Gewindefittings"]])}

<h3>So ist der Name aufgebaut</h3>
{parts(("EN", "europäisch genormt"), ("GJ", "Gusswerkstoff aus Eisen (Iron)"), ("S", "Grafit: kugelig"), ("400", "R<sub>m</sub> in N/mm²"), ("18", "A in %"), ("LT", "für niedrige Temperatur"))}
<p>Die Zahl für die Bruchdehnung und die Buchstaben am Ende gibt es nicht immer. <strong>LT</strong> = für niedrige Temperatur, <strong>RT</strong> = für Raumtemperatur.</p>
<p>Beim Temperguss steht noch ein Buchstabe dahinter: <strong>W</strong> = weiß, <strong>B</strong> = schwarz. Beispiel: EN-GJMW-400-5.</p>
<div class="info-box"><h4>⚠️ Achtung, Unterschied!</h4><p>Beim <strong>Stahl</strong> steht im Namen meistens die <strong>Streckgrenze R<sub>e</sub></strong> (S235JR).<br>Beim <strong>Gusseisen</strong> steht die <strong>Zugfestigkeit R<sub>m</sub></strong> (EN-GJL-200).</p></div>
{BOOK("Tabelle „Kurznamen von Gusseisen mit Hinweisen auf mechanische Eigenschaften“ und die kleinen Tabellen darunter. " + VERZ)}
""",
 short=f"""
<p>Gusseisen: mehr als 2 % Kohlenstoff, wird gegossen.</p>
<ul>
<li><strong>L</strong> = Lamellengrafit → spröde (Kesselglieder)</li>
<li><strong>S</strong> = Kugelgrafit → zäh (Armaturen, Absperrklappen)</li>
<li><strong>M</strong> = Temperkohle, Temperguss → zäh (Gewindefittings), W = weiß, B = schwarz</li>
</ul>
{parts(("EN", "genormt"), ("GJ", "Guss, Eisen"), ("S", "Grafit"), ("400", "R<sub>m</sub>"), ("18", "A in %"), ("LT", "tiefe Temp."))}
<p><strong>Achtung:</strong> Gusseisen hat die Zugfestigkeit R<sub>m</sub> im Namen, Stahl die Streckgrenze R<sub>e</sub>.</p>
""",
 quiz_content=BOOK("Tabelle „Kurznamen von Gusseisen“. " + VERZ),
)

M[6] = dict(
 card=("📋", "Modul 6: Den Lieferschein prüfen", "Welche Position passt nicht zum Einsatzort?"),
 card_locked="Gesperrt. Schließe zuerst die Module 1 bis 5 ab.",
 title="Modul 6: Den Lieferschein prüfen",
 full=f"""
<p>Super, du hast das Profi-Modul freigeschaltet! Jetzt prüfst du die Lieferung für Herrn Brandl.</p>
{SITUATION}
<h3>Lieferschein Nr. 4711 – Großhandel Meier</h3>
{LIEFERSCHEIN}
<h3>So gehst du vor</h3>
<ul>
<li><strong>Planen:</strong> In welcher Reihenfolge prüfst du eine Position?</li>
<li><strong>Entscheiden:</strong> Welche Tabelle brauchst du? Nimm die Entscheidungshilfe aus Modul 3.</li>
<li><strong>Ausführen:</strong> Entschlüssele jede Bezeichnung. Passt sie zum Einsatzort?</li>
<li><strong>Kontrollieren und bewerten:</strong> Welche Position ist falsch? Was muss nachbestellt werden?</li>
</ul>
<div class="info-box"><h4>💡 Tipp</h4><p>Achte beim Einsatzort auf <strong>Wasser</strong> (Rost), <strong>Wärme</strong>, <strong>Kälte</strong> und <strong>Stöße</strong>.</p></div>
""",
 short=f"""
{SITUATION}
{LIEFERSCHEIN}
<p>Achte auf Wasser, Wärme, Kälte und Stöße.</p>
""",
 quiz_content=SITUATION + LIEFERSCHEIN,
)

# ---------------------------------------------------------------- Seite bauen
N = len(M)
BASIC_N = 5
def build(variant):
    titles = {"full": "Werkstoffbezeichnung – Lernmodul", "short": "Werkstoffbezeichnung – Kompakt", "quiz": "Werkstoffbezeichnung – Quiz"}
    sub = {"full": "Was steckt hinter P235GH, 1.4401 und EN-GJL-200? Am Ende prüfst du einen Lieferschein.",
           "short": "Das Wichtigste in Kürze. Am Ende prüfst du einen Lieferschein.",
           "quiz": "Nur die Fragen. Teste, was du schon kannst."}[variant]
    cards = ""
    for n in range(1, N + 1):
        icon, t, d = M[n]["card"]
        locked = n > BASIC_N
        desc = M[n].get("card_locked", d) if locked else d
        cards += f'''
            <div class="module-card{(" advanced-card locked" if locked else "")}" id="card-{n}" onclick="openModule({n})">
                <div class="module-icon">{icon}</div>
                <div class="module-title">{t}</div>
                <div class="module-description">{desc}</div>
            </div>
'''
    data = {}
    for n in range(1, N + 1):
        content = M[n]["full"] if variant == "full" else M[n]["short"] if variant == "short" else M[n].get("quiz_content", "")
        data[n] = dict(title=M[n]["title"], content=content)

    header_hint = '<div class="book-hint">📘 Für viele Aufgaben brauchst du dein Tabellenbuch.</div>'
    return f'''<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{titles[variant]}</title>
    <style>{css}    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏷️ Werkstoff&shy;bezeichnung 🏷️</h1>
            <p>{sub}</p>
            {header_hint}
        </div>

        <div class="progress-bar">
            <div class="progress-fill" id="progress" style="width: 0%;">0 von {N} Modulen abgeschlossen</div>
        </div>

        <!-- MODULE GRID -->
        <div class="module-grid" id="module-grid">{cards}        </div>

        <!-- MODULE CONTENT SECTIONS -->
        <div id="module-content-container"></div>

        <!-- BADGE -->
        <div class="badge" id="badge">
            <div class="badge-icon">🏅</div>
            <h2>Herzlichen Glückwunsch!</h2>
            <p style="font-size: 20px;">Du hast alle Grundlagen-Module und das Profi-Modul geschafft.</p>
            <h2 id="expert-title" style="margin-top: 20px; color: #f8fafc;">LIEFERSCHEIN-PROFI!</h2>
        </div>
    </div>

    <script>
const modules = {json.dumps(data, ensure_ascii=False, indent=2)};

{TASKS_JS}
{ENGINE}
    </script>
</body>
</html>
'''

os.makedirs(OUT, exist_ok=True)
for v, fn in [("full", "werkstoffbezeichnung_komplett.html"), ("short", "werkstoffbezeichnung_kompakt.html"), ("quiz", "werkstoffbezeichnung_quiz.html")]:
    open(os.path.join(OUT, fn), "w", encoding="utf-8").write(build(v))
    print("geschrieben:", fn)
