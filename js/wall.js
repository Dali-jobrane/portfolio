import {createGL, mat} from './gl.js';
import {CONTACT, RATIO, PROJECTS, SERVICES, TEXT} from './data.js';
import * as art from './art.js';
import {sound} from './sound.js';
import {drawCat} from './cat.js';

const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const soft = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const out3 = t => 1 - Math.pow(1 - clamp(t), 3);
const io3 = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = t => { t = clamp(t) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const rad = d => d * Math.PI / 180;
const hash = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;

let G, gl, mesh, fine, quad, T = {}, blank;
let lang = 'en', t = TEXT.en, ui = {};
const V = {W: 1, H: 1, Hs: 1, dpr: 1, tall: false, hU: 10, wU: 16, D: 16, top: 4, bottom: -4, yc: 0, fit: 1, k: 1, dir: 1, S: 100};
let zones = [], patches = [], paints = [], papers = [], lamps = [], palms = [], owned = [];
let len = 100;                         /* length of the walk, in units */
const cam = {l: 0, x: 0, v: 0, mx: 0, my: 0, tx: 0, ty: 0, gx: 0, gy: 0, vp: null, inv: null, eye: [0, 0, 16]};
let clock = 0, started = false, quality = 1;

/* ------------------------------------------------------------------ textures */
const files = new Map();
async function fetchImage(url) {
  if ('createImageBitmap' in window) {
    try {
      const r = await fetch(url); if (!r.ok) throw 0;
      return await createImageBitmap(await r.blob(), {premultiplyAlpha: 'none', colorSpaceConversion: 'none'});
    } catch {}
  }
  const i = new Image(); i.decoding = 'async'; i.src = url; await i.decode(); return i;
}
function file(url, opt) {
  let e = files.get(url);
  if (!e) {
    e = {t: null, ok: false, used: clock};
    files.set(url, e);
    e.p = fetchImage(url).then(i => { if (files.get(url) !== e) return; e.t = G.texture(i, opt); e.ok = true; e.at = clock; i.close?.(); }).catch(() => { e.bad = true; });
  }
  e.used = clock;
  return e;
}
const small = n => file(`p/s/${n}.webp`), big = n => file(`p/${n}.webp`);
function tidy() { /* forget pictures that have been out of sight for a while */
  for (const [k, e] of files) if (k.startsWith('p/') && e.ok && clock - e.used > (k.startsWith('p/s/') ? 25 : 9)) { gl.deleteTexture(e.t); files.delete(k); }
}
/* cut-outs keep their edges clean in gamma space, whole sheets are read as sRGB */
const canvasTex = (a, cut) => { const x = G.texture(a.c, cut ? {srgb: false, premul: true} : {}); owned.push(x); return x; };

/* ------------------------------------------------------------------ the size of the wall */
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;width:env(safe-area-inset-top,0px);height:100svh;visibility:hidden;pointer-events:none';
function measure() {
  const c = $('wall'), W = c.clientWidth, H = c.clientHeight, Hs = Math.min(H, probe.offsetHeight || H), safe = probe.offsetWidth || 0;
  const asp = W / Hs, tall = asp < 1, low = !tall && Hs < 520; /* low: a phone held sideways */
  let hs = tall ? Math.max(6.15 / asp, 10.3) : low ? 8.7 : Math.max(10, 15.2 / asp);
  const u = hs / Hs;                   /* units per pixel */
  Object.assign(V, {W, H, Hs, tall, asp, u, hU: H * u, wU: W * u});
  V.D = V.hU / 2 / Math.tan(rad(17));
  const skyPx = (tall ? 92 : low ? 52 : 82) + safe, tiles = low ? .30 : .36, groundPx = tall ? 58 : low ? 26 : 64;
  V.tk = low ? 1.32 : 1; V.push = low ? 1.15 : 0;
  V.top = V.hU / 2 - skyPx * u - tiles; V.bottom = V.hU / 2 - (Hs - groundPx) * u;
  V.yc = (V.top + V.bottom) / 2;
  const inner = V.top - V.bottom;
  V.fit = inner / (tall ? 8.85 : 7.95); V.k = tall ? clamp(V.fit, .9, 1.05) : clamp(V.fit, .86, 1.12);
  V.band = 1 - skyPx / H; V.dir = lang === 'ar' ? -1 : 1;
  V.dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
  const w = Math.round(W * V.dpr), h = Math.round(H * V.dpr);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  V.S = Math.min(1 / u * Math.max(V.dpr, 1.25) * 1.1, 230);
}

/* ------------------------------------------------------------------ building the wall */
function build() {
  owned.forEach(x => gl.deleteTexture(x)); owned = [];
  zones = []; patches = []; paints = []; papers = []; lamps = []; palms = [];
  const d = V.dir, rtl = d < 0, k = V.k, S = V.S, tall = V.tall, Y = y => V.yc + y * V.fit;
  let seed = 1, z = 0;
  const X = l => l * d;
  const addPatch = (zone, l0, w, y0, y1, color, o = {}) => { const p = {l0, x: X(l0 + w / 2), y: (y0 + y1) / 2, w, h: y1 - y0, c: lin(color), hex: color, prog: 0, wet: 1, seed: hash(seed++) * 9, zone, ...o}; patches.push(p); return p; };
  const addText = (zone, a, l, top, o = {}) => { /* a: column art, l: its start edge */
    paints.push({mode: 0, l: l + a.w / 2, x: X(l + a.w / 2), y: top - a.h / 2, w: a.w, h: a.h, tex: canvasTex(a, true), prog: 0, dur: .8, wait: 0, wet: 1, rough: o.rough ?? .5, zone, ...o});
  };
  const addPaper = (zone, l, y, w, h, deg, o = {}) => {
    const s = hash(seed++), it = {zone, l, x: X(l), y, w, h, rot: rad(deg) * d, z: .004 * ++z + .006, seed: s * 7, p: 0, peel: 0, want: 0, loose: s > .45 ? .10 + .22 * s : 0,
      corner: [s > .5 ? 1 : -1, hash(seed + 5) > .35 ? 1 : -1], crumple: .33, rag: 1, on: 1, gloss: 22, spec: .035, kind: 'poster', ...o};
    it.x0 = it.x; it.y0 = it.y; it.rot0 = it.rot; papers.push(it); return it;
  };
  const zone = (id, l0, w, camL, o = {}) => { z = 0; const q = {id, l0, w, cam: camL, on: false, t: 0, ...o}; zones.push(q); return q; };

  /* the signature */
  const half = tall ? 3.075 : 8.6;
  const home = zone('home', -half, half * 2, 0);
  {
    const mw = tall ? 6.9 : 15.9;
    addPatch(home, -mw / 2, mw, Y(tall ? -4.15 : -3.55), Y(tall ? 4.25 : 3.5), '#0c0b0b', {auto: 1.15});
    const name = tall ? 5.55 : 8.9 * Math.min(1, V.wU / 16.2, V.fit * 1.04), u = name / 2967;
    const cx = tall ? -.02 : -2.45 * d, top = tall ? Y(.62) : Y(2.12), left = cx - name / 2;
    const brush = (n, px, py, pw, ph, color, wait, dur) => paints.push({mode: 1, url: `t/${n}.webp`, x: left + (px - 11 + pw / 2) * u, y: top - (py - 406 + ph / 2) * u, w: pw * u, h: ph * u, c: lin(color), prog: 0, wait, dur, wet: 1, rough: .55, zone: home, hero: true, l: 0});
    brush('jobrane', 11, 406, 2967, 722, '#f4f0e8', .95, 1.35);
    brush('mohamed', 371, 891, 2494, 649, '#e30a17', 2.0, 1.25);
    brush('crown', 2461, -70, 549, 472, '#e30a17', 3.15, .55);
    const ph = tall ? clamp(V.top - .42 - top + .12, 2.5, 4.15) : 4.1 * k / RATIO.portrait, pw = ph * RATIO.portrait;
    addPaper(home, tall ? (rtl ? .72 : 1.62 - pw / 2 - .12) : 5.05, tall ? top - .1 + (V.top - .3 - top + .1) / 2 : Y(-.12), pw, ph, tall ? 3 : 3.2, {src: 'portrait', wait: .75, hero: true, loose: .3, corner: [1, 1], kind: 'portrait', rag: .5});
    const ty = top - (891 + 649 - 406) * u - (tall ? .12 : .02);
    const a = art.column([{text: t.line, size: tall ? .60 : .66 * Math.min(1, V.fit * 1.04), show: true, color: '#f4f0e8'}, {text: t.role, size: tall ? .262 : .27 * Math.min(V.tk, 1.2), weight: 400, color: '#efeae0', gap: tall ? .12 : .1, lh: 1.6}], tall ? 5.3 : (rtl ? 8.6 : 7.4) + V.push, rtl, S);
    const start = tall ? -2.78 : (rtl ? 2.45 - name / 2 + .4 : -2.45 - name / 2 + 1.15);
    if (rtl && !tall) addText(home, a, -(cx + name / 2) + .35, ty, {wait: 3.35, dur: 1, hero: true, rough: .3});
    else addText(home, a, start, ty, {wait: 3.35, dur: 1, hero: true, rough: .3});
  }
  let l = half + (tall ? .55 : .75);

  /* the projects */
  PROJECTS.forEach((p, i) => {
    const L = tall ? p.tall : p.wide, w = L.w + V.push, mid = tall ? l : l + L.w / 2 + V.push;
    const q = zone(p.id, l, w, tall ? l + 3 : l + Math.min(w / 2, V.wU / 2 - .35), {project: p, i});
    addPatch(q, l - (tall ? .1 : .2), w + (tall ? .1 : .1), Y(tall ? -4.1 : -3.45), Y(tall ? 4.25 : 3.45), p.patch);
    const cw = tall ? 5.35 : 4.75 + V.push, col = art.column([
      {text: p.title[lang], size: tall ? 1.42 * k : 1.75 * k, show: true, color: p.ink},
      {text: p.kind[lang], size: tall ? .30 : .285 * k * V.tk, weight: 700, color: p.ink, gap: .10, lh: 1.5},
      {text: p.text[lang], size: tall ? .262 : .242 * k * V.tk, weight: 400, color: p.ink, gap: .06, lh: 1.62}], cw, rtl, S);
    const topY = Y(tall ? 4.0 : 3.0);
    addText(q, col, l + (tall ? .28 : .55), topY, {wait: .25, rough: .35});
    const lb = art.label(t.more, p.ink, p.patch, rtl, S);
    addPaper(q, l + (tall ? .40 : .67) + lb.w / 2, topY - col.h - .30, lb.w, lb.h, -1.4, {tex: canvasTex(lb), kind: 'label', href: p.url, name: t.more, rag: .35, crumple: .3, loose: 0, wait: .35});
    L.posters.forEach(([n, px, py, h, deg], j) => {
      let hh = h * k, y = Y(py);
      if (tall && !j) { const a = topY - col.h - .78, b = Y(-3.95); hh = Math.min(5.45 / RATIO[n], a - b, 4.6); y = Math.min((a + b) / 2, b + hh * .5 + 1.1); }
      addPaper(q, mid + px, y, hh * RATIO[n], hh, deg, {src: n, project: p, name: p.title[lang].replace('\n', ' ')});
    });
    l += w + (tall ? .75 : 1.1);
  });

  /* services: stickers on red */
  {
    const w = tall ? 16.6 : 21.3 + V.push, q = zone('services', l, w, tall ? l + 3 : l + Math.min(w / 2, V.wU / 2 - .3));
    const patch = addPatch(q, l - .1, w + .1, Y(tall ? -4.1 : -3.45), Y(tall ? 4.25 : 3.45), '#d90d19');
    const col = art.column([{text: t.servicesTitle, size: tall ? 1.02 : 1.12 * k, show: true, color: '#ffffff'},
      {text: mouse && !tall ? t.stickers : t.tools, size: tall ? .262 : .28 * k * V.tk, weight: 500, color: '#ffffff', gap: .08, lh: 1.55}].concat(mouse && !tall ? [{text: t.tools, size: .25 * k * V.tk, color: '#ffe3e0', gap: .1, lh: 1.6}] : []), tall ? 5.4 : 5 + V.push, rtl, S);
    const topY = Y(tall ? 4.0 : 2.75), sw = tall ? 4.7 : 4.6 * k, sh = sw * 270 / 430;
    addText(q, col, l + (tall ? .28 : .6), topY, {wait: .2, rough: .35});
    let at = [[8.5, 1.6, -2.5], [13.4, 1.75, 2], [18.25, 1.5, -1.8], [8.75, -1.65, 2.2], [13.55, -1.6, -2.4], [18.45, -1.75, 2.6]].map(a => [a[0] + V.push, Y(a[1]), a[2]]);
    if (tall) {
      const a = topY - col.h - .1, b = Y(-3.95), two = a - b > sh * 2 + .25, up = Y(2.0), dn = Y(-1.75);
      at = two ? [[3, a - sh / 2, -2], [3.05, b + sh / 2, 2.2], [8.4, up, 2], [8.2, dn, -2.4], [13.5, up - .2, -2], [13.55, dn + .15, 2.2]]
        : [[3, (a + b) / 2, -2], [8.3, up, 2], [8.5, dn, -2.2], [13.5, up - .1, -2], [13.35, dn - .1, 2.4], [18.4, Y(.1), -2]];
      if (!two) { q.w = patch.w = 21.4; patch.x = X(patch.l0 + patch.w / 2); }
    }
    SERVICES.forEach((s, i) => {
      const a = art.sticker(i, s[lang][0], s[lang][1], rtl, sw, S);
      addPaper(q, l + at[i][0], at[i][1], a.w, a.h, at[i][2], {tex: canvasTex(a, true), kind: 'sticker', alpha: 1, rag: 0, crumple: .05, on: .35, gloss: 90, spec: .30, loose: 0, name: s[lang][0], wait: .08 * i});
    });
    l += q.w + (tall ? .9 : 1.6);
  }

  /* the visitor's own brand */
  {
    const w = tall ? 6.5 : 15.2, q = zone('brand', l, w, l + w / 2);
    const col = art.column([{text: t.brandTitle, size: tall ? .92 : 1.12 * k, show: true, color: '#f4f0e8'}, {text: t.brandText, size: tall ? .275 : .30 * k * V.tk, weight: 500, color: '#f4f0e8', gap: .08, lh: 1.6}], tall ? 5.5 : 6.4, rtl, S);
    const ty = Y(tall ? 4.15 : 2.7);
    addText(q, col, l + (tall ? .35 : .9), ty, {wait: .15, rough: .4});
    q.form = {l: l + (tall ? w / 2 : .95), y: ty - col.h - (tall ? .12 : .3), centre: tall};
    addPatch(q, l + (tall ? -.12 : .15), tall ? w + .24 : 8.1, tall ? q.form.y - 142 * V.u : Y(-3.1), Y(tall ? 4.3 : 3.3), '#0c0b0b');
    const a = q.form.y - 150 * V.u, b = Y(-4.1), h = tall ? Math.min(a - b, 6.6) : 6.3 * k, pw = h * .75;
    q.poster = addPaper(q, l + (tall ? w / 2 : 11.2), tall ? (a + b) / 2 : Y(-.25), pw, h, tall ? -1.6 : 1.8, {kind: 'brand', tex: null, loose: .3, corner: [1, 1], wait: .3, name: t.brand});
    lamps.push({l: l + (tall ? w / 2 : 11.2), x: X(l + (tall ? w / 2 : 11.2)), y: Y(tall ? 1.05 : 3.55), tall});
    if (tall) lamps[lamps.length - 1].y = Y(4.3); else lamps.push({l: l + 4.2, x: X(l + 4.2), y: Y(3.75), tall});
    l += w + (tall ? .8 : 1);
  }

  /* the flyer */
  {
    const w = tall ? 6.3 : 15, q = zone('contact', l, w, l + w / 2);
    const fw = tall ? 5.45 : 5.7 * k, sh = tall ? 1.5 : 1.45 * k, fh = tall ? 5.7 : 5.05 * k, cy = Y(tall ? .55 : .55), cl = l + (tall ? w / 2 : 7.5);
    const f = art.flyer(t, fw, fh, rtl, S, CONTACT.email);
    addPaper(q, cl, cy, fw, fh, 0, {tex: canvasTex(f), kind: 'flyer', loose: 0, crumple: .26, wait: .2, spec: .02});
    const ways = Object.entries(CONTACT).filter(([, v]) => v), n = ways.length, one = fw / n;
    ways.forEach(([key, v], i) => {
      const a = art.strip(key, t[key], one, sh, rtl, S, i > 0);
      addPaper(q, cl - fw / 2 + one * (i + .5), cy - fh / 2 - sh / 2, one, sh, 0, {tex: canvasTex(a), kind: 'strip', way: key, value: v, name: t[key], loose: 0, crumple: .24, wait: .55 + i * .07, rag: .12, hang: true, spec: .02});
    });
    lamps.push({l: cl, x: X(cl), y: Y(tall ? 4.45 : 3.95), tall});
    const lb = art.label(t.again, '#e30a17', '#ffffff', rtl, S);
    addPaper(q, cl + (tall ? 0 : fw / 2 + .55 + lb.w / 2), tall ? cy - fh / 2 - sh - .62 : Y(-1.35), lb.w, lb.h, tall ? -1.6 : 2.2, {tex: canvasTex(lb), kind: 'label', go: 'home', name: t.again, rag: .35, crumple: .3, loose: 0, wait: .9});
    l += w;
  }
  len = zones[zones.length - 1].cam;
  /* a corner can only lift where no other sheet is pasted over it */
  papers.forEach((p, i) => {
    p.free = [[1, 1], [-1, 1], [1, -1], [-1, -1]].filter(([a, b]) => {
      const c = Math.cos(p.rot), s = Math.sin(p.rot), u = a * p.w * .44, v = b * p.h * .44, x = p.x + c * u - s * v, y = p.y + s * u + c * v;
      return !papers.some((q, j) => j > i && q.zone === p.zone && Math.abs(q.x - x) < q.w / 2 + .1 && Math.abs(q.y - y) < q.h / 2 + .1);
    });
    if (!p.free.some(f => f[0] === p.corner[0] && f[1] === p.corner[1])) { if (p.free.length) p.corner = p.free[0]; else p.loose = 0; }
  });
  for (let a = -half + 1, i = 0; a < l; a += tall ? 11 : 17, i++) palms.push({x: X(a + hash(i) * 5) * 1.35, s: 7.5 + hash(i + 9) * 3, f: i % 2, r: hash(i + 3)});
  const lampArt = art.lamp(S); T.lamp = canvasTex(lampArt, true); T.lampW = lampArt.w; T.lampH = lampArt.h;
  setBrand(brand.name, brand.style, true);
  run = len / V.u; $('track').style.height = Math.round(run + V.H) + 'px';
  paints.forEach(p => { if (p.url) file(p.url, {srgb: false}); });
}

/* ------------------------------------------------------------------ the walk */
let run = 1;                           /* length of the walk in pixels of scroll; stays put when a phone hides its address bar */
export const where = () => clamp(scrollY / run) * len;
let glide = null;
export function goto(id, instant) {
  const q = zones.find(z => z.id === id); if (!q) return;
  walkTo(q.cam, instant);
}
export function walkTo(l, instant, dur) {
  const to = clamp(l / len) * run;
  if (instant || calm) { glide = null; scrollTo(0, to); cam.l = where(); cam.v = 0; return; }
  const from = scrollY, dist = Math.abs(to - from);
  glide = {from, to, t: 0, dur: dur || clamp(dist / 3600, .7, 2.6)};
}
const nearest = () => { let b = zones[0]; for (const z of zones) if (cam.l >= z.l0 - .2 * V.wU) b = z; return b; };

/* ------------------------------------------------------------------ one day, from the first poster to the last */
const DAY = [
  [0.00, [-.60, .52, .61], [1.42, 1.27, 1.06], [.33, .40, .52], '#5fa9dd', '#d5ebf5', '#fff2cf', 0],
  [0.22, [-.32, .66, .68], [1.33, 1.27, 1.16], [.33, .38, .46], '#3d95d9', '#bfe1f4', '#fffbe8', 0],
  [0.46, [.30, .62, .72], [1.36, 1.22, .98], [.33, .36, .42], '#4b9ad6', '#d3e6ee', '#fff3c9', 0],
  [0.60, [.60, .42, .68], [1.55, 1.15, .74], [.33, .33, .40], '#6f97c4', '#f6d8a8', '#ffe09a', 0],
  [0.71, [.78, .24, .58], [1.75, .92, .46], [.33, .29, .38], '#6b6aa8', '#ff9f5e', '#ffb45c', 0],
  [0.79, [.80, .16, .58], [.72, .36, .28], [.43, .36, .54], '#3b2f70', '#e06a7a', '#ff7a4d', .12],
  [0.88, [.10, .75, .65], [.05, .06, .12], [.105, .125, .27], '#141a4a', '#4c4a8c', '#dfe6ff', .85],
  [1.00, [-.15, .8, .58], [.03, .04, .09], [.030, .040, .098], '#04060f', '#141c40', '#eef2ff', 1]
].map(a => ({k: a[0], sun: a[1], c: a[2], amb: a[3], top: lin2(a[4]), bot: lin2(a[5]), disc: lin2(a[6]), night: a[7]}));
function lin2(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); }
function daylight(k) {
  let i = 0; while (i < DAY.length - 2 && k > DAY[i + 1].k) i++;
  const a = DAY[i], b = DAY[i + 1], f = soft((k - a.k) / (b.k - a.k)), m = (p, q) => p.map((v, j) => lerp(v, q[j], f));
  const s = m(a.sun, b.sun); s[0] *= V.dir; const n = Math.hypot(...s);
  return {sun: s.map(v => v / n), c: m(a.c, b.c), amb: m(a.amb, b.amb), top: m(a.top, b.top), bot: m(a.bot, b.bot), disc: m(a.disc, b.disc), night: lerp(a.night, b.night, f), k};
}
let day = null;

