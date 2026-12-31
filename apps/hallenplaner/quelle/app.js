import { KATEGORIEN, GERAETE, G, UEBUNGEN, TEAMS, STATIONSFARBEN, PHASEN, BEISPIEL } from './daten.js';
import { Halle3D } from './drei.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
const SPEICHER = 'hallenplaner-v1';
const lese = k => { try { return localStorage.getItem(k); } catch { return null; } };
const schreibe = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ohne Speicher weiterarbeiten */ } };

const eingebettet = window.self !== window.top;
let nr = 1;
const neueId = () => 'i' + Date.now().toString(36) + (nr++);

function leer() {
  return {
    name: 'Neue Sportstunde', klasse: '6', halle: { l: 27, b: 15 }, teile: [], stationen: [], bestand: {},
    riegen: { kinder: 24, anzahl: 5, namen: TEAMS.map(t => t.name) },
    zeit: { dauer: 90, start: '08:00', wechsel: 1, phasen: PHASEN.map(p => p[1]) },
  };
}
function beispiel() {
  const p = leer();
  p.name = BEISPIEL.name; p.klasse = BEISPIEL.klasse;
  for (const s of BEISPIEL.stationen) {
    const { teile, ...rest } = s;
    const id = neueId();
    p.stationen.push({ id, ...rest });
    for (const [typ, x, y, r, sprosse] of teile) p.teile.push({ id: neueId(), typ, x, y, r, st: id, sprosse: sprosse > 0 ? sprosse : 0, dach: sprosse === -1 });
  }
  return p;
}

// Nur bekannte Felder mit passendem Typ übernehmen (geöffnete Dateien sind fremde Daten)
function pruefe(d) {
  const p = leer(), zahl = (v, a, b, s) => Number.isFinite(+v) ? klemme(+v, a, b) : s;
  const text = (v, s = '', n = 600) => typeof v === 'string' ? v.slice(0, n) : s;
  if (!d || !Array.isArray(d.teile) || !Array.isArray(d.stationen)) throw new Error('Das ist keine Hallenplan-Datei.');
  p.name = text(d.name, p.name, 60); p.klasse = text(d.klasse, p.klasse, 10);
  p.halle = { l: zahl(d.halle?.l, 10, 60, 27), b: zahl(d.halle?.b, 8, 35, 15) };
  const ids = new Map();
  p.stationen = d.stationen.slice(0, 8).map(s => {
    const id = neueId(); ids.set(s.id, id);
    return { id, name: text(s.name, 'Station', 40), uebung: UEBUNGEN[s.uebung] ? s.uebung : 'stehen', aufgabe: text(s.aufgabe), leicht: text(s.leicht), schwer: text(s.schwer), sicher: text(s.sicher) };
  });
  p.teile = d.teile.slice(0, 300).filter(t => Object.hasOwn(G, t.typ)).map(t => ({
    id: neueId(), typ: t.typ, x: zahl(t.x, 0, p.halle.l, 1), y: zahl(t.y, 0, p.halle.b, 1), r: zahl(t.r, -360, 360, 0),
    st: ids.get(t.st) || null, sprosse: zahl(t.sprosse, 0, 14, 0), dach: !!t.dach,
  }));
  for (const g of GERAETE) if (d.bestand && d.bestand[g.id] !== undefined) p.bestand[g.id] = zahl(d.bestand[g.id], 0, 99, g.bestand);
  p.riegen.kinder = zahl(d.riegen?.kinder, 1, 60, 24); p.riegen.anzahl = zahl(d.riegen?.anzahl, 1, 8, 5);
  p.riegen.namen = TEAMS.map((t, i) => text(d.riegen?.namen?.[i], t.name, 20));
  p.zeit.dauer = d.zeit?.dauer === 45 ? 45 : 90; p.zeit.wechsel = zahl(d.zeit?.wechsel, 0, 5, 1);
  p.zeit.start = /^\d\d:\d\d$/.test(d.zeit?.start) ? d.zeit.start : '08:00';
  p.zeit.phasen = PHASEN.map((x, i) => zahl(d.zeit?.phasen?.[i], 0, 90, x[1]));
  return p;
}

let plan;
try { plan = pruefe(JSON.parse(lese(SPEICHER))); } catch { plan = beispiel(); }

const ui = { schritt: 1, wahl: null, station: plan.stationen[0]?.id || null, ansicht: 2, magnet: true, kat: 'Alle', suche: '' };
const zurueck = [], vor = [];
let letzter = JSON.stringify(plan);

function merke() {
  const jetzt = JSON.stringify(plan);
  if (jetzt === letzter) return;
  zurueck.push(letzter); if (zurueck.length > 80) zurueck.shift();
  vor.length = 0; letzter = jetzt; schreibe(SPEICHER, jetzt);
}
function springe(von, nach) {
  if (!von.length) return;
  nach.push(letzter); letzter = von.pop(); plan = JSON.parse(letzter); schreibe(SPEICHER, letzter);
  ui.wahl = null; alles();
}
function aendere(fn) { fn(); merke(); alles(); }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('an'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('an'), 2600); }

const teil = id => plan.teile.find(t => t.id === id);
const teileVon = sid => plan.teile.filter(t => t.st === sid);
const bestand = id => plan.bestand[id] ?? G[id].bestand;
const benutzt = id => plan.teile.filter(t => t.typ === id).length;
const farbe = i => STATIONSFARBEN[i % STATIONSFARBEN.length];

// Umriss eines Geräts als achsenparalleles Rechteck
function umriss(t) {
  const g = G[t.typ], a = t.r * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const w = g.b * c + g.t * s, h = g.b * s + g.t * c;
  return { x1: t.x - w / 2, y1: t.y - h / 2, x2: t.x + w / 2, y2: t.y + h / 2 };
}
function rahmen(teile, rand = 0.35) {
  if (!teile.length) return null;
  const u = teile.map(umriss);
  return {
    x1: Math.min(...u.map(r => r.x1)) - rand, y1: Math.min(...u.map(r => r.y1)) - rand,
    x2: Math.max(...u.map(r => r.x2)) + rand, y2: Math.max(...u.map(r => r.y2)) + rand,
  };
}
const mitte = r => ({ x: (r.x1 + r.x2) / 2, y: (r.y1 + r.y2) / 2 });
const abstand = (a, b) => Math.hypot(Math.max(0, a.x1 - b.x2, b.x1 - a.x2), Math.max(0, a.y1 - b.y2, b.y1 - a.y2));

