"""Zeichnet die eigenen Waffen für „Einheit Nordwind“ als Pixel-Art (Konturen, gedeckte Farben, Körnung).
Jede Waffe wird klein (1 Pixel = 1 Kunstpixel) gezeichnet und dann 4-fach ohne Glättung vergrößert."""
from PIL import Image, ImageDraw
import random, pathlib

OUT = pathlib.Path(__file__).parent
INK = (13, 12, 10, 255)
C = {  # Grundfarbe, Licht, Schatten
 'stahl': ((60, 64, 70), (92, 97, 104), (37, 40, 44)),
 'schwarz': ((38, 38, 40), (66, 66, 70), (22, 22, 24)),
 'oliv': ((75, 81, 54), (102, 107, 72), (51, 55, 31)),
 'khaki': ((122, 111, 82), (152, 139, 102), (84, 75, 54)),
 'holz': ((107, 74, 53), (138, 99, 70), (69, 48, 31)),
 'messing': ((176, 140, 64), (217, 180, 96), (120, 92, 40)),
 'rot': ((150, 50, 40), (190, 80, 60), (100, 30, 25)),
}

class Waffe:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
    def teil(self, xy, farbe, form='rect'):
        """Teil mit Licht oben, Schatten unten."""
        base, hell, dunkel = C[farbe]
        x0, y0, x1, y1 = xy
        if form == 'rect':
            self.d.rectangle(xy, fill=base + (255,))
        else:
            self.d.polygon(form, fill=base + (255,))
            return
        if y1 - y0 >= 2:
            self.d.line((x0, y0, x1, y0), fill=hell + (255,))
            self.d.line((x0, y1, x1, y1), fill=dunkel + (255,))
    def poly(self, pts, farbe):
        base, hell, dunkel = C[farbe]
        self.d.polygon(pts, fill=base + (255,))
    def linie(self, xy, farbe, i=1):
        self.d.line(xy, fill=C[farbe][i] + (255,))
    def fertig(self, name, seed):
        im = self.im; px = im.load(); rnd = random.Random(seed)
        # Körnung wie in der Vorlage
        for y in range(self.h):
            for x in range(self.w):
                r, g, b, a = px[x, y]
                if a and rnd.random() < 0.18:
                    f = 0.82 if rnd.random() < 0.7 else 1.12
                    px[x, y] = (min(255, int(r * f)), min(255, int(g * f)), min(255, int(b * f)), a)
        # dunkle Kontur rundherum
        out = Image.new('RGBA', (self.w + 2, self.h + 2), (0, 0, 0, 0))
        op = out.load()
        for y in range(self.h):
            for x in range(self.w):
                if px[x, y][3]:
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1), (0, 0)):
                        if not op[x + 1 + dx, y + 1 + dy][3]:
                            op[x + 1 + dx, y + 1 + dy] = INK
        out.alpha_composite(im, (1, 1))
        out.resize(((self.w + 2) * 4, (self.h + 2) * 4), Image.NEAREST).save(OUT / f'{name}.png')

# 1 Sturmgewehr „SG-7 Ranger“
w = Waffe(70, 22)
w.teil((0, 6, 12, 12), 'oliv'); w.poly([(0, 6), (3, 5), (3, 14), (0, 14)], 'oliv')          # Schaft
w.teil((12, 7, 16, 10), 'schwarz')                                                       # Schaftrohr
w.teil((16, 5, 40, 11), 'stahl')                                                          # Gehäuse
w.teil((20, 3, 34, 4), 'schwarz')                                                         # Schiene
w.teil((24, 1, 30, 3), 'schwarz'); w.d.point((25, 2), fill=(120, 170, 190, 255))         # Visier
w.teil((40, 6, 56, 11), 'oliv')                                                           # Handschutz
for x in range(42, 55, 3): w.linie((x, 8, x + 1, 8), 'oliv', 2)
w.teil((56, 7, 66, 8), 'schwarz'); w.teil((66, 6, 69, 9), 'schwarz')                     # Lauf + Mündung
w.poly([(26, 11), (32, 11), (34, 20), (28, 20)], 'schwarz')                               # Magazin
w.poly([(18, 11), (22, 11), (21, 17), (17, 17)], 'oliv')                                  # Griff
w.d.line((22, 12, 25, 14), fill=INK)
w.fertig('sturmgewehr', 1)

# 2 Maschinenpistole „MP-9 Wiesel“
w = Waffe(46, 22)
w.teil((0, 7, 3, 9), 'schwarz'); w.teil((0, 7, 1, 13), 'schwarz'); w.teil((3, 7, 8, 8), 'schwarz')  # Klappschaft
w.teil((8, 5, 30, 11), 'schwarz')
w.teil((12, 3, 22, 4), 'stahl')
w.teil((30, 6, 38, 10), 'stahl'); w.teil((38, 7, 45, 9), 'schwarz')                      # Schalldämpfer-ähnlicher Lauf
w.poly([(18, 11), (22, 11), (22, 21), (18, 21)], 'stahl')                                 # Magazin gerade
w.poly([(10, 11), (14, 11), (13, 17), (9, 17)], 'schwarz')
w.poly([(26, 11), (29, 11), (29, 15), (26, 15)], 'oliv')                                  # Vordergriff
w.fertig('maschinenpistole', 2)

