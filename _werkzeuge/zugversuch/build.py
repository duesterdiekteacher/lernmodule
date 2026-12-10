# -*- coding: utf-8 -*-
"""Erzeugt die drei Varianten des Lernmoduls "Zugversuch" nach dem Aufbau der C#-Vorlage."""
import json, re, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "zugversuch")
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


# ---------------------------------------------------------------- Skizzen
F = 'font-family="Segoe UI, Arial"'
def nr(x, y, t, col="#fbbf24"):
    return (f'<circle cx="{x}" cy="{y}" r="13" fill="#0f172a" stroke="{col}" stroke-width="2"/>'
            f'<text x="{x}" y="{y+5}" fill="{col}" font-size="15" font-weight="bold" text-anchor="middle" {F}>{t}</text>')

SVG_DIAGRAMM = (
 '<svg viewBox="0 0 560 335" role="img" aria-label="Spannungs-Dehnungs-Diagramm eines weichen Stahls mit sieben Nummern">'
 '<defs><marker id="arZ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e2e8f0"/></marker></defs>'
 '<line x1="70" y1="270" x2="540" y2="270" stroke="#e2e8f0" stroke-width="2" marker-end="url(#arZ)"/>'
 '<line x1="70" y1="270" x2="70" y2="15" stroke="#e2e8f0" stroke-width="2" marker-end="url(#arZ)"/>'
 '<line x1="70" y1="50" x2="330" y2="50" stroke="#64748b" stroke-dasharray="4 4"/>'
 '<line x1="70" y1="110" x2="100" y2="110" stroke="#64748b" stroke-dasharray="4 4"/>'
 f'<text x="52" y="56" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle" {F}>?</text>'
 f'<text x="52" y="116" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle" {F}>?</text>'
 '<path d="M70,270 L100,110 L106,124 L112,116 L118,126 L124,118 L132,127 L140,122 Q200,55 330,50 Q420,52 470,92" fill="none" stroke="#f87171" stroke-width="3"/>'
 f'<text x="464" y="98" fill="#f87171" font-size="18" {F}>✕</text>'
 '<line x1="470" y1="92" x2="437" y2="270" stroke="#94a3b8" stroke-dasharray="5 4"/>'
 '<line x1="72" y1="290" x2="435" y2="290" stroke="#e2e8f0" stroke-width="2" marker-start="url(#arZ)" marker-end="url(#arZ)"/>'
 + nr(118, 200, 1) + '<line x1="105" y1="198" x2="88" y2="190" stroke="#fbbf24"/>'
 + nr(124, 88, 2)
 + nr(230, 118, 3) + '<line x1="230" y1="105" x2="225" y2="80" stroke="#fbbf24"/>'
 + nr(330, 26, 4)
 + nr(445, 42, 5) + '<line x1="438" y1="53" x2="430" y2="66" stroke="#fbbf24"/>'
 + nr(500, 100, 6)
 + nr(250, 290, 7) +
 f'<text x="300" y="325" fill="#cbd5e1" font-size="14" text-anchor="middle" {F}>Dehnung ε in %</text>'
 f'<text x="22" y="150" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 22 150)" {F}>Spannung R in N/mm²</text>'
 '</svg>')

