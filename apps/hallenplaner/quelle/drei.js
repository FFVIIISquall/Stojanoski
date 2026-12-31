import * as T from 'three';
import { G } from './daten.js';

const mat = (c, extra) => new T.MeshLambertMaterial({ color: c, ...extra });
const M = {};
const m = c => M[c] ||= mat(c);
function kiste(b, h, t, c, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(new T.BoxGeometry(b, h, t), m(c));
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
function rohr(r, l, c, x = 0, y = 0, z = 0, achse = 'y') {
  const o = new T.Mesh(new T.CylinderGeometry(r, r, l, 14), m(c));
  if (achse === 'x') o.rotation.z = Math.PI / 2; if (achse === 'z') o.rotation.x = Math.PI / 2;
  o.position.set(x, y, z); o.castShadow = true; return o;
}
function kugel(r, c, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(new T.SphereGeometry(r, 16, 12), m(c)); o.position.set(x, y, z); o.castShadow = true; return o;
}
function ring(r, d, c) { const o = new T.Mesh(new T.TorusGeometry(r, d, 8, 24), m(c)); o.castShadow = true; return o; }

const HOLZ = '#d9a96a', HOLZ2 = '#b9854a', METALL = '#8e99a5';

function geraet(t) {
  const g = G[t.typ], o = new T.Group(), b = g.b, d = g.t, h = g.h;
  switch (t.typ) {
    case 'matte': case 'weich': case 'nsm': case 'bahn': {
      const y = t.dach ? .42 : h / 2;
      o.add(kiste(b - .02, h, d - .02, t.typ === 'weich' ? '#1b4f9c' : t.typ === 'nsm' ? '#a03544' : '#2470d8', 0, y, 0));
      if (t.typ === 'bahn') for (let i = 1; i < 6; i++) o.add(kiste(.03, .005, d, '#103c73', -b / 2 + i, h + .003, 0));
      break;
    }
    case 'bank': {
      const bank = new T.Group();
      bank.add(kiste(b, .07, .26, HOLZ, 0, .3, 0), kiste(b - .3, .06, .08, HOLZ2, 0, .04, 0));
      for (const x of [-b / 2 + .25, b / 2 - .25]) bank.add(kiste(.08, .3, .24, HOLZ2, x, .15, 0));
      if (t.sprosse) {
        const hoch = t.sprosse * .15, w = Math.asin(Math.min(.9, hoch / b));
        // das Ende Richtung Sprossenwand anheben
        const seite = t.wandSeite || -1;
        bank.rotation.z = seite * w; bank.position.y = Math.sin(w) * b / 2;
      }
      o.add(bank); break;
    }
    case 'balken':
      o.add(kiste(b, .14, .12, HOLZ2, 0, h, 0));
      for (const x of [-b / 2 + .35, b / 2 - .35]) o.add(kiste(.14, h, .14, METALL, x, h / 2, 0), kiste(.2, .07, .7, '#444c55', x, .035, 0));
      break;
    case 'barren':
      for (const z of [-.25, .25]) {
        o.add(rohr(.035, b, HOLZ, 0, h, z, 'x'));
        for (const x of [-b / 2 + .55, b / 2 - .55]) o.add(rohr(.04, h, METALL, x, h / 2, z));
      }
      for (const x of [-b / 2 + .55, b / 2 - .55]) o.add(kiste(.12, .06, d + .3, '#444c55', x, .03, 0));
      break;
    case 'reck':
      o.add(rohr(.022, b, '#c9d2da', 0, h, 0, 'x'));
      for (const x of [-b / 2, b / 2]) o.add(rohr(.05, h + .1, '#3f4750', x, (h + .1) / 2, 0), kiste(.14, .05, .8, '#3f4750', x, .025, 0));
      break;
    case 'kasten': case 'klkasten': {
      const n = t.typ === 'kasten' ? 4 : 1, s = (h - .1) / n;
      for (let i = 0; i < n; i++) o.add(kiste(b - i * .06, s - .02, d - i * .03, i % 2 ? HOLZ2 : HOLZ, 0, s * (i + .5), 0));
      o.add(kiste(b - n * .06, .1, d - .06, '#a86b42', 0, h - .05, 0)); break;
    }
    case 'bock':
      o.add(kiste(b, .3, d, '#8a4b2f', 0, h - .15, 0));
      for (const x of [-1, 1]) for (const z of [-1, 1]) { const f = rohr(.035, h - .25, METALL, x * .26, (h - .3) / 2, z * .2); f.rotation.z = x * .1; f.rotation.x = -z * .1; o.add(f); }
      break;
    case 'brett': { const p = kiste(b, .05, d, '#b23a48', 0, .12, 0); p.rotation.z = .16; o.add(p, kiste(.2, .14, d, HOLZ2, .3, .07, 0)); break; }
    case 'trampolin': {
      const g2 = new T.Group();
      g2.add(kiste(b, .08, d, '#22262b', 0, 0, 0));
      const tuch = rohr(.42, .02, '#c8343b', 0, .05, 0); g2.add(tuch, rohr(.2, .025, '#15181c', 0, .055, 0));
      g2.rotation.z = .12; g2.position.y = .3; o.add(g2);
      for (const x of [-.45, .45]) for (const z of [-.45, .45]) o.add(rohr(.025, .3, METALL, x, .15, z));
      break;
    }
    case 'sprossen':
      for (const x of [-b / 2, b / 2]) o.add(kiste(.08, h, .14, HOLZ2, x, h / 2, 0));
      for (let i = 1; i <= 16; i++) o.add(rohr(.022, b, HOLZ, 0, i * .155, 0, 'x'));
      break;
    case 'ringe':
      for (const x of [-.3, .3]) { o.add(rohr(.012, 3.4, '#d8d2c2', x, h - .1 + 1.7, 0)); const r = ring(.11, .022, '#a4632a'); r.position.set(x, h - .2, 0); o.add(r); }
      break;
    case 'tau': o.add(rohr(.045, h, '#c9a36a', 0, h / 2 + .3, 0), kugel(.09, '#a5804c', 0, .32, 0)); break;
    case 'huetchen': { const k = new T.Mesh(new T.ConeGeometry(.14, h, 14), m('#ef6c1a')); k.position.y = h / 2; k.castShadow = true; o.add(k, kiste(.32, .03, .32, '#ef6c1a', 0, .015, 0)); break; }
    case 'reifen': { const r = ring(.38, .022, '#e0355f'); r.rotation.x = Math.PI / 2; r.position.y = .03; o.add(r); break; }
    case 'ball': o.add(kugel(.12, '#e05a2b', 0, .12, 0)); break;
    case 'medball': o.add(kugel(.17, '#5a3a26', 0, .17, 0)); break;
    case 'tor':
      for (const x of [-b / 2, b / 2]) o.add(rohr(.05, h, '#d23b3b', x, h / 2, d / 2), rohr(.035, d, '#ddd', x, .03, 0, 'z'));
      o.add(rohr(.05, b, '#d23b3b', 0, h, d / 2, 'x'));
      { const n = new T.Mesh(new T.PlaneGeometry(b, h), mat('#ffffff', { transparent: true, opacity: .25, side: T.DoubleSide })); n.position.set(0, h / 2, -d / 2); o.add(n); }
      break;
    case 'netz': {
      for (const x of [-b / 2, b / 2]) o.add(rohr(.05, h + .1, METALL, x, (h + .1) / 2, 0), rohr(.25, .06, '#444c55', x, .03, 0));
      const n = new T.Mesh(new T.PlaneGeometry(b, .9), mat('#222222', { transparent: true, opacity: .45, side: T.DoubleSide })); n.position.y = h - .45;
      o.add(n, kiste(b, .07, .02, '#ffffff', 0, h, 0)); break;
    }
    case 'korb': {
      o.add(kiste(1.1, .25, .9, '#2d333a', -.1, .13, 0), rohr(.07, h - .1, '#3f4750', -.3, h / 2, 0), kiste(.05, .8, 1.3, '#eef2f5', -.05, h + .15, 0));
      const r = ring(.23, .015, '#e8690c'); r.rotation.x = Math.PI / 2; r.position.set(.25, h, 0); o.add(r); break;
    }
    default: o.add(kiste(b, h, d, '#999', 0, h / 2, 0));
  }
  return o;
}

// eigene, einfache Gliederfigur (ca. 1,50 m)
function figur(shirt, haut) {
  const f = new T.Group(), k = new T.Group(); f.add(k);
  const glied = (r, l, c) => { const g = new T.Group(), o = new T.Mesh(new T.CapsuleGeometry(r, l - 2 * r, 4, 8), m(c)); o.position.y = -l / 2; o.castShadow = true; g.add(o); return g; };
  const rumpf = new T.Mesh(new T.CapsuleGeometry(.14, .28, 4, 10), m(shirt)); rumpf.position.y = 1.0; rumpf.castShadow = true;
  k.add(rumpf, kugel(.12, haut, 0, 1.38, 0));
  const haare = kugel(.125, '#3a2618', 0, 1.41, -.02); haare.scale.y = .85; k.add(haare);
  const arme = [-1, 1].map(s => { const a = glied(.05, .55, haut); a.position.set(s * .2, 1.18, 0); a.rotation.z = s * .1; k.add(a); return a; });
  const beine = [-1, 1].map(s => { const a = glied(.07, .76, '#26333f'); a.position.set(s * .09, .76, 0); k.add(a); return a; });
  return { f, k, arme, beine };
}

// p läuft 0..1 über die Länge des Hauptgeräts
function bewege(x, zeit) {
  const { fig, art, laenge, hoehe, schraege } = x, { f, k, arme, beine } = fig;
  const p = (zeit * (art === 'rolle' || art === 'rad' ? .14 : .1) + x.versatz) % 1;
  k.rotation.set(0, 0, 0); k.position.set(0, 0, 0); f.position.set(0, 0, 0); f.rotation.set(0, 0, 0);
  arme.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * .12)); beine.forEach(b => b.rotation.set(0, 0, 0));
  const schritt = Math.sin(zeit * 6) * .5;
  const gehen = () => { beine[0].rotation.x = schritt; beine[1].rotation.x = -schritt; arme[0].rotation.x = -schritt * .7; arme[1].rotation.x = schritt * .7; };
  const strecke = -laenge / 2 + p * laenge;
  const drehe = (w, mitte) => { k.rotation.x = w; k.position.y = mitte - mitte * Math.cos(w); k.position.z = -mitte * Math.sin(w); };
  f.rotation.y = Math.PI / 2; f.position.x = strecke; f.position.y = hoehe + (schraege ? schraege * (schraege > 0 ? p : p - 1) : 0);
  if (art === 'laufen') gehen();
  else if (art === 'balancieren') { gehen(); beine.forEach(b => b.rotation.x *= .6); arme[0].rotation.set(0, 0, -1.5 + Math.sin(zeit * 2) * .12); arme[1].rotation.set(0, 0, 1.5 + Math.sin(zeit * 2) * .12); }
  else if (art === 'rolle') { const w = p * Math.PI * 6; drehe(w, .46); k.scale.setScalar(.8); arme.forEach(a => a.rotation.x = -1.2); beine.forEach(b => b.rotation.x = -1.3); }
  else if (art === 'rad') { f.rotation.y = 0; const w = p * Math.PI * 6; k.rotation.z = -w; k.position.set(-.8 * Math.sin(w), .8 - .8 * Math.cos(w), 0); arme[0].rotation.z = -2.8; arme[1].rotation.z = 2.8; beine[0].rotation.z = -.45; beine[1].rotation.z = .45; }
  else if (art === 'handstand') { f.position.x = 0; const s = Math.min(1, Math.max(0, Math.sin(zeit * 1.3) * 1.6 + .4)); arme.forEach(a => a.rotation.set(-Math.PI * s, 0, 0)); k.rotation.x = Math.PI * s; k.position.y = s * 1.72; beine[0].rotation.x = -.15 * s; }
  else if (art === 'sprung') { const s = Math.sin(p * Math.PI); f.position.x = -laenge / 2 + p * (laenge + 1.4); f.position.y = p < .55 ? hoehe * Math.min(1, p * 2.4) : Math.max(.15, hoehe + Math.sin((p - .55) / .3 * Math.PI) * .5 - Math.max(0, p - .7) * hoehe * 4); arme.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.3 + 2 * s)); if (p < .5) gehen(); }
  else if (art === 'klettern') { f.position.set(0, .15 + Math.abs(Math.sin(zeit * .45)) * 1.2, .25); f.rotation.y = Math.PI; arme.forEach((a, i) => a.rotation.x = -2.6 + (i ? schritt : -schritt) * .6); beine[0].rotation.x = -.5 - schritt * .5; beine[1].rotation.x = -.5 + schritt * .5; }
  else if (art === 'kriechen') { k.rotation.x = Math.PI / 2; k.position.set(0, .16, -.7); k.scale.setScalar(.78); arme.forEach((a, i) => a.rotation.x = -2.4 + (i ? schritt : -schritt) * .5); beine[0].rotation.x = schritt * .3; beine[1].rotation.x = -schritt * .3; f.position.y = 0; }
  else if (art === 'haengen') { const w = Math.sin(zeit * 1.8) * .45; f.position.set(Math.sin(w) * 1.6, hoehe - 1.72 + (1 - Math.cos(w)), 0); f.rotation.y = Math.PI / 2; arme.forEach(a => a.rotation.x = -Math.PI); beine.forEach(b => b.rotation.x = -w * .6); }
  else { f.position.set(0, 0, .9); f.rotation.y = Math.PI; }
}