function warnungen() {
  const w = [], matten = plan.teile.filter(t => G[t.typ].matte && !t.dach);
  for (const t of plan.teile) {
    const g = G[t.typ], u = umriss(t);
    if (g.braucht && !matten.some(m => (!g.weich || m.typ === 'weich' || m.typ === 'nsm') && abstand(u, umriss(m)) <= g.braucht))
      w.push({ id: t.id, text: `${g.name}: ${g.weich ? 'Weichboden- oder Niedersprungmatte' : 'Matte'} fehlt` });
    if (t.sprosse && !plan.teile.some(s => s.typ === 'sprossen' && abstand(u, umriss(s)) < 0.5))
      w.push({ id: t.id, text: 'Langbank ist als eingehängt markiert, aber keine Sprossenwand in der Nähe' });
    if (['kasten', 'bock', 'trampolin', 'barren', 'reck', 'ringe'].includes(t.typ) && Math.min(u.x1, u.y1, plan.halle.l - u.x2, plan.halle.b - u.y2) < 1)
      w.push({ id: t.id, text: `${g.name} steht näher als 1 m an der Wand` });
  }
  for (const g of GERAETE) if (benutzt(g.id) > bestand(g.id)) w.push({ text: `${g.name}: ${benutzt(g.id)} geplant, nur ${bestand(g.id)} vorhanden` });
  return w;
}