/* ------------------------------------------------------------------ paint from the visitor */
const MAXP = 9000, FL = 9, ribbon = {data: new Float32Array(MAXP * 2 * FL), n: 0, list: [], dirty: false};
function ribbonInit() {
  ribbon.vao = gl.createVertexArray(); ribbon.buf = gl.createBuffer();
  gl.bindVertexArray(ribbon.vao); gl.bindBuffer(gl.ARRAY_BUFFER, ribbon.buf); gl.bufferData(gl.ARRAY_BUFFER, ribbon.data.byteLength, gl.DYNAMIC_DRAW);
  [[0, 2, 0], [1, 4, 8], [2, 3, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, FL * 4, o); });
  gl.bindVertexArray(null);
}
function pushPoint(s, x, y, nx, ny, w, along, load) {
  if (ribbon.n >= MAXP) return;
  let o = ribbon.n * 2 * FL;
  for (const sd of [-1, 1]) { ribbon.data.set([x + nx * w * sd, y + ny * w * sd, sd, along, load, s.seed, ...s.c], o); o += FL; }
  if (ribbon.from === undefined || ribbon.n < ribbon.from) ribbon.from = ribbon.n;
  ribbon.n++; s.count++; ribbon.dirty = true;
}
let stroke = null;
function strokeStart(x, y) {
  if (ribbon.n > MAXP - 400) wipe();
  const p = patches.find(p => Math.abs(x - p.x) < p.w / 2 && Math.abs(y - p.y) < p.h / 2 && p.prog > .5);
  stroke = {start: ribbon.n, count: 0, seed: Math.random() * 5, c: lin(p && p.hex === '#d90d19' ? '#ffffff' : art.RED), x, y, lx: x, ly: y, along: 0, w: .24, slow: 0, fresh: true};
  ribbon.list.push(stroke); ui.painted?.(true);
}
function strokeMove(x, y) {
  const s = stroke; if (!s) return;
  s.x = lerp(s.x, x, .62); s.y = lerp(s.y, y, .62);
  const dx = s.x - s.lx, dy = s.y - s.ly, d = Math.hypot(dx, dy); if (d < .055) { s.slow++; return; }
  const n = Math.max(1, Math.min(12, Math.ceil(d / .16))), tx = dx / d, ty = dy / d;
  s.tx = s.tx === undefined ? tx : lerp(s.tx, tx, .55); s.ty = s.ty === undefined ? ty : lerp(s.ty, ty, .55); const q = Math.hypot(s.tx, s.ty) || 1;
  s.w = lerp(s.w, clamp(.33 - d * .14, .17, .33), .2);
  if (s.fresh) { pushPoint(s, s.lx, s.ly, -s.ty / q, s.tx / q, s.w, 0, 1); s.fresh = false; }
  for (let i = 1; i <= n; i++) { s.along += d / n; pushPoint(s, lerp(s.lx, s.x, i / n), lerp(s.ly, s.y, i / n), -s.ty / q, s.tx / q, s.w, s.along, Math.max(0, 1 - s.along / 17)); }
  if (s.slow > 5 && s.along > .5 && s.along < 9 && drips.length < 40) { drips.push({x: s.x + (Math.random() - .5) * .2, y: s.y - s.w * .5, len: .35 + Math.random() * 1.1, t: 0, c: s.c}); }
  s.slow = 0; s.lx = s.x; s.ly = s.y; sound.brush(clamp(d));
}
let drips = [];
function strokeEnd() { stroke = null; }
function dripStep(dt) {
  for (const p of drips) {
    if (p.done || stroke) continue;            /* ribbons are written in order, so drips wait for the hand to lift */
    if (!p.s) { p.s = {start: ribbon.n, count: 0, seed: Math.random() * 5, c: p.c}; ribbon.list.push(p.s); p.y0 = p.y; }
    if (p.s !== ribbon.list[ribbon.list.length - 1] && p.s.count) { p.done = true; continue; }
    p.t += dt / 1.1; const y = p.y0 - p.len * out3(p.t);
    pushPoint(p.s, p.x, y, 1, 0, .032 * (1 - .35 * p.t), 1 + p.y0 - y, 1);
    if (p.t >= 1) p.done = true;
    break;
  }
  drips = drips.filter(p => !p.done);
}
export function wipe() { ribbon.n = 0; ribbon.list = []; ribbon.from = undefined; drips = []; stroke = null; ui.painted?.(false); }

