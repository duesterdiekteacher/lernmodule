# -*- coding: utf-8 -*-
"""Erzeugt die drei Varianten des Lernmoduls "Kerbschlagbiegeversuch" nach dem Aufbau der C#-Vorlage."""
import json, re, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "kerbschlagbiegeversuch")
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
import math
F = 'font-family="Segoe UI, Arial"'
def nr(x, y, t, col="#fbbf24"):
    return (f'<circle cx="{x:.0f}" cy="{y:.0f}" r="13" fill="#0f172a" stroke="{col}" stroke-width="2"/>'
            f'<text x="{x:.0f}" y="{y+5:.0f}" fill="{col}" font-size="15" font-weight="bold" text-anchor="middle" {F}>{t}</text>')
def ln(x1, y1, x2, y2, col="#fbbf24", w=1.5, dash=""):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{col}" stroke-width="{w}"{d}/>'

# --- Pendelschlagwerk
P = (280, 110); L = 210
a0 = math.radians(25); H = (P[0] + L*math.cos(a0), P[1] - L*math.sin(a0))
a1 = math.radians(35); H2 = (P[0] - L*math.cos(a1), P[1] + L*math.sin(a1))
low = P[1] + L
arcpts = []
for k in range(61):
    ang = math.radians(-25) + k/60*(math.radians(215) - math.radians(-25))   # Winkel ab +x, Uhrzeigersinn nach unten
    arcpts.append((P[0] + L*math.cos(ang), P[1] + L*math.sin(ang)))
arcpath = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in arcpts)
skala = ""
for k in range(9):
    ang = math.radians(195 + k*10)
    skala += ln(P[0] + 52*math.cos(ang), P[1] + 52*math.sin(ang), P[0] + 64*math.cos(ang), P[1] + 64*math.sin(ang), "#cbd5e1", 1.2)
sz = math.radians(230)
SVG_PENDEL = (
 '<svg viewBox="0 -18 560 398" role="img" aria-label="Pendelschlagwerk mit sechs Nummern">'
 f'<path d="{arcpath}" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="3 5"/>'
 f'<polygon points="268,{P[1]} 292,{P[1]} 305,338 255,338" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>'
 '<rect x="170" y="338" width="220" height="16" rx="3" fill="#475569" stroke="#94a3b8"/>'
 f'<path d="M {P[0]+70*math.cos(math.radians(190)):.1f} {P[1]+70*math.sin(math.radians(190)):.1f} A 70 70 0 0 1 {P[0]+70*math.cos(math.radians(280)):.1f} {P[1]+70*math.sin(math.radians(280)):.1f}" fill="none" stroke="#cbd5e1" stroke-width="2"/>'
 + skala +
 ln(P[0], P[1], P[0] + 66*math.cos(sz), P[1] + 66*math.sin(sz), "#f87171", 3) +
 ln(P[0], P[1], H[0], H[1], "#e2e8f0", 5) +
 f'<circle cx="{H[0]:.1f}" cy="{H[1]:.1f}" r="22" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/>' +
 ln(P[0], P[1], H2[0], H2[1], "#94a3b8", 2, "6 5") +
 f'<circle cx="{H2[0]:.1f}" cy="{H2[1]:.1f}" r="22" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>'
 f'<circle cx="{P[0]}" cy="{P[1]}" r="6" fill="#e2e8f0"/>'
 '<rect x="262" y="326" width="36" height="12" fill="#38bdf8" stroke="#e0f2fe"/>'
 # Hoehen
 + ln(H[0] + 25, H[1], 535, H[1], "#64748b", 1, "4 4") + ln(305, low, 535, low, "#64748b", 1, "4 4")
 + ln(520, H[1] + 4, 520, low - 4, "#e2e8f0", 2) +
 f'<polygon points="520,{H[1]:.1f} 515,{H[1]+10:.1f} 525,{H[1]+10:.1f}" fill="#e2e8f0"/><polygon points="520,{low} 515,{low-10} 525,{low-10}" fill="#e2e8f0"/>'
 + ln(H2[0] - 25, H2[1], 25, H2[1], "#64748b", 1, "4 4") + ln(255, low, 25, low, "#64748b", 1, "4 4")
 + ln(40, H2[1] + 4, 40, low - 4, "#e2e8f0", 2) +
 f'<polygon points="40,{H2[1]:.1f} 35,{H2[1]+10:.1f} 45,{H2[1]+10:.1f}" fill="#e2e8f0"/><polygon points="40,{low} 35,{low-10} 45,{low-10}" fill="#e2e8f0"/>'
 # Nummern
 + ln(H[0] - 10, H[1] + 20, H[0] - 40, H[1] + 50) + nr(H[0] - 48, H[1] + 58, 1)
 + ln(P[0] - 60, P[1] - 40, P[0] - 110, P[1] - 75) + nr(P[0] - 120, P[1] - 82, 2)
 + ln(P[0] + 40*math.cos(sz), P[1] + 40*math.sin(sz), P[0] - 110, P[1] - 5) + nr(P[0] - 122, P[1] - 2, 3)
 + ln(298, 332, 350, 360) + nr(362, 362, 4)
 + nr(546, (H[1] + low)/2, 5)
 + nr(16, (H2[1] + low)/2, 6) +
 '</svg>')

