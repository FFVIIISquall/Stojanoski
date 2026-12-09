# Baut aus einer Lerntheken-Quelle (quelle.html) die fertige, eigenständige index.html:
#  - bettet die Schriften aus lerntheken/vorlage/schriften.css an der Stelle /*SCHRIFTEN*/ ein
#  - prüft die Grundregeln (DOCTYPE, charset, keine Pflicht-Dateien aus dem Netz, eindeutige IDs)
# Aufruf: python3 lerntheken/werkzeuge/bauen.py lerntheken/<ordner>/quelle.html [ziel.html]
import pathlib, re, sys
from collections import Counter
if len(sys.argv) < 2:
    sys.exit("Aufruf: python3 lerntheken/werkzeuge/bauen.py <quelle.html> [ziel.html]")
q = pathlib.Path(sys.argv[1])
ziel = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else q.with_name("index.html")
s = q.read_text(encoding="utf-8")
fonts = (pathlib.Path(__file__).resolve().parent.parent / "vorlage" / "schriften.css").read_text(encoding="utf-8")
fehler = []
if s.count("/*SCHRIFTEN*/") != 1: fehler.append("Platzhalter /*SCHRIFTEN*/ fehlt oder kommt mehrfach vor")
if not s.startswith("<!DOCTYPE html>"): fehler.append("Datei beginnt nicht mit <!DOCTYPE html>")
if '<meta charset="utf-8">' not in s: fehler.append('<meta charset="utf-8"> fehlt')
for m in re.finditer(r'<(?:script|link|img|iframe)\b[^>]*\b(?:src|href)="(https?:)?//[^"]+"', s):
    fehler.append("Datei aus dem Netz eingebunden: " + m.group(0)[:90])
doppelt = [i for i, n in Counter(re.findall(r'\sid="([^"]+)"', s)).items() if n > 1]
if doppelt: fehler.append("Doppelte IDs: " + ", ".join(doppelt))
ids = set(re.findall(r'\sid="([^"]+)"', s))
for n in re.findall(r"\{n:(\d+),", s):
    if "st" + n not in ids: fehler.append(f"Thema {n} steht in LT.themen, aber Station id=\"st{n}\" fehlt")
if "vorlage" not in q.parts and re.search(r"ANPASSEN|THEMA|FACH X|Begriff A", s):
    print("Hinweis: Es stehen noch Platzhalter aus der Vorlage in der Datei (ANPASSEN, THEMA, FACH X oder Begriff A).")
if fehler:
    sys.exit("Nicht gebaut:\n- " + "\n- ".join(fehler))
ziel.write_text(s.replace("/*SCHRIFTEN*/", fonts), encoding="utf-8")
print("ok", ziel, f"{ziel.stat().st_size//1024} KB")
