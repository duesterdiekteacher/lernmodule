# Hinweise für Claude

## Aufbau
- `index.html`: Startseite. Auswahl des Bereichs: Metall oder SHK.
- `metall/index.html` und `shk/index.html`: Übersicht der Themen pro Bereich, mit einer Karte pro Thema.
- Jedes Thema hat einen eigenen Ordner direkt im Hauptverzeichnis (z. B. `/werkstofftechnik-stahl/`), mit einer `index.html` als Themenseite und den Varianten (komplett, kompakt, nur Quiz).
- Die Bereichsseiten verlinken die Themen mit `../themenordner/`. Neue Karten kommen an die Markierung `NEUE THEMEN HIER EINFÜGEN`.
- Spiele: eigener Abschnitt „🎮 Spiele“ auf der Bereichsseite (Anker `#spiele`), Karten an die Markierung `NEUE SPIELE HIER EINFÜGEN`. Jedes Spiel hat einen eigenen Ordner direkt im Hauptverzeichnis mit einer `index.html` (eine Datei, keine drei Varianten), z. B. `/werkstoffe-sortieranlage/`. Der Zurück-Link führt auf `../metall/#spiele` bzw. `../shk/#spiele`. Spiele bisher: Metall `werkstoffe-sortieranlage`, `zugpruefmaschine`, `transporter-beladen` (Link mit `?von=metall`: eigene Metall-Teile und -Stoffe, eigener Speicherstand, Zurück-Link zur Metall-Seite); SHK `werkstoffe-sortieranlage` (Link mit `?von=shk`, dann führt der Zurück-Link zur SHK-Seite), `dichte-waage`, `transporter-beladen`, `zugpruefmaschine` (Link mit `?von=shk`). Ein Spiel für beide Bereiche liegt nur einmal im Repository. Spiele haben einen Testzugang `window.__<name>` für die automatische Prüfung.

## Vorlage
- `csharp-vererbung/` ist nur die Vorlage für Aufbau und Design neuer Module.
- Sie wird auf keiner Übersicht verlinkt und bekommt keinen eigenen Bereich. Nicht löschen.
- Die drei Dateien im Hauptverzeichnis (`csharp_vererbung_schulung_*.html`) sind nur Weiterleitungen für alte Links.

## Bei jedem neuen Modul
- Vorher fragen, zu welchem Bereich es gehört: Metall oder SHK.
- Erst nach OK der Lehrkraft nach `main` pushen.
- Keine personenbezogenen Daten. Das Repository ist öffentlich.
- Nichts aus Fachkundebuch oder Tabellenbuch hochladen: keine Scans, keine abgeschriebenen Tabellen oder Texte. Die Schüler arbeiten mit ihrem eigenen Tabellenbuch. Im Modul nur einzelne Werte in Beispielen und Lösungen.
- Keine Seitenzahlen aus dem Tabellenbuch nennen. Das Modul soll auch mit einer neuen Auflage funktionieren. Stattdessen den Namen der Tabelle nennen und auf Inhalts- oder Sachwortverzeichnis verweisen.
- Lerntexte selbst formulieren (kurze Sätze, LRS-freundlich), nicht aus Büchern übernehmen.
- Aufgabentypen vielfältig mischen, nicht nur Multiple Choice: Zahlen eingeben, Zuordnen, Reihenfolge, Skizzen beschriften, Richtig/Falsch, Fehler finden. Rechenaufgaben mit Zufallswerten („Neue Zahlen“), damit jeder Schüler andere Aufgaben bekommt.