# --- Probe mit V-Kerb, Hammer von oben
SVG_PROBE = (
 '<svg viewBox="0 0 560 270" role="img" aria-label="Kerbschlagprobe mit V-Kerb und Buchstaben a bis d">'
 '<defs><marker id="arK" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e2e8f0"/></marker></defs>'
 # Hammer
 '<path d="M262,20 L298,20 L298,52 L280,72 L262,52 Z" fill="#f59e0b" stroke="#fde68a"/>'
 f'<text x="310" y="45" fill="#fde68a" font-size="14" {F}>Hammer</text>'
 # Probe
 '<path d="M100,80 L460,80 L460,150 L291,150 L280,124 L269,150 L100,150 Z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/>'
 # Widerlager
 '<polygon points="80,150 140,150 140,200 80,200" fill="#334155" stroke="#94a3b8"/>'
 '<polygon points="420,150 480,150 480,200 420,200" fill="#334155" stroke="#94a3b8"/>'
 f'<text x="110" y="220" fill="#94a3b8" font-size="13" text-anchor="middle" {F}>Widerlager</text>'
 f'<text x="450" y="220" fill="#94a3b8" font-size="13" text-anchor="middle" {F}>Widerlager</text>'
 # a: Laenge
 '<line x1="100" y1="150" x2="100" y2="250" stroke="#64748b" stroke-dasharray="3 3"/><line x1="460" y1="150" x2="460" y2="250" stroke="#64748b" stroke-dasharray="3 3"/>'
 '<line x1="102" y1="244" x2="458" y2="244" stroke="#e2e8f0" stroke-width="2" marker-start="url(#arK)" marker-end="url(#arK)"/>'
 f'<text x="280" y="238" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle" {F}>a</text>'
 # b: Hoehe
 '<line x1="460" y1="80" x2="525" y2="80" stroke="#64748b" stroke-dasharray="3 3"/><line x1="460" y1="150" x2="525" y2="150" stroke="#64748b" stroke-dasharray="3 3"/>'
 '<line x1="515" y1="82" x2="515" y2="148" stroke="#e2e8f0" stroke-width="2" marker-start="url(#arK)" marker-end="url(#arK)"/>'
 f'<text x="535" y="121" fill="#fbbf24" font-size="18" font-weight="bold" {F}>b</text>'
 # c: Hoehe unter dem Kerb
 '<line x1="280" y1="124" x2="370" y2="124" stroke="#64748b" stroke-dasharray="3 3"/>'
 '<line x1="360" y1="82" x2="360" y2="122" stroke="#e2e8f0" stroke-width="2" marker-start="url(#arK)" marker-end="url(#arK)"/>'
 f'<text x="372" y="108" fill="#fbbf24" font-size="18" font-weight="bold" {F}>c</text>'
 # d: Winkel
 '<path d="M273,141 Q280,145 287,141" fill="none" stroke="#fbbf24" stroke-width="2"/>'
 '<line x1="276" y1="160" x2="240" y2="185" stroke="#fbbf24"/>'
 f'<text x="230" y="195" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle" {F}>d</text>'
 '</svg>')