/* ------------------------------------------------------------------ the visitor's brand */
export const brand = {name: '', style: 0};
export function setBrand(name, style, quiet) {
  brand.name = name; brand.style = (style + art.STYLES) % art.STYLES;
  const q = zones.find(z => z.id === 'brand'); if (!q) return;
  const it = q.poster, a = art.brand((name.trim() || t.brand).slice(0, 28), brand.style, it.w, it.h, V.S);
  if (it.tex) G.texture(a.c, {old: it.tex}); else it.tex = canvasTex(a);
  if (!quiet) { if (style !== it.style) { it.p = calm ? 1 : 0; it.fast = true; it.slapped = false; } else it.kick = 1; }
  it.style = brand.style;
}

/* ------------------------------------------------------------------ the painted cat walks along */
const cat = {kind: 'cat', l: 0, face: 1, s: 0, ph: 0, run: 0, v: 0, on: false, go: false, hop: 0, y: 0, at: -1, blink: 0, next: 2, w: 1, h: 1, tour: false, big: 1, talk: 0, paw: 0, pawTo: 0, c: null, tex: null};
function catStep(dt) {
  if (calm || !zones[0].on || (zones[0].t < 4.4 && cam.l < 1 && !cat.tour)) return;
  const q = cat, hw = V.wU / 2; q.big = damp(q.big, q.tour ? (V.tall ? 1.38 : 1.62) : 1, 4, dt); q.paw = damp(q.paw, q.s > .9 ? q.pawTo : 0, 9, dt); q.h = (V.tall ? 1.42 : 1.36) * q.big; q.w = q.h * 400 / 220;
  const goal = clamp(cam.l + V.wU * (V.tall ? (q.tour ? .25 : .33) : .345), -hw * .5, len + V.wU * .36);
  if (!q.on) { q.on = true; q.l = cam.l - hw - 1.4; q.go = true; }
  let d = goal - q.l;
  if (Math.abs(q.l - cam.l) > hw + 2.2) { q.l = cam.l - Math.sign(d) * (hw + 1.4); d = goal - q.l; q.go = true; }
  if (Math.abs(d) > (V.tall ? 1.1 : 1.7)) q.go = true; else if (Math.abs(d) < .12) q.go = false;
  const top = V.tall ? 9 : 11, want = view.on ? 0 : q.go ? clamp(Math.abs(d) * 2.1, 1.5, top) : 0;
  q.v = damp(q.v, want, q.go ? 5 : 9, dt); if (!q.go && q.v < .05) q.v = 0;
  const m = Math.sign(d) * Math.min(Math.abs(d), q.v * dt); q.l += m; if (q.v > .3 && Math.abs(d) > .1) q.face = Math.sign(d);
  q.run = damp(q.run, soft((q.v - 3) / 3), 7, dt); q.s = damp(q.s, q.v > .25 || q.hop ? 0 : 1, q.v > .25 || q.hop ? 12 : 5, dt);
  const u = q.h / 158; q.ph += Math.abs(m) / (lerp(68, 170, q.run) * u); if (!q.v && q.s > .97) q.ph = 0;
  if (q.hop) { q.hop += dt / .62; q.y = Math.sin(Math.min(1, q.hop) * Math.PI) * 1.15; q.ph += dt * .7; if (q.hop >= 1) { q.hop = 0; q.y = 0; sound.slap(.22); } }
  if (clock > q.next) { q.next = clock + 1.6 + Math.random() * 4; q.b0 = clock; } q.blink = Math.max(0, 1 - Math.abs(clock - (q.b0 || -9) - .07) / .07);
}
function catDraw(front) { /* repainted fourteen times a second, like a film painted on a wall */
  const q = cat; if (!q.on || Math.abs(q.l - cam.l) > V.wU / 2 + 1.6) return;
  if (!q.c) { q.c = document.createElement('canvas'); q.c.width = 640; q.c.height = 352; }
  const x = q.l * V.dir, y = V.bottom + .05 + q.y + q.h / 2;
  if (clock - q.at > .07 || q.at < 0) {
    q.at = clock; const p = touchy ? [cam.v * 6, 0] : [cam.tx, cam.ty], eye = [x / 1, y + q.h * .3], m = touchy || q.tour ? eye : ray((p[0] + 1) / 2 * V.W, (1 - p[1]) / 2 * V.H);
    drawCat(q.c.getContext('2d'), 640, 352, {talk: q.talk, paw: q.paw, s: q.s, ph: q.ph % 1, run: q.hop ? 1 : q.run, t: clock, look: [clamp((m[0] - eye[0]) / 3, -1, 1), clamp((m[1] - eye[1]) / 3, -1, 1)], blink: q.blink, face: q.face * V.dir, night: day.night});
    q.tex = G.texture(q.c, {srgb: false, premul: true, old: q.tex});
  }
  G.sets({uBox: [x, y, q.w, q.h], uZ: .185, uRot: q.hop ? .16 * Math.cos(q.hop * Math.PI) * q.face * V.dir : 0, uArt: q.tex, uMode: 0, uC: [1, 1, 1], uProg: 1, uWet: 0, uDir: 1, uRough: .16, uGlow: day.night * .85});
  gl.depthMask(false); if (front) gl.disable(gl.DEPTH_TEST); G.draw(quad); if (front) gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
}
/* what the tour needs to know about its guide */
export const guide = cat;
export function catHead() { const f = cat.face * V.dir, a = mat.xyz(cam.vp, cat.l * V.dir + f * cat.h * .3 * cat.s, V.bottom + .05 + cat.y + cat.h * .97, .185); return {x: (a[0] + 1) / 2 * V.W, y: (1 - a[1]) / 2 * V.H, there: cat.on && Math.abs(cat.l - cam.l) < V.wU / 2}; }
export function setTour(on) { cat.tour = on; }
export const stay = () => { glide = null; swipe = 0; };
export const jump = () => { if (!cat.hop) { cat.hop = .001; sound.slap(.12); } };

