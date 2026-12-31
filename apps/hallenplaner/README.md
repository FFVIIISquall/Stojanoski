# Hallenplaner

Sportstunden in der Turnhalle planen: `index.html` im Browser öffnen (läuft ohne Internet und ohne Installation).

1. **Halle**: Größe, Klasse, Bestand im Geräteraum
2. **Geräte**: antippen oder in den Plan ziehen; drehen (R), verdoppeln (D), löschen (Entf)
3. **Stationen**: Geräte bündeln, Aufgabe, leichter/schwieriger, Sicherheit
4. **Riegen und Zeit**: Riegen, Einzel- oder Doppelstunde, „Wer ist wann wo?“

Dazu: 3D-Ansicht (Drehen, Verschieben, Gehen, Rundgang), Karten zum Drucken, „In der Halle“ mit Uhr und Signalton, Speichern und Öffnen als Datei.

Die Stunde wird nur lokal im Browser gespeichert. Der Sicherheitscheck gibt Hinweise (fehlende Matte, Wandabstand, Bestand) und ersetzt nicht die Prüfung durch die Lehrkraft.

## Ändern

Quellen in `quelle/`. Einmalig `npm install`, dann `./bauen.sh` → `index.html`. `index.html` nicht von Hand bearbeiten.