# --- Kurve Schlagenergie ueber Temperatur
def kv(T, Tm, w=9.0, lo=6.0, hi=130.0):
    return lo + (hi - lo) / (1 + math.exp(-(T - Tm) / w))
def X(T): return 80 + (T + 80) * (440 / 140)
def Y(J): return 280 - J * (250 / 160)
grid = ""
for J in range(0, 161, 20):
    grid += ln(80, Y(J), 520, Y(J), "#1e293b", 1) + f'<text x="72" y="{Y(J)+5:.1f}" fill="#94a3b8" font-size="13" text-anchor="end" {F}>{J}</text>'
for T in range(-80, 61, 20):
    grid += ln(X(T), 30, X(T), 280, "#1e293b", 1) + f'<text x="{X(T):.1f}" y="298" fill="#94a3b8" font-size="13" text-anchor="middle" {F}>{T}</text>'
pts = " L".join(f"{X(T):.1f},{Y(kv(T, -10)):.1f}" for T in range(-80, 61, 2))
SVG_KURVE = (
 '<svg viewBox="0 0 560 330" role="img" aria-label="Verbrauchte Schlagenergie über der Temperatur mit drei Nummern">' + grid +
 ln(80, 280, 525, 280, "#e2e8f0", 2) + ln(80, 280, 80, 25, "#e2e8f0", 2) +
 f'<path d="M{pts}" fill="none" stroke="#38bdf8" stroke-width="3"/>'
 + nr(X(35), Y(150), 1) + nr(X(-2), Y(95), 2) + ln(X(-4), Y(88), X(-10), Y(70)) + nr(X(-60), Y(30), 3) +
 f'<text x="300" y="322" fill="#cbd5e1" font-size="14" text-anchor="middle" {F}>Prüftemperatur in °C</text>'
 f'<text x="22" y="155" fill="#cbd5e1" font-size="14" text-anchor="middle" transform="rotate(-90 22 155)" {F}>verbrauchte Schlagenergie in J</text>'
 '</svg>')

def sketch(svg, title="", caption=""):
    t = f'<h4 style="color:#38bdf8; margin-bottom:10px;">{title}</h4>' if title else ""
    c = f'<p class="caption">{caption}</p>' if caption else ""
    return f'<div class="sketch">{t}{svg}{c}</div>'

BOOK = lambda txt: f'<div class="book-box"><h4>📘 Nimm dein Tabellenbuch</h4><p>{txt}</p></div>'

SITUATION = """
<div class="info-box">
<h4>🔧 Die Situation</h4>
<p>Du bist im ersten Lehrjahr bei der Hofmann Maschinenbau GmbH. An einem kalten Wintermorgen (−15 °C) ist auf dem Hof eine <strong>Halterung aus Stahl</strong> gebrochen. Ein Stapler hat sie nur leicht angestoßen.</p>
<p>Die Halterung hat sich vorher <strong>kaum verformt</strong>. Die Bruchfläche <strong>glänzt</strong> und sieht <strong>körnig</strong> aus. Laut Werkstoffzeugnis ist sie aus <strong>S235JR</strong>.</p>
<p>Deine Ausbilderin Frau Schäfer sagt: „Das war ein Sprödbruch. Der Zugversuch hilft hier nicht weiter. Dafür gibt es den Kerbschlagbiegeversuch.“</p>
</div>
"""

KURZ = table(["Teil des Kurzzeichens", "Bedeutung"], [
  ["K", "Kerbschlagbiegeversuch"],
  ["U oder V", "Kerbform: U-Kerb oder V-Kerb"],
  ["tiefgestellte Zahl (2 oder 8)", "Radius der Hammerfinne in mm"],
  ["weitere Zahl (z. B. 150)", "Arbeitsvermögen des Hammers in J. <strong>Fehlt sie, sind es 300 J.</strong>"],
  ["Zahl hinter dem „=“", "verbrauchte Schlagenergie in J"]])

# ---------------------------------------------------------------- Inhalte
M = {}