# 3 Scharfschützengewehr „LR-50 Adler“
w = Waffe(96, 24)
w.poly([(0, 8), (16, 8), (20, 11), (20, 14), (0, 16)], 'khaki')                           # Schaft
w.teil((2, 6, 10, 7), 'khaki')                                                            # Wangenauflage
w.teil((20, 8, 46, 14), 'khaki')
w.teil((24, 2, 44, 6), 'schwarz'); w.teil((22, 1, 26, 7), 'schwarz'); w.teil((42, 1, 46, 7), 'schwarz')  # Zielfernrohr
w.d.point((44, 3), fill=(120, 170, 190, 255)); w.d.point((45, 4), fill=(80, 130, 150, 255))
w.teil((46, 9, 84, 11), 'stahl'); w.teil((84, 8, 92, 12), 'schwarz')                     # Lauf + Mündungsbremse
w.d.line((86, 9, 86, 11), fill=INK); w.d.line((89, 9, 89, 11), fill=INK)
w.poly([(30, 14), (36, 14), (36, 19), (30, 19)], 'schwarz')
w.poly([(22, 14), (26, 14), (25, 20), (21, 20)], 'khaki')
w.d.line((56, 12, 52, 22), fill=C['schwarz'][0] + (255,)); w.d.line((58, 12, 62, 22), fill=C['schwarz'][0] + (255,))  # Zweibein
w.fertig('scharfschuetzengewehr', 3)

# 4 Schrotflinte „SF-12 Keiler“
w = Waffe(78, 20)
w.poly([(0, 7), (14, 6), (18, 9), (18, 12), (0, 15)], 'holz')
w.teil((18, 6, 34, 11), 'stahl')
w.teil((34, 6, 74, 8), 'stahl'); w.teil((36, 9, 66, 10), 'schwarz')                      # Lauf + Röhrenmagazin
w.teil((44, 9, 58, 13), 'holz')                                                           # Vorderschaft
for x in range(46, 57, 3): w.linie((x, 10, x, 12), 'holz', 2)
w.teil((74, 5, 76, 9), 'schwarz')
w.poly([(20, 11), (24, 11), (23, 17), (19, 17)], 'holz')
w.fertig('schrotflinte', 4)

# 5 Pistole „P-45 Hornisse“
w = Waffe(30, 22)
w.teil((2, 3, 27, 8), 'stahl')
for x in range(4, 10, 2): w.linie((x, 4, x, 7), 'stahl', 2)
w.teil((25, 2, 26, 3), 'schwarz'); w.teil((3, 2, 5, 3), 'schwarz')
w.teil((6, 9, 22, 10), 'schwarz')
w.poly([(4, 9), (11, 9), (9, 20), (2, 20)], 'schwarz')
w.d.line((5, 12, 4, 18), fill=C['schwarz'][1] + (255,))
w.d.line((12, 10, 14, 13), fill=INK); w.d.line((14, 13, 17, 13), fill=INK)
w.fertig('pistole', 5)

# 6 Leichtes MG „LMG-3 Bär“
w = Waffe(92, 30)
w.poly([(0, 8), (14, 8), (18, 11), (18, 15), (0, 18)], 'schwarz')
w.teil((18, 6, 48, 14), 'oliv')
w.teil((22, 3, 44, 5), 'schwarz'); w.teil((30, 0, 36, 3), 'schwarz')
w.teil((26, 14, 42, 26), 'oliv')                                                          # Munitionskasten
w.d.line((26, 18, 42, 18), fill=C['oliv'][2] + (255,)); w.teil((32, 20, 36, 22), 'khaki')
w.teil((48, 7, 66, 13), 'schwarz')
for x in range(50, 65, 2): w.d.point((x, 10), fill=C['stahl'][1] + (255,))               # Kühlrippen
w.teil((66, 8, 86, 10), 'stahl'); w.teil((86, 7, 91, 11), 'schwarz')
w.poly([(20, 14), (24, 14), (23, 21), (19, 21)], 'schwarz')
w.d.line((70, 11, 66, 25), fill=C['schwarz'][0] + (255,)); w.d.line((72, 11, 76, 25), fill=C['schwarz'][0] + (255,))
w.fertig('mg', 6)

# 7 Raketenwerfer „RW-1 Donner“
w = Waffe(90, 26)
w.teil((10, 8, 72, 16), 'oliv')                                                           # Rohr
w.teil((4, 7, 10, 17), 'schwarz'); w.teil((72, 7, 76, 17), 'schwarz')
w.poly([(76, 8), (84, 4), (88, 12), (84, 20), (76, 16)], 'oliv')                           # Gefechtskopf
w.poly([(84, 7), (88, 12), (84, 17)], 'rot')
w.teil((30, 3, 42, 7), 'schwarz'); w.d.point((40, 4), fill=(120, 170, 190, 255))        # Visier
w.poly([(30, 16), (35, 16), (34, 24), (29, 24)], 'schwarz'); w.poly([(48, 16), (53, 16), (53, 22), (48, 22)], 'schwarz')
w.d.line((14, 10, 68, 10), fill=C['oliv'][1] + (255,))
w.teil((56, 12, 66, 13), 'khaki')
w.fertig('raketenwerfer', 7)
print('fertig')
