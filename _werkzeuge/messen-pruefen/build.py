# -*- coding: utf-8 -*-
"""Erzeugt die drei Varianten des Lernmoduls "Messen und Prüfen" nach dem Aufbau der C#-Vorlage."""
import json, re, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "messen-pruefen")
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

def box(x, y, w, h, txt, col):
    return (f'<rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="8" fill="#1e293b" stroke="{col}" stroke-width="2"/>'
            + (f'<text x="{x}" y="{y+5}" fill="#f8fafc" font-size="15" font-weight="bold" text-anchor="middle" {F}>{txt}</text>' if txt else ""))

def small(x, y, txt):
    return f'<text x="{x}" y="{y}" fill="#94a3b8" font-size="13" text-anchor="middle" {F}>{txt}</text>'

SVG_UEBERSICHT = (
 '<svg viewBox="0 0 600 250" role="img" aria-label="Übersicht der Prüfarten mit vier Nummern">'
 '<line x1="300" y1="40" x2="150" y2="80" stroke="#64748b" stroke-width="2"/>'
 '<line x1="300" y1="40" x2="450" y2="80" stroke="#64748b" stroke-width="2"/>'
 '<line x1="450" y1="115" x2="360" y2="160" stroke="#64748b" stroke-width="2"/>'
 '<line x1="450" y1="115" x2="540" y2="160" stroke="#64748b" stroke-width="2"/>'
 + box(300, 25, 140, 34, "Prüfen", "#38bdf8")
 + box(150, 98, 170, 36, "", "#fbbf24") + nr(90, 98, 1)
 + small(160, 103, "mit den Sinnen") + small(150, 136, "sehen, fühlen, hören, riechen")
 + box(450, 98, 170, 36, "", "#fbbf24") + nr(390, 98, 2)
 + small(460, 103, "mit Prüfmitteln")
 + box(360, 178, 140, 36, "", "#fbbf24") + nr(360, 178, 3)
 + small(360, 214, "Ergebnis: gut oder Ausschuss")
 + box(540, 178, 110, 36, "", "#fbbf24") + nr(540, 178, 4)
 + small(530, 232, "Ergebnis: Zahlenwert")
 + '</svg>')

def ticks(x1, x2, y, step, h):
    s = ""
    x = x1
    while x <= x2:
        s += f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-h}" stroke="#0f172a" stroke-width="1"/>'
        x += step
    return s

SVG_MESSSCHIEBER = (
 '<svg viewBox="0 0 620 270" role="img" aria-label="Messschieber mit sechs Nummern">'
 # Schiene
 '<rect x="60" y="92" width="500" height="34" fill="#cbd5e1" stroke="#64748b"/>'
 + ticks(270, 550, 126, 7, 9) +
 # fester Messschenkel unten und feste Messschneide oben
 '<path d="M60,126 L118,126 L118,236 L100,250 L60,250 Z" fill="#cbd5e1" stroke="#64748b"/>'
 '<path d="M98,92 L118,92 L118,30 L104,40 Z" fill="#cbd5e1" stroke="#64748b"/>'
 # Schieber
 '<rect x="180" y="84" width="150" height="56" rx="4" fill="#94a3b8" stroke="#475569"/>'
 + ticks(200, 290, 140, 9, 10) +
 '<path d="M180,140 L238,140 L238,250 L198,250 L180,236 Z" fill="#94a3b8" stroke="#475569"/>'
 '<path d="M180,84 L198,84 L194,40 L180,30 Z" fill="#94a3b8" stroke="#475569"/>'
 # Feststellschraube
 '<rect x="276" y="66" width="20" height="18" fill="#64748b"/><circle cx="286" cy="62" r="11" fill="#64748b" stroke="#475569"/>'
 # Tiefenmessstange
 '<rect x="560" y="106" width="50" height="6" fill="#94a3b8" stroke="#475569"/>'
 # Nummern mit Hinweislinien
 + nr(150, 205, 1) + '<line x1="137" y1="205" x2="120" y2="205" stroke="#fbbf24"/><line x1="163" y1="205" x2="180" y2="205" stroke="#fbbf24"/>'
 + nr(150, 30, 2) + '<line x1="137" y1="32" x2="116" y2="40" stroke="#fbbf24"/><line x1="163" y1="32" x2="184" y2="40" stroke="#fbbf24"/>'
 + nr(450, 60, 3) + '<line x1="450" y1="73" x2="450" y2="104" stroke="#fbbf24"/>'
 + nr(290, 175, 4) + '<line x1="282" y1="163" x2="262" y2="138" stroke="#fbbf24"/>'
 + nr(340, 40, 5) + '<line x1="327" y1="45" x2="298" y2="58" stroke="#fbbf24"/>'
 + nr(585, 150, 6) + '<line x1="585" y1="137" x2="585" y2="114" stroke="#fbbf24"/>'
 + '</svg>')