M[1] = dict(
 card=("💥", "Modul 1: Zäh oder spröde?", "Die Situation im Betrieb. Was prüft der Kerbschlagbiegeversuch?"),
 title="Modul 1: Zäh oder spröde?",
 full=f"""
{SITUATION}
<h3>Schlagartige Belastung</h3>
<p>Viele Bauteile werden nicht langsam belastet, sondern <strong>schlagartig</strong>. Beispiele: ein Stoß mit dem Stapler, ein Hammerschlag, ein Aufprall.</p>
<p>Dann ist wichtig: Ist der Werkstoff <strong>zäh</strong> oder <strong>spröde</strong>?</p>
<ul>
<li><strong>Zäh:</strong> Der Werkstoff verformt sich deutlich, bevor er bricht. Man sieht den Schaden rechtzeitig.</li>
<li><strong>Spröde:</strong> Der Werkstoff bricht plötzlich und fast ohne Verformung – wie Glas.</li>
</ul>

<h3>Was prüft der Kerbschlagbiegeversuch?</h3>
<p>Er prüft die <strong>Zähigkeit</strong> eines Werkstoffs bei <strong>schlagartiger Belastung</strong>. Ein Pendelhammer schlägt eine gekerbte Probe mit einem Schlag durch. Man misst, wie viel Energie dabei <strong>verbraucht</strong> wird.</p>
<div class="info-box"><h4>🧠 Merke</h4><p>Viel verbrauchte Energie = <strong>zäh</strong>. Wenig verbrauchte Energie = <strong>spröde</strong>.</p></div>

<h3>So sieht der Bruch aus</h3>
{table(["", "zäher Bruch", "spröder Bruch"], [
  ["Verformung", "stark verformt", "kaum verformt"],
  ["Bruchfläche", "matt, zerklüftet", "glänzend, körnig"],
  ["verbrauchte Energie", "viel", "wenig"]])}
<h3>Warum hilft der Zugversuch hier nicht?</h3>
<p>Beim Zugversuch wird die Probe <strong>langsam</strong> gezogen. Ein Stahl kann im Zugversuch gute Werte haben und trotzdem bei einem <strong>Schlag</strong> und bei <strong>Kälte</strong> spröde brechen.</p>
""",
 short=f"""
{SITUATION}
<h3>Das Wichtigste</h3>
<ul>
<li>Der Kerbschlagbiegeversuch prüft die <strong>Zähigkeit</strong> bei <strong>schlagartiger</strong> Belastung.</li>
<li><strong>Zäh:</strong> verformt sich vor dem Bruch, Bruchfläche matt und zerklüftet, viel Energie.</li>
<li><strong>Spröde:</strong> bricht fast ohne Verformung, Bruchfläche glänzend und körnig, wenig Energie.</li>
<li>Der Zugversuch belastet langsam. Er zeigt nicht, wie sich ein Stahl beim Schlag verhält.</li>
</ul>
""",
 quiz_content=SITUATION,
)