/* ------------------------------------------------------------------ picking */
function ray(px, py) { /* page pixels to the wall plane */
  const nx = px / V.W * 2 - 1, ny = 1 - py / V.H * 2, a = mat.xyz(cam.inv, nx, ny, -1), b = mat.xyz(cam.inv, nx, ny, 1), k = a[2] / (a[2] - b[2]);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
function pick(px, py) {
  if (py < (1 - V.band) * V.H) return null;
  const [x, y] = ray(px, py);
  if (cat.on && Math.abs(x - cat.l * V.dir - cat.face * V.dir * .1) < .52 && y < V.bottom + cat.h * .92 && y > V.bottom - .1) return {it: cat, u: 0, v: 0, x, y};
  for (let i = papers.length - 1; i >= 0; i--) {
    const it = papers[i]; if (it.p < .6 || it.taken || it.gone) continue;
    const c = Math.cos(-it.rot), s = Math.sin(-it.rot), dx = x - it.x, dy = y - it.y, u = c * dx - s * dy, v = s * dx + c * dy;
    if (Math.abs(u) < it.w / 2 && Math.abs(v) < it.h / 2) return {it, u, v, x, y};
  }
  return null;
}
export function rectOf(it) {
  const m = mat.model(it.x, it.y, it.z, it.rot), a = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const w = mat.xyz(m, i * it.w / 2, j * it.h / 2, 0), n = mat.xyz(cam.vp, ...w); return [(n[0] + 1) / 2 * V.W, (1 - n[1]) / 2 * V.H]; });
  const xs = a.map(p => p[0]), ys = a.map(p => p[1]);
  return {x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys)};
}

/* ------------------------------------------------------------------ the open poster */
const view = {on: false, k: 0, zoom: 1, wz: 1, px: 0, py: 0, wx: 0, wy: 0, rx: 0, ry: 0, cur: null, under: null, tear: null, paste: null, phase: ''};
export const viewer = view;
const ORDER = PROJECTS.flatMap(p => p.shots.map((s, i) => ({s, p, i})));
const COIL = .014, tube = l => Math.sqrt(.006 + 2 * COIL * Math.max(l, 0));
function sheetOf(i) {
  const o = ORDER[(i + ORDER.length) % ORDER.length], r = RATIO[o.s], mw = V.wU * (V.tall ? .93 : view.small ? .54 : .80), mh = V.Hs * V.u * (V.tall ? (view.small ? .47 : .66) : view.small ? .72 : .765);
  const h = Math.min(mh, mw / r);
  return {i: (i + ORDER.length) % ORDER.length, o, w: h * r, h, seed: hash(i + 11) * 6, dim: 1, rot: 0, x: 0, y: 0, big: big(o.s), low: small(o.s)};
}
const viewY = () => V.hU / 2 - V.Hs * V.u * (V.tall ? (view.small ? .365 : .485) : .475);
export function openShot(i, it) {
  if (view.on) return;
  if (stroke) strokeEnd();
  view.small = cat.tour; view.on = true; view.phase = 'open'; view.t = 0; view.zoom = view.wz = 1; view.px = view.py = view.wx = view.wy = 0; view.tear = view.paste = null; view.under = null;
  view.cur = sheetOf(i); view.from = it ? place(it) : {x: 0, y: -V.hU * .7, w: view.cur.w * .4, rot: .1};
  view.item = it; if (it) it.taken = true;
  big(ORDER[(i + 1) % ORDER.length].s); sound.roll(.5, .5); ui.view?.(view, 'open');
}
function place(it) { const n = mat.xyz(cam.vp, it.x, it.y, it.z); return {x: n[0] * V.wU / 2, y: n[1] * V.hU / 2, w: it.w, rot: it.rot}; }
export function closeShot() {
  if (!view.on || view.phase === 'close') return;
  const o = view.cur.o;
  let it = papers.find(p => p.src === o.s) || (view.item && view.item.project === o.p ? view.item : papers.find(p => p.project === o.p));
  if (it !== view.item) { if (view.item) view.item.taken = false; const z = zones.find(z => z.id === o.p.id); if (Math.abs(it.l - cam.l) > V.wU * .4) walkTo(clamp(it.l, z.cam, Math.max(z.cam, z.l0 + z.w - V.wU / 2)), true); it.p = 1; }
  view.item = it; it.taken = true; view.phase = 'close'; view.t = 1; view.wz = 1; view.wx = view.wy = 0; view.tear = view.paste = null;
  sound.roll(.4, .35); ui.view?.(view, 'close');
}
let scraps = [];
function shed(T1, n) { /* where the rip is now, a few fibres fly off */
  const c = view.cur, pos = lerp(T1.max, T1.min - .5, T1.q), y = (pos - T1.n[0] * (T1.x0 + T1.x1) / 2) / (T1.n[0] * (T1.x0 - T1.x1) / c.h + T1.n[1]);
  if (Math.abs(y) > c.h / 2) return; const x = T1.x1 + (T1.x0 - T1.x1) * (y / c.h + .5);
  for (let i = 0; i < n && scraps.length < 46; i++) { const a = Math.random() * 6.28, v = .6 + Math.random() * 2.6; scraps.push({x: x + (Math.random() - .5) * .2, y: y + viewY() + (Math.random() - .5) * .5, z: .1, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + .6, vz: Math.random() * 2.2, r: a, w: (Math.random() - .5) * 14, s: .04 + Math.random() * .10, q: .5 + Math.random() * .9, t: 0, i: c}); }
}
function newTear(q = 0) {
  const c = view.cur, side = V.dir, w = c.w, h = c.h, r = Math.random();
  const x0 = -side * w * (.20 + .12 * r), x1 = -side * w * (.30 + .10 * Math.random());
  const n = w > h * 1.2 ? [side * .90, .436] : [side * .80, .60];
  const s = (x, y) => x * n[0] + y * n[1];
  const pts = [[side * w / 2, h / 2], [side * w / 2, -h / 2], [x0, h / 2], [x1, -h / 2]].map(p => s(...p));
  return {side, n, x0, x1, seed: Math.random() * 3, max: Math.max(...pts), min: Math.min(...pts), q, v: 0, fly: 0, fall: 0};
}
export function next(q) {
  if (!view.on || view.phase !== 'idle' || view.paste) return;
  if (view.tear && view.tear.auto) return;
  view.wz = 1; view.wx = view.wy = 0;
  if (!view.tear) view.tear = newTear(0);
  view.tear.auto = true; view.tear.q0 = view.tear.q; view.tear.at = 0; sound.tear(.6, .55); ui.view?.(view, 'tear');
}
export function prev() {
  if (!view.on || view.phase !== 'idle' || view.paste || view.tear) return;
  view.wz = 1; view.wx = view.wy = 0;
  const p = sheetOf(view.cur.i - 1); view.paste = {s: p, t: 0}; sound.roll(.55, .45); ui.view?.(view, 'paste');
}
function settle(c) { view.cur = c; view.under = sheetOf(c.i + 1); view.under.dim = 0; view.tear = view.paste = null; big(ORDER[(c.i + 2) % ORDER.length].s); ui.view?.(view, 'show'); }