SVG_PARALLAXE = (
 '<svg viewBox="0 0 540 250" role="img" aria-label="Blick senkrecht und schräg auf eine Skala">'
 '<rect x="60" y="190" width="420" height="30" fill="#cbd5e1"/>'
 + "".join(f'<line x1="{80+k*20}" y1="190" x2="{80+k*20}" y2="{176 if k%5 else 168}" stroke="#e2e8f0" stroke-width="2"/>' for k in range(20))
 + '<line x1="250" y1="190" x2="250" y2="150" stroke="#f87171" stroke-width="3"/>'
 f'<text x="262" y="160" fill="#f87171" font-size="13" {F}>Zeiger</text>'
 f'<text x="250" y="45" fill="#4ade80" font-size="26" text-anchor="middle" {F}>👁</text>'
 '<line x1="250" y1="55" x2="250" y2="185" stroke="#4ade80" stroke-width="2" stroke-dasharray="6 4"/>'
 f'<text x="262" y="100" fill="#4ade80" font-size="14" {F}>richtig: senkrecht</text>'
 f'<text x="80" y="45" fill="#f87171" font-size="26" text-anchor="middle" {F}>👁</text>'
 '<line x1="90" y1="55" x2="290" y2="182" stroke="#f87171" stroke-width="2" stroke-dasharray="6 4"/>'
 f'<text x="40" y="100" fill="#f87171" font-size="14" {F}>falsch: schräg</text>'
 '<circle cx="290" cy="182" r="5" fill="none" stroke="#f87171" stroke-width="2"/>'
 f'<text x="300" y="242" fill="#94a3b8" font-size="13" {F}>Schräger Blick: falscher Strich</text>'
 '</svg>')