M[2] = dict(
 card=("🔨", "Modul 2: Das Pendelschlagwerk", "Aufbau beschriften und den Ablauf des Versuchs ordnen."),
 title="Modul 2: Das Pendelschlagwerk",
 full=f"""
<h3>Der Aufbau</h3>
{sketch(SVG_PENDEL, "Pendelschlagwerk (Charpy)", "Die Nummern sind die Aufgabe unten. Lies zuerst den Text.")}
<ul>
<li>Der schwere <strong>Pendelhammer</strong> hängt an einem Drehpunkt.</li>
<li>Unten liegt die <strong>Probe</strong> auf zwei <strong>Widerlagern</strong>.</li>
<li>Oben am Drehpunkt sitzt eine <strong>Skala</strong> mit einem <strong>Schleppzeiger</strong>.</li>
</ul>

<h3>Der Ablauf</h3>
<ol>
<li>Die Probe wird auf die Widerlager gelegt. Die <strong>Kerbe zeigt vom Hammer weg</strong>. Der Hammer trifft die Probe also auf der Rückseite der Kerbe.</li>
<li>Der Hammer wird auf die <strong>Fallhöhe h₁</strong> angehoben und eingerastet.</li>
<li>Der Hammer wird ausgelöst. Er schlägt die Probe mit <strong>einem einzigen Schlag</strong> durch.</li>
<li>Danach schwingt er auf der anderen Seite weiter bis zur <strong>Steighöhe h₂</strong>.</li>
<li>Der <strong>Schleppzeiger</strong> bleibt am höchsten Punkt stehen. Auf der Skala liest man die <strong>verbrauchte Schlagenergie</strong> in Joule (J) ab.</li>
</ol>

<h3>Was sagt die Steighöhe?</h3>
<ul>
<li><strong>Zäher Werkstoff:</strong> Er bremst den Hammer stark. h₂ ist <strong>klein</strong>. Es wurde <strong>viel</strong> Energie verbraucht.</li>
<li><strong>Spröder Werkstoff:</strong> Er bricht leicht. h₂ ist fast so groß wie h₁. Es wurde <strong>wenig</strong> Energie verbraucht.</li>
</ul>
{BOOK("Eine Skizze des Pendelschlagwerks findest du bei „Kerbschlagbiegeversuch nach Charpy“. Tipp: Inhalts- oder Sachwortverzeichnis.")}
""",
 short=f"""
{sketch(SVG_PENDEL, "Pendelschlagwerk (Charpy)")}
<p>Teile: <strong>Pendelhammer</strong>, <strong>Probe</strong> auf zwei Widerlagern, <strong>Skala</strong> mit <strong>Schleppzeiger</strong>, Fallhöhe <strong>h₁</strong>, Steighöhe <strong>h₂</strong>.</p>
<p>Ablauf: Probe einlegen (Kerbe vom Hammer weg) → Hammer auf h₁ anheben → auslösen, ein Schlag → Hammer schwingt bis h₂ → Energie am Schleppzeiger ablesen.</p>
<p>h₂ klein = viel Energie = zäh. h₂ groß = wenig Energie = spröde.</p>
""",
 quiz_content=sketch(SVG_PENDEL),
)

M[3] = dict(
 card=("🏷️", "Modul 3: Probe und Kurzzeichen", "Normalproben mit U- und V-Kerb. Kurzzeichen wie KV₂ = 40 J lesen."),
 title="Modul 3: Probe und Kurzzeichen",
 full=f"""
<h3>Die Normalprobe</h3>
<p>Damit Ergebnisse vergleichbar sind, sind die Proben <strong>genormt</strong> (DIN EN ISO 148-1). Die Probe ist ein kleiner Vierkant mit einer <strong>Kerbe</strong> in der Mitte.</p>
{sketch(SVG_PROBE, "Probe mit V-Kerb auf den Widerlagern", "Die Buchstaben sind die Aufgabe unten.")}
<ul>
<li>Es gibt zwei Kerbformen: den <strong>U-Kerb</strong> und den <strong>V-Kerb</strong>.</li>
<li>Die Kerbe legt fest, <strong>wo</strong> die Probe bricht. Sie macht die Probe empfindlicher. So zeigt sich sprödes Verhalten deutlich.</li>
<li>Die Probe muss sauber bearbeitet sein (sehr glatte Oberfläche).</li>
</ul>
{BOOK("Die Maße der Normalproben stehen bei „Kerbschlagbiegeversuch nach Charpy“ in der Tabelle „Kerbschlagproben“. Tipp: Sachwortverzeichnis.")}

<h3>Das Kurzzeichen</h3>
<p>Das Ergebnis schreibt man mit einem Kurzzeichen, z. B. <strong>KV₂ = 40 J</strong>.</p>
{KURZ}
<div class="info-box"><h4>💡 Beispiele</h4>
<p><strong>KU₈ = 95 J:</strong> U-Kerb, Hammerfinne R = 8 mm, Hammer mit 300 J (keine weitere Zahl), verbraucht 95 J.</p>
<p><strong>KV₂150 = 64 J:</strong> V-Kerb, Hammerfinne R = 2 mm, Hammer mit 150 J, verbraucht 64 J.</p>
</div>
""",
 short=f"""
{sketch(SVG_PROBE, "Probe mit V-Kerb")}
<p>Genormte Probe mit <strong>U-Kerb</strong> oder <strong>V-Kerb</strong>. Die Kerbe legt die Bruchstelle fest.</p>
{BOOK("Tabelle „Kerbschlagproben“ bei „Kerbschlagbiegeversuch nach Charpy“.")}
{KURZ}
""",
 quiz_content=sketch(SVG_PROBE) + KURZ,
)