/* ---------- Zeichnen von oben ---------- */
function symbol(t) {
  const g = G[t.typ], b = g.b, h = g.t, x = -b / 2, y = -h / 2;
  const R = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
  const holz = '#d9a960', rand = 'stroke="#7a5523" stroke-width=".04"';
  switch (t.typ) {
    case 'matte': case 'weich': case 'nsm': case 'bahn': {
      const f = t.typ === 'weich' ? '#1b4f9c' : t.typ === 'nsm' ? '#9c2f3d' : '#2f74d0';
      let s = R(x, y, b, h, f, `rx=".08" stroke="#0d2f5e" stroke-width=".04" ${t.dach ? 'opacity=".8"' : ''}`);
      if (t.typ === 'bahn') for (let i = 1; i < 6; i++) s += R(x + i, y, .03, h, '#0d2f5e');
      return s;
    }
    case 'bank': return R(x, y, b, h, holz, rand) + (t.sprosse ? `<text x="0" y=".11" font-size=".3" text-anchor="middle" font-weight="700">↗ Sprosse ${t.sprosse}</text>` : '');
    case 'balken': return R(x, -.06, b, .12, '#8a5a2b') + R(x + .2, y - .2, .15, h + .4, '#555') + R(-x - .35, y - .2, .15, h + .4, '#555');
    case 'barren': return R(x, y, b, .08, holz, rand) + R(x, -y - .08, b, .08, holz, rand) + R(x + .5, y, .12, h, '#666') + R(-x - .62, y, .12, h, '#666');
    case 'reck': return R(x, -.04, b, .08, '#8f99a3') + R(x, y, .14, h, '#444') + R(-x - .14, y, .14, h, '#444');
    case 'kasten': case 'klkasten': return R(x, y, b, h, '#e3bd83', rand) + R(x + .08, y + .08, b - .16, h - .16, t.typ === 'kasten' ? '#c7955a' : '#eed3a5', 'rx=".05"');
    case 'bock': return R(x, y, b, h, '#8a4b2f', 'rx=".18"');
    case 'brett': return `<path d="M${x} ${y}H${-x}V${-y}H${x}Z" fill="#9c2f3d"/>` + R(x + .1, y + .08, b * .45, h - .16, '#c24a57');
    case 'trampolin': return R(x, y, b, h, '#333', 'rx=".1"') + `<circle r=".38" fill="#d8383e"/><circle r=".18" fill="#222"/>`;
    case 'sprossen': { let s = R(x, y, b, h, holz, rand); for (let i = 1; i < 5; i++) s += R(x + i * b / 5, y, .03, h, '#7a5523'); return s; }
    case 'ringe': return R(x, -.03, b, .06, '#666') + `<circle cx="${x + .15}" r=".15" fill="none" stroke="#a4632a" stroke-width=".07"/><circle cx="${-x - .15}" r=".15" fill="none" stroke="#a4632a" stroke-width=".07"/>`;
    case 'tau': return `<circle r=".2" fill="#c9a36a" stroke="#6b5130" stroke-width=".06"/>`;
    case 'huetchen': return `<circle r=".17" fill="#ef6c1a"/><circle r=".06" fill="#fff"/>`;
    case 'reifen': return `<circle r=".37" fill="none" stroke="#d92f57" stroke-width=".08"/>`;
    case 'ball': return `<circle r=".15" fill="#d8552b" stroke="#601f0d" stroke-width=".03"/>`;
    case 'medball': return `<circle r=".18" fill="#5a3a26" stroke="#2c1a0f" stroke-width=".04"/>`;
    case 'tor': return R(x, y, b, h, '#fff5', 'stroke="#c92f2f" stroke-width=".1"');
    case 'netz': return R(x, -.03, b, .06, '#222') + `<circle cx="${x}" r=".14" fill="#555"/><circle cx="${-x}" r=".14" fill="#555"/>`;
    case 'korb': return R(x, y, b, h, '#4447', 'rx=".1"') + `<circle cx=".3" r=".23" fill="none" stroke="#e8690c" stroke-width=".08"/>`;
    default: return R(x, y, b, h, '#999');
  }
}
function linien(l, b) {
  const cx = l / 2, cy = b / 2, s = (d, f) => `<path d="${d}" fill="none" stroke="${f}" stroke-width=".05"/>`;
  const rk = Math.min(6.75, b / 2 - .6), zb = Math.min(4.9, b - 2);
  let o = s(`M1 1H${l - 1}V${b - 1}H1Z M${cx} 1V${b - 1}`, '#24343f') + `<circle cx="${cx}" cy="${cy}" r="${Math.min(1.8, b / 5)}" fill="none" stroke="#24343f" stroke-width=".05"/>`;
  o += s(`M1 ${cy - zb / 2}h4.8v${zb}H1 M${l - 1} ${cy - zb / 2}h-4.8v${zb}H${l - 1}`, '#24343f');
  o += s(`M1 ${cy - rk}h.6a${rk} ${rk} 0 0 1 0 ${2 * rk}H1 M${l - 1} ${cy - rk}h-.6a${rk} ${rk} 0 0 0 0 ${2 * rk}H${l - 1}`, '#24343f');
  const vw = Math.min(18, l - 4), vh = Math.min(9, b - 2);
  o += s(`M${cx - vw / 2} ${cy - vh / 2}h${vw}v${vh}h${-vw}Z M${cx - vw / 6} ${cy - vh / 2}v${vh} M${cx + vw / 6} ${cy - vh / 2}v${vh}`, '#2b62b8');
  return o;
}
function zeichne(opt = {}) {
  const { l, b } = plan.halle, muster = opt.klein ? 'p' + neueId() : 'punkte';
  let s = `<defs><pattern id="${muster}" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".035" fill="#0003"/></pattern></defs>
  <rect x="-.35" y="-.35" width="${l + .7}" height="${b + .7}" fill="#16302b" rx=".15"/>
  <rect width="${l}" height="${b}" fill="#b9ccd8"/><rect width="${l}" height="${b}" fill="url(#${muster})"/>${linien(l, b)}
  <rect x="${l * .7}" y="-.35" width="2.4" height=".35" fill="#c8ced3"/><rect x="${l * .12}" y="${b}" width="1.2" height=".35" fill="#c8ced3"/>`;
  plan.stationen.forEach((st, i) => {
    if (opt.nur && opt.nur !== st.id) return;
    const r = rahmen(teileVon(st.id));
    if (r) s += `<rect x="${r.x1}" y="${r.y1}" width="${r.x2 - r.x1}" height="${r.y2 - r.y1}" rx=".3" fill="#ffffff55" stroke="${farbe(i)}" stroke-width=".08"/>`;
  });
  const reihenfolge = [...plan.teile].sort((a, c) => (!!a.dach - !!c.dach) || (G[c.typ].matte ? 1 : 0) - (G[a.typ].matte ? 1 : 0));
  for (const t of reihenfolge) {
    const g = G[t.typ], w = Math.max(g.b, .6), h = Math.max(g.t, .6);
    s += `<g class="teil" data-id="${t.id}" transform="translate(${t.x} ${t.y}) rotate(${t.r})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/>${symbol(t)}${!opt.klein && ui.wahl === t.id ? `<rect class="wahl" x="${-g.b / 2 - .12}" y="${-g.t / 2 - .12}" width="${g.b + .24}" height="${g.t + .24}"/>` : ''}</g>`;
  }
  const m = plan.stationen.map(st => rahmen(teileVon(st.id))).map(r => r && { x: r.x1, y: r.y1 });
  if (!opt.nur && (ui.schritt >= 3 || opt.klein)) {
    const z = plan.stationen.map(st => rahmen(teileVon(st.id))).filter(Boolean).map(mitte);
    if (z.length > 1) z.forEach((a, i) => {
      const e = z[(i + 1) % z.length], d = Math.hypot(e.x - a.x, e.y - a.y) || 1, ux = (e.x - a.x) / d, uy = (e.y - a.y) / d;
      const k = Math.min(2.2, d / 3), x1 = a.x + ux * k, y1 = a.y + uy * k, x2 = e.x - ux * k, y2 = e.y - uy * k;
      s += `<g pointer-events="none"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#16302b" stroke-width=".11" stroke-dasharray=".1 .25" stroke-linecap="round"/><path d="M${x2} ${y2}l${-ux * .45 - uy * .25} ${-uy * .45 + ux * .25}l${uy * .5} ${-ux * .5}Z" fill="#16302b"/></g>`;
    });
  }
  plan.stationen.forEach((st, i) => {
    if (!m[i] || (opt.nur && opt.nur !== st.id)) return;
    const x = klemme(m[i].x, .5, l - .5), y = klemme(m[i].y, .5, b - .5);
    s += `<g pointer-events="none"><circle cx="${x}" cy="${y}" r=".55" fill="${farbe(i)}" stroke="#fff" stroke-width=".08"/><text x="${x}" y="${y + .22}" font-size=".65" font-weight="800" fill="#fff" text-anchor="middle">${i + 1}</text><text x="${x + .7}" y="${y + .16}" font-size=".48" font-weight="700" fill="#16302b" stroke="#fff" stroke-width=".12" paint-order="stroke">${esc(st.name)}</text></g>`;
  });
  s += `<g pointer-events="none"><path d="M0 ${b + .75}v.25h2v-.25" fill="none" stroke="#6b7a76" stroke-width=".05"/><text x="2.25" y="${b + 1.05}" font-size=".5" fill="#6b7a76">2 m · Unsere Halle, ${l} × ${b} m</text></g>`;
  return s;
}
function maleplan() {
  const { l, b } = plan.halle, svg = $('#plan');
  svg.setAttribute('viewBox', `-.8 -.8 ${l + 1.6} ${b + 2.2}`);
  svg.innerHTML = zeichne() + (plan.teile.length ? '' : `<text x="${l / 2}" y="${b / 2 - 2.4}" font-size=".8" text-anchor="middle" fill="#16302b">Deine Halle ist noch leer.</text>`);
}

