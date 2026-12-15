# Regeln für dieses Projekt

Diese Regeln gelten für jede Arbeit in diesem Repository, vor allem am Tastschreibtrainer „Tastschreib-Profi“ (`tastschreibtrainer/`).

## Eigene Regeln der Lehrkraft

<!-- Hier eigene Regeln ergänzen, eine pro Zeile. Sie haben Vorrang vor allen anderen Regeln in dieser Datei. -->

- **Proben und Leistungsnachweise (Standard):** Jede Probe bzw. jeder Leistungsnachweis orientiert sich am Leistungsnachweis „Serienbrief“ (Aufbau, Gestaltung, Aufgabenformat) und übernimmt von dort den **Kopf mit der Tabelle für Note und Punkte**. Dieser Kopf ist für alle Proben verbindlich. Beschreibung und Notenschlüssel: `unterrichtsmaterial/proben/KOPF-STANDARD.md`.
- **Karten in der Übersicht:** Die erarbeiteten Inhalte (Merksätze, Begriffe, Formeln, Kernaussagen) kommen als **Karten** in die Übersicht der jeweiligen Lerntheke bzw. des Materials.
- **Lernkarten zu Proben:** Zu jeder Probe bzw. jedem Leistungsnachweis gehören **Lernkarten** (Vorderseite Frage, Rückseite Antwort) mit dem prüfungsrelevanten Stoff. Ablage neben der Probe als `Lernkarten-<Thema>.html` und `.pdf`, am Bildschirm zum Umdrehen, gedruckt zum Ausschneiden.

## Allgemein

- Antworten, Texte in der App und Commit-Nachrichten auf **Deutsch**.
- Zielgruppe: Schülerinnen und Schüler der **bayerischen Mittelschule** (Klassen 5–10, Regelklasse, Übergangsklasse, M-Zug) nach **LehrplanPLUS**. Sprache schülergerecht, Design modern.
- Keine geschützten Figuren, Logos oder Grafiken aus Filmen, Anime oder Spielen nachbauen. Designs dürfen an ein Thema angelehnt sein, Figuren werden immer eigene, neue Figuren.
- Keine Namen oder Daten von Schülern an fremde Dienste schicken.

## Dateien und Versionen

- `tastschreibtrainer/Tipp-Profi.html` ist die **Hauptdatei** (Lehrerversion). `index.html` ist immer eine identische Kopie davon.
- `Tastschreib-Profi.html` und `Tastschreibtrainer.html` sind dieselbe Datei mit anderem Titel.
- `Tipp-Profi-Schueler.html` (Schülerversion, ohne Lehrkraft-Button, ohne Erwartungshorizont, ohne Wettkampf-Leitung) wird **nur** erzeugt mit `python3 tastschreibtrainer/schueler-version.py`, nie von Hand bearbeitet.
- Nach jeder Änderung an der Hauptdatei: Kopien aktualisieren, Schülerversion neu erzeugen und das Claude-Element „Tastschreib-Profi“ (https://claude.ai/artifact/V2fuaQRqTro8ufRdoCo2At) mit derselben Fassung neu veröffentlichen.
- Jede Datei muss **eigenständig im Browser laufen**, auch auf Rechnern ohne Claude und ohne Internet: vollständiges HTML mit `<!DOCTYPE html>` und `<meta charset="utf-8">`, alles in einer Datei, keine Pflicht-Abhängigkeiten aus dem Netz. Nur Schriften (Google Fonts) und der Live-Wettkampf (PeerJS) dürfen Internet nutzen und müssen ohne Internet sauber ausfallen.

## Fachliche Regeln (nicht ohne Rückfrage ändern)

- **Ablauf:** 1. Name und Klasse → 2. Text wählen → 3. Schreiben → 4. Auswertung.
- **Fehler je Wort:** Ein Wort mit beliebig vielen falschen Zeichen zählt als 1 Fehler. Ein ausgelassenes Wort zählt als 1 Fehler. Ein fehlendes oder falsches Leerzeichen zählt zum Wort davor.
- **LRS-Ausgleich:** 5–50 % zusätzliche Anschläge, nur nach Absprache mit der Lehrkraft.
- **Zusatzfehler:** je volle 100 fehlende Anschläge bis zur Mindestanschlagszahl 1 Fehler, höchstens 6.
- **Fehlerprozent** = Fehler × 100 : Anschläge. Note: bis 0,10 % = 1, bis 0,20 % = 2, bis 0,30 % = 3, bis 0,40 % = 4, bis 0,50 % = 5, darüber 6.
- **Erwartungshorizont** (Mindestanschläge je Monat Sep–Jul, August = September) wie in der App hinterlegt. Klassen 5 und 6 sammeln Kronen statt Mindestanschläge.
- **10-Minuten-Modus:** zählt genau 600 Sekunden und druckt das Ergebnis am Ende automatisch aus (nur in der eigenständigen Datei).
- **Vorlage und Eingabe** brechen immer gleich um (fest 60 Zeichen je Zeile, nur die Schriftgröße passt sich an).
- **Klassenauswahl:** Regelklasse 5–9, Übergangsklasse 7 Ü, M-Zug 7 M–10 M in einer Zeile.
- **Designs:** Hell, Dunkel, Matrix, Titan, Dragonball. Der Design-Button bleibt gleich breit, damit das Layout nicht springt.

## Arbeitsweise

- Für Aufgaben im Projekt Schule gibt es den **Schul-Agenten** (`.claude/agents/schul-agent.md`). Lerntheken richten sich nach `lerntheken/STANDARDS.md`.

- Änderungen vor der Übergabe im Browser testen (Playwright), auch ohne Internet.
- Committen und auf den Arbeitsbranch pushen. Keine Pull Requests ohne ausdrücklichen Auftrag.
