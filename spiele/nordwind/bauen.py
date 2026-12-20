"""Baut spiele/einheit-nordwind.html: bettet die Figuren-PNGs als Base64 in die Vorlage ein."""
import base64, json, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
src = root / 'assets/characters/taskforce141'
ids = ['ghost', 'price', 'soap', 'gaz', 'alejandro', 'alex_keller', 'farah']
def uri(p): return 'data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode()
assets = {i: {'full': uri(src / f'{i}.png'), 'portrait': uri(src / 'portraits' / f'{i}.png'), 'icon': uri(src / 'icons' / f'{i}.png'), 'liegend': uri(src / 'liegend' / f'{i}.png')} for i in ids}
waffen = ['sturmgewehr','maschinenpistole','scharfschuetzengewehr','schrotflinte','pistole','mg','raketenwerfer']
assets['logo'] = uri(root / 'assets/logo/taskforce089.png')
assets['waffen'] = {w: uri(root / 'assets/waffen' / f'{w}.png') for w in waffen}
html = (pathlib.Path(__file__).parent / 'vorlage.html').read_text(encoding='utf-8')
html = html.replace('/*ASSETS*/{}', json.dumps(assets))
(root / 'spiele/einheit-nordwind.html').write_text(html, encoding='utf-8')
print('fertig:', root / 'spiele/einheit-nordwind.html')
