# Standards für Lerntheken

Der Schul-Agent erstellt jede Lerntheke nach diesen Standards. **Vorbild** ist die Lerntheke
„Netzwerke und Internet“ (Informatik 9) der Lehrkraft:
https://claude.ai/artifact/8aqoJRsngRs3A3gY7Mf81s (Claude-Element, Kennung `3d699689-dea5-4ecf-a9fc-b6f1ccfaa45e`).
Aufbau, Farben, Animationen und Aufgabenarten werden von dort übernommen. Die technische Grundlage
steckt in `lerntheken/vorlage/vorlage.html`. Bei Zweifeln liest der Agent das Vorbild mit `read_artifact` nach.

## 1. Form

- **Eine einzige HTML-Datei** pro Lerntheke: am Bildschirm ausfüllbar und gleichzeitig als A4-Arbeitsblätter druckbar.
- Läuft **offline** ohne Claude: Schriften sind eingebettet, keine Dateien aus dem Netz.
- Eingaben bleiben im Browser gespeichert (`localStorage`). Die Werkzeugleiste enthält: Texte bearbeiten, Lösungsblätter einblenden, Als HTML speichern, Drucken / PDF, Alle Eingaben löschen.
- Ablage: `lerntheken/<fach>-<jgst>-<thema>/quelle.html` → mit `python3 lerntheken/werkzeuge/bauen.py …/quelle.html` entsteht `index.html`.

## 2. Aufbau

1. **Startseite (Dashboard, nur am Bildschirm)**
   - Grüner Kopf mit Fach · Lernbereich · Lernbereichsname, großer Titel, kurzer Satz, Feld „Mein Name“.
   - Drei Kennzahlen: Ring „Pflichtthemen fertig“, „richtige Antworten (geprüft)“, Expertenstation.
   - **Große Themen-Grafik** (SVG, eigenes Bild zum Thema, z. B. ein Schulnetz) mit animiertem, gestricheltem orangem Weg und **nummerierten Kreisen**, die zu den Stationen führen (fertig = grüner Haken).
   - Kacheln „Deine Themen“: Symbol, Thema, Satz, Chips (Pflicht/Wahl, Sterne, Video-Art), Fortschrittsbalken, Haken „fertig“, Knopf „Lerntheke öffnen →“.
2. **Blatt 1 Themenübersicht** (druckbar): Kopfzeile mit Name/Datum, Titel, gelber Kasten „So arbeitest du an der Lerntheke“, Themenkarten, Zeitbedarf.
3. **Stationen**, jede mit **zwei Seiten**:
   - **Teil 1 „PFLICHT“**: grüner Infokasten mit Erklärung und 4 Mini-Karten mit Symbol, danach Aufgaben.
   - **Video** direkt unter Teil 1 (Erklär-Video oder Klick-Video).
   - **Teil 2 „VERTIEFUNG“**: Vertiefungstext (gern Vergleichstabelle), Anwendungsaufgaben aus dem Alltag, Merkkasten, ★-Aufgabe.
   - Unten jeweils: Prüfen · Lösung zeigen (erst nach Prüfen, wenn nicht alles stimmt) · Zurücksetzen, Ergebnis „x / y richtig“ und farbige Rückmeldungen mit Tipps.
   - Navigation „← Zur Übersicht“ und „Weiter: nächstes Thema →“.
4. **Expertenstation** (Wahl, orange, ★★★): Fallgeschichte, die alles verbindet („Detektiv“), mit Selbsteinschätzung am Ende.
5. **Glossar** mit allen Fachbegriffen.
6. **Lösungsblätter** (ausgeblendet, über die Werkzeugleiste einblendbar), handschriftlich in Rot, mit **Hinweis für die Lehrkraft** (LehrplanPLUS-Bezug, Zeitbedarf, Geräte, „Alle Namen sind erfunden“).

Umfang laut Vorbild: 6 Pflichtstationen + 1 Expertenstation, etwa 6 Unterrichtsstunden. Bei kleineren Themen 4–6 Stationen.

## 3. Farben und Gestaltung

| Rolle | Farbe |
|---|---|
| Hauptfarbe Grün (Leiste, Überschriften, Knöpfe) | `#1C6B5C`, dunkel `#124c41` |
| Akzent Orange (Stations-Abzeichen, Wahl/Experte, Weg in der Grafik) | `#C2571A`, dunkel `#8A3A0E` |
| Merkkasten Gelb | `#FFF3CC`, Rand `#E6C65C` |
| Infokasten Hellgrün | `#F1F8F5`, Karten `#E2F2ED`, Ränder `#CFE3DC` |
| Handschrift der Schüler (Eingaben) | Dunkelblau `#1D2F6F` |
| Richtig / Falsch | Grün `#e3f5ea` / Rot `#fde7e7` |