M[4] = dict(
 card=("❄️", "Modul 4: Kälte macht spröde", "Hochlage, Steilabfall, Tieflage. Was bedeuten JR, J0 und J2?"),
 title="Modul 4: Kälte macht spröde",
 full=f"""
<h3>Der Einfluss der Temperatur</h3>
<p>Viele Stähle sind bei Raumtemperatur zäh. Bei <strong>Kälte</strong> werden sie aber <strong>spröde</strong>. Darum prüft man Proben bei verschiedenen Temperaturen und trägt die Ergebnisse in ein Diagramm ein.</p>
{sketch(SVG_KURVE, "Verbrauchte Schlagenergie über der Temperatur", "Die Nummern sind die Aufgabe unten.")}
<ul>
<li><strong>Hochlage:</strong> hohe Schlagenergie. Der Stahl ist <strong>zäh</strong>.</li>
<li><strong>Steilabfall</strong> (Übergangsbereich): Die Schlagenergie fällt bei sinkender Temperatur stark ab.</li>
<li><strong>Tieflage:</strong> niedrige Schlagenergie. Der Stahl ist <strong>spröde</strong>.</li>
</ul>

<h3>Gütegruppen bei Baustählen</h3>
<p>Im Kurznamen von Baustählen steht hinten ein <strong>Zusatzsymbol</strong>, z. B. S235<strong>JR</strong> oder S235<strong>J2</strong>. Es sagt: Bei dieser <strong>Prüftemperatur</strong> erreicht der Stahl mindestens <strong>27 J</strong>.</p>
{BOOK("Suche die Tabelle „Haupt- und Zusatzsymbole für Stähle“ (Sachwortverzeichnis: Stahlbezeichnung oder Kurznamen). Dort findest du die Prüftemperaturen zu JR, J0 und J2.")}
<div class="info-box"><h4>🧠 Merke</h4><p>Je <strong>tiefer</strong> die Prüftemperatur der Gütegruppe, desto <strong>kälter</strong> darf es werden, bis der Stahl spröde wird.</p></div>
""",
 short=f"""
{sketch(SVG_KURVE, "Schlagenergie über der Temperatur")}
<p><strong>Hochlage</strong> = zäh. <strong>Steilabfall</strong> = Übergang. <strong>Tieflage</strong> = spröde.</p>
<p>Zusatzsymbol (JR, J0, J2): Bei dieser Prüftemperatur erreicht der Stahl mindestens 27 J.</p>
{BOOK("Tabelle „Haupt- und Zusatzsymbole für Stähle“.")}
""",
 quiz_content=sketch(SVG_KURVE),
)

