
## Live-Wettkampf

- Lehrkraft: „📋 Lehrkraft“ → „🏁 Wettkampf leiten“ → Schalter **Wettkampf an**. Es erscheint ein 5-stelliger Code.
- Schülerinnen und Schüler: Name und Klasse eingeben → „🏁 Wettkampf beitreten“ → Code eingeben.
- Die Lehrkraft wählt Text und Zeitlimit und startet das Rennen (Countdown 4 s). Alle Fortschritte erscheinen live auf dem Lehrerrechner.
- Wertung: Wer den Text zuerst fertig schreibt, gewinnt; jeder Fehler kostet 2 s Strafzeit. Wer nicht ins Ziel kommt, wird nach geschriebenen Anschlägen gereiht.
- Technik: direkte Browser-Verbindung (WebRTC, PeerJS 1.5.4). Es wird Internet benötigt; der öffentliche Vermittlungsserver von PeerJS sieht nur zufällige Kennungen, Namen und Ergebnisse gehen direkt an den Lehrerrechner.
- Schalter aus: Alle Schülergeräte werden getrennt.

## Schülerversion

`Tipp-Profi-Schueler.html` ist dieselbe App ohne Button „📋 Lehrkraft“: ohne Erwartungshorizont-Dialog, ohne „Verlauf löschen“ und ohne Wettkampf-Leitung. Schüler können üben und einem Wettkampf beitreten.
Nach Änderungen an `Tipp-Profi.html` neu erzeugen mit: `python3 schueler-version.py`