export class Halle3D {
  constructor(box, api) {
    this.box = box; this.api = api;
    this.r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap;
    box.innerHTML = ''; box.append(this.r.domElement);
    this.szene = new T.Scene(); this.szene.background = new T.Color('#1d3a33');
    this.kamera = new T.PerspectiveCamera(45, 1, .1, 400);
    this.schilder = document.createElement('div'); box.append(this.schilder);
    this.blick = { w: .35, h: .62, d: 30, ziel: new T.Vector3() };
    this.gehen = null; this.tour = null; this.schieben = false; this.figuren = []; this.augen = 1.5; this.tasten = new Set();
    this.leisten(); this.eingaben();
    new ResizeObserver(() => this.groesse()).observe(box);
    this.groesse();
  }
  groesse() {
    const w = this.box.clientWidth, h = this.box.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h); this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
  }
  leisten() {
    const oben = document.createElement('div'), unten = document.createElement('div');
    oben.className = 'dleiste oben'; unten.className = 'dleiste';
    this.box.append(oben, unten); this.oben = oben; this.unten = unten;
    oben.onclick = e => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'schieben') { this.schieben = !this.schieben; this.ende(); }
      else if (a === 'undo') this.api.undo(); else if (a === 'redo') this.api.redo();
      else if (a === 'gehen') this.starteGehen(); else if (a === 'tour') this.starteTour();
      this.knoepfe();
    };
    unten.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'ende') this.ende();
      else if (a === 'augen') this.augen = +b.dataset.h;
      else {
        this.ende();
        const { l, b: br } = this.plan.halle, weit = Math.max(l, br * 1.6) * 1.05;
        const v = { vorn: [0, .55], rechts: [Math.PI / 2, .55], hinten: [Math.PI, .55], links: [-Math.PI / 2, .55], oben: [0, 1.55] }[a];
        if (v) Object.assign(this.blick, { w: v[0], h: v[1], d: weit, ziel: new T.Vector3() });
        if (a === 'klasse') Object.assign(this.blick, { w: .5, h: .06, d: l * .42, ziel: new T.Vector3(0, 1.1, 0) });
      }
      this.knoepfe();
    };
    this.knoepfe();
  }
  knoepfe() {
    const b = (a, t, an, extra = '') => `<button data-a="${a}" class="${an ? 'an' : ''}" ${extra}>${t}</button>`;
    this.oben.innerHTML = b('schieben', '✥ Verschieben', this.schieben) + b('undo', '↶') + b('redo', '↷') + b('gehen', '🚶 Gehen', this.gehen) + b('tour', '▶ Rundgang', this.tour);
    if (this.gehen || this.tour) {
      this.unten.innerHTML = b('ende', 'Beenden') + b('augen', 'Schülerblick', this.augen === 1.5, 'data-h="1.5"') + b('augen', 'Lehrkraft', this.augen === 1.75, 'data-h="1.75"')
        + (this.gehen ? '<button data-g="1">▲</button><button data-g="-1">▼</button>' : '');
    } else this.unten.innerHTML = [['vorn', 'Vorn'], ['rechts', 'Rechts'], ['hinten', 'Hinten'], ['links', 'Links'], ['oben', 'Von oben'], ['klasse', 'Schülerblick']].map(x => b(...x)).join('');
    for (const k of this.unten.querySelectorAll('[data-g]')) {
      k.onpointerdown = () => this.tasten.add(k.dataset.g === '1' ? 'w' : 's');
      k.onpointerup = k.onpointerleave = () => { this.tasten.delete('w'); this.tasten.delete('s'); };
    }
  }
  starteGehen() {
    if (this.gehen) return this.ende();
    this.tour = null; this.gehen = { x: 0, z: this.plan.halle.b / 2 - 1.5, w: 0, n: -.1 };
  }
  starteTour() {
    if (this.tour) return this.ende();
    const z = this.marken.map(x => x.p);
    if (!z.length) return;
    this.gehen = null; this.tour = { z, t: 0 };
  }
  ende() { this.gehen = null; this.tour = null; this.tasten.clear(); this.knoepfe(); }

  eingaben() {
    const c = this.r.domElement, finger = new Map(), ray = new T.Raycaster(), boden = new T.Plane(new T.Vector3(0, 1, 0), 0);
    let zieh = null, abstand = 0;
    const strahl = e => { const r = c.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), this.kamera); };
    const punkt = () => ray.ray.intersectPlane(boden, new T.Vector3());
    c.addEventListener('pointerdown', e => {
      finger.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId);
      if (this.schieben && !this.gehen && !this.tour) {
        strahl(e);
        let o = ray.intersectObjects(this.teile.children, true)[0]?.object;
        while (o && !o.userData.id) o = o.parent;
        const p = punkt();
        if (o && p) zieh = { o, dx: o.position.x - p.x, dz: o.position.z - p.z, x: e.clientX, y: e.clientY, bewegt: false };
      }
    });
    c.addEventListener('pointermove', e => {
      const alt = finger.get(e.pointerId); if (!alt) return;
      const dx = e.clientX - alt[0], dy = e.clientY - alt[1]; finger.set(e.pointerId, [e.clientX, e.clientY]);
      if (zieh) {
        if (!zieh.bewegt && Math.hypot(e.clientX - zieh.x, e.clientY - zieh.y) < 4) return;
        zieh.bewegt = true; strahl(e); const p = punkt();
        if (p) { zieh.o.position.x = p.x + zieh.dx; zieh.o.position.z = p.z + zieh.dz; }
      } else if (finger.size === 2) {
        const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (abstand) this.blick.d = Math.min(120, Math.max(4, this.blick.d * abstand / d));
        abstand = d;
      } else if (this.gehen) { this.gehen.w -= dx * .005; this.gehen.n = Math.max(-1, Math.min(.8, this.gehen.n - dy * .004)); }
      else if (!this.tour) { this.blick.w -= dx * .007; this.blick.h = Math.max(.05, Math.min(1.55, this.blick.h + dy * .006)); }
    });
    const los = e => {
      finger.delete(e.pointerId); abstand = 0;
      if (zieh?.bewegt) { const { l, b } = this.plan.halle, o = zieh.o; zieh = null; this.api.verschoben(o.userData.id, o.position.x + l / 2, o.position.z + b / 2); }
      zieh = null;
    };
    c.addEventListener('pointerup', los); c.addEventListener('pointercancel', los);
    c.addEventListener('wheel', e => { e.preventDefault(); this.blick.d = Math.min(120, Math.max(4, this.blick.d * (e.deltaY > 0 ? 1.1 : .9))); }, { passive: false });
    const taste = k => ({ arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' }[k] || k);
    addEventListener('keydown', e => { if (this.gehen && !e.target.matches('input,textarea,select')) { const k = taste(e.key.toLowerCase()); if ('wasd'.includes(k)) { this.tasten.add(k); e.preventDefault(); } } });
    addEventListener('keyup', e => this.tasten.delete(taste(e.key.toLowerCase())));
  }

  raum(l, b) {
    const g = new T.Group(), px = 40, c = document.createElement('canvas'); c.width = l * px; c.height = b * px;
    const x = c.getContext('2d'); x.scale(px, px);
    x.fillStyle = '#a9bfcd'; x.fillRect(0, 0, l, b); x.lineWidth = .06;
    const rect = (a, b2, w, h, f) => { x.strokeStyle = f; x.strokeRect(a, b2, w, h); };
    const zb = Math.min(4.9, b - 2), rk = Math.min(6.75, b / 2 - .6);
    rect(1, 1, l - 2, b - 2, '#24343f'); rect(1, b / 2 - zb / 2, 4.8, zb, '#24343f'); rect(l - 5.8, b / 2 - zb / 2, 4.8, zb, '#24343f');
    x.beginPath(); x.moveTo(l / 2, 1); x.lineTo(l / 2, b - 1); x.stroke();
    x.beginPath(); x.arc(l / 2, b / 2, Math.min(1.8, b / 5), 0, 7); x.stroke();
    x.beginPath(); x.arc(1.6, b / 2, rk, -Math.PI / 2, Math.PI / 2); x.stroke();
    x.beginPath(); x.arc(l - 1.6, b / 2, rk, Math.PI / 2, Math.PI * 1.5); x.stroke();
    const vw = Math.min(18, l - 4), vh = Math.min(9, b - 2); rect(l / 2 - vw / 2, b / 2 - vh / 2, vw, vh, '#2b62b8'); rect(l / 2 - vw / 6, b / 2 - vh / 2, vw / 3, vh, '#2b62b8');
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const boden = new T.Mesh(new T.PlaneGeometry(l, b), new T.MeshLambertMaterial({ map: tex }));
    boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; g.add(boden);
    // Wände: nur von innen sichtbar, damit man immer hineinschauen kann
    const wand = (w, px2, pz, rot, fenster) => {
      const s = new T.Group(), flaeche = (br, ho, y, f, z = 0, x2 = 0) => { const o = new T.Mesh(new T.PlaneGeometry(br, ho), m(f)); o.position.set(x2, y, z); s.add(o); };
      flaeche(w, 2.4, 1.2, '#e3c88f'); flaeche(w, 4.1, 4.45, '#eceae3'); flaeche(w, .12, 2.4, '#1f6b4a', .01);
      if (fenster) for (let i = -w / 2 + 3; i < w / 2 - 2; i += 6) { flaeche(4, 1.7, 4.5, '#bfe1f5', .02, i); for (let j = -1; j <= 1; j++) flaeche(.07, 1.7, 4.5, '#7b8a92', .03, i + j); }
      else flaeche(1.8, 2.2, 1.1, '#c9a66a', .02, -w * .3);
      s.position.set(px2, 0, pz); s.rotation.y = rot; g.add(s);
    };
    wand(l, 0, -b / 2, 0, true); wand(l, 0, b / 2, Math.PI, false); wand(b, -l / 2, 0, Math.PI / 2, false); wand(b, l / 2, 0, -Math.PI / 2, true);
    const sonne = new T.DirectionalLight('#fff4e0', 1.5); sonne.position.set(-l * .25, 18, b * .4); sonne.castShadow = true;
    sonne.shadow.mapSize.set(2048, 2048); const k = Math.max(l, b) * .65;
    Object.assign(sonne.shadow.camera, { left: -k, right: k, top: k, bottom: -k, far: 60 }); sonne.shadow.bias = -.0005;
    g.add(sonne, new T.HemisphereLight('#ffffff', '#6d7f86', 1.6));
    return g;
  }

  baue(plan) {
    this.plan = plan;
    const { l, b } = plan.halle, masse = l + 'x' + b;
    if (masse !== this.masse) {
      if (this.halle) this.szene.remove(this.halle);
      this.halle = this.raum(l, b); this.szene.add(this.halle); this.masse = masse;
      this.blick.d = Math.max(l, b * 1.6) * 1.05;
    }
    if (this.inhalt) { this.szene.remove(this.inhalt); this.inhalt.traverse(o => o.geometry?.dispose()); }
    this.inhalt = new T.Group(); this.teile = new T.Group(); this.inhalt.add(this.teile); this.szene.add(this.inhalt);
    const welt = t => new T.Vector3(t.x - l / 2, 0, t.y - b / 2);
    for (const t of plan.teile) {
      let wandSeite = -1;
      if (t.sprosse) {
        const s = plan.teile.filter(s => s.typ === 'sprossen').sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))[0];
        if (s) { const a = t.r * Math.PI / 180; wandSeite = (s.x - t.x) * Math.cos(a) + (s.y - t.y) * Math.sin(a) > 0 ? 1 : -1; }
      }
      const o = geraet({ ...t, wandSeite }); o.position.copy(welt(t)); o.rotation.y = -t.r * Math.PI / 180; o.userData = { id: t.id, wandSeite };
      this.teile.add(o);
    }
    this.figuren = []; this.marken = []; this.schilder.innerHTML = '';
    const shirts = this.api.riegen();
    plan.stationen.forEach((st, i) => {
      const teile = plan.teile.filter(t => t.st === st.id);
      if (!teile.length) return;
      const mx = teile.reduce((s, t) => s + t.x, 0) / teile.length - l / 2, mz = teile.reduce((s, t) => s + t.y, 0) / teile.length - b / 2;
      const el = document.createElement('div'); el.className = 'schild';
      const nr = document.createElement('span'); nr.className = 'nr'; nr.style.background = this.api.farbe(i); nr.textContent = i + 1;
      el.append(nr, st.name + ' ' + (shirts[i]?.zeichen || '')); this.schilder.append(el);
      this.marken.push({ el, p: new T.Vector3(mx, 2.7, mz) });
      if (st.uebung === 'keine') return;
      // Hauptgerät passend zur Übung wählen
      const vorliebe = { balancieren: ['balken', 'bank'], rolle: ['bahn', 'matte'], rad: ['bahn', 'matte'], sprung: ['kasten', 'trampolin', 'bock', 'klkasten'], klettern: ['sprossen', 'tau'], kriechen: ['matte'], haengen: ['ringe', 'reck'], laufen: ['bahn', 'bank'] }[st.uebung] || [];
      const haupt = vorliebe.map(v => teile.find(t => t.typ === v && (st.uebung !== 'kriechen' || t.dach)) ).find(Boolean) || teile[0];
      const g = G[haupt.typ], gruppe = new T.Group(); gruppe.position.copy(welt(haupt)); gruppe.rotation.y = -haupt.r * Math.PI / 180;
      let hoehe = g.matte ? g.h : haupt.typ === 'bank' ? .34 : haupt.typ === 'balken' ? .97 : g.h, laenge = g.b, schraege = 0;
      if (haupt.sprosse) {
        const s = this.teile.children.find(o => o.userData.id === haupt.id).userData.wandSeite;
        schraege = s * haupt.sprosse * .15; hoehe = .34;
      }
      if (st.uebung === 'kriechen') { laenge = teile.filter(t => t.dach).length * 2 + 1.5; hoehe = 0; gruppe.position.x = mx; gruppe.position.z = mz; }
      if (st.uebung === 'haengen') hoehe = g.h;
      if (st.uebung === 'klettern') hoehe = 0;
      const fig = figur(shirts[i % shirts.length]?.farbe || '#777', ['#e8b996', '#a86f4a', '#f0c8a8', '#7c4f35'][i % 4]);
      gruppe.add(fig.f); this.inhalt.add(gruppe);
      this.figuren.push({ fig, art: st.uebung, laenge, hoehe, schraege, versatz: i * .23 });
      const wartet = figur(shirts[i % shirts.length]?.farbe || '#777', ['#f0c8a8', '#e8b996', '#7c4f35', '#a86f4a'][i % 4]);
      wartet.f.position.set(Math.max(-l / 2 + .5, mx - 1.2), 0, Math.min(b / 2 - .5, mz + 2.2)); wartet.f.rotation.y = Math.PI; this.inhalt.add(wartet.f);
    });
  }

  bild(ms) {
    const zeit = ms / 1000, dt = Math.min(.05, zeit - (this.zuletzt || zeit)); this.zuletzt = zeit;
    const k = this.kamera, { l, b } = this.plan.halle;
    if (this.gehen) {
      const g = this.gehen, v = ((this.tasten.has('w') ? 1 : 0) - (this.tasten.has('s') ? 1 : 0)) * 3 * dt;
      g.w += ((this.tasten.has('a') ? 1 : 0) - (this.tasten.has('d') ? 1 : 0)) * 1.6 * dt;
      g.x = Math.max(-l / 2 + .4, Math.min(l / 2 - .4, g.x - Math.sin(g.w) * v));
      g.z = Math.max(-b / 2 + .4, Math.min(b / 2 - .4, g.z - Math.cos(g.w) * v));
      k.position.set(g.x, this.augen, g.z); k.rotation.set(g.n, g.w, 0, 'YXZ');
    } else if (this.tour) {
      const t = this.tour, n = t.z.length, dauer = 5; t.t += dt;
      const i = Math.floor(t.t / dauer) % n, p = Math.min(1, (t.t % dauer) / (dauer * .6)), s = p * p * (3 - 2 * p);
      const stand = j => { const z = t.z[(j + n) % n]; return new T.Vector3(z.x - 3.2 * Math.sign(z.x || 1), this.augen + .5, z.z - 3.2 * Math.sign(z.z || 1)); };
      const ziel = j => t.z[(j + n) % n].clone().setY(.7);
      k.position.lerpVectors(stand(i - 1), stand(i), s); k.lookAt(ziel(i - 1).lerp(ziel(i), s));
    } else {
      const v = this.blick;
      k.position.set(v.ziel.x + v.d * Math.cos(v.h) * Math.sin(v.w), v.ziel.y + v.d * Math.sin(v.h), v.ziel.z + v.d * Math.cos(v.h) * Math.cos(v.w));
      k.lookAt(v.ziel);
    }
    for (const f of this.figuren) bewege(f, zeit);
    this.r.render(this.szene, k);
    const w = this.box.clientWidth, h = this.box.clientHeight;
    for (const x of this.marken) {
      const p = x.p.clone().project(k), sichtbar = p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1;
      x.el.style.display = sichtbar ? '' : 'none';
      if (sichtbar) { x.el.style.left = (p.x + 1) / 2 * w + 'px'; x.el.style.top = (1 - p.y) / 2 * h + 'px'; }
    }
  }
  start() { this.zuletzt = 0; this.r.setAnimationLoop(ms => this.plan && this.bild(ms)); }
  stopp() { this.r.setAnimationLoop(null); this.ende(); }
}