/* ---------- Geräte setzen und ziehen ---------- */
function imPlan(e) {
  const svg = $('#plan'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return { x: p.x, y: p.y };
}
const raster = v => ui.magnet ? Math.round(v * 4) / 4 : Math.round(v * 100) / 100;
function setze(t, x, y) {
  const { l, b } = plan.halle;
  t.x = klemme(raster(x), 0, l); t.y = klemme(raster(y), 0, b);
  if (ui.magnet && G[t.typ].wand) {
    const d = [t.x, l - t.x, t.y, b - t.y], i = d.indexOf(Math.min(...d));
    if (d[i] < 1.2) { if (i < 2) { t.x = i ? l - .12 : .12; t.r = 90; } else { t.y = i === 3 ? b - .12 : .12; t.r = 0; } }
  }
}
function haengeEin(t) {
  if (t.typ !== 'bank') return;
  const u = umriss(t), nah = plan.teile.some(s => s.typ === 'sprossen' && abstand(u, umriss(s)) < 0.5);
  if (nah && !t.sprosse) { t.sprosse = 5; toast('Langbank in Sprosse 5 eingehängt (ca. 75 cm hoch)'); }
  if (!nah) t.sprosse = 0;
}
function neuesTeil(typ, x, y) {
  if (benutzt(typ) >= bestand(typ)) toast(`Achtung: mehr ${G[typ].name} geplant als vorhanden`);
  const t = { id: neueId(), typ, x: 0, y: 0, r: 0, st: ui.schritt === 3 ? ui.station : null, sprosse: 0, dach: false };
  if (x === undefined) {
    const n = plan.teile.length;
    x = plan.halle.l / 2 - 4 + (n % 5) * 2; y = plan.halle.b / 2 - 2 + (Math.floor(n / 5) % 4) * 1.4;
  }
  setze(t, x, y); haengeEin(t); plan.teile.push(t); ui.wahl = t.id;
  return t;
}

let zug = null;
$('#plan').addEventListener('pointerdown', e => {
  const g = e.target.closest('.teil');
  if (!g) { if (ui.wahl) { ui.wahl = null; alles(); } return; }
  const t = teil(g.dataset.id), p = imPlan(e);
  if (ui.schritt === 3 && ui.station && t.st !== ui.station) {
    aendere(() => { t.st = ui.station; ui.wahl = t.id; });
    return;
  }
  ui.wahl = t.id; zug = { t, dx: t.x - p.x, dy: t.y - p.y, sx: e.clientX, sy: e.clientY, bewegt: false };
  $('#plan').setPointerCapture(e.pointerId); maleplan(); maleleiste();
});
$('#plan').addEventListener('pointermove', e => {
  if (!zug || (!zug.bewegt && Math.hypot(e.clientX - zug.sx, e.clientY - zug.sy) < 4)) return;
  zug.bewegt = true; const p = imPlan(e); setze(zug.t, p.x + zug.dx, p.y + zug.dy); maleplan();
});
const zugEnde = () => { if (!zug) return; if (zug.bewegt) haengeEin(zug.t); zug = null; merke(); alles(); };
$('#plan').addEventListener('pointerup', zugEnde);
$('#plan').addEventListener('pointercancel', zugEnde);

function drehe(w) { const t = teil(ui.wahl); if (t) aendere(() => { t.r = (t.r + w + 360) % 360; }); }
function loesche() { if (teil(ui.wahl)) aendere(() => { plan.teile = plan.teile.filter(t => t.id !== ui.wahl); ui.wahl = null; }); }
function doppeln() {
  const t = teil(ui.wahl); if (!t) return;
  aendere(() => { const n = { ...t, id: neueId() }; setze(n, t.x + .5, t.y + .5); plan.teile.push(n); ui.wahl = n.id; });
}
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || !$('#blatt').hidden || !$('#live').hidden) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? springe(vor, zurueck) : springe(zurueck, vor); return; }
  if (mod && k === 'y') { e.preventDefault(); springe(vor, zurueck); return; }
  if (mod) return;
  const t = teil(ui.wahl); if (!t || drei?.gehen) return;
  const d = { arrowleft: [-.25, 0], arrowright: [.25, 0], arrowup: [0, -.25], arrowdown: [0, .25] }[k];
  if (d) { e.preventDefault(); aendere(() => { setze(t, t.x + d[0], t.y + d[1]); haengeEin(t); }); }
  else if (k === 'r') drehe(e.shiftKey ? -45 : 45);
  else if (k === 'd') doppeln();
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); loesche(); }
});

/* ---------- Seitenleiste je Schritt ---------- */
const SCHRITTE = ['Halle', 'Geräte', 'Stationen', 'Riegen und Zeit'];
const zaehler = (name, wert, akt, einheit = '') => `<div class="zaehler"><span>${name}</span><span><button data-a="${akt}" data-d="-1" aria-label="${name} weniger">−</button><output>${wert}${einheit}</output><button data-a="${akt}" data-d="1" aria-label="${name} mehr">+</button></span></div>`;

function stationZeit() {
  const z = plan.zeit, n = Math.max(1, plan.stationen.length), ges = z.phasen[3];
  return { n, rund: Math.max(0, Math.floor((ges - z.wechsel * (n - 1)) / n * 2) / 2), ges };
}
const uhr = min => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const startMin = () => { const [h, m] = plan.zeit.start.split(':').map(Number); return h * 60 + m; };
function zeitleiste() {
  let t = startMin();
  return PHASEN.map((p, i) => { const d = plan.zeit.phasen[i], s = `<div>${p[0]}<br><b>${d} min</b> ${uhr(t)}</div>`; t += d; return d ? s : ''; }).join('');
}
const riegen = () => Array.from({ length: plan.riegen.anzahl }, (_, i) => ({
  ...TEAMS[i], name: plan.riegen.namen[i],
  kinder: Math.floor(plan.riegen.kinder / plan.riegen.anzahl) + (i < plan.riegen.kinder % plan.riegen.anzahl ? 1 : 0),
}));
// Station, an der Riege r in Runde k ist
const stationVon = (r, k) => (r + k) % plan.stationen.length;
function rotation() {
  if (!plan.stationen.length) return '<p class="klein">Lege zuerst Stationen an.</p>';
  const { rund } = stationZeit(), R = riegen();
  let t = startMin() + plan.zeit.phasen.slice(0, 3).reduce((a, b) => a + b, 0);
  let s = `<table><tr><th>Zeit</th>${R.map(r => `<th>${r.zeichen} ${esc(r.name)}</th>`).join('')}</tr>`;
  for (let k = 0; k < plan.stationen.length; k++) {
    s += `<tr><td>${uhr(t)}</td>${R.map((r, i) => { const j = stationVon(i, k); return `<td>${j + 1} ${esc(plan.stationen[j].name)}</td>`; }).join('')}</tr>`;
    t += rund + plan.zeit.wechsel;
  }
  return s + '</table>';
}
const bild = typ => {
  const g = G[typ], w = Math.max(g.b, 1) * 1.2, h = Math.max(g.t, .7) * 1.2;
  return `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}">${symbol({ typ, sprosse: 0 })}</svg>`;
};
function kacheln() {
  const q = ui.suche.toLowerCase();
  return GERAETE.filter(g => (ui.kat === 'Alle' || g.kat === ui.kat) && g.name.toLowerCase().includes(q)).map(g => {
    const rest = bestand(g.id) - benutzt(g.id);
    return `<button class="kachel${rest <= 0 ? ' leer' : ''}" data-typ="${g.id}">${bild(g.id)}<span>${g.name}</span><small>noch ${rest} da</small></button>`;
  }).join('') || '<p class="klein">Kein Gerät gefunden.</p>';
}