function viewStep(dt) {
  view.k = damp(view.k, view.on && view.phase !== 'close' ? 1 : 0, 7, dt);
  if (!view.on) return;
  view.zoom = damp(view.zoom, view.wz, 11, dt); view.px = damp(view.px, view.wx, 13, dt); view.py = damp(view.py, view.wy, 13, dt);
  const still = view.zoom > 1.05 ? 0 : 1, lx = touchy ? cam.gx : cam.tx, ly = touchy ? cam.gy : cam.ty;
  view.ry = damp(view.ry, lx * .07 * still, 5, dt); view.rx = damp(view.rx, -ly * .05 * still, 5, dt);
  view.dog = damp(view.dog || 0, view.phase !== 'idle' ? 0 : hoverCorner() ? .34 : .17 + .025 * Math.sin(clock * 2.1), 5, dt);
  if (view.phase === 'open') {
    const ready = view.cur.big.ok || view.cur.big.bad || view.wait > 2.2;
    view.wait = (view.wait || 0) + dt;
    view.t += dt / (calm ? .01 : 1.15);
    if (!ready && view.t > .5) view.t = .5;
    if (view.t >= 1) { view.t = 1; view.wait = 0; view.phase = 'idle'; settle(view.cur); }
  } else if (view.phase === 'close') {
    view.t -= dt / (calm ? .01 : .85);
    if (view.t <= 0) { view.on = false; view.phase = ''; if (view.item) { view.item.taken = false; view.item.kick = 1; } view.item = null; view.cur = view.under = null; sound.slap(.45); ui.view?.(view, 'closed'); return; }
  }
  if (view.under) view.under.dim = damp(view.under.dim, view.tear ? .45 + .55 * soft(view.tear.q * 1.6) : (view.zoom > 1.05 || view.paste ? .12 : .42), 7, dt);
  for (const p of scraps) { p.t += dt; p.vy -= 7.5 * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.w * dt; }
  scraps = scraps.filter(p => p.t < 1.7);
  const T1 = view.tear;
  if (T1) {
    if (!calm && T1.q < 1 && Math.abs(T1.q - (T1.was ?? T1.q)) > .004) shed(T1, 3);
    T1.was = T1.q;
    if (T1.auto) {
      T1.at += dt / (calm ? .01 : .72); T1.q = lerp(T1.q0, 1, 1 - Math.pow(1 - clamp(T1.at), 2.2));
      if (T1.at > .72) T1.fly += dt / .55;
      if (T1.at > .80) T1.fall += dt / .6;
      if (T1.fall >= 1) settle(Object.assign(view.under, {dim: 1}));
    } else if (!T1.held) { T1.q = damp(T1.q, 0, 12, dt); if (T1.q < .004) view.tear = null; }
  }
  if (view.paste) {
    view.paste.t += dt / (calm ? .01 : .8);
    if (view.paste.t >= 1) { sound.slap(.4); settle(view.paste.s); }
  }
}

/* ------------------------------------------------------------------ hands */
let touchy = !mouse, hover = null, down = null, painting = false, swipe = 0;
export const setPainting = v => { painting = v; document.documentElement.classList.toggle('painting', v); };
function cursor() {
  const c = $('wall'), it = hover?.it;
  c.dataset.c = view.on ? (view.tear?.held || down ? 'hold' : view.wz > 1.05 ? 'grab' : 'in') : down?.drag ? 'hold' : it ? (it.kind === 'sticker' ? 'grab' : it.kind === 'flyer' || it.kind === 'portrait' || it.kind === 'brand' ? 'brush' : 'open') : 'brush';
}
const act = it => {
  if (it.kind === 'poster') openShot(ORDER.findIndex(o => o.s === it.src), it);
  else if (it.kind === 'label') { if (it.href) { it.kick = 1; window.open(it.href, '_blank', 'noopener'); } else goto(it.go); }
  else if (it.kind === 'sticker') { it.kick = 1.6; it.spin = (Math.random() - .5) * .16; sound.slap(.35); front(it); }
  else if (it.kind === 'strip') take(it);
  else if (it.kind === 'brand') ui.focusBrand?.();
  else if (it.kind === 'portrait') it.kick = 1.4;
  else if (it.kind === 'cat' && !it.hop) { it.hop = .001; sound.slap(.15); }
};
function freeCorner(it, u, v) {
  let best = it.corner, d = 1e9;
  for (const f of it.free || []) { const q = Math.hypot(u - f[0] * it.w / 2, v - f[1] * it.h / 2); if (q < d) { d = q; best = f; } }
  return best;
}
export const activate = act;
function front(it) { papers.splice(papers.indexOf(it), 1); papers.push(it); it.z = Math.max(...papers.filter(p => p.zone === it.zone && p !== it).map(p => p.z)) + .0005; }
export function take(it) {
  if (it.gone) return;
  it.gone = .0001; sound.tear(.28, .5);
  const k = it.way, v = it.value;
  if (k === 'email') { navigator.clipboard?.writeText(v).then(() => ui.toast?.(t.copied)).catch(() => {}); setTimeout(() => { location.href = 'mailto:' + v; }, 350); }
  else window.open(k === 'whatsapp' ? 'https://wa.me/' + v : v, '_blank', 'noopener');
}

const pts = new Map();
function hands() {
  const c = $('wall');
  c.addEventListener('pointerdown', e => {
    if (e.button) return;
    touchy = e.pointerType !== 'mouse'; sound.wake(); glide = null; swipe = 0;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    down = {x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, at: e.timeStamp, moved: false, id: e.pointerId, vx: 0};
    if (view.on) {
      try { c.setPointerCapture(e.pointerId); } catch {}
      if (pts.size === 2) { const [a, b] = [...pts.values()]; down.pinch = {d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: view.zoom}; down.moved = true; if (view.tear) view.tear.held = false; }
      down.px = view.wx; down.py = view.wy; return cursor();
    }
    const h = pick(e.clientX, e.clientY); down.hit = h;
    if (!touchy || painting) {
      try { c.setPointerCapture(e.pointerId); } catch {}
      if (h && h.it.kind === 'sticker' && !painting) { down.drag = h; front(h.it); h.it.held = true; h.it.ox = h.x - h.it.x; h.it.oy = h.y - h.it.y; sound.roll(.15, .4); }
      else if (painting || !h || ['flyer', 'portrait'].includes(h.it.kind)) { const [x, y] = ray(e.clientX, e.clientY); down.paint = [x, y]; }
    }
    cursor();
  });
  c.addEventListener('pointermove', e => {
    cam.tx = e.clientX / V.W * 2 - 1; cam.ty = 1 - e.clientY / V.H * 2;
    if (e.pointerType !== 'mouse') { if (!view.on) cam.tx = cam.ty = 0; } else touchy = false;
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (!down) { if (!view.on && e.pointerType === 'mouse') { hover = pick(e.clientX, e.clientY); } return cursor(); }
    if (down.id !== e.pointerId && !down.pinch) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 7) down.moved = true;
    if (view.on) {
      if (view.phase !== 'idle') return;
      if (down.pinch && pts.size === 2) { const [a, b] = [...pts.values()]; view.wz = view.zoom = clamp(down.pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / down.pinch.d, 1, 3.4); limit(); return; }
      if (down.pinch) return;
      if (view.wz > 1.05) { view.wx = down.px + dx * V.u; view.wy = down.py - dy * V.u; limit(); return; }
      if (!down.moved || view.paste || view.tear?.auto) return;
      if (!view.tear) { /* wrong way pulls the previous one back over */
        if (dx * V.dir > 0 && Math.abs(dx) > Math.abs(dy)) { down.back = true; return; }
        view.tear = newTear(); ui.view?.(view, 'grab');
      }
      const q = view.tear, d = -(dx * q.n[0] - dy * q.n[1]) * V.u, nq = clamp(d / (q.max - q.min) * 1.05, 0, .96);
      q.held = true; if (Math.abs(nq - q.q) > .012) sound.crackle(Math.abs(nq - q.q) * 14); q.v = nq - q.q; q.q = nq; return cursor();
    }
    if (down.drag) { const [x, y] = ray(e.clientX, e.clientY), it = down.drag.it; it.wx = x - it.ox; it.wy = clamp(y - it.oy, V.bottom + .8, V.top - .8); return; }
    if (down.paint) { const [x, y] = ray(e.clientX, e.clientY); if (!stroke && down.moved) strokeStart(...down.paint); if (stroke) strokeMove(x, y); return; }
    if (touchy && !painting) { const mx = e.clientX - down.lx; down.lx = e.clientX; down.vx = lerp(down.vx, mx, .5); if (down.moved) scrollBy(0, -mx * V.dir * 1.15); }
  });
  const up = e => {
    pts.delete(e.pointerId); if (!down || (down.id !== e.pointerId && !down.pinch)) return;
    const k = down, quick = e.timeStamp - k.at < 450; if (k.pinch && pts.size) return;
    down = null;
    if (view.on) {
      if (e.type === 'pointercancel') { if (view.tear) view.tear.held = false; return; }
      if (view.phase === 'idle' && !k.pinch) {
        if (view.tear?.held) { view.tear.held = false; if (view.tear.q > .24 || view.tear.v > .018) next(); }
        else if (k.back) prev();
        else if (!k.moved && quick) tap(e.clientX, e.clientY);
      }
      if (view.wz < 1.06) { view.wz = 1; view.wx = view.wy = 0; }
      return cursor();
    }
    if (k.drag) { k.drag.it.held = false; k.drag.it.x0 = k.drag.it.x; k.drag.it.y0 = k.drag.it.y; sound.slap(.4); if (!k.moved) act(k.drag.it); }
    else if (stroke) strokeEnd();
    else if (!k.moved && quick && e.type === 'pointerup' && k.hit) act(k.hit.it);
    else if (touchy && !painting && k.moved && e.type === 'pointerup') swipe = -k.vx * V.dir * 1.15;
    cursor();
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('pointerleave', () => { if (!down) { hover = null; cam.tx = cam.ty = 0; } });
  addEventListener('wheel', e => {
    glide = null; swipe = 0;
    if (view.on) { e.preventDefault(); if (view.phase !== 'idle' || view.tear || view.paste) return; zoomAt(e.clientX, e.clientY, clamp(view.wz * Math.exp(-e.deltaY * .0022), 1, 3.4)); return; }
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy(0, e.deltaX * V.dir); }
  }, {passive: false});
  addEventListener('touchstart', () => { glide = null; }, {passive: true});
  const O = window.DeviceOrientationEvent;
  if (O && !O.requestPermission && !mouse && !calm) {
    let b0 = null;
    addEventListener('deviceorientation', e => {
      if (e.gamma === null) return; if (b0 === null) b0 = e.beta; b0 = lerp(b0, e.beta, .004);
      cam.gx = clamp(e.gamma / 24, -1, 1); cam.gy = clamp((e.beta - b0) / 24, -1, 1);
    });
  }
}
function limit() { const c = view.cur, z = view.wz, mx = Math.max(0, (c.w * z - V.wU * .8) / 2), my = Math.max(0, (c.h * z - V.hU * .7) / 2); view.wx = clamp(view.wx, -mx, mx); view.wy = clamp(view.wy, -my, my); }
function zoomAt(px, py, z) {
  const x = (px / V.W * 2 - 1) * V.wU / 2, y = (1 - py / V.H * 2) * V.hU / 2 - viewY(), k = z / view.wz;
  view.wx = x - (x - view.wx) * k; view.wy = y - (y - view.wy) * k; view.wz = z; if (z < 1.02) { view.wz = 1; view.wx = view.wy = 0; } limit(); cursor();
}
function tap(px, py) {
  const c = view.cur, x = (px / V.W * 2 - 1) * V.wU / 2, y = (1 - py / V.H * 2) * V.hU / 2 - viewY();
  if (view.wz > 1.05) return zoomAt(px, py, 1);
  if (Math.abs(x) > c.w / 2 + .2 || Math.abs(y) > c.h / 2 + .2) return closeShot();
  zoomAt(px, py, V.tall ? clamp(V.Hs * V.u * .80 / c.h, 1.9, 3.6) : 2);
}

