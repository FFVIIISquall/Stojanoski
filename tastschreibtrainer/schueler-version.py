# Erzeugt aus Tipp-Profi.html die Schülerversion ohne Lehrkraft-Button und ohne Wettkampf-Leitung.
import pathlib
d=pathlib.Path(__file__).parent
s=(d/"Tipp-Profi.html").read_text(encoding="utf-8")
R=[
 ('<title>Tipp-Profi Mittelschule</title>','<title>Tipp-Profi Schüler</title>'),
 ('    <button class="iconbtn" id="teacherBtn" title="Erwartungshorizont und Notenschlüssel">📋 Lehrkraft</button>\n',''),
 ('      <button class="btn ghost" id="raceHost">🏁 Wettkampf leiten</button>\n',''),
 ('$("teacherBtn").addEventListener(','$("teacherBtn")?.addEventListener('),
 ('$("raceHost").addEventListener(','$("raceHost")?.addEventListener('),
]
for a,b in R:
    assert s.count(a)==1,a; s=s.replace(a,b)
# Lehrkraft-Dialog und Wettkampf-Leitung aus der Seite entfernen
import re
s,n1=re.subn(r'\n<!-- Lehrkraft-Infos -->\n<dialog id="dlg">.*?</dialog>\n','\n',s,flags=re.S)
s,n2=re.subn(r'\n  <!-- 6: Wettkampf leiten \(Lehrkraft\) -->\n  <section class="screen" id="s-host">.*?</section>\n','\n',s,flags=re.S)
assert n1==1 and n2==1
# zugehörigen Programmcode entfernen
s,n3=re.subn(r'\n\$\("teacherBtn"\)\?\.addEventListener.*?\n\$\("clearHist"\)[^\n]*\n','\n',s,flags=re.S)
s,n4=re.subn(r'/\* ----- Lehrkraft: Wettkampf leiten ----- \*/.*?(?=/\* ----- Schülerinnen und Schüler)','',s,flags=re.S)
assert n3==1 and n4==1
for a,b in [(',5:"s-race",6:"s-host"};',',5:"s-race"};'),
            ('addEventListener("beforeunload",()=>{ if(H.on) hostOff(); });\n','')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
for bad in ["teacherBtn","raceHost","hostOn","s-host",'id="dlg"']:
    assert bad not in s, bad
(d/"Tipp-Profi-Schueler.html").write_text(s,encoding="utf-8")
print("ok")