function maleseite() {
  const alt = $('#seite .inhalt'), pos = alt && alt.dataset.s == ui.schritt ? alt.scrollTop : 0;
  const s = ui.schritt;
  let h = `<p class="klein">Schritt ${s} von 4</p><h1>${SCHRITTE[s - 1]}</h1>`;
  if (s === 1) {
    h += `<p class="klein">Wie groß ist eure Halle?</p>
    <div class="reihe"><div><label for="hl">Länge (m)</label><input id="hl" type="number" min="10" max="60" value="${plan.halle.l}"></div><div><label for="hb">Breite (m)</label><input id="hb" type="number" min="8" max="35" value="${plan.halle.b}"></div></div>
    <div class="reihe" style="margin-top:8px"><button data-a="halle" data-l="27" data-b="15">Einfach 27×15</button><button data-a="halle" data-l="45" data-b="27">Dreifach 45×27</button></div>
    <label for="kl">Klasse</label><select id="kl">${['5', '6', '7', '8', '9', '7 Ü', '7 M', '8 M', '9 M', '10 M'].map(k => `<option${k === plan.klasse ? ' selected' : ''}>${k}</option>`).join('')}</select>
    <h3>So geht’s</h3><p class="klein">1. Halle einstellen. 2. Geräte in die Halle ziehen. 3. Geräte zu Stationen bündeln. 4. Riegen und Zeiten festlegen. Danach Karten drucken oder „In der Halle“ starten.</p>
    <h3>Bestand im Geräteraum</h3><table>${GERAETE.map(g => `<tr><td>${g.name}</td><td><input type="number" min="0" max="99" data-best="${g.id}" value="${bestand(g.id)}" aria-label="Bestand ${g.name}"></td></tr>`).join('')}</table>`;
  } else if (s === 2) {
    h += `<p class="klein">Tippe ein Gerät an oder zieh es in die Halle.</p><input id="suche" type="search" placeholder="Gerät suchen" value="${esc(ui.suche)}" aria-label="Gerät suchen">
    <div class="filter">${['Alle', ...KATEGORIEN].map(k => `<button data-a="kat" data-k="${k}" class="${ui.kat === k ? 'an' : ''}">${k}</button>`).join('')}</div><div class="kacheln" id="kacheln">${kacheln()}</div>`;
  } else if (s === 3) {
    h += `<p class="klein">Wähle eine Station und tippe im Plan auf alle Geräte, die dazugehören.</p>`;
    plan.stationen.forEach((st, i) => {
      const an = st.id === ui.station, anz = teileVon(st.id).length;
      h += `<div class="box${an ? ' an' : ''}"><button data-a="waehle" data-id="${st.id}" style="width:100%;text-align:left;display:flex;gap:8px;align-items:center"><span class="nr" style="background:${farbe(i)}">${i + 1}</span><span><b>${esc(st.name)}</b><br><small>${anz} Geräte</small></span></button>`;
      if (an) h += `<label>Name</label><input data-f="name" value="${esc(st.name)}" maxlength="40">
        <label>Aufgabe (3–4 kurze Sätze)</label><textarea data-f="aufgabe">${esc(st.aufgabe)}</textarea>
        <label>★ Leichter</label><textarea data-f="leicht">${esc(st.leicht)}</textarea>
        <label>★★★ Schwieriger</label><textarea data-f="schwer">${esc(st.schwer)}</textarea>
        <label>⚠ Sicherheit und Hilfestellung</label><textarea data-f="sicher">${esc(st.sicher)}</textarea>
        <label>Figur in der 3D-Ansicht</label><select data-f="uebung">${Object.entries(UEBUNGEN).map(([k, v]) => `<option value="${k}"${k === st.uebung ? ' selected' : ''}>${v}</option>`).join('')}</select>
        <div class="reihe" style="margin-top:8px"><button data-a="hoch" ${i ? '' : 'disabled'}>↑ früher</button><button data-a="runter" ${i < plan.stationen.length - 1 ? '' : 'disabled'}>↓ später</button><button data-a="stweg">Löschen</button></div>`;
      h += '</div>';
    });
    h += `<button data-a="stneu" ${plan.stationen.length >= 8 ? 'disabled' : ''} style="width:100%">+ Neue Station</button>`;
  } else {
    const { rund, n } = stationZeit(), summe = plan.zeit.phasen.reduce((a, b) => a + b, 0);
    h += `<p class="klein">Trag die Klasse ein und leg die Zeiten fest.</p>${zaehler('Schüler/innen', plan.riegen.kinder, 'kinder')}${zaehler('Riegen', plan.riegen.anzahl, 'anzahl')}
    ${riegen().map((r, i) => `<div class="reihe" style="margin:4px 0"><span class="nr" style="background:${r.farbe};font-size:17px">${r.zeichen}</span><input data-riege="${i}" value="${esc(r.name)}" maxlength="20" aria-label="Name Riege ${i + 1}" style="flex:5"><small style="flex:3">${r.kinder} Pers.${plan.stationen.length ? ` · ab ${stationVon(i, 0) + 1}` : ''}</small></div>`).join('')}
    ${plan.riegen.anzahl > n ? '<div class="warn">Mehr Riegen als Stationen: Zwei Riegen starten an derselben Station.</div>' : ''}
    <h3>Zeit</h3><div class="reihe"><button data-a="dauer" data-d="45" class="${plan.zeit.dauer === 45 ? 'weiter' : ''}">45 min</button><button data-a="dauer" data-d="90" class="${plan.zeit.dauer === 90 ? 'weiter' : ''}">Doppelstunde</button><input type="time" data-z="start" value="${plan.zeit.start}" aria-label="Beginn"></div>
    ${PHASEN.map((p, i) => zaehler(p[0], plan.zeit.phasen[i], 'phase' + i, ' min')).join('')}${zaehler('Wechselzeit', plan.zeit.wechsel, 'wechsel', ' min')}
    <p class="klein">Zusammen ${summe} von ${plan.zeit.dauer} min · je Station <b>${rund} min</b></p>
    <h3>Wer ist wann wo?</h3><div style="overflow:auto">${rotation()}</div>`;
  }
  const w = warnungen();
  if (w.length && s > 1) h += `<h3>⚠ Sicherheitscheck</h3>${w.map(x => `<div class="warn" data-a="zeig" data-id="${x.id || ''}">${esc(x.text)}</div>`).join('')}`;
  $('#seite').innerHTML = `<div class="inhalt" data-s="${s}">${h}</div><div class="fuss"><button class="weiter" data-a="weiter">${s < 4 ? `Weiter: ${SCHRITTE[s]} →` : 'Weiter: Karten →'}</button></div>`;
  $('#seite .inhalt').scrollTop = pos;
}

