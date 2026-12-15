# Lerntheken

- `STANDARDS.md` – wie eine Lerntheke aussehen muss (Vorbild: „Netzwerke und Internet“, Informatik 9)
- `vorlage/vorlage.html` – Musterdatei mit allen Bausteinen (Startseite, Stationen, Prüfen, Erklär- und Klick-Videos, Lösungen)
- `vorlage/schriften.css` – eingebettete Schriften Nunito und Patrick Hand (SIL Open Font License)
- `werkzeuge/bauen.py` – baut aus `quelle.html` die fertige `index.html`, die offline läuft
- `werkzeuge/schriften-holen.py` – lädt die Schriften neu, falls `schriften.css` fehlt

Jede fertige Lerntheke liegt in `lerntheken/<fach>-<jgst>-<thema>/index.html`.
- `wik-8-9-tabellenkalkulation/` – Tabellenkalkulation mit MS Excel (WiK 8 und 9, LB 5, 8 Stationen)