- Schrift **Nunito** für Texte, **Patrick Hand** (Handschrift) für alle Eingabefelder und Lösungen.
- Eingabefelder sehen aus wie Linien auf Papier; Textfelder haben Linien wie ein Heft.
- Abgerundete Karten, Abzeichen als Pillen, Sterne ★/★★/★★★ für das Niveau.
- **Symbole**: eigene, einfache SVG-Strichgrafiken in Grün/Orange mit hellgrüner Füllung (keine fremden Logos, keine geschützten Figuren).
- Seiten im A4-Format (794 × 1123 px), Kopfzeile „FACH JGST · LB …“ mit Name und Datum, Fußzeile mit Seitenzahl.

## 4. Animationen

- **Erklär-Video** (Stationen mit Grundlagen): animierte Szene auf Punktraster. Objekte erscheinen nacheinander, Verbindungen werden gezeichnet,
  **farbige Datenpakete wandern** mit Beschriftung von Objekt zu Objekt, Objekte leuchten auf (glow) oder fallen aus (grau, rotes ✕),
  ein **Untertitel-Kasten** unten rechts fasst zusammen. 5–9 Schritte, jeder mit einem Satz in Schülersprache.
- **Klick-Video** (Stationen „AM PC“): nachgebaute Oberfläche (Windows 11, Edge, Eingabeaufforderung o. Ä.) mit Mauszeiger,
  Klick-Kreisen, eingeblendeten Tasten (z. B. „Enter“) und gelb markierten Stellen. Am Ende: „Fertig! Jetzt du am PC.“
  Zahlen, Namen und Adressen sind Beispiele; Hinweis darunter.
- Steuerung: ▶ Abspielen / ⏸ Pause, „Nächster Schritt ▶|“, „↺ Von vorn“, Tempo „🐢 Langsam / Normal“; Anzeige „Schritt x/y“.
- Startseite: animierter gestrichelter Weg; bei „weniger Bewegung“ (prefers-reduced-motion) aus.

## 5. Aufgaben

- Nummerierung „Aufgabe 1.1, 1.2 …“, jede mit Titel und Etikett **Anforderungsbereich · Kompetenz** (z. B. „AB I · Anwenden“, „AB II · Modellieren“, „AB III · Beurteilen“).
- Aufgabenarten (alle automatisch prüfbar, außer freie Antwort):
  - **„Wer bin ich?“ / Lückenwort** – Texteingabe, tolerant (Groß/Klein, Bindestriche, mehrere richtige Schreibweisen).
  - **Zuordnen in Tabelle** – Auswahlliste je Zeile (z. B. „So wird es angeschlossen“, „Was hilft hier?“).
  - **Ankreuzen** – richtig/falsch oder eine aus mehreren.
  - **Reihenfolge** – Zahlenkästchen.
  - **Sonderprüfungen** nach Bedarf (z. B. gültige IP-Adresse).
  - **Skizze** – gestrichelte Zeichenfläche mit vorgegebenen Symbolen (für den Ausdruck).
  - **Freie Antwort** – Heftlinien; nach „Prüfen“ erscheint eine **Musterantwort** zum Vergleichen.
  - **★-Aufgabe** für Schnelle am Ende (AB III).
- Jede falsche Antwort bekommt einen **eigenen Tipp** (z. B. „1.1a: Der Verteiler für viele Kabel heißt Switch.“).
- Aufgaben aus der **Lebenswelt** der Schülerinnen und Schüler (Schule, Zuhause, Verein, Handy), mit erfundenen Namen (Familie Yilmaz, Ben, Mia, Lena …).
- Station „AM PC“: Schüler machen nach dem Klick-Video dasselbe selbst und tragen ihr Ergebnis ein.

## 6. Eigene Regeln der Lehrkraft

- Vorbild ist die Lerntheke „Netzwerke und Internet“: Aufbau, Farben, Animation und Aufgaben gefallen.

## Checkliste (prüft der Agent am Ende)

- [ ] Startseite mit Themen-Grafik, Kennzahlen und Kacheln; alle Nummern führen zur richtigen Station
- [ ] Jede Station: Teil 1 + Video + Teil 2, Infokasten, Aufgaben mit AB-Etikett, Tipps zu jedem Feld, Prüfen/Lösung/Zurücksetzen
- [ ] Mindestens eine ★-Aufgabe je Station, Expertenstation mit Selbsteinschätzung
- [ ] Glossar und Lösungsblätter mit Hinweis für die Lehrkraft (LehrplanPLUS-Bezug)
- [ ] Farben, Schriften und Symbole wie im Vorbild
- [ ] `bauen.py` läuft ohne Fehler; Playwright-Test ohne Internet: keine Konsolenfehler, Prüfen zählt richtig, Videos laufen bis zum Ende, Druckansicht sauber
- [ ] Keine echten Schülernamen, keine geschützten Figuren oder Logos

## Karten (Regel der Lehrkraft)

Die erarbeiteten Inhalte jeder Station (Merksätze, Begriffe, Formeln) erscheinen als **Karten in der Übersicht**. Zu Proben und Leistungsnachweisen gibt es zusätzlich **Lernkarten** (siehe `CLAUDE.md`).