/* ------------------------------------------------------------------ time */
function step(dt) {
  clock += dt;
  if (glide) { glide.t += dt / glide.dur; scrollTo(0, lerp(glide.from, glide.to, io3(glide.t))); if (glide.t >= 1) glide = null; }
  if (Math.abs(swipe) > .4 && !view.on) { scrollBy(0, swipe * dt * 60); swipe *= Math.exp(-dt * 3.4); } else swipe = 0;
  const target = where(), was = cam.l;
  cam.l = calm ? target : damp(cam.l, target, glide ? 16 : 9, dt);
  if (Math.abs(target - cam.l) < .0005) cam.l = target;
  cam.v = damp(cam.v, clamp((cam.l - was) / Math.max(dt, .001) / 26, -1, 1), 6, dt);
  cam.mx = damp(cam.mx, view.on ? 0 : touchy ? cam.gx : cam.tx, 4, dt); cam.my = damp(cam.my, view.on ? 0 : touchy ? cam.gy : cam.ty, 4, dt);
  cam.x = cam.l * V.dir; day = daylight(clamp(cam.l / len));
  const L = cam.l, hw = V.wU / 2, still = calm ? 60 : 1;

  for (const z of zones) if (!z.on && started && L + hw * .82 > z.l0 && L - hw * .82 < z.l0 + z.w) z.on = true;
  for (const z of zones) if (z.on) z.t += dt * still;
  for (const p of patches) {
    if (!p.zone.on) continue;
    const goal = p.auto ? clamp(p.zone.t / p.auto) : clamp((L + hw + 1.6 - p.l0) / p.w);
    if (goal > p.prog) p.prog = p.auto ? goal : Math.min(goal, p.prog + dt * still * 26 / p.w);
    if (L - hw > p.l0 + p.w) p.prog = 1;
    if (p.prog > .98) p.wet = damp(p.wet, .06, .35 * still, dt);
  }
  for (const p of paints) {
    if (!p.zone.on || p.prog >= 1) { if (p.prog >= 1) p.wet = damp(p.wet, .10, .30 * still, dt); continue; }
    if (p.url && !files.get(p.url)?.ok) { p.wait += dt; continue; }
    p.prog = clamp((p.zone.t - p.wait) / p.dur);
  }
  let gate = clock - (step.paste || -1) < .11;
  for (const it of papers) {
    if (it.src && Math.abs(it.l - L) < hw * 2.6 + it.w) { it.art = small(it.src); }
    if (it.gone) { it.gone += dt; if (it.gone > 2.4) { it.gone = 0; it.p = 0; it.start = null; it.wait = 0; it.zoneT = null; } continue; }
    if (it.p < 1) {
      const seen = it.zone.on && it.l - it.w * .30 < L + hw && it.l + it.w * .30 > L - hw, patch = patches.find(p => p.zone === it.zone);
      const dry = !patch || patch.prog * patch.w + patch.l0 > it.l + it.w * .2 || patch.prog >= 1;
      const ok = !it.src || it.art?.ok || it.art?.bad;
      if (!it.start && seen && dry && ok && it.zone.t > (it.wait || 0)) { if (!gate || it.hero) { it.start = true; gate = true; step.paste = clock; } }
      if (it.start || it.fast) { it.p = Math.min(1, it.p + dt * still / (it.kind === 'label' || it.kind === 'strip' ? .35 : it.kind === 'sticker' ? .42 : .72)); if (it.p > .82 && !it.slapped) { it.slapped = true; if (it.kind !== 'strip') sound.slap(it.fast ? .4 : .22); } if (it.p >= 1) it.fast = false; }
    }
    /* corners lift under the hand and in the wind */
    const hov = hover?.it === it && !view.on && !down;
    if (hov && it.kind !== 'flyer') { if (it.peel < .12) it.corner = freeCorner(it, hover.u, hover.v); it.want = (it.free?.length === 0 ? .2 : 1) * Math.min(it.w, it.h) * (it.kind === 'label' ? .30 : it.kind === 'strip' ? .4 : it.kind === 'sticker' ? .26 : .22) ; }
    else it.want = it.loose * (1 + .22 * Math.sin(clock * 1.7 + it.seed * 5) + .12 * Math.sin(clock * 3.1 + it.seed * 9)) + (it.kind === 'poster' && it.free?.length && !calm ? Math.min(.55, Math.abs(cam.v) * .9) * (.6 + .4 * Math.sin(clock * 11 + it.seed * 4)) * Math.min(1, it.h * .35) : 0);
    if (it.kick) { it.want += it.kick * .55 * Math.min(1, it.h * .3); it.kick = Math.max(0, it.kick - dt * 3); }
    it.peel = damp(it.peel, it.want, hov ? 10 : 6, dt);
    if (it.kind === 'sticker') {
      it.lift = damp(it.lift || 0, it.held ? 1 : 0, 12, dt);
      if (it.held && it.wx !== undefined) { const ox = it.x; it.x = damp(it.x, it.wx, 18, dt); it.y = damp(it.y, it.wy, 18, dt); it.rot = damp(it.rot, clamp(-(it.x - ox) * 1.6, -.35, .35) + it.rot0 * .4, 8, dt); it.l = it.x * V.dir; }
      else { if (it.spin) { it.rot0 = clamp(it.rot0 + it.spin, -.12, .12); it.spin = 0; } it.rot = damp(it.rot, it.rot0, 9, dt); it.wx = undefined; }
    }
  }
  dripStep(dt); viewStep(dt); catStep(dt);
  if ((step.n = (step.n || 0) + 1) % 240 === 0) tidy();
}

/* ------------------------------------------------------------------ drawing */
let frame = {};
function begin(name) { G.use(name); G.sets(frame); }
const NOROLL = [0, 0, 0, 0];
const PAPER0 = {uRollB: NOROLL, uFold: 1, uFoldB: 0, uCoil: COIL, uWave: 0, uCast: 0, uBase: 0, uMask: 0, uSide: 1, uTear: NOROLL, uAlphaArt: 0, uReady: 1, uCastA: .42, uDimP: 1, uBorder: 0, uFade: 1, uHalf: [1, 1], uBlur: .1};

function drawPaper(it) {
  if (it.p <= 0 || it.taken) return;
  const tex = it.tex || (it.art?.ok ? it.art.t : null), w = it.w, h = it.h, e = out3(it.p);
  let x = it.x, y = it.y, rz = it.rot, z = it.z, ry = 0, rx = 0, fade = 1, lift = (it.lift || 0) * .45;
  let roll = NOROLL, fold = 1, wave = 0;
  if (it.gone) { const g = it.gone; if (g > 1.5) return; y -= 9 * g * g; x += Math.sin(g * 7) * .35 * g; rz += Math.sin(g * 6) * .5; ry = g * 5; z += .25 + g * .8; wave = .06; fade = clamp((1.5 - g) * 4); }
  else if (it.p < 1) {
    if (it.kind === 'sticker' || it.kind === 'label') { const q = back(it.p); z += Math.max(0, 1 - q) * 1.4; rz += (1 - q) * .5; fade = clamp(it.p * 5); }
    else { const s = lerp(-h / 2 - .02, h / 2 + .05, e); roll = [0, -1, s, tube(h / 2 - s)]; fold = 0; }
  } else if (it.peel > .012) {
    const c = it.corner, n = Math.hypot(h, w), d = [c[0] * h / n * .85 + c[0] * .15, c[1] * w / n * .85 + c[1] * .15], m = Math.hypot(...d); d[0] /= m; d[1] /= m;
    if (it.hang) { d[0] = 0; d[1] = -1; roll = [0, -1, h / 2 - h * .8, h * lerp(3, .8, clamp(it.peel / h * 2.2))]; }
    else roll = [d[0], d[1], Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * h / 2 - it.peel, .13 + it.peel * .19];
  }
  if (it.hang && !it.gone && it.p >= 1 && it.peel <= .012) roll = [0, -1, h / 2 - h * .8, h * (3.4 + Math.sin(clock * 1.6 + it.seed * 6) * .9)];
  z += lift;
  const blur = .05 + lift * .28, off = [-day.sun[0] / Math.max(day.sun[2], .35) * (.045 + lift), -day.sun[1] / Math.max(day.sun[2], .35) * (.045 + lift)], m = .5 + lift;
  const visible = it.p < 1 && fold === 0 ? e : 1;
  if (!it.alpha && !it.gone && visible > .05) {
    const hh = h * visible;
    const cy = (h - hh) / 2, c = Math.cos(rz), s = Math.sin(rz);
    G.sets({...PAPER0, uCast: 2, uM: mat.model(x - s * cy + off[0], y + c * cy + off[1], it.z - .002, rz), uSize: [w + m * 2, hh + m * 2], uHalf: [w / 2, hh / 2], uBlur: blur, uCastA: (.50 - .22 * day.night) * fade, uRoll: NOROLL});
    gl.depthMask(false); G.draw(quad); gl.depthMask(true);
  }
  const M = mat.model(x, y, z, rz, ry, rx), cur = roll[3] > 0;
  const o = {...PAPER0, uM: M, uSize: [w, h], uRoll: roll, uFold: fold, uSeed: it.seed, uRag: it.rag, uOn: it.on * (it.gone || lift > .1 ? 0 : 1), uCrumple: it.crumple * (1 - .45 * day.night) * clamp(day.sun[2] * 1.5, .7, 1), uGloss: it.gloss, uSpec: it.spec, uWave: wave,
    uArt: tex || blank, uReady: tex ? 1 : 0, uAlphaArt: it.alpha || 0, uFade: fade, uDimP: it.kind === 'label' ? 1 + .9 * day.night : 1};
  if (cur || it.gone || lift > .02 || it.alpha) { G.sets({...o, uCast: 1, uBase: it.z - .002, uCastA: (it.alpha ? .5 : .44) * fade * (1 - .4 * day.night)}); if (it.alpha && z - it.z < .05) G.set('uM', mat.model(x + off[0], y + off[1], z + .06, rz)); gl.depthMask(false); G.draw(mesh); gl.depthMask(true); }
  G.sets(o); G.draw(cur ? fine : mesh);
}