def dim_h(x1, x2, y, lab, col="#e2e8f0", below=False):
    return (f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{col}" stroke-width="2" marker-start="url(#arP)" marker-end="url(#arP)"/>'
            f'<text x="{(x1+x2)/2}" y="{y+22 if below else y-7}" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle" {F}>{lab}</text>')

SVG_PROBE = (
 '<svg viewBox="0 0 580 290" role="img" aria-label="Probe vor dem Versuch und nach dem Bruch mit Buchstaben a bis d">'
 '<defs><marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e2e8f0"/></marker></defs>'
 f'<text x="10" y="20" fill="#38bdf8" font-size="14" {F}>vorher</text>'
 '<rect x="40" y="50" width="60" height="50" rx="4" fill="#475569" stroke="#94a3b8"/>'
 '<rect x="460" y="50" width="60" height="50" rx="4" fill="#475569" stroke="#94a3b8"/>'
 '<rect x="100" y="63" width="360" height="24" fill="#64748b" stroke="#94a3b8"/>'
 '<line x1="160" y1="58" x2="160" y2="92" stroke="#fbbf24" stroke-width="2"/><line x1="400" y1="58" x2="400" y2="92" stroke="#fbbf24" stroke-width="2"/>'
 '<line x1="160" y1="58" x2="160" y2="32" stroke="#94a3b8" stroke-dasharray="3 3"/><line x1="400" y1="58" x2="400" y2="32" stroke="#94a3b8" stroke-dasharray="3 3"/>'
 + dim_h(160, 400, 36, 'b') +
 '<line x1="130" y1="110" x2="130" y2="89" stroke="#e2e8f0" stroke-width="2" marker-end="url(#arP)"/>'
 '<line x1="130" y1="40" x2="130" y2="61" stroke="#e2e8f0" stroke-width="2" marker-end="url(#arP)"/>'
 f'<text x="130" y="128" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle" {F}>a</text>'
 f'<text x="10" y="160" fill="#38bdf8" font-size="14" {F}>nach dem Bruch (Stücke zusammengelegt)</text>'
 '<rect x="20" y="180" width="60" height="50" rx="4" fill="#475569" stroke="#94a3b8"/>'
 '<path d="M80,193 L262,193 Q285,194 296,199 L296,211 Q285,216 262,217 L80,217 Z" fill="#64748b" stroke="#94a3b8"/>'
 '<path d="M300,199 Q311,194 334,193 L500,193 L500,217 L334,217 Q311,216 300,211 Z" fill="#64748b" stroke="#94a3b8"/>'
 '<rect x="500" y="180" width="60" height="50" rx="4" fill="#475569" stroke="#94a3b8"/>'
 '<line x1="140" y1="188" x2="140" y2="222" stroke="#fbbf24" stroke-width="2"/><line x1="440" y1="188" x2="440" y2="222" stroke="#fbbf24" stroke-width="2"/>'
 '<line x1="140" y1="222" x2="140" y2="262" stroke="#94a3b8" stroke-dasharray="3 3"/><line x1="440" y1="222" x2="440" y2="262" stroke="#94a3b8" stroke-dasharray="3 3"/>'
 + dim_h(140, 440, 258, 'd', below=True) +
 '<line x1="298" y1="172" x2="298" y2="197" stroke="#e2e8f0" stroke-width="2" marker-end="url(#arP)"/>'
 '<line x1="298" y1="240" x2="298" y2="213" stroke="#e2e8f0" stroke-width="2" marker-end="url(#arP)"/>'
 f'<text x="318" y="178" fill="#fbbf24" font-size="18" font-weight="bold" {F}>c</text>'
 '</svg>')

def sketch(svg, title="", caption=""):
    t = f'<h4 style="color:#38bdf8; margin-bottom:10px;">{title}</h4>' if title else ""
    c = f'<p class="caption">{caption}</p>' if caption else ""
    return f'<div class="sketch">{t}{svg}{c}</div>'

BOOK = lambda txt: f'<div class="book-box"><h4>📘 Nimm dein Tabellenbuch</h4><p>{txt}</p></div>'

SITUATION = """
<div class="info-box">
<h4>🔧 Die Situation</h4>
<p>Du bist im ersten Lehrjahr bei der Hofmann Maschinenbau GmbH. Bei einer Lieferung Rundstahl sind von zwei Bündeln die Etiketten abgerissen.</p>
<p>Ein Bündel ist <strong>S235JR</strong>. Daraus baut der Betrieb Geländer und Halterungen. Das andere Bündel ist <strong>E295</strong>. Daraus werden Antriebswellen gedreht. Die müssen mehr aushalten.</p>
<p>Deine Ausbilderin Frau Schäfer sagt: „Von außen sehen beide gleich aus. Darum machen wir den Zugversuch.“</p>
</div>
"""

PROTOKOLL = table(["Probe", "d₀", "L₀", "Fₑ", "Fₘ", "Lᵤ"],
                  [["Bündel 1", "14 mm", "70 mm", "45,4 kN", "83,1 kN", "84,7 mm"]])

REGEL = """
<div class="info-box"><h4>✅ So entscheidest du</h4>
<p>Ein Stahl passt nur, wenn <strong>alle drei</strong> Werte passen:</p>
<ul>
<li>Re ist <strong>mindestens</strong> so groß wie der Tabellenwert.</li>
<li>Rm liegt <strong>zwischen</strong> den beiden Tabellenwerten.</li>
<li>A ist <strong>mindestens</strong> so groß wie der Tabellenwert.</li>
</ul></div>
"""

# ---------------------------------------------------------------- Inhalte
M = {}

M[1] = dict(
 card=("🔩", "Modul 1: Wozu der Zugversuch?", "Die Situation im Betrieb. Probe, Prüfmaschine und Ablauf."),
 title="Modul 1: Wozu der Zugversuch?",
 full=f"""
{SITUATION}
<h3>Was prüft der Zugversuch?</h3>
<p>Mit dem Zugversuch prüft man, wie viel ein Werkstoff aushält. Wann verformt er sich bleibend? Wann bricht er?</p>
<p>Die Ergebnisse heißen <strong>Festigkeitskennwerte</strong>. Für jeden genormten Stahl stehen sie im Tabellenbuch. Darum kann man so einen unbekannten Stahl erkennen.</p>

<h3>Die Probe</h3>
<p>Aus dem Werkstoff wird eine runde Probe gedreht. Sie heißt <strong>Proportionalstab</strong>. Auf der Probe markiert man die <strong>Anfangsmesslänge L₀</strong>. Sie hängt vom <strong>Anfangsdurchmesser d₀</strong> ab.</p>

<h3>Der Versuch</h3>
<p>Die Probe wird in die <strong>Zugprüfmaschine</strong> eingespannt. Die Maschine zieht die Probe <strong>langsam und gleichmäßig</strong> auseinander. Dabei misst sie die Zugkraft F und die Verlängerung der Probe.</p>

<h3>Was passiert mit der Probe?</h3>
<ol>
<li><strong>Elastisch:</strong> Zuerst dehnt sich die Probe nur ein wenig. Ohne Kraft geht sie wieder auf die alte Länge zurück – wie ein Gummiband.</li>
<li><strong>Fließen:</strong> An der <strong>Streckgrenze</strong> beginnt der Stahl zu „fließen“. Ab jetzt verformt er sich <strong>plastisch</strong>, also bleibend.</li>
<li><strong>Höchstkraft:</strong> Die Kraft steigt weiter bis zur Höchstkraft Fₘ.</li>
<li><strong>Einschnürung:</strong> Danach wird die Probe an einer Stelle dünner.</li>
<li><strong>Bruch:</strong> Schließlich bricht die Probe.</li>
</ol>

<h3>Spannung statt Kraft</h3>
<p>Eine dicke Probe hält mehr Kraft aus als eine dünne. Damit man Werkstoffe vergleichen kann, rechnet man die Kraft auf <strong>1 mm²</strong> Querschnitt um. Das ist die <strong>Spannung R</strong> in N/mm².</p>
""",
 short=f"""
{SITUATION}
<h3>Das Wichtigste</h3>
<ul>
<li>Der Zugversuch liefert die <strong>Festigkeitskennwerte</strong>. Mit dem Tabellenbuch erkennt man so den Stahl.</li>
<li>Probe: gedrehter <strong>Proportionalstab</strong> mit Anfangsdurchmesser d₀ und Anfangsmesslänge L₀.</li>
<li>Die Maschine zieht <strong>langsam und gleichmäßig</strong> und misst Kraft und Verlängerung.</li>
<li>Ablauf: <strong>elastisch</strong> (federt zurück) → <strong>Streckgrenze</strong> → <strong>plastisch</strong> (bleibend) → Höchstkraft → <strong>Einschnürung</strong> → <strong>Bruch</strong>.</li>
<li><strong>Spannung R</strong> = Kraft pro mm² in N/mm². So kann man verschieden dicke Proben vergleichen.</li>
</ul>
""",
 quiz_content=SITUATION,
)

M[2] = dict(
 card=("📈", "Modul 2: Das Spannungs-Dehnungs-Diagramm", "Die Kurve lesen und beschriften. Re und Rm ablesen."),
 title="Modul 2: Das Spannungs-Dehnungs-Diagramm",
 full=f"""
<h3>Was zeigt das Diagramm?</h3>
<p>Die Prüfmaschine zeichnet beim Versuch ein Diagramm:</p>
<ul>
<li><strong>Senkrecht:</strong> die Spannung R in N/mm².</li>
<li><strong>Waagerecht:</strong> die Dehnung ε in %. Das ist die Verlängerung im Verhältnis zur Anfangslänge.</li>
</ul>
{sketch(SVG_DIAGRAMM, "Weicher Stahl, z. B. S235JR", "Die Nummern sind die Aufgabe unten. Lies zuerst die Beschreibung.")}

<h3>Die Kurve Schritt für Schritt</h3>
<ul>
<li><strong>Gerade Linie:</strong> Die Spannung steigt gleichmäßig. Das ist der <strong>elastische Bereich</strong>.</li>
<li><strong>Zacken:</strong> Hier fängt der Stahl an zu fließen. Das ist die <strong>Streckgrenze Re</strong>.</li>
<li><strong>Kurve steigt weiter:</strong> Der Stahl verformt sich bleibend und wird dabei fester. Das ist der <strong>plastische Bereich (Verfestigung)</strong>.</li>
<li><strong>Höchster Punkt:</strong> Das ist die <strong>Zugfestigkeit Rm</strong>.</li>
<li><strong>Kurve fällt:</strong> Die Probe wird an einer Stelle dünner. Das ist die <strong>Einschnürung</strong>.</li>
<li><strong>Kreuz:</strong> Hier passiert der <strong>Bruch</strong>.</li>
<li><strong>Bruchdehnung A:</strong> Nach dem Bruch federt die Probe ein Stück zurück (gestrichelte Linie). Was bleibt, ist die bleibende Verlängerung.</li>
</ul>
<div class="info-box"><h4>🧠 Merke</h4><p><strong>Re</strong>: Bis hierhin federt der Stahl zurück. <strong>Rm</strong>: Mehr hält der Stahl nicht aus.</p></div>

<h3>Fest oder dehnbar?</h3>
<p>Je <strong>höher</strong> die Kurve, desto <strong>fester</strong> ist der Stahl. Je <strong>weiter rechts</strong> sie endet, desto <strong>dehnbarer</strong> (zäher) ist er.</p>
{BOOK("Im Tabellenbuch findest du ein Spannungs-Dehnungs-Diagramm bei der Tabelle „Zugversuch“. Tipp: Inhaltsverzeichnis oder Sachwortverzeichnis.")}
""",
 short=f"""
<h3>Das Diagramm</h3>
<p>Senkrecht: Spannung R in N/mm². Waagerecht: Dehnung ε in %.</p>
{sketch(SVG_DIAGRAMM, "Weicher Stahl, z. B. S235JR")}
<p>Gerade Linie = <strong>elastisch</strong>. Zacken = <strong>Streckgrenze Re</strong>. Anstieg = <strong>plastisch (Verfestigung)</strong>. Höchster Punkt = <strong>Zugfestigkeit Rm</strong>. Abfall = <strong>Einschnürung</strong>. Kreuz = <strong>Bruch</strong>. Bleibende Verlängerung = <strong>Bruchdehnung A</strong>.</p>
<p>Höher = fester. Weiter rechts = dehnbarer.</p>
""",
)

M[3] = dict(
 card=("📐", "Modul 3: Probe und Formeln", "Proportionalstab, Probenbezeichnung, Formeln und kN in N."),
 title="Modul 3: Probe und Formeln",
 full=f"""
<h3>Die Probe vorher und nachher</h3>
{sketch(SVG_PROBE, "", "Die Buchstaben sind die Aufgabe unten.")}
{table(["Größe", "Formelzeichen", "Wann?"], [
  ["Anfangsdurchmesser", "d₀", "vor dem Versuch"],
  ["Anfangsmesslänge", "L₀", "vor dem Versuch"],
  ["Messlänge nach dem Bruch", "Lᵤ", "Bruchstücke zusammenlegen, dann messen"],
  ["kleinster Durchmesser nach dem Bruch", "dᵤ", "an der Einschnürung"]])}

<h3>Der Proportionalstab</h3>
<p>Beim kurzen Proportionalstab ist die Messlänge <strong>5-mal so lang</strong> wie der Durchmesser:</p>
<div class="formula">L₀ = 5 · d₀ &nbsp;&nbsp;→&nbsp;&nbsp; d₀ = 10 mm ergibt L₀ = 50 mm</div>
<p>Die Bezeichnung <strong>Zugprobe DIN 50125 – A 10 × 50</strong> bedeutet: Form A, d₀ = 10 mm, L₀ = 50 mm.</p>
{BOOK("Suche die Tabelle „Zugproben“ (Inhalts- oder Sachwortverzeichnis). Dort stehen die Probenformen.")}

<h3>Die Formeln</h3>
<div class="formula">
Querschnitt: S₀ = π · d₀² / 4<br>
Streckgrenze: Re = Fₑ / S₀<br>
Zugfestigkeit: Rm = Fₘ / S₀<br>
Bruchdehnung: A = (Lᵤ − L₀) / L₀ · 100 %
</div>
<ul>
<li><strong>Fₑ</strong> = Kraft an der Streckgrenze</li>
<li><strong>Fₘ</strong> = Höchstkraft</li>
</ul>
{BOOK("Die Formeln stehen bei der Tabelle „Zugversuch“. Vergleiche mit deinem Tabellenbuch.")}

<h3>Wichtig: Einheiten!</h3>
<p>Prüfmaschinen zeigen die Kraft oft in <strong>kN</strong> (Kilonewton) an. In die Formeln muss die Kraft in <strong>N</strong>.</p>
<div class="formula">1 kN = 1000 N &nbsp;&nbsp;→&nbsp;&nbsp; 45,4 kN = 45 400 N<br>N : mm² = N/mm²</div>
""",
 short=f"""
{sketch(SVG_PROBE)}
<p>Vorher: d₀, L₀. Nachher: dᵤ (Einschnürung), Lᵤ (Stücke zusammenlegen).</p>
<div class="formula">L₀ = 5 · d₀ &nbsp;&nbsp; (A 10 × 50: Form A, d₀ = 10 mm, L₀ = 50 mm)</div>
<div class="formula">
S₀ = π · d₀² / 4<br>Re = Fₑ / S₀ &nbsp;&nbsp; Rm = Fₘ / S₀<br>A = (Lᵤ − L₀) / L₀ · 100 %
</div>
<p><strong>Achtung:</strong> 1 kN = 1000 N. Kraft immer in N einsetzen.</p>
{BOOK("Tabellen „Zugproben“ und „Zugversuch“. Tipp: Sachwortverzeichnis.")}
""",
 quiz_content=sketch(SVG_PROBE),
)

M[4] = dict(
 card=("🧮", "Modul 4: Kennwerte berechnen", "S₀, Re, Rm und A Schritt für Schritt ausrechnen."),
 title="Modul 4: Kennwerte berechnen",
 full=f"""
<h3>So rechnest du</h3>
<p>Ein Proportionalstab hat d₀ = 8 mm. Die Höchstkraft war Fₘ = 20 kN. Wie groß ist Rm?</p>
{table(["Schritt", "Rechnung"], [
  ["① Querschnitt", "S₀ = π · (8 mm)² / 4 = 50,3 mm² (auf eine Nachkommastelle gerundet)"],
  ["② Kraft in N", "Fₘ = 20 kN = 20 000 N"],
  ["③ Formel", "Rm = Fₘ / S₀"],
  ["④ Einsetzen", "Rm = 20 000 N / 50,3 mm²"],
  ["⑤ Ergebnis", "Rm ≈ <strong>398 N/mm²</strong> (auf ganze N/mm² gerundet)"]])}

<h3>Bruchdehnung</h3>
<p>Eine Probe hat L₀ = 40 mm. Nach dem Bruch misst man Lᵤ = 48 mm.</p>
{table(["Schritt", "Rechnung"], [
  ["① Verlängerung", "Lᵤ − L₀ = 48 mm − 40 mm = 8 mm"],
  ["② Durch L₀ teilen", "8 mm / 40 mm = 0,2"],
  ["③ Mal 100 %", "A = 0,2 · 100 % = <strong>20 %</strong>"]])}
<div class="info-box"><h4>💡 Tipp: Passt das Ergebnis?</h4><p>Re und Rm von Stahl liegen meist zwischen 200 und 700 N/mm². Kommt etwas wie 0,5 N/mm² heraus, hast du kN nicht in N umgerechnet.</p></div>
""",
 short=f"""
<h3>Beispiel</h3>
<p>d₀ = 8 mm, Fₘ = 20 kN: S₀ = 50,3 mm², Fₘ = 20 000 N, Rm = 20 000 N / 50,3 mm² ≈ <strong>398 N/mm²</strong>.</p>
<p>L₀ = 40 mm, Lᵤ = 48 mm: A = 8 / 40 · 100 % = <strong>20 %</strong>.</p>
<p><strong>Kontrolle:</strong> Stahl hat etwa 200 … 700 N/mm². 0,5 N/mm² heißt: kN nicht umgerechnet.</p>
""",
)

M[5] = dict(
 card=("📘", "Modul 5: S235JR oder E295?", "Werte aus dem Tabellenbuch holen und entscheiden."),
 card_locked="Gesperrt. Schließe zuerst die Module 1 bis 4 ab.",
 title="Modul 5: S235JR oder E295?",
 full=f"""
<h3>Die Werte aus dem Tabellenbuch</h3>
<p>Super, du hast das Profi-Modul freigeschaltet! Jetzt brauchst du die Sollwerte der beiden Stähle.</p>
{BOOK("Suche die Tabelle „Unlegierte Baustähle“ (Sachwortverzeichnis: Baustahl). Nimm die Werte für eine Dicke bis 16 mm. Je nach Auflage können die Werte leicht abweichen.")}
<p>Für jeden Stahl brauchst du drei Werte:</p>
<ul>
<li><strong>Re</strong>: Streckgrenze, mindestens</li>
<li><strong>Rm</strong>: Zugfestigkeit, von … bis</li>
<li><strong>A</strong>: Bruchdehnung, mindestens</li>
</ul>
<div class="info-box"><h4>🔎 Tipp</h4><p>Die Zahl im Namen verrät die Streckgrenze: S<strong>235</strong>JR hat Re mindestens 235 N/mm².</p></div>
{REGEL}
""",
 short=f"""
{BOOK("Tabelle „Unlegierte Baustähle“ (Sachwortverzeichnis: Baustahl), Dicke bis 16 mm.")}
<p>Die Zahl im Namen ist die Mindest-Streckgrenze.</p>
{REGEL}
""",
)

M[6] = dict(
 card=("🏷️", "Modul 6: Bündel 1 auswerten", "Prüfprotokoll ausrechnen und die Etiketten wieder anbringen."),
 card_locked="Gesperrt. Danach wertest du das echte Prüfprotokoll aus.",
 title="Modul 6: Bündel 1 auswerten",
 full=f"""
<h3>Das Prüfprotokoll</h3>
<p>Frau Schäfer hat aus Bündel 1 eine Probe gedreht und gezogen. Hier ist das Protokoll:</p>
{PROTOKOLL}
<h3>So gehst du vor</h3>
<ol>
<li>Kräfte in N umrechnen.</li>
<li>Querschnitt S₀ berechnen.</li>
<li>Re, Rm und A berechnen.</li>
<li>Mit deinen Tabellenwerten aus Modul 5 vergleichen.</li>
<li>Entscheiden: Welcher Stahl ist in Bündel 1?</li>
</ol>
{REGEL}
""",
 short=f"""
<h3>Prüfprotokoll Bündel 1</h3>
{PROTOKOLL}
{REGEL}
""",
 quiz_content=f"<h3>Prüfprotokoll Bündel 1</h3>{PROTOKOLL}",
)

TOPIC = dict(
 folder="zugversuch", file="zugversuch", icon="🔩", h1="🔩 Zugversuch 🔩",
 titles={"full": "Zugversuch – Lernmodul", "short": "Zugversuch – Kompakt", "quiz": "Zugversuch – Quiz"},
 sub={"full": "Festigkeitskennwerte von Stahl ermitteln. Am Ende findest du heraus, welcher Stahl in Bündel 1 ist.",
      "short": "Das Wichtigste in Kürze. Am Ende wertest du ein Prüfprotokoll aus.",
      "quiz": "Nur die Fragen. Teste, was du schon kannst."},
 hint='<div class="book-hint">📘 Du brauchst dein Tabellenbuch und einen Taschenrechner.</div>',
 expert="ZUGVERSUCH-PROFI!",
 js_prefix="const SVG_DIAGRAMM = " + json.dumps(SVG_DIAGRAMM, ensure_ascii=False) + ";\nconst SVG_PROBE = " + json.dumps(SVG_PROBE, ensure_ascii=False) + ";\n",
)

# ---------------------------------------------------------------- Seite bauen
N_MOD = len(M)
N_BASIC = TOPIC.get("basic", 4)

def build(variant):
    cards = ""
    for n in range(1, N_MOD + 1):
        icon, t, d = M[n]["card"]
        locked = n > N_BASIC
        desc = M[n].get("card_locked", d) if locked else d
        cards += f'''
            <div class="module-card{(" advanced-card locked" if locked else "")}" id="card-{n}" onclick="openModule({n})">
                <div class="module-icon">{icon}</div>
                <div class="module-title">{t}</div>
                <div class="module-description">{desc}</div>
            </div>
'''
    data = {}
    for n in range(1, N_MOD + 1):
        if variant == "full":
            content = M[n]["full"]
        elif variant == "short":
            content = M[n]["short"]
        else:
            content = M[n].get("quiz_content", "")
        data[n] = dict(title=M[n]["title"], content=content)

    return f'''<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{TOPIC["titles"][variant]}</title>
    <style>{css}    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{TOPIC["h1"]}</h1>
            <p>{TOPIC["sub"][variant]}</p>
            {TOPIC["hint"]}
        </div>

        <div class="progress-bar">
            <div class="progress-fill" id="progress" style="width: 0%;">0 von {N_MOD} Modulen abgeschlossen</div>
        </div>

        <!-- MODULE GRID -->
        <div class="module-grid" id="module-grid">{cards}        </div>

        <!-- MODULE CONTENT SECTIONS -->
        <div id="module-content-container"></div>

        <!-- BADGE -->
        <div class="badge" id="badge">
            <div class="badge-icon">🏅</div>
            <h2>Herzlichen Glückwunsch!</h2>
            <p style="font-size: 20px;">Du hast alle Grundlagen- und Profi-Module geschafft.</p>
            <h2 id="expert-title" style="margin-top: 20px; color: #f8fafc;">{TOPIC["expert"]}</h2>
        </div>
    </div>

    <script>
const modules = {json.dumps(data, ensure_ascii=False, indent=2)};

{TOPIC.get("js_prefix", "")}
{TASKS_JS}
{ENGINE}
    </script>
</body>
</html>
'''

os.makedirs(OUT, exist_ok=True)
f = TOPIC["file"]
for v, fn in [("full", f + "_komplett.html"), ("short", f + "_kompakt.html"), ("quiz", f + "_quiz.html")]:
    open(os.path.join(OUT, fn), "w", encoding="utf-8").write(build(v))
    print("geschrieben:", fn)