$('#seite').addEventListener('click', e => {
  const k = e.target.closest('.kachel');
  if (k) { if (!k.dataset.gezogen) aendere(() => neuesTeil(k.dataset.typ)); delete k.dataset.gezogen; return; }
  const a = e.target.closest('[data-a]'); if (!a) return;
  const akt = a.dataset.a, d = +a.dataset.d, i = plan.stationen.findIndex(s => s.id === ui.station);
  if (akt === 'weiter') return ui.schritt < 4 ? geheZu(ui.schritt + 1) : karten();
  if (akt === 'kat') { ui.kat = a.dataset.k; return maleseite(); }
  if (akt === 'waehle') { ui.station = a.dataset.id; return maleseite(); }
  if (akt === 'zeig') { ui.wahl = a.dataset.id || null; return alles(); }
  aendere(() => {
    if (akt === 'halle') aendereHalle(+a.dataset.l, +a.dataset.b);
    else if (akt === 'stneu') { const id = neueId(); plan.stationen.push({ id, name: 'Station ' + (plan.stationen.length + 1), uebung: 'stehen', aufgabe: '', leicht: '', schwer: '', sicher: '' }); ui.station = id; }
    else if (akt === 'stweg') { plan.teile.forEach(t => { if (t.st === ui.station) t.st = null; }); plan.stationen.splice(i, 1); ui.station = plan.stationen[0]?.id || null; }
    else if (akt === 'hoch' || akt === 'runter') { const j = i + (akt === 'hoch' ? -1 : 1); [plan.stationen[i], plan.stationen[j]] = [plan.stationen[j], plan.stationen[i]]; }
    else if (akt === 'kinder') plan.riegen.kinder = klemme(plan.riegen.kinder + d, 1, 60);
    else if (akt === 'anzahl') plan.riegen.anzahl = klemme(plan.riegen.anzahl + d, 1, 8);
    else if (akt === 'wechsel') plan.zeit.wechsel = klemme(plan.zeit.wechsel + d, 0, 5);
    else if (akt.startsWith('phase')) { const p = +akt.slice(5); plan.zeit.phasen[p] = klemme(plan.zeit.phasen[p] + d, 0, 90); }
    else if (akt === 'dauer' && d !== plan.zeit.dauer) { plan.zeit.dauer = d; plan.zeit.phasen = d === 45 ? [2, 6, 8, 18, 7, 4] : PHASEN.map(p => p[1]); }
  });
});
function aendereHalle(l, b) {
  plan.halle = { l: klemme(l || 27, 10, 60), b: klemme(b || 15, 8, 35) };
  for (const t of plan.teile) { t.x = Math.min(t.x, plan.halle.l); t.y = Math.min(t.y, plan.halle.b); }
}
$('#seite').addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'suche') { ui.suche = el.value; $('#kacheln').innerHTML = kacheln(); }
  else if (el.dataset.f) { const st = plan.stationen.find(s => s.id === ui.station); st[el.dataset.f] = el.value; if (el.dataset.f === 'name') maleplan(); }
  else if (el.dataset.riege) plan.riegen.namen[+el.dataset.riege] = el.value;
});
$('#seite').addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'suche') return;
  if (el.id === 'hl' || el.id === 'hb') aendereHalle(+$('#hl').value, +$('#hb').value);
  else if (el.id === 'kl') plan.klasse = el.value;
  else if (el.dataset.best) plan.bestand[el.dataset.best] = klemme(+el.value || 0, 0, 99);
  else if (el.dataset.z) plan.zeit.start = el.value || '08:00';
  merke();
  // erst nach dem Fokuswechsel neu zeichnen, damit der nächste Klick nicht verloren geht
  setTimeout(() => { if (!$('#seite').contains(document.activeElement) || document.activeElement.matches('select,[type=time]')) alles(); else { maleplan(); malestatus(); drei?.baue(plan); } }, 150);
});
// Gerät aus der Liste in den Plan ziehen
$('#seite').addEventListener('pointerdown', e => {
  const k = e.target.closest('.kachel'); if (!k || e.pointerType === 'touch') return;
  const sx = e.clientX, sy = e.clientY;
  const los = ev => {
    removeEventListener('pointerup', los);
    if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
    k.dataset.gezogen = 1;
    const r = $('#flaeche').getBoundingClientRect();
    if (ui.ansicht === 2 && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) {
      const p = imPlan(ev); aendere(() => neuesTeil(k.dataset.typ, p.x, p.y));
    }
  };
  addEventListener('pointerup', los);
});