def nonius_svg(v, teil):
    """Python-Gegenstück zu noniusSVG() in tasks.js (für die Beispiele im Lerntext)."""
    P = 36 if teil == 10 else 22
    d = 0.9 if teil == 10 else 1.95
    vm = v / 1000
    a = max(0, int(vm) - (4 if teil == 10 else 2))
    span = 17 if teil == 10 else 42
    X = lambda x: 20 + (x - a) * P
    W = 40 + span * P
    s = f'<svg viewBox="0 0 {W} 175" style="max-width:none; min-width:{W}px" role="img" aria-label="Beispiel Messschieber">'
    s += f'<rect x="0" y="12" width="{W}" height="68" fill="#cbd5e1"/>'
    for k in range(a, a + span + 1):
        h = 30 if k % 10 == 0 else (20 if k % 5 == 0 else 12)
        s += f'<line x1="{X(k)}" y1="80" x2="{X(k)}" y2="{80-h}" stroke="#0f172a" stroke-width="1.6"/>'
        if k % 10 == 0:
            s += f'<text x="{X(k)}" y="38" fill="#0f172a" font-size="18" font-weight="bold" text-anchor="middle" {F}>{k//10}</text>'
    x0, x1 = X(vm) - 1.5 * P, X(vm + teil * d) + 1.5 * P
    s += f'<rect x="{x0}" y="80" width="{x1-x0}" height="72" fill="#94a3b8" stroke="#475569"/>'
    for i in range(teil + 1):
        x = X(vm + i * d)
        lang = (i % 5 == 0) if teil == 10 else (i % 2 == 0)
        s += f'<line x1="{x:.2f}" y1="80" x2="{x:.2f}" y2="{104 if lang else 94}" stroke="#0f172a" stroke-width="1.6"/>'
        lab = (str(i) if i % 5 == 0 else "") if teil == 10 else (str(i // 2) if i % 2 == 0 else "")
        if lab:
            s += f'<text x="{x:.2f}" y="124" fill="#0f172a" font-size="15" text-anchor="middle" {F}>{lab}</text>'
    k = round((v % 1000) / (100 if teil == 10 else 50))
    xk = X(vm + k * d)
    s += f'<line x1="{xk:.2f}" y1="45" x2="{xk:.2f}" y2="150" stroke="#16a34a" stroke-width="2" stroke-dasharray="4 3"/>'
    s += f'<line x1="{X(vm):.2f}" y1="40" x2="{X(vm):.2f}" y2="152" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>'
    s += f'<text x="8" y="170" fill="#94a3b8" font-size="13" {F}>rot: Nullstrich des Nonius · grün: Striche treffen sich</text>'
    return s + '</svg>'

def sketch(svg, title="", caption="", scroll=False):
    t = f'<h4 style="color:#38bdf8; margin-bottom:10px;">{title}</h4>' if title else ""
    c = f'<p class="caption">{caption}</p>' if caption else ""
    st = ' style="overflow-x:auto;"' if scroll else ""
    return f'<div class="sketch"{st}>{t}{svg}{c}</div>'

BOOK = lambda txt: f'<div class="book-box"><h4>📘 Nimm dein Tabellenbuch</h4><p>{txt}</p></div>'

SITUATION = """
<div class="info-box">
<h4>🔧 Die Situation</h4>
<p>Du hast an der Fräsmaschine dein erstes Bauteil gefertigt. Bevor es weitergeht, sagt dein Ausbilder: „Erst prüfen! Stimmen alle Maße?“</p>
<p>Dafür musst du wissen: Welche Prüfmittel gibt es? Wie liest man einen Messschieber richtig ab? Und welches Messgerät ist genau genug?</p>
</div>
"""

EX10 = sketch(nonius_svg(12400, 10), "Beispiel: 1/10-Nonius", "Nullstrich hinter 12 mm. Der 4. Noniusstrich trifft: 12 mm + 0,4 mm = 12,4 mm.", scroll=True)
EX20 = sketch(nonius_svg(23350, 20), "Beispiel: 1/20-Nonius", "Nullstrich hinter 23 mm. Der 7. Strich trifft (zwischen 3 und 4): 23 mm + 0,35 mm = 23,35 mm.", scroll=True)

# ---------------------------------------------------------------- Inhalte
M = {}

M[1] = dict(
 card=("🔍", "Modul 1: Was ist Prüfen?", "Subjektiv oder objektiv? Messen oder Lehren?"),
 title="Modul 1: Was ist Prüfen?",
 full=f"""
{SITUATION}
<h3>Prüfen</h3>
<p><strong>Prüfen</strong> heißt: feststellen, ob ein Gegenstand die geforderten Merkmale hat. Zum Beispiel: Stimmt das Maß? Ist die Oberfläche glatt? Ist der Winkel richtig?</p>

<h3>Subjektives Prüfen</h3>
<p>Man prüft <strong>nur mit den Sinnen</strong>, ohne Hilfsmittel:</p>
<ul>
<li><strong>Sehen:</strong> Sichtprüfung, z. B. Kratzer, Risse</li>
<li><strong>Fühlen:</strong> z. B. Grat an einer Kante, Funktionsprüfung</li>
<li><strong>Hören:</strong> z. B. Motorgeräusche</li>
<li><strong>Riechen:</strong> z. B. Brandgeruch, verdorbener Kühlschmierstoff</li>
</ul>
<p>Das Ergebnis hängt vom Prüfer ab. Zwei Personen können verschieden urteilen.</p>

<h3>Objektives Prüfen</h3>
<p>Man prüft <strong>mit Prüfmitteln</strong>. Es gibt zwei Arten:</p>
{table(["", "Messen", "Lehren"], [
  ["Womit?", "mit einem Messgerät", "mit einer Lehre"],
  ["Was macht man?", "eine Größe ermitteln", "mit einem passenden Gegenstand vergleichen"],
  ["Ergebnis", "<strong>Messwert</strong> (Zahl), z. B. 24,95 mm", "<strong>gut</strong> oder <strong>Ausschuss</strong>"]])}
{sketch(SVG_UEBERSICHT, "Übersicht: Arten des Prüfens", "Die Nummern sind die Aufgabe unten.")}
""",
 short=f"""
{SITUATION}
<p><strong>Prüfen</strong> = feststellen, ob ein Gegenstand die geforderten Merkmale hat.</p>
<ul>
<li><strong>Subjektiv:</strong> mit den Sinnen (sehen, fühlen, hören, riechen). Ergebnis hängt vom Prüfer ab.</li>
<li><strong>Objektiv:</strong> mit Prüfmitteln.
  <ul><li><strong>Messen:</strong> mit Messgerät → Zahlenwert.</li><li><strong>Lehren:</strong> mit Lehre → gut oder Ausschuss.</li></ul></li>
</ul>
{sketch(SVG_UEBERSICHT)}
""",
 quiz_content=sketch(SVG_UEBERSICHT),
)

M[2] = dict(
 card=("🧰", "Modul 2: Prüfmittel", "Formlehre, Maßlehre, Grenzlehre, Maßverkörperung und Messgeräte."),
 title="Modul 2: Prüfmittel",
 full=f"""
<h3>Messgeräte</h3>
<ul>
<li><strong>Maßverkörperungen</strong> haben feste Striche oder ein festes Maß, z. B. Stahlmaßstab, Parallelendmaße, Winkelendmaße.</li>
<li><strong>Anzeigende Messgeräte</strong> haben eine bewegliche Marke, einen Zeiger oder eine Ziffernanzeige, z. B. Messschieber, Messuhr, Bügelmessschraube, Winkelmesser.</li>
</ul>

<h3>Lehren</h3>
<p>Eine Lehre gibt <strong>keinen Zahlenwert</strong>. Sie zeigt nur: passt oder passt nicht.</p>
<ul>
<li><strong>Maßlehren</strong> verkörpern ein Maß. Oft gibt es sie als Satz mit vielen Größen, z. B. Parallelendmaße.</li>
<li><strong>Formlehren</strong> prüfen eine Form: Winkel, Radius oder Gewinde. Man hält die Lehre ans Werkstück und schaut gegen das Licht. Sieht man einen Lichtspalt, passt die Form nicht. Das heißt <strong>Lichtspaltverfahren</strong>. Beispiele: Haarwinkel, Radienlehre, Gewindelehre.</li>
<li><strong>Grenzlehren</strong> haben zwei Seiten: Die <strong>Gutseite</strong> verkörpert das eine Grenzmaß, die <strong>Ausschussseite</strong> das andere. Beispiele: Grenzrachenlehre für Wellen, Grenzlehrdorn für Bohrungen.</li>
</ul>

<h3>So arbeitet die Grenzrachenlehre</h3>
{table(["Gutseite", "Ausschussseite", "Ergebnis"], [
  ["geht drüber", "geht nicht drüber", "<span class='ok'>gut</span>"],
  ["geht nicht drüber", "geht nicht drüber", "<span class='nok'>Welle zu dick</span> → nacharbeiten"],
  ["geht drüber", "geht auch drüber", "<span class='nok'>Welle zu dünn</span> → Ausschuss"]])}
<div class="info-box"><h4>🤔 Messschieber oder Schieblehre?</h4><p>Viele sagen „Schieblehre“. Fachlich richtig ist <strong>Messschieber</strong>: Man liest damit einen Zahlenwert ab. Eine Lehre liefert keinen Zahlenwert.</p></div>
""",
 short=f"""
<ul>
<li><strong>Maßverkörperungen:</strong> Stahlmaßstab, Parallelendmaße, Winkelendmaße.</li>
<li><strong>Anzeigende Messgeräte:</strong> Messschieber, Messuhr, Bügelmessschraube, Winkelmesser.</li>
<li><strong>Maßlehren:</strong> z. B. Parallelendmaße als Satz.</li>
<li><strong>Formlehren:</strong> Winkel, Radius, Gewinde. Lichtspaltverfahren.</li>
<li><strong>Grenzlehren:</strong> Gutseite und Ausschussseite. Grenzrachenlehre (Welle), Grenzlehrdorn (Bohrung).</li>
</ul>
<p>Welle: Gutseite geht drüber, Ausschussseite nicht = gut. Gutseite geht nicht drüber = zu dick. Beide gehen drüber = zu dünn.</p>
<p><strong>Messschieber</strong>, nicht „Schieblehre“: Er liefert einen Zahlenwert.</p>
""",
)

M[3] = dict(
 card=("📏", "Modul 3: Der Messschieber", "Aufbau, richtig messen und den 1/10-Nonius ablesen."),
 title="Modul 3: Der Messschieber",
 full=f"""
<h3>Aufbau</h3>
{sketch(SVG_MESSSCHIEBER, "Messschieber", "Die Nummern sind die Aufgabe unten.")}
<p>Auf der <strong>Schiene</strong> ist die <strong>Hauptskala</strong> in mm. Auf dem beweglichen <strong>Schieber</strong> ist der <strong>Nonius</strong>. Mit dem Messschieber misst du:</p>
<ul>
<li><strong>Außenmaße</strong> mit den großen Messschenkeln unten, z. B. Wellen, Plattendicken.</li>
<li><strong>Innenmaße</strong> mit den Messschneiden oben, z. B. Bohrungen, Nuten.</li>
<li><strong>Tiefen</strong> mit der Tiefenmessstange, z. B. Sacklöcher.</li>
</ul>

<h3>Richtig messen</h3>
<ol>
<li>Messflächen und Werkstück sauber machen.</li>
<li>Schieber öffnen, Werkstück zwischen die Messschenkel bringen. Möglichst weit hinein, damit nichts kippt.</li>
<li>Beweglichen Schenkel mit <strong>leichter, gleichmäßiger Kraft</strong> anlegen.</li>
<li>Mit der Feststellschraube festklemmen.</li>
<li>Ablesen: immer <strong>senkrecht</strong> auf die Skala schauen.</li>
</ol>

<h3>Ablesen mit dem 1/10-Nonius</h3>
<ol>
<li><strong>Volle Millimeter:</strong> Schau, wo der <strong>Nullstrich des Nonius</strong> steht. Lies den Strich der Hauptskala <strong>links</strong> davon ab.</li>
<li><strong>Nachkommastelle:</strong> Suche den Noniusstrich, der <strong>genau</strong> auf einen Strich der Hauptskala trifft. Seine Nummer sind die Zehntel-Millimeter.</li>
</ol>
<p>Die Zahlen auf der Hauptskala sind <strong>Zentimeter</strong>: 2 heißt 20 mm.</p>
{EX10}
""",
 short=f"""
{sketch(SVG_MESSSCHIEBER)}
<p>Außenmaß: Messschenkel. Innenmaß: Messschneiden. Tiefe: Tiefenmessstange.</p>
<p><strong>Richtig messen:</strong> sauber machen → anlegen (leicht, gleichmäßig) → festklemmen → senkrecht ablesen.</p>
<p><strong>Ablesen:</strong> volle mm links vom Nullstrich des Nonius. Dann: Welcher Noniusstrich trifft genau? Seine Nummer = Zehntel-mm. Zahlen auf der Hauptskala = cm.</p>
{EX10}
""",
 quiz_content=sketch(SVG_MESSSCHIEBER),
)

M[4] = dict(
 card=("🔬", "Modul 4: Der 1/20-Nonius", "Genauer ablesen: auf 0,05 mm."),
 title="Modul 4: Der 1/20-Nonius",
 full=f"""
<h3>Noch genauer</h3>
<p>Die meisten Messschieber haben einen <strong>1/20-Nonius</strong>. Damit liest du auf <strong>0,05 mm</strong> genau ab.</p>
{table(["Nonius", "Ablesegenauigkeit"], [["1/10", "0,1 mm"], ["1/20", "0,05 mm"], ["1/50", "0,02 mm"]])}

<h3>So liest du ab</h3>
<ol>
<li><strong>Volle Millimeter</strong> wie beim 1/10-Nonius: links vom Nullstrich.</li>
<li>Suche den Noniusstrich, der <strong>genau</strong> trifft.</li>
<li>Die <strong>Zahlen</strong> am Nonius sind Zehntel-Millimeter: 3 heißt 0,3 mm.</li>
<li>Trifft ein Strich <strong>zwischen</strong> zwei Zahlen, kommen <strong>0,05 mm</strong> dazu. Zwischen 3 und 4 heißt also 0,35 mm.</li>
</ol>
{EX20}
<div class="info-box"><h4>💡 Rechentrick</h4><p>Zähle die Striche: Jeder Strich ist 0,05 mm. Der 7. Strich: 7 · 0,05 mm = 0,35 mm.</p></div>
""",
 short=f"""
<p>1/10-Nonius: 0,1 mm. <strong>1/20-Nonius: 0,05 mm.</strong> 1/50-Nonius: 0,02 mm.</p>
<p>Zahlen am Nonius = Zehntel-mm. Strich zwischen zwei Zahlen = + 0,05 mm. Oder: Nummer des Strichs · 0,05 mm.</p>
{EX20}
""",
)

M[5] = dict(
 card=("⚠️", "Modul 5: Messfehler", "Systematisch oder zufällig? Temperatur, Parallaxe und Co."),
 title="Modul 5: Messfehler",
 full=f"""
<h3>Kein Messwert ist ganz genau</h3>
<p>Jede Messung hat kleine Abweichungen. Man unterscheidet zwei Arten:</p>
{table(["", "Systematische Messabweichung", "Zufällige Messabweichung"], [
  ["Wie?", "immer gleich groß, immer in dieselbe Richtung", "mal so, mal so, nicht vorhersehbar"],
  ["Beispiele", "Werkstück zu warm, Messflächen abgenutzt, immer gleich falsche Messkraft, ungenaue Skala",
                "Schmutz oder Grat, Kippfehler, schräger Blick (Parallaxe), schwankende Messkraft, unsicheres Ansetzen"],
  ["Was tun?", "Ursache finden. Bekannte Abweichungen kann man herausrechnen.", "sorgfältig arbeiten, mehrmals messen"]])}

<h3>Temperatur</h3>
<p>Werkstück und Messgerät sollen <strong>20 °C</strong> haben. Das ist die <strong>Bezugstemperatur</strong>. Metall dehnt sich bei Wärme aus. Ein warmes Werkstück misst du also <strong>zu groß</strong>. Ein kaltes Werkstück misst du <strong>zu klein</strong>. Auch die Handwärme kann ein Messgerät erwärmen.</p>

<h3>Parallaxenfehler</h3>
<p>Schaust du <strong>schräg</strong> auf eine Skala, liest du einen falschen Strich ab. Darum immer <strong>senkrecht</strong> auf die Skala schauen.</p>
{sketch(SVG_PARALLAXE)}

<h3>Kippfehler und Messkraft</h3>
<p>Setzt du den Messschieber <strong>schief</strong> an, misst du zu viel. Das ist der <strong>Kippfehler</strong>. Schiebe das Werkstück weit zwischen die Schenkel. Drückst du <strong>zu fest</strong>, biegen sich Werkstück oder Messgerät ein wenig. Darum mit leichter, gleichmäßiger Kraft messen.</p>
""",
 short=f"""
<ul>
<li><strong>Systematisch:</strong> immer gleich, z. B. Temperatur, abgenutzte Messflächen, immer gleich falsche Kraft.</li>
<li><strong>Zufällig:</strong> mal so, mal so, z. B. Schmutz, Kippen, schräger Blick, schwankende Kraft.</li>
</ul>
<p><strong>Temperatur:</strong> Bezugstemperatur 20 °C. Warmes Werkstück → Messwert zu groß.</p>
<p><strong>Parallaxe:</strong> schräger Blick → falscher Strich. Senkrecht schauen!</p>
{sketch(SVG_PARALLAXE)}
""",
 quiz_content=sketch(SVG_PARALLAXE),
)

M[6] = dict(
 card=("✅", "Modul 6: Ist das Maß in Ordnung?", "Messwerte mit der Toleranz vergleichen: i.O. oder n.i.O.?"),
 card_locked="Gesperrt. Schließe zuerst die Module 1 bis 5 ab.",
 title="Modul 6: Ist das Maß in Ordnung?",
 full=f"""
<h3>Messen allein reicht nicht</h3>
<p>Super, du hast das Profi-Modul freigeschaltet! Nach dem Messen vergleichst du das <strong>Istmaß</strong> mit der Toleranz aus der Zeichnung.</p>
<div class="formula">
Höchstmaß G<sub>o</sub> = Nennmaß N + oberes Abmaß<br>
Mindestmaß G<sub>u</sub> = Nennmaß N + unteres Abmaß<br>
Toleranz T = Höchstmaß − Mindestmaß
</div>
<p>Abmaße sind die <strong>Abweichungen</strong> vom Nennmaß, z. B. +0,2. Grenzmaße sind die <strong>Maße selbst</strong>, z. B. 30,2 mm.</p>
<div class="formula">i.O. (in Ordnung): Mindestmaß ≤ Istmaß ≤ Höchstmaß</div>
<p>Genau auf dem Grenzmaß ist auch in Ordnung. Sonst: <strong>n.i.O.</strong> (nicht in Ordnung).</p>
<div class="info-box"><h4>💡 Tipp</h4><p>Steht nur ein Abmaß da, z. B. 4 +0,1, ist das andere Abmaß 0. Mehr dazu im Thema „Toleranzen“.</p></div>
""",
 short=f"""
<div class="formula">G<sub>o</sub> = N + oberes Abmaß &nbsp;&nbsp; G<sub>u</sub> = N + unteres Abmaß &nbsp;&nbsp; T = G<sub>o</sub> − G<sub>u</sub></div>
<p><strong>i.O.</strong>, wenn Mindestmaß ≤ Istmaß ≤ Höchstmaß. Genau auf der Grenze ist auch i.O.</p>
<p>Steht nur ein Abmaß da, ist das andere 0.</p>
""",
)

M[7] = dict(
 card=("🏆", "Modul 7: Die Goldene Regel", "Welches Messmittel ist genau genug?"),
 card_locked="Gesperrt. Danach wählst du das passende Messmittel aus.",
 title="Modul 7: Die Goldene Regel der Messtechnik",
 full=f"""
<h3>Welches Messgerät nehme ich?</h3>
<p>Bei einer großen Toleranz reicht ein einfaches Messmittel. Bei einer engen Toleranz brauchst du ein sehr genaues. Dabei hilft die <strong>Goldene Regel der Messtechnik</strong>:</p>
<div class="info-box"><h4>🏆 Goldene Regel</h4><p>Die Messunsicherheit des Messgeräts soll höchstens <strong>1/10 der Toleranz</strong> sein. Im äußersten Fall <strong>1/5 der Toleranz</strong>.</p></div>
<ul>
<li><strong>1/10</strong>: für dokumentierte Messungen in der Qualitätssicherung.</li>
<li><strong>1/5</strong>: reicht für Messungen in der Fertigung.</li>
</ul>

<h3>So gehst du vor</h3>
<ol>
<li>Toleranz T berechnen: oberes Abmaß − unteres Abmaß.</li>
<li>T durch 5 teilen (in der Fertigung).</li>
<li>Ein Messmittel wählen, dessen Ablesegenauigkeit <strong>gleich oder kleiner</strong> ist.</li>
</ol>
{table(["Messmittel", "Ablesegenauigkeit"], [
  ["Stahlmaßstab", "0,5 mm"], ["Messschieber 1/10-Nonius", "0,1 mm"], ["Messschieber 1/20-Nonius", "0,05 mm"],
  ["Messschieber 1/50-Nonius", "0,02 mm"], ["Bügelmessschraube", "0,01 mm"]])}

<h3>Beispiel: 250 ±0,25</h3>
<p>T = +0,25 mm − (−0,25 mm) = 0,5 mm. 1/5 von 0,5 mm = 0,1 mm. Ein großer Messschieber mit 1/10-Nonius (0,1 mm) reicht gerade.</p>
<div class="info-box"><h4>⚠️ Kein passendes Messmittel?</h4><p>Dann muss ein <strong>Eignungsnachweis</strong> zeigen, dass das Messgerät trotzdem geeignet ist, z. B. eine Messsystemanalyse.</p></div>
""",
 short=f"""
<div class="info-box"><h4>🏆 Goldene Regel</h4><p>Messunsicherheit höchstens <strong>1/10 der Toleranz</strong> (Qualitätssicherung), im äußersten Fall <strong>1/5</strong> (Fertigung).</p></div>
{table(["Messmittel", "Ablesegenauigkeit"], [
  ["Stahlmaßstab", "0,5 mm"], ["Messschieber 1/10", "0,1 mm"], ["Messschieber 1/20", "0,05 mm"],
  ["Messschieber 1/50", "0,02 mm"], ["Bügelmessschraube", "0,01 mm"]])}
<p><strong>Beispiel:</strong> 250 ±0,25 → T = 0,5 mm → 1/5 = 0,1 mm → Messschieber 1/10 reicht.</p>
<p>Kein Messmittel passt? → Eignungsnachweis.</p>
""",
 quiz_content=table(["Messmittel", "Ablesegenauigkeit"], [
  ["Stahlmaßstab", "0,5 mm"], ["Messschieber 1/10", "0,1 mm"], ["Messschieber 1/20", "0,05 mm"],
  ["Messschieber 1/50", "0,02 mm"], ["Bügelmessschraube", "0,01 mm"]]),
)

TOPIC = dict(
 folder="messen-pruefen", file="messen-pruefen", icon="📏", h1="📏 Messen und Prüfen 📏", basic=5,
 titles={"full": "Messen und Prüfen – Lernmodul", "short": "Messen und Prüfen – Kompakt", "quiz": "Messen und Prüfen – Quiz"},
 sub={"full": "Prüfarten, Prüfmittel und der Messschieber. Am Ende wählst du das richtige Messmittel aus.",
      "short": "Das Wichtigste in Kürze. Mit Messschieber-Training.",
      "quiz": "Nur die Fragen. Teste, was du schon kannst."},
 hint='<div class="book-hint">📏 Mit Messschieber-Training zum Ablesen.</div>',
 expert="MESS-PROFI!",
 js_prefix="const SVG_UEBERSICHT = " + json.dumps(SVG_UEBERSICHT, ensure_ascii=False) + ";\nconst SVG_MESSSCHIEBER = " + json.dumps(SVG_MESSSCHIEBER, ensure_ascii=False) + ";\nconst SVG_PARALLAXE = " + json.dumps(SVG_PARALLAXE, ensure_ascii=False) + ";\n",
)
css += "\n        .sketch { overflow-x: auto; }\n"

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
