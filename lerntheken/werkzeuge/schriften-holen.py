# Lädt die Schriften Nunito und Patrick Hand (SIL Open Font License) einmalig von Google Fonts
# und speichert sie als eingebettetes CSS in lerntheken/vorlage/schriften.css.
# Nur nötig, wenn schriften.css fehlt. Die fertigen Lerntheken brauchen danach kein Internet.
import base64, pathlib, re, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
URL = "https://fonts.googleapis.com/css2?family=Nunito:wght@200..1000&family=Patrick+Hand&display=swap"
css = urllib.request.urlopen(urllib.request.Request(URL, headers=UA)).read().decode()
out = ["/* Nunito und Patrick Hand, SIL Open Font License 1.1, nur Zeichensatz latin */"]
for block in re.findall(r"/\* latin \*/\s*(@font-face\s*{.*?})", css, re.S):
    fam = re.search(r"font-family: '([^']+)'", block).group(1)
    wt = re.search(r"font-weight: ([^;]+);", block).group(1)
    src = re.search(r"url\((https://[^)]+)\)", block).group(1)
    data = base64.b64encode(urllib.request.urlopen(urllib.request.Request(src, headers=UA)).read()).decode()
    out.append(f'@font-face{{font-family:"{fam}";font-style:normal;font-weight:{wt};font-display:swap;src:url(data:font/woff2;base64,{data}) format("woff2")}}')
p = pathlib.Path(__file__).resolve().parent.parent / "vorlage" / "schriften.css"
p.write_text("\n".join(out) + "\n", encoding="utf-8")
print("ok", p, len(out) - 1, "Schriften")