function maleleiste() {
  const t = teil(ui.wahl);
  let h = '';
  if (t) {
    h += `<b>${G[t.typ].name}</b><button data-l="links" title="Links drehen">↺</button><button data-l="rechts" title="Rechts drehen (R)">↻</button><button data-l="doppel" title="Verdoppeln (D)">⧉</button><button data-l="weg" title="Löschen (Entf)">🗑</button>`;
    if (t.typ === 'bank') h += `<select data-l="sprosse" aria-label="Eingehängt in Sprosse"><option value="0">steht am Boden</option>${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}"${t.sprosse === i + 1 ? ' selected' : ''}>Sprosse ${i + 1} (${(i + 1) * 15} cm)</option>`).join('')}</select>`;
    if (plan.stationen.length) h += `<select data-l="station" aria-label="Station"><option value="">keine Station</option>${plan.stationen.map((s, i) => `<option value="${s.id}"${t.st === s.id ? ' selected' : ''}>${i + 1} ${esc(s.name)}</option>`).join('')}</select>`;
  } else h += '<span class="klein" style="margin:0">Gerät antippen: drehen, verdoppeln, löschen.</span>';
  h += `<span class="platz"></span><button data-l="undo" title="Rückgängig (Strg+Z)" ${zurueck.length ? '' : 'disabled'}>↶</button><button data-l="redo" title="Wiederholen" ${vor.length ? '' : 'disabled'}>↷</button><button data-l="magnet" aria-pressed="${ui.magnet}" title="Am Raster einrasten">🧲 ${ui.magnet ? 'an' : 'aus'}</button>`;
  $('#leiste').innerHTML = h;
}
$('#leiste').addEventListener('click', e => {
  const a = e.target.closest('button[data-l]')?.dataset.l;
  if (a === 'links') drehe(-45); else if (a === 'rechts') drehe(45); else if (a === 'weg') loesche(); else if (a === 'doppel') doppeln();
  else if (a === 'undo') springe(zurueck, vor); else if (a === 'redo') springe(vor, zurueck);
  else if (a === 'magnet') { ui.magnet = !ui.magnet; maleleiste(); }
});
$('#leiste').addEventListener('change', e => {
  const t = teil(ui.wahl); if (!t) return;
  aendere(() => { if (e.target.dataset.l === 'sprosse') t.sprosse = +e.target.value; else if (e.target.dataset.l === 'station') t.st = e.target.value || null; });
});

function malestatus() {
  const s = plan.zeit.phasen.reduce((a, b) => a + b, 0), w = warnungen().length, d = plan.zeit.dauer;
  $('#status').innerHTML = `<span>🕒 ${s} min, ${s === d ? 'passt' : s < d ? `noch ${d - s} frei` : `<b style="color:#d0432f">${s - d} zu viel</b>`}</span><span>${w ? `<button data-s="warn">⚠ ${w} Sicherheitshinweis${w > 1 ? 'e' : ''}</button>` : '✓ Sicherheitscheck ohne Hinweise'}</span>`;
}
$('#status').addEventListener('click', e => { if (e.target.closest('[data-s]')) { if (ui.schritt === 1) ui.schritt = 2; alles(); const i = $('#seite .inhalt'); i.scrollTop = i.scrollHeight; } });

/* ---------- 3D ---------- */
let drei = null;
function ansicht(n) {
  if (n === 3 && !drei) {
    try {
      $('#drei').hidden = false;
      drei = new Halle3D($('#drei'), {
        farbe, riegen, verschoben: (id, x, y) => { const t = teil(id); if (!t) return; setze(t, x, y); haengeEin(t); ui.wahl = id; merke(); alles(); },
        undo: () => springe(zurueck, vor), redo: () => springe(vor, zurueck),
      });
    } catch (err) {
      console.warn(err); $('#drei').hidden = true; $('#drei').innerHTML = '';
      return toast('Die 3D-Ansicht braucht WebGL. Dieser Rechner oder Browser bietet das nicht.');
    }
  }
  ui.ansicht = n;
  $('#v2').classList.toggle('an', n === 2); $('#v3').classList.toggle('an', n === 3);
  $('#plan').style.display = n === 2 ? '' : 'none'; $('#drei').hidden = n !== 3;
  if (drei) n === 3 ? (drei.start(), drei.baue(plan)) : drei.stopp();
}
$('#v2').onclick = () => ansicht(2);
$('#v3').onclick = () => ansicht(3);

/* ---------- Karten zum Drucken ---------- */
function material(teile) {
  const z = {}; for (const t of teile) z[t.typ] = (z[t.typ] || 0) + 1;
  return Object.entries(z).map(([k, n]) => `${n} × ${G[k].name}`).join(', ') || '–';
}
function karten(welche = 'alle') {
  const b = $('#blatt'), { l, b: br } = plan.halle, { rund } = stationZeit();
  const kopf = `Klasse ${esc(plan.klasse)} · ${esc(plan.name)}`;
  let h = `<div class="blattkopf"><button data-k="zu">← Zurück</button><button data-k="alle">Alles</button><button data-k="stationen">Stationskarten</button><button data-k="aufbau">Aufbauplan</button><button data-k="rotation">Riegenplan</button><button data-k="druck" class="weiter" style="width:auto">🖨 Drucken</button></div>`;
  if (welche === 'alle' || welche === 'aufbau') h += `<div class="seiteA4"><h2>Aufbauplan</h2><p>${kopf} · Halle ${l} × ${br} m</p><svg viewBox="-.8 -.8 ${l + 1.6} ${br + 2.2}">${zeichne({ klein: true })}</svg>
    <p><b>Material:</b> ${material(plan.teile)}</p><p><b>Wer baut was?</b> ${riegen().map((r, i) => plan.stationen[i] ? `${r.zeichen} ${esc(r.name)} → Station ${i + 1}` : '').filter(Boolean).join(' · ') || '–'}</p></div>`;
  if (welche === 'alle' || welche === 'rotation') h += `<div class="seiteA4"><h2>Wer ist wann wo?</h2><p>${kopf} · je Station ${rund} min</p>${rotation()}
    <h3>Stundenverlauf</h3><table><tr><th>Beginn</th><th>Phase</th><th>Dauer</th></tr>${(() => { let t = startMin(); return PHASEN.map((p, i) => { const s = `<tr><td>${uhr(t)}</td><td>${p[0]}</td><td>${plan.zeit.phasen[i]} min</td></tr>`; t += plan.zeit.phasen[i]; return s; }).join(''); })()}</table></div>`;
  if (welche === 'alle' || welche === 'stationen') plan.stationen.forEach((st, i) => {
    const teile = teileVon(st.id), r = rahmen(teile, 1) || { x1: 0, y1: 0, x2: l, y2: br };
    h += `<div class="seiteA4"><h2><span class="nr" style="background:${farbe(i)};width:54px;height:54px;font-size:28px">${i + 1}</span>${esc(st.name)}</h2>
      <div class="zwei"><div class="gross"><p><b>${esc(st.aufgabe)}</b></p>${st.leicht ? `<p>★ <b>Leichter:</b> ${esc(st.leicht)}</p>` : ''}${st.schwer ? `<p>★★★ <b>Schwieriger:</b> ${esc(st.schwer)}</p>` : ''}${st.sicher ? `<p>⚠ <b>Sicherheit:</b> ${esc(st.sicher)}</p>` : ''}<p>⏱ ${rund} Minuten</p></div>
      <div><svg viewBox="${r.x1} ${r.y1} ${r.x2 - r.x1} ${r.y2 - r.y1}">${zeichne({ klein: true, nur: st.id })}</svg><p><b>Aufbau:</b> ${material(teile)}</p></div></div></div>`;
  });
  b.innerHTML = h; b.hidden = false; b.scrollTop = 0;
}
$('#blatt').addEventListener('click', e => {
  const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
  if (k === 'zu') $('#blatt').hidden = true;
  else if (k === 'druck') { if (eingebettet) return toast('Zum Drucken bitte die Datei index.html direkt im Browser öffnen.'); try { window.print(); } catch { toast('Drucken geht hier nicht. Öffne die Datei direkt im Browser.'); } }
  else karten(k);
});

/* ---------- In der Halle ---------- */
let live = null, ton = null;
function piep(n = 3) {
  try {
    ton ||= new AudioContext();
    for (let i = 0; i < n; i++) {
      const o = ton.createOscillator(), v = ton.createGain(), t = ton.currentTime + i * .35;
      o.frequency.value = 880; o.connect(v); v.connect(ton.destination);
      v.gain.setValueAtTime(.35, t); v.gain.exponentialRampToValueAtTime(.001, t + .25); o.start(t); o.stop(t + .27);
    }
  } catch { /* ohne Ton */ }
}
// Ablauf: Phasen, die Stationsphase aufgeteilt in Runden und Wechsel
function ablauf() {
  const a = [], { rund } = stationZeit(), n = plan.stationen.length;
  PHASEN.forEach((p, i) => {
    if (i === 3 && n) {
      for (let k = 0; k < n; k++) {
        a.push({ titel: `Runde ${k + 1} von ${n}`, sek: rund * 60, runde: k });
        if (k < n - 1 && plan.zeit.wechsel) a.push({ titel: 'Wechseln!', sek: plan.zeit.wechsel * 60, runde: k + 1 });
      }
    } else a.push({ titel: p[0], sek: plan.zeit.phasen[i] * 60 });
  });
  return a.filter(x => x.sek > 0);
}
function liveStart() {
  const a = ablauf(); if (!a.length) return toast('Trag zuerst Zeiten ein.');
  live = { a, i: 0, rest: a[0].sek, laeuft: false, ende: 0 };
  $('#live').hidden = false; maleLive();
  live.t = setInterval(() => {
    if (!live.laeuft) return;
    live.rest = Math.max(0, Math.round((live.ende - Date.now()) / 1000));
    if (live.rest === 0) { piep(); if (live.i < live.a.length - 1) liveSprung(1); else { live.laeuft = false; maleLive(); } }
    else maleUhr();
  }, 250);
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const maleUhr = () => { const u = $('#live .uhr'); if (u) u.textContent = mmss(live.rest); };
function liveSprung(d) {
  live.i = klemme(live.i + d, 0, live.a.length - 1); live.rest = live.a[live.i].sek; live.ende = Date.now() + live.rest * 1000; maleLive();
}
function maleLive() {
  const p = live.a[live.i];
  $('#live').innerHTML = `<h1>${esc(p.titel)}</h1><div class="uhr">${mmss(live.rest)}</div>
  <div class="reihe" style="max-width:620px;margin:auto"><button data-v="zurueck">⏮ Zurück</button><button data-v="start">${live.laeuft ? '⏸ Pause' : '▶ Start'}</button><button data-v="weiter">Weiter ⏭</button><button data-v="ende">✕ Ende</button></div>
  ${p.runde !== undefined ? `<div class="wo">${riegen().map((r, i) => { const j = stationVon(i, p.runde); return `<div style="border-top:8px solid ${r.farbe}">${r.zeichen} ${esc(r.name)}<br><span class="nr" style="background:${farbe(j)}">${j + 1}</span> ${esc(plan.stationen[j].name)}</div>`; }).join('')}</div>` : ''}
  <p>Danach: ${esc(live.a[live.i + 1]?.titel || 'Stundenende')}</p>`;
}
$('#live').addEventListener('click', e => {
  const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return;
  if (v === 'start') { live.laeuft = !live.laeuft; live.ende = Date.now() + live.rest * 1000; piep(1); maleLive(); }
  else if (v === 'weiter') liveSprung(1); else if (v === 'zurueck') liveSprung(-1);
  else { clearInterval(live.t); live = null; $('#live').hidden = true; }
});

/* ---------- Kopfzeile ---------- */
function geheZu(s) { ui.schritt = s; alles(); }
$('#schritte').addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) geheZu(+s.dataset.s); });
$('#titel').addEventListener('change', e => aendere(() => { plan.name = e.target.value.trim() || 'Sportstunde'; }));
$('#bKarten').onclick = () => karten();
$('#bLive').onclick = liveStart;
const menue = auf => { $('#menue').hidden = !auf; $('#bMenue').setAttribute('aria-expanded', auf); };
$('#bMenue').onclick = () => menue($('#menue').hidden);
document.addEventListener('click', e => { if (!e.target.closest('.rechts')) menue(false); });
function ersetze(p) { plan = p; ui.wahl = null; ui.station = plan.stationen[0]?.id || null; merke(); alles(); }
$('#menue').addEventListener('click', e => {
  const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
  menue(false);
  if (m === 'neu') { ersetze({ ...leer(), halle: { ...plan.halle }, bestand: { ...plan.bestand } }); toast('Neue Stunde. Mit ↶ holst du die alte zurück.'); }
  else if (m === 'beispiel') { ersetze(beispiel()); toast('Beispiel geladen. Mit ↶ holst du deine Stunde zurück.'); }
  else if (m === 'design') { document.body.classList.toggle('nacht'); schreibe(SPEICHER + '-design', document.body.classList.contains('nacht') ? 'nacht' : ''); }
  else if (m === 'laden') $('#datei').click();
  else if (m === 'speichern') {
    if (eingebettet) return toast('Speichern als Datei geht nur, wenn du index.html direkt im Browser öffnest.');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(plan, null, 1)], { type: 'application/json' }));
    a.download = plan.name.replace(/[^\wäöüÄÖÜß-]+/g, '_') + '.hallenplan.json';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});
$('#datei').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try { ersetze(pruefe(JSON.parse(await f.text()))); toast('Stunde geöffnet'); }
  catch { toast('Diese Datei konnte nicht gelesen werden.'); }
});

function alles() {
  $('#titel').value = plan.name;
  $('#schritte').innerHTML = SCHRITTE.map((s, i) => `<button data-s="${i + 1}" class="${ui.schritt === i + 1 ? 'an' : ''}"><b>${i + 1}</b>${s}</button>`).join('');
  if (!plan.stationen.some(s => s.id === ui.station)) ui.station = plan.stationen[0]?.id || null;
  maleplan(); maleseite(); maleleiste(); malestatus();
  if (ui.ansicht === 3) drei.baue(plan);
}
if (lese(SPEICHER + '-design') === 'nacht') document.body.classList.add('nacht');
alles();