## Erzeugung
- Die drei Varianten eines Moduls werden aus einer gemeinsamen Quelle erzeugt, damit die Aufgaben überall gleich sind.
- `_werkzeuge/engine.js`: gemeinsame Aufgaben-Engine für alle Module. Typen: `mc` (Auswahl), `num` (Zahlen eingeben, auch mit Auswahlfeldern), `match` (Zuordnen), `order` (Reihenfolge). Aufgaben als Funktion erzeugen neue Zufallszahlen („Neue Zahlen“). Längen intern als ganze Zahlen in µm.
  - `num`-Felder können `tol` haben (erlaubter Spielraum). Nötig für Werte, die je nach Tabellenbuch leicht abweichen, z. B. die Dichte.
  - `num`-Felder können `scale` haben (Stellen der Prüfung, Standard 1000 = drei Nachkommastellen). `ans` und `tol` stehen in derselben Stufe. Nötig für sehr kleine Werte, z. B. 0,00036 dm³ (`scale: 1000000`).
  - Bei Rechnungen mit π oder Zwischenergebnissen: im Aufgabentext sagen, wie gerundet wird, und die Spielräume aufeinanderfolgender Felder gleich streng setzen (z. B. m³ und Liter). Mit Schülerwegen testen: π = 3,14 und π-Taste, Zwischenergebnisse wie angegeben gerundet.
  - Knopf „Neue Zahlen“ heißt bei `num` automatisch so; mit `newLabel: 'Neue Aufgabe'` ändern, wenn nicht die Zahlen, sondern die Aufgabe wechselt.
  - `match`: Bei mehr als 2 Möglichkeiten mischt die Engine die Auswahlliste, damit ihre Reihenfolge nicht die Lösung verrät (auch bei `shuffle: false`, das nur die Zeilen festhält). Abschalten mit `keepOptionOrder: true`.
  - Fortschritt wird automatisch im Browser gespeichert (localStorage, nur auf dem Gerät des Schülers): abgeschlossene Module, offenes Modul, Aufgaben samt Eingaben. Schlüssel = Dateipfad + Fingerabdruck der Aufgabenzahl, also getrennt pro Thema und Variante. Knopf „Von vorne anfangen“ unter dem Fortschrittsbalken. Neue Module bekommen das über die Engine von selbst. Aufgaben-Objekte müssen dafür reine Daten sein (keine Funktionen als Eigenschaften).
  - Lernnachweis (optional): `const LERNNACHWEIS = { thema: '…' };` in `tasks.js` schaltet Namenseingabe beim Start und eine Nachweis-Karte für einen Screenshot ein (Name, abgeschlossene Module, Aufgaben beim ersten Versuch richtig, Abschlusszeiten, Erstellungszeit mit Sekunden). Name wird fest, sobald die erste Aufgabe beantwortet ist; nur „Von vorne anfangen“ löscht ihn. Alles nur im localStorage, nichts wird verschickt. Aktiv in allen Lernmodulen der Berufsschule; neue Module bekommen ihn immer (nicht in Spielen und Prüfungssimulationen).
  - Standard: Module 1–4 sind Grundlagen, danach Profi-Module. Ein Thema kann in `tasks.js` `const BASIC_MODULES = [1, 2, 3, 4, 5];` setzen (so bei `mathe-grundlagen-metall`, `werkstoffe-metall` und `messen-pruefen`).
- `_werkzeuge/<thema>/build.py` + `tasks.js`: Lerntexte und Aufgaben eines Themas. Bauen mit `python3 _werkzeuge/<thema>/build.py`, das schreibt die drei HTML-Dateien in den Themenordner.
- SHK-Module mit Dichte: nur Stoffe verwenden, die im SHK-Tabellenbuch stehen (chemische Elemente, flüssige und gasförmige Stoffe), also z. B. kein Stahl, Messing, Gusseisen, PE, PP. Kupfer 8,92; Heizöl als Bereich 0,8 … 0,86.
- Metall-Modul mit Dichte (`dichte-metall`): Stoffe aus dem Metall-Tabellenbuch, z. B. Stahl 7,85; Kupfer 8,96; Gusseisen 7,25; Titan 4,5; Messing (CuZn) als Bereich 8,4 … 8,7.
- Lösungswerte aus Tabellen (ISO 2768, ISO 286) nur als einzelne Übungsfälle in `tasks.js`, nie ganze Tabellen. Vor dem Hochladen gegen unabhängige Nachrechnung prüfen.
- Vor jedem Hochladen im Browser testen: alle Generatoren mehrfach erzeugen, jedes Modul automatisch lösen, Handybreite 375 px.