M[5] = dict(
 card=("🧮", "Modul 5: Schlagenergie berechnen", "Aus Fallhöhe und Steighöhe die verbrauchte Energie ausrechnen."),
 card_locked="Gesperrt. Schließe zuerst die Module 1 bis 4 ab.",
 title="Modul 5: Schlagenergie berechnen",
 full=f"""
<h3>Wo bleibt die Energie?</h3>
<p>Super, du hast das Profi-Modul freigeschaltet!</p>
<p>Oben auf der Fallhöhe h₁ hat der Hammer <strong>Lageenergie</strong>. Nach dem Schlag kommt er nur noch bis zur Steighöhe h₂. Die Differenz hat die Probe <strong>verbraucht</strong>.</p>
<div class="formula">
W = F · (h₁ − h₂)<br>
Arbeitsvermögen: W<sub>max</sub> = F · h₁
</div>
<ul>
<li><strong>W</strong> = verbrauchte Schlagenergie in J (1 J = 1 N · m)</li>
<li><strong>F</strong> = Gewichtskraft des Hammers in N</li>
<li><strong>h₁</strong> = Fallhöhe in m, <strong>h₂</strong> = Steighöhe in m</li>
</ul>
<h3>Beispiel</h3>
{table(["Schritt", "Rechnung"], [
  ["① Höhenunterschied", "h₁ − h₂ = 1,5 m − 0,63 m = 0,87 m"],
  ["② Formel", "W = F · (h₁ − h₂)"],
  ["③ Einsetzen", "W = 200 N · 0,87 m"],
  ["④ Ergebnis", "W = <strong>174 J</strong>"],
  ["⑤ Arbeitsvermögen", "W<sub>max</sub> = 200 N · 1,5 m = 300 J"],
  ["⑥ Kurzzeichen (U-Kerb, R = 8 mm)", "<strong>KU₈ = 174 J</strong>"]])}
<div class="info-box"><h4>💡 Tipp</h4><p>Höhen in <strong>m</strong> einsetzen, nicht in mm. Dann kommt das Ergebnis direkt in J heraus.</p></div>
""",
 short=f"""
<div class="formula">W = F · (h₁ − h₂) &nbsp;&nbsp;&nbsp; W<sub>max</sub> = F · h₁</div>
<p>Beispiel: F = 200 N, h₁ = 1,5 m, h₂ = 0,63 m → W = 200 N · 0,87 m = <strong>174 J</strong>. W<sub>max</sub> = 300 J.</p>
<p>Höhen in m einsetzen.</p>
""",
)

M[6] = dict(
 card=("🔍", "Modul 6: Warum ist die Halterung gebrochen?", "Diagramm auswerten und einen besseren Stahl auswählen."),
 card_locked="Gesperrt. Danach klärst du den Schadensfall aus Modul 1.",
 title="Modul 6: Warum ist die Halterung gebrochen?",
 full=f"""
{SITUATION}
<h3>Die Versuchsreihe</h3>
<p>Frau Schäfer hat Proben aus <strong>S235JR</strong> und aus <strong>S235J2</strong> bei verschiedenen Temperaturen geprüft. Das Diagramm in den Aufgaben zeigt die Ergebnisse.</p>
<h3>So gehst du vor</h3>
<ol>
<li>Suche auf der waagerechten Achse die Temperatur am Unglückstag: −15 °C.</li>
<li>Geh senkrecht nach oben bis zur Kurve.</li>
<li>Geh waagerecht nach links und lies die Schlagenergie ab.</li>
<li>Entscheide: Liegt der Stahl bei −15 °C in der Hochlage oder in der Tieflage?</li>
</ol>
""",
 short=f"""
{SITUATION}
<p>Lies im Diagramm bei <strong>−15 °C</strong> die Schlagenergie beider Stähle ab. Hochlage = zäh, Tieflage = spröde.</p>
""",
 quiz_content=SITUATION,
)

TOPIC = dict(
 folder="kerbschlagbiegeversuch", file="kerbschlagbiegeversuch", icon="💥", h1="💥 Kerbschlag&shy;biege&shy;versuch 💥",
 titles={"full": "Kerbschlagbiegeversuch – Lernmodul", "short": "Kerbschlagbiegeversuch – Kompakt", "quiz": "Kerbschlagbiegeversuch – Quiz"},
 sub={"full": "Zäh oder spröde? Am Ende findest du heraus, warum die Halterung im Winter gebrochen ist.",
      "short": "Das Wichtigste in Kürze. Am Ende klärst du den Schadensfall.",
      "quiz": "Nur die Fragen. Teste, was du schon kannst."},
 hint='<div class="book-hint">📘 Du brauchst dein Tabellenbuch und einen Taschenrechner.</div>',
 expert="KERBSCHLAG-PROFI!",
 js_prefix="const SVG_PENDEL = " + json.dumps(SVG_PENDEL, ensure_ascii=False) + ";\nconst SVG_PROBE = " + json.dumps(SVG_PROBE, ensure_ascii=False) + ";\nconst SVG_KURVE = " + json.dumps(SVG_KURVE, ensure_ascii=False) + ";\n",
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