function render() {
  const {W, H, hU, wU, D} = V, L = cam.l;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const proj = mat.persp(rad(34), W / H, 1, 80);
  const lean = cam.v * V.dir;
  const eye = [cam.x + cam.mx * .75 - lean * 2.1, cam.my * .35, D], tgt = [cam.x + cam.mx * .12 + lean * .7, 0, 0];
  cam.eye = eye; cam.vp = mat.mul(proj, mat.look(eye, tgt)); cam.inv = mat.inv(cam.vp);
  const lm = [...lamps].sort((a, b) => Math.abs(a.l - L) - Math.abs(b.l - L)), two = [lm[0], lm[1] || lm[0]];
  const drift = day.k, flick = calm ? 1 : 1 - .05 * (Math.sin(clock * 31) * Math.sin(clock * 7.3) > .72 ? 1 : 0);
  const torch = mouse && !touchy && !view.on && day.night > .05 && (cam.tx || cam.ty) ? ray((cam.tx + 1) / 2 * W, (1 - cam.ty) / 2 * H) : null;
  frame = {uVP: cam.vp, uEye: eye, uSunDir: day.sun, uSun: day.c, uAmb: day.amb, uWallT: T.wall, uNoiseT: T.noise, uPaperT: T.paper, uPalm: files.get('t/palm.webp')?.t || blank, uTime: calm ? 0 : clock,
    uTop: V.top, uBottom: V.bottom, uPalmK: (files.get('t/palm.webp')?.ok ? 1 : 0) * lerp(1, .62, soft(L / (wU * .8))) * (1 - soft((drift - .70) / .12)), uNeutral: 0,
    uLamp: new Float32Array(two.flatMap(q => [q.x, q.y - .35, 2.5])), uLampC: [2.95, 2.16, 1.2].map(v => v * day.night * flick), uTorch: torch ? [torch[0], torch[1], 1.9, 1.15 * day.night] : [0, 0, 1, 0]};

  /* sky */
  const sunX = ui.sun ? ui.sun(L) : {x: W / 2, y: 40, r: 13}, dp = gl.drawingBufferWidth / W;
  G.use('sky'); gl.disable(gl.DEPTH_TEST);
  G.sets({uTopC: day.top, uBotC: day.bot, uDiscC: day.disc, uDisc: [sunX.x * dp, (H - sunX.y) * dp, sunX.r * dp, 1], uRes: [gl.drawingBufferWidth, gl.drawingBufferHeight], uStars: soft((day.k - .82) / .12), uTime: frame.uTime, uBand: V.band - .02, uShift: cam.x, uNoiseT: T.noise});
  G.draw(quad);
  if (files.get('t/palm.webp')?.ok) {
    G.use('palms'); const haze = lerp(.80, .10, day.night), dark = [.05, .11, .08];
    G.sets({uVP: cam.vp, uZ: -7, uRot: 0, uPalm: frame.uPalm, uTime: frame.uTime, uC: day.bot.map((v, i) => lerp(dark[i], v, haze * .72))});
    const kz = (D + 7) / D;
    for (const p of palms) { if (Math.abs(p.x - cam.x) > wU * .5 * kz + p.s) continue; G.sets({uBox: [p.x, V.top * kz + .2 - p.s * (.13 + .08 * p.r), p.s, p.s], uFlip: p.f}); G.draw(quad); }
  }
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  begin('wall'); G.sets({uBox: [cam.x, (V.top + V.bottom) / 2 + .1, wU * 1.7 + 8, V.top - V.bottom + .2], uZ: 0, uRot: 0, uDado: V.tall ? .95 : .85}); G.draw(quad);
  begin('ground'); G.sets({uBox: [cam.x, 0, wU * 1.7 + 8, 6], uZ: V.bottom}); G.draw(quad);

  gl.depthMask(false);
  begin('patch');
  const near = (it, m = 1.5) => Math.abs(it.x - cam.x) < wU / 2 + it.w / 2 + m;
  for (const p of patches) if (p.prog > 0 && near(p)) { G.sets({uBox: [p.x, p.y, p.w + .3, p.h + .9], uZ: .002, uRot: 0, uC: p.c, uProg: p.prog, uWet: p.wet, uSeed: p.seed, uDir: V.dir}); G.draw(quad); }
  begin('paint');
  for (const p of paints) {
    const e = p.url ? files.get(p.url) : p; if (p.prog <= 0 || !near(p) || (p.url && !e?.ok)) continue;
    G.sets({uBox: [p.x, p.y, p.w, p.h], uZ: .004, uRot: 0, uGlow: 0, uArt: p.url ? e.t : p.tex, uMode: p.mode, uC: p.c || [1, 1, 1], uProg: p.prog, uWet: p.wet, uDir: V.dir, uRough: p.rough}); G.draw(quad);
  }
  gl.depthMask(true);

  begin('paper');
  for (const it of papers) if (near(it, 3)) drawPaper(it);
  if (cat.on) { begin('paint'); catDraw(); }

  if (ribbon.n) {
    if (ribbon.dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, ribbon.buf); const a = (ribbon.from || 0) * 2 * FL; gl.bufferSubData(gl.ARRAY_BUFFER, a * 4, ribbon.data, a, ribbon.n * 2 * FL - a); ribbon.dirty = false; ribbon.from = undefined; }
    begin('ribbon'); gl.depthMask(false); gl.bindVertexArray(ribbon.vao);
    for (const s of ribbon.list) if (s.count > 1) gl.drawArrays(gl.TRIANGLE_STRIP, s.start * 2, s.count * 2);
    gl.depthMask(true);
  }

  begin('coping'); const cw = wU * 1.7 + 8;
  G.sets({uBox: [cam.x, V.top + .03, cw, .12], uZ: .26, uRot: 0, uPart: 1}); G.draw(quad);
  G.sets({uBox: [cam.x, V.top + .19, cw, .28], uZ: .34, uPart: 0}); G.draw(quad);

  begin('prop');
  for (const q of lamps) if (Math.abs(q.x - cam.x) < wU / 2 + 3) { G.sets({uBox: [q.x, q.y + .35, T.lampW, T.lampH], uZ: 1.05, uRot: 0, uArt: T.lamp, uGlow: day.night * flick}); G.draw(quad); }
  if (day.night > .02) { G.use('glow'); gl.disable(gl.DEPTH_TEST); G.sets({uVP: cam.vp, uZ: 1.1, uRot: 0, uC: [1, .72, .36], uA: .62 * day.night * flick}); for (const q of lamps) if (Math.abs(q.x - cam.x) < wU / 2 + 5) { G.set('uBox', [q.x, q.y - .05, 7, 5.2]); G.draw(quad); } gl.enable(gl.DEPTH_TEST); }

  if (view.k > .004 || view.on) { renderView(proj); if (view.small && cat.on) { begin('paint'); catDraw(true); } }
}