## Prüfungssimulationen (Bereich Metall)
- `abschlusspruefung-teil1-metall/index.html`: AP Teil 1 (90 min), eine handgeschriebene Datei, Testzugang `window.__ap1`.
- `abschlusspruefung-teil2-metall/`: AP Teil 2, Übersichtsseite `index.html` (Berufswahl IM/WM, Gesamtbild) und je eine Datei pro Prüfungsbereich: `afa-industriemechaniker.html`, `ft-industriemechaniker.html`, `afa-werkzeugmechaniker.html`, `ft-werkzeugmechaniker.html`, `wiso.html` (für beide Berufe).
- Erzeugt aus `_werkzeuge/pruefung/`: `build.py`, `template.html`, `uebersicht.html`, `style.css`, `lib.js` (Hilfsfunktionen, SVG-Zeichenfunktionen), `app.js` (Prüfungs-Engine) und `daten/` (Projekt mit Zeichnungen: `projekt-im.js`, `projekt-wm.js`; Prüfungen: `afa-im.js`, `ft-im.js`, `afa-wm.js`, `ft-wm.js`, `wiso.js`). Bauen: `python3 _werkzeuge/pruefung/build.py`. Die HTML-Dateien nicht direkt bearbeiten.
- Aufbau wie PAL: AFA und FT je 105 min, Teil A 28 gebundene Aufgaben (3 abwählen, 8 gesperrt: 4 TM + 4 TK), Teil B 8 × 10 Punkte, je 50 %. WiSo 60 min, Teil A 18 (3 abwählen) 40 %, Teil B 6 (1 abwählen) 60 %. Ohne Abwahl werden die letzten abwählbaren Aufgaben nicht gewertet.
- Teil-A-Aufgaben: erste Option ist richtig (wird gemischt), 5 Optionen. `ref: 'Blatt 1, 2'` zeigt den Blattbezug, `img: true` für Bildantworten (z. B. `deckelHalbschnitt()`, `sicherheitszeichen()` aus `lib.js`). Teil B: Typen `num`, `select`, `order`, `match`, `text` (Selbstbewertung mit Kriterien), `sketch` (Skizze auf Papier, Musterlösung als Bild, Selbstbewertung). Aufgaben in Teil B können `ref` haben. Punkte eines `num`-Teils werden gleich auf die Felder verteilt.
- Stil an echten PAL-Prüfungen orientiert (Lehrkraft hat eine Prüfung von 2019 als Vorlage gezeigt; diese liegt NICHT im Repository und wird nicht abgeschrieben): Fragen mit Positions- und Blattbezug, Betriebsmittelkennzeichen nach DIN EN IEC 81346-2 (-MM1, -QM1, -MB1, -BG1, -QA1, -SF1 …), GRAFCET nach DIN EN 60848, Skizzier- und Demontageaufgaben.
- IM-Zeichnungssatz: Situation, Anlagenskizze, Blatt 1 Stirnradgetriebe (25 Positionen), Blatt 2 Stückliste, Blatt 3 Abtriebswelle, Blatt 4 Hydraulik, Blatt 5 GRAFCET, Blatt 6 Stromlaufplan. WM: Blatt 1 Werkzeug, Blatt 2 Teil und Streifen, Blatt 3 Schneidplatte, Blatt 4 Stückliste.
- Speicherschlüssel einer Prüfung (`key`) bei größeren Änderungen hochzählen, damit alte Speicherstände nicht stören.
- Note nach IHK-Schlüssel, Dezimalnote nach Tabelle der IHK München. Ergebnisse je Bereich in `localStorage` unter `ap2-ergebnisse`.
- Testzugang `window.__pruefung` (`solveAll()`, `computeScore()`).
- Alle Aufgaben und Zeichnungen sind selbst erstellt, keine PAL-Originale.