function viewPaper(s, o = {}, m = {}) {
  const tex = s.big.ok ? s.big.t : s.low.ok ? s.low.t : null, z = view.zoom;
  const w = (o.w || s.w), h = w / RATIO[s.o.s];
  const M = m.M || mat.model((s.x + (o.x || 0)) + view.px, viewY() * (o.vy ?? 1) + (o.y || 0) + view.py, o.z || 0, o.rot || 0, (o.ry || 0) + view.ry, (o.rx || 0) + view.rx, z);
  G.sets({...PAPER0, uM: M, uSize: [w, h], uRoll: NOROLL, uSeed: s.seed, uRag: .55, uOn: 0, uCrumple: .17, uGloss: 34, uSpec: .05, uWave: .012, uArt: tex || blank, uReady: tex ? 1 : 0, uDimP: s.dim, ...m});
}
function flatShadow(w, h, x, y, a, blur = .28) {
  G.sets({...PAPER0, uCast: 2, uM: mat.model(x + .12 + view.px, y - .2 + view.py, -.06, 0, view.ry, view.rx, view.zoom), uSize: [w + 2.4, h + 2.4], uHalf: [w / 2, h / 2], uBlur: blur, uCastA: a, uRoll: NOROLL}); gl.depthMask(false); G.draw(quad); gl.depthMask(true);
}
function renderView(proj) {
  G.use('dim'); gl.disable(gl.DEPTH_TEST); G.sets({uA: .90 * view.k, uC: [.020, .019, .022]}); G.draw(quad); gl.enable(gl.DEPTH_TEST);
  if (!view.cur) return;
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const eye = [0, 0, V.D], keep = frame;
  frame = {...frame, uVP: mat.mul(proj, mat.look(eye, [0, 0, 0])), uEye: eye, uNeutral: 1, uCastL: [-.42, .55, .95]};
  begin('paper');
  const c = view.cur, vy = viewY(), cast = f => { gl.depthMask(false); f(); gl.depthMask(true); };
  if (view.phase === 'open' || view.phase === 'close') {
    const q = view.t, a = view.from && view.phase === 'open' ? view.from : (view.from = place(view.item)), mv = io3((q - .06) / .60);
    const f = q < .5 ? lerp(1, .035, soft(q / .40)) : lerp(.035, 1, io3((q - .5) / .5)), w = lerp(a.w, c.w, mv), len2 = w / 2 * (1 - f), b = w / 2 * f;
    const roll = f > .999 ? NOROLL : [1, 0, b, tube(len2)], rollB = f > .999 ? NOROLL : [-1, 0, b, tube(len2)];
    const o = {w, x: lerp(a.x, 0, mv), vy: mv, y: lerp(a.y, 0, mv) + Math.sin(mv * Math.PI) * .5, z: Math.sin(mv * Math.PI) * 2.2, rot: lerp(a.rot, 0, mv) + Math.sin(clamp(mv) * Math.PI) * .32 * V.dir, ry: Math.sin(mv * Math.PI) * -.5 * V.dir};
    const h = w / RATIO[c.o.s];
    if (mv > .9) flatShadow(w * f, h, 0, vy, .5 * (mv - .9) * 10);
    viewPaper(c, o, {uRoll: roll, uRollB: rollB, uFold: 0, uFoldB: 0, uCrumple: .3}); G.draw(fine);
    frame = keep; return;
  }
  const u = view.under;
  if (u) { if (u.dim > .01) { viewPaper(u, {z: -.03 - .55 * (1 - soft(view.tear ? view.tear.q * 2.2 : 0))}); G.draw(mesh); } }
  const q = view.tear;
  if (!q) {
    flatShadow(c.w, c.h, 0, vy, .55);
    const corner = view.zoom > 1.05 ? 0 : (view.paste ? 0 : view.dog * Math.min(c.h, c.w, 6)), sd = V.dir, n = [sd * .76, .65];
    const m = {uRoll: [n[0], n[1], Math.abs(n[0]) * c.w / 2 + n[1] * c.h / 2 - corner, .055 + corner * .10]};
    if (corner > .01) cast(() => { viewPaper(c, {}, {...m, uCast: 1, uBase: 0, uCastA: .5}); G.draw(fine); });
    viewPaper(c, {}, m); G.draw(fine);
  } else {
    const pos = lerp(q.max - .04 * Math.min(c.h, 5), q.min - .5, q.q), R = lerp(.16, .52, soft(q.q * 1.4)) * Math.min(1, c.h / 5), tear = [q.x0, q.x1, q.seed, 0], fly = q.fly, fl = clamp(q.fall);
    if (q.fall < .02) flatShadow(c.w, c.h, 0, vy, .55 * (1 - soft(q.q)));
    /* what stays on the wall for a moment */
    const base = {uMask: 1, uSide: q.side, uTear: tear, uRoll: [q.n[0], q.n[1], pos, 0]};
    if (q.fall < 1) {
      const M = fl > 0 ? mat.model(-q.side * fl * .6, vy - 13 * fl * fl, .3 * fl, -q.side * .7 * fl * fl, q.side * fl * .9, 0, 1) : null;
      viewPaper(c, {}, {...base, ...(M ? {M, uM: M} : {}), uWave: .012 + fl * .1}); G.draw(fine);
    }
    /* the piece in the hand */
    if (fly < 1) {
      const e = fly * fly, M = fly > 0 ? mat.model(-q.side * (2.2 * fly + 7 * e), vy - 1.2 * fly - 11 * e, .5 * fly, q.side * (.25 * fly + .9 * e), -q.side * .6 * fly, .3 * fly, 1) : null;
      const pc = {uMask: 2, uSide: q.side, uTear: tear, uRoll: [q.n[0], q.n[1], pos, R], uFold: 1, ...(M ? {M, uM: M} : {}), uWave: .012 + fly * .12};
      cast(() => { viewPaper(c, {}, {...pc, uCast: 1, uBase: 0, uCastA: .5 * (1 - fly)}); G.draw(fine); });
      viewPaper(c, {}, pc); G.draw(fine);
    }
  }
  for (const p of scraps) {
    const e = p.i.big.ok ? p.i.big.t : p.i.low.ok ? p.i.low.t : null;
    G.sets({...PAPER0, uM: mat.model(p.x, p.y, p.z, p.r, p.r * 1.7, p.r * 1.1), uSize: [p.s * 2, p.s * 2 * p.q], uRoll: NOROLL, uSeed: p.w, uRag: .8, uOn: 0, uCrumple: .3, uGloss: 20, uSpec: 0, uArt: e || blank, uReady: Math.floor(p.w * 9) % 3 ? 0 : 1, uFade: clamp((1.7 - p.t) * 3)}); G.draw(quad);
  }
  if (view.paste) {
    const p = view.paste.s, e = io3(view.paste.t), s = lerp(-p.h / 2 - .02, p.h / 2 + .05, e);
    flatShadow(p.w, p.h * e, 0, vy + p.h * (1 - e) / 2, .5);
    viewPaper(p, {z: .02}, {uRoll: [0, -1, s, tube(p.h / 2 - s)], uFold: 0, uCrumple: .25}); G.draw(fine);
  }
  frame = keep;
}
const hoverCorner = () => !touchy && view.cur && Math.abs(cam.tx * V.wU / 2 - V.dir * view.cur.w / 2) < 2 && Math.abs(cam.ty * V.hU / 2 - viewY() - view.cur.h / 2) < 2;

/* ------------------------------------------------------------------ start */
let last = 0, slow = 16, frames = 0, idle = 0;
const adapt = {was: 0, from: 1, tries: 0};
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden || gl.isContextLost()) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000 || .016);
  /* a quiet wall runs at half speed to spare the battery */
  const busy = cat.tour || down || view.on || glide || swipe || stroke || drips.length || Math.abs(cam.v) > .002 || cat.v > 0 || cat.hop || papers.some(p => p.start && p.p < 1 || p.gone) || paints.some(p => p.zone.on && p.prog < 1) || patches.some(p => p.zone.on && p.prog < 1) || clock - (loop.moved || 0) < 1.2;
  idle = busy ? 0 : idle + 1;
  if (idle > 20 && idle % 2) return;
  const real = now - last; last = now;
  /* step the resolution down if the graphics card struggles, and back up if that was not the reason */
  if (busy && real < 400 && clock > 1.5 && adapt.tries < 5) {
    slow = lerp(slow, Math.min(real, 120), .06);
    if (++frames > 80) {
      if (adapt.was && slow > adapt.was * .93) { quality = adapt.from; adapt.tries = 9; frames = 0; resize(true); }
      else if (slow > 26 && quality > .5) { adapt.was = slow; adapt.from = quality; adapt.tries++; quality = Math.max(.5, quality * .78); frames = 0; resize(true); }
      else { adapt.was = 0; frames = 40; }
    }
  }
  step(dt); render(); ui.frame?.(day, cam, nearest());
}
function resize(force) {
  force = force === true;
  const w = V.W, h = V.H, a = V.tall, c = $('wall');
  if (!force && Math.abs(c.clientWidth - w) < 2 && Math.abs(c.clientHeight - h) < 2) return;
  const at = cam.l / len, q = quality; measure();
  if (force && V.W === w && V.H === h && V.tall === a) return;   /* only the resolution changed */
  rebuild(at);
}
function rebuild(at) {
  const seen = new Map(zones.map(z => [z.id, z.on])), pr = patches.map(p => p.prog), z = nearest?.() && zones.length ? nearest() : null, off = z ? cam.l - z.cam : 0;
  build();
  zones.forEach(q => { if (seen.get(q.id)) { q.on = true; q.t = 60; } });
  patches.forEach((p, i) => { if (pr[i]) { p.prog = p.auto ? 1 : pr[i]; p.wet = .06; } });
  paints.forEach(p => { if (p.zone.on) { p.prog = 1; p.wet = .1; } });
  papers.forEach(p => { if (p.zone.on && p.l < cam.l + V.wU) { p.p = 1; p.slapped = true; } });
  cat.on = false;
  if (z) walkTo(clamp(zones.find(q => q.id === z.id).cam + (V.tall === rebuild.tall ? off : 0), 0, len), true);
  rebuild.tall = V.tall;
  if (view.on && view.cur) { const i = view.cur.i; view.cur = sheetOf(i); view.under = view.phase === 'idle' ? sheetOf(i + 1) : null; view.phase = 'idle'; view.tear = view.paste = null; view.item = papers.find(p => p.src === ORDER[i].s) || papers.find(p => p.project === ORDER[i].p); }
  ui.built?.();
}
export function setLang(l) { lang = l; t = TEXT[l]; V.dir = l === 'ar' ? -1 : 1; if (gl) { wipe(); measure(); rebuild(); } }
export const list = () => papers;
export const areas = () => zones;
export const shots = ORDER;
export const metrics = V;
export const lit = () => day;
export const refresh = () => { loop.moved = clock; };

export async function start(l, hooks) {
  ui = hooks; lang = l; t = TEXT[l];
  G = /[?&]flat\b/.test(location.search) ? null : createGL($('wall')); if (!G) return false;
  gl = G.gl; document.body.append(probe);
  mesh = G.grid(20); fine = G.grid(110); quad = G.quad; blank = G.solid(204, 200, 192);
  gl.clearColor(.8, .8, .8, 1);
  T.wall = G.bake('bakeWall', 1024, .020); T.noise = G.bake('bakeNoise', 512); T.paper = G.bake('bakePaper', 512, .10);
  ribbonInit(); measure(); rebuild.tall = V.tall;
  file('t/palm.webp', {srgb: false, repeat: true});
  await art.loadFonts();
  build(); cam.l = 0; day = daylight(0); hands();
  ui.built?.();
  await Promise.race([Promise.all(['t/jobrane.webp', 't/mohamed.webp', 't/crown.webp', 't/palm.webp'].map(k => files.get(k)?.p)), new Promise(r => setTimeout(r, 5000))]);
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 130); });
  addEventListener('scroll', () => { loop.moved = clock; }, {passive: true});
  addEventListener('pointermove', () => { loop.moved = clock; }, {passive: true});
  $('wall').addEventListener('webglcontextlost', e => { e.preventDefault(); }); $('wall').addEventListener('webglcontextrestored', () => location.reload());
  started = true; zones[0].t = calm ? 9 : -.4;
  const api = {step, render, cam, V, zones: () => zones, papers: () => papers, view, goto, walkTo, openShot, closeShot, next, prev, files, day: () => day, setQuality: q => { quality = q; measure(); }, ribbon, strokeStart, strokeMove, strokeEnd, setBrand, ui, lampList: () => lamps, cat, act};
  if (/[?&]debug/.test(location.search)) { window.WALL = api; return true; }
  last = performance.now(); requestAnimationFrame(loop);
  return true;
}
