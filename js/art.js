/* Everything lettered or drawn on a 2D canvas, then pasted or painted on the wall.
   Sizes are in wall units; S is pixels per unit. */
const SANS = 'Alexandria, "Segoe UI", Tahoma, sans-serif', SHOW = 'Rakkas, Alexandria, serif';
export const RED = '#e30a17';

export function loadFonts() {
  const f = document.fonts;
  if (!f) return Promise.resolve();
  return Promise.race([
    Promise.all([['60px Rakkas', 'أبج'], ['60px Rakkas', 'Abc'], ['500 20px Alexandria', 'أبج'], ['500 20px Alexandria', 'Abc'], ['700 20px Alexandria', 'أبجAbc']].map(a => f.load(...a))),
    new Promise(r => setTimeout(r, 3500))]).catch(() => {});
}

function sheet(w, h, S, max = 2048) {
  S = Math.min(S, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w * S)); c.height = Math.max(2, Math.round(h * S));
  const x = c.getContext('2d'); x.scale(c.width / w, c.height / h); x.textBaseline = 'alphabetic';
  return [c, x];
}
const probe = document.createElement('canvas').getContext('2d');
function measure(font, s, rtl) { probe.direction = rtl ? 'rtl' : 'ltr'; probe.font = font; return probe.measureText(s).width; }
const F = (size, fam, wt = 400) => `${wt} ${size}px ${fam}`;

function wrap(text, size, fam, wt, max, rtl) {
  const k = 100, font = F(k, fam, wt), out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (line && measure(font, t, rtl) * size / k > max) { out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  return out;
}
const isAr = s => /[\u0600-\u06ff]/.test(s);

/* A column of text blocks: [{text,size,show,weight,color,gap,lh}] */
export function column(blocks, width, rtl, S, pad = .12) {
  let y = pad;
  const rows = [];
  for (const b of blocks) {
    const fam = b.show ? SHOW : SANS, wt = b.weight || 400;
    let size = b.size;
    const lines0 = b.text.split('\n');
    if (b.show) { /* display lines never wrap, they shrink to fit */
      const wmax = Math.max(...lines0.map(l => measure(F(100, fam, wt), l, rtl) / 100));
      size = Math.min(size, (width - .1) / wmax);
    }
    const lines = b.show ? lines0 : wrap(b.text, size, fam, wt, width, rtl);
    const lh = b.lh || (b.show ? .98 : 1.55);
    y += b.gap || 0;
    if (b.show) { /* Arabic display lines climb, so each one is placed by its real height */
      let low = 0;
      lines.forEach((l, i) => {
        probe.direction = rtl ? 'rtl' : 'ltr'; probe.font = F(100, fam, wt);
        const m = probe.measureText(l), up = m.actualBoundingBoxAscent * size / 100, dn = m.actualBoundingBoxDescent * size / 100;
        const base = y + (i ? Math.max(low + up + size * .07, isAr(l) ? 0 : size * lh - (size - up)) : Math.max(up, size * .68));
        rows.push({l, y: base, size, fam, wt, color: b.color}); y = base; low = Math.max(dn, isAr(l) ? size * .12 : size * .10);
      });
      y += Math.max(low, size * .24) + size * .06;
    } else for (const l of lines) { rows.push({l, y: y + size * 1.12, size, fam, wt, color: b.color}); y += size * lh; }
  }
  const h = y + pad, [c, x] = sheet(width + pad * 2, h, S);
  x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'start';
  for (const r of rows) {
    x.fillStyle = r.color; x.save();
    const k = 100; x.translate(rtl ? width + pad : pad, r.y); x.scale(r.size / k, r.size / k); x.font = F(k, r.fam, r.wt);
    x.fillText(r.l, 0, 0); x.restore();
  }
  return {c, w: width + pad * 2, h};
}

/* Single line fitted to a box, centred on (cx, cy) */
function fit(x, s, fam, wt, cx, cy, mw, mh, rtl, stroke) {
  const k = 100; x.save(); x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.font = F(k, fam, wt);
  const m = x.measureText(s), w = m.width, a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
  const q = Math.min(mw / Math.max(w, 1), mh / Math.max(a + d, 1));
  x.translate(cx, cy); x.scale(q, q);
  const y = (a - d) / 2;
  if (stroke) stroke(x, s, y, q); else x.fillText(s, 0, y);
  x.restore();
  return {w: w * q, h: (a + d) * q};
}

export function label(text, bg, fg, rtl, S) {
  const size = .3, w = measure(F(100, SANS, 600), text, rtl) * size / 100 + .62, h = .68, [c, x] = sheet(w, h, S);
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = fg; fit(x, text, SANS, 600, w / 2, h / 2, w - .56, size * 1.05, rtl);
  return {c, w, h};
}

/* ---- six stickers ---- */
function poly(x, p) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); }
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }
function crown(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  poly(x, [[-50, 34], [-62, -22], [-30, 2], [-4, -44], [20, 4], [58, -30], [50, 34]]); x.fill();
  poly(x, [[-52, 42], [52, 40], [51, 54], [-50, 56]]); x.fill(); x.restore();
}
const STICKER = [
  {bg: '#101010', fg: '#ffffff', shape(x) { x.beginPath(); x.moveTo(40, 74); x.lineTo(150, 74); x.lineTo(141, 12); x.lineTo(180, 44); x.lineTo(212, 4); x.lineTo(246, 44); x.lineTo(290, 10); x.lineTo(280, 74); x.lineTo(390, 74); x.quadraticCurveTo(418, 74, 418, 102); x.lineTo(418, 230); x.quadraticCurveTo(418, 258, 390, 258); x.lineTo(40, 258); x.quadraticCurveTo(12, 258, 12, 230); x.lineTo(12, 102); x.quadraticCurveTo(12, 74, 40, 74); x.closePath(); },
    deco(x) { x.fillStyle = RED; x.beginPath(); x.moveTo(160, 72); x.lineTo(153, 33); x.lineTo(181, 58); x.lineTo(212, 22); x.lineTo(245, 58); x.lineTo(277, 32); x.lineTo(270, 72); x.closePath(); x.fill(); x.fillRect(12, 84, 406, 7); }, ty: 140, dy: 188},
  {bg: '#ffd400', fg: '#141414', shape(x) { x.beginPath(); x.ellipse(215, 135, 203, 122, 0, 0, 7); },
    deco(x) { x.strokeStyle = '#141414'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(215, 135, 186, 105, 0, 0, 7); x.stroke();
      x.beginPath(); x.moveTo(120, 30); x.lineTo(310, 30); x.stroke(); x.fillStyle = '#fff';
      for (const [a, b] of [[215, 30], [215, 240], [29, 135], [401, 135]]) { x.fillRect(a - 7, b - 7, 14, 14); x.strokeRect(a - 7, b - 7, 14, 14); }
      for (const a of [120, 310]) { x.fillStyle = '#141414'; x.beginPath(); x.arc(a, 30, 6, 0, 7); x.fill(); } }, ty: 112, dy: 160, narrow: 300},
  {bg: '#ff5da8', fg: '#1a0510', shape(x) { x.beginPath(); x.moveTo(52, 20); x.lineTo(380, 12); x.quadraticCurveTo(416, 12, 416, 46); x.lineTo(410, 186); x.quadraticCurveTo(408, 216, 374, 216); x.lineTo(168, 218); x.lineTo(96, 262); x.lineTo(108, 219); x.lineTo(50, 219); x.quadraticCurveTo(16, 218, 16, 186); x.lineTo(18, 52); x.quadraticCurveTo(18, 22, 52, 20); x.closePath(); },
    deco(x) { x.fillStyle = '#fff'; x.save(); x.translate(364, 54); x.scale(1.5, 1.5); x.beginPath(); x.moveTo(0, 14); x.bezierCurveTo(-24, -4, -14, -20, 0, -8); x.bezierCurveTo(14, -20, 24, -4, 0, 14); x.fill(); x.restore(); }, ty: 98, dy: 146},
  {bg: '#c6ee10', fg: '#13220a', shape(x) { const p = [], n = 11; for (let i = 0; i <= n; i++) p.push([14 + (i % 2 ? 13 : 0), 14 + i * 242 / n]); p.push([215, 246]); for (let i = n; i >= 0; i--) p.push([416 - (i % 2 ? 13 : 0), 14 + i * 242 / n]); p.push([215, 24]); poly(x, p); },
    deco(x) { x.strokeStyle = 'rgba(19,34,10,.55)'; x.lineWidth = 2.5; for (const a of [40, 48, 56, 374, 382, 390]) { x.beginPath(); x.moveTo(a, 20); x.lineTo(a, 250); x.stroke(); } }, ty: 112, dy: 160, narrow: 290},
  {bg: '#fbf6e9', fg: '#161616', shape(x) { poly(x, [[14, 14], [352, 14], [416, 78], [416, 256], [14, 256]]); },
    deco(x) { x.fillStyle = '#d9d0bb'; poly(x, [[352, 14], [416, 78], [352, 78]]); x.fill(); ['#00a4e4', '#ec008c', '#ffe600', '#161616'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(44 + i * 30, 42, 12, 0, 7); x.fill(); }); }, ty: 126, dy: 174},
  {bg: '#2b6bff', fg: '#ffffff', shape(x) { x.beginPath(); x.moveTo(36, 14); x.lineTo(394, 14); x.quadraticCurveTo(416, 14, 416, 36); x.lineTo(416, 190); x.lineTo(424, 262); x.lineTo(372, 232); x.lineTo(36, 232); x.quadraticCurveTo(14, 232, 14, 210); x.lineTo(14, 36); x.quadraticCurveTo(14, 14, 36, 14); x.closePath(); },
    deco(x) { x.fillStyle = '#0d1b45'; x.fillRect(14, 14, 402, 38); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(40 + i * 26, 33, 8, 0, 7); x.fill(); });
      x.fillStyle = '#fff'; x.strokeStyle = '#0d1b45'; x.lineWidth = 5; x.lineJoin = 'round'; poly(x, [[366, 184], [366, 246], [381, 233], [392, 257], [404, 251], [393, 228], [412, 227]]); x.stroke(); x.fill(); }, ty: 106, dy: 152, dw: 318}
];
export function sticker(i, title, desc, rtl, w, S) {
  const h = w * 270 / 430, [c, x] = sheet(w, h, S), d = STICKER[i];
  x.scale(w / 430, w / 430); x.lineJoin = 'round';
  d.shape(x); x.strokeStyle = '#fff'; x.lineWidth = 19; x.stroke(); x.fillStyle = '#fff'; x.fill();
  x.save(); d.shape(x); x.fillStyle = d.bg; x.fill(); x.clip(); d.deco(x); x.restore();
  x.fillStyle = d.fg;
  const mw = d.narrow || 350;
  fit(x, title, SHOW, 400, 215, d.ty - 6, mw, isAr(title) ? 62 : 52, rtl);
  const size = 20.5, lines = wrap(desc, size, SANS, 500, d.dw || mw, rtl).slice(0, 3);
  x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.font = F(size, SANS, 500);
  lines.forEach((l, k) => x.fillText(l, 215 - (d.dw ? 16 : 0), d.dy + 14 + k * 27));
  return {c, w, h};
}

/* ---- flyer and its strips ---- */
export function flyer(t, w, h, rtl, S, mail) {
  const [c, x] = sheet(w, h, S);
  x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, w, h);
  const m = w * .075, col = column([
    {text: t.contactTitle, size: w * .165, show: true, color: '#101010'},
    {text: t.contactText, size: w * .040, weight: 500, color: '#1c1c1c', gap: w * .055, lh: 1.6}], w - m * 2, rtl, S, .02);
  x.drawImage(col.c, m, m * .7, col.w, col.h);
  const y = h - w * .085;
  x.fillStyle = RED; x.fillRect(m, y - w * .055, w - m * 2, w * .008);
  fit(x, mail, SANS, 600, w / 2, y + w * .012, w - m * 2, w * .046, false);
  return {c, w, h};
}
const ICON = {
  email(x) { x.strokeRect(-15, -10, 30, 20); x.beginPath(); x.moveTo(-15, -10); x.lineTo(0, 3); x.lineTo(15, -10); x.stroke(); },
  behance(x) { x.font = '800 27px ' + SANS; x.textAlign = 'center'; x.direction = 'ltr'; x.fillText('Bē', 0, 10); },
  instagram(x) { rr(x, -13, -13, 26, 26, 8); x.stroke(); x.beginPath(); x.arc(0, 0, 6, 0, 7); x.stroke(); x.beginPath(); x.arc(7.5, -7.5, 1.6, 0, 7); x.fill(); },
  whatsapp(x) { x.beginPath(); x.arc(0, -1, 13, .75 * Math.PI, 2.62 * Math.PI); x.lineTo(-13, 13); x.closePath(); x.stroke(); x.beginPath(); x.arc(4, -6, 9, .55 * Math.PI, 1.1 * Math.PI); x.stroke(); },
  facebook(x) { x.font = '800 32px ' + SANS; x.textAlign = 'center'; x.fillText('f', 0, 11); },
  linkedin(x) { x.font = '800 26px ' + SANS; x.textAlign = 'center'; x.fillText('in', 0, 10); }
};
export function strip(kind, text, w, h, rtl, S, cut) {
  const [c, x] = sheet(w, h, S);
  x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#9b968a'; x.lineWidth = .014; x.setLineDash([.07, .06]); x.beginPath(); x.moveTo(.05, .01); x.lineTo(w - .05, .01);
  if (cut) { const a = rtl ? w - .008 : .008; x.moveTo(a, 0); x.lineTo(a, h); } x.stroke(); x.setLineDash([]);
  x.fillStyle = x.strokeStyle = '#101010';
  x.save(); x.translate(w / 2, h * .33); x.scale(h / 88, h / 88); x.lineWidth = 3; x.lineJoin = 'round'; ICON[kind](x); x.restore();
  fit(x, text, SANS, 700, w / 2, h * .70, w * .80, h * .19, rtl);
  return {c, w, h};
}

/* ---- the visitor's brand, in five directions ---- */
function lines(name, max) {
  const w = name.split(/\s+/); if (name.length <= max || w.length < 2) return [name];
  let best = [name], cost = 1e9;
  for (let i = 1; i < w.length; i++) { const a = [w.slice(0, i).join(' '), w.slice(i).join(' ')], k = Math.max(a[0].length, a[1].length); if (k < cost) { cost = k; best = a; } }
  return best;
}
function stack(x, L, cx, cy, mw, mh, rtl, fam, st, gap = 1.02) {
  const k = 100; x.save(); x.font = F(k, fam); x.direction = rtl ? 'rtl' : 'ltr';
  const ms = L.map(l => x.measureText(l)), w = Math.max(...ms.map(m => m.width)); x.restore();
  const hh = isAr(L.join('')) ? 1.25 : .95, q = Math.min(mw / w, mh / (L.length * k * hh * gap));
  const one = q * k * hh * gap;
  L.forEach((l, i) => {
    x.save(); x.font = F(k, fam); x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.translate(cx, cy + (i - (L.length - 1) / 2) * one); x.scale(q, q);
    const m = x.measureText(l), y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    st(x, l, y); x.restore();
  });
  return {w: w * q, h: one * L.length};
}
export const STYLES = 5;
export function brand(name, style, w, h, S) {
  const [c, x] = sheet(w, h, S); x.scale(w / 300, w / 300); const H = 300 * h / w, rtl = isAr(name), L = lines(name, 9);
  x.lineJoin = 'round';
  if (style === 0) {
    x.fillStyle = '#0c0c0c'; x.fillRect(0, 0, 300, H);
    const b = stack(x, L, 150, H * .50, 250, H * .42, rtl, SHOW, (g, s, y) => { g.fillStyle = '#f5f2ea'; g.fillText(s, 0, y); });
    x.fillStyle = RED; crown(x, 150, H * .50 - b.h / 2 - 42, .62);
    x.beginPath(); const y = Math.min(H - 40, H * .50 + b.h / 2 + 30); x.moveTo(60, y + 7); x.quadraticCurveTo(150, y - 8, 250, y - 5); x.quadraticCurveTo(170, y + 2, 72, y + 17); x.closePath(); x.fill();
  } else if (style === 1) {
    x.fillStyle = '#ffb400'; x.fillRect(0, 0, 300, H); x.fillStyle = '#ffcd3a';
    for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; x.beginPath(); x.moveTo(150, H * .5); x.arc(150, H * .5, 420, a, a + Math.PI / 18); x.fill(); }
    x.save(); x.translate(150, H * .5); x.rotate(-.09);
    const d = (col, lw) => (g, s, y) => { g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; if (lw) g.strokeText(s, 0, y); g.fillText(s, 0, y); };
    stack(x, L, 0, 0, 218, H * .5, rtl, SHOW, d('#d3111b', 46)); stack(x, L, 0, 0, 218, H * .5, rtl, SHOW, d('#3a0705', 30));
    stack(x, L, 0, 0, 218, H * .5, rtl, SHOW, (g, s, y) => { const q = g.createLinearGradient(0, y - 70, 0, y + 10); q.addColorStop(0, '#fff3b8'); q.addColorStop(.55, '#ffc928'); q.addColorStop(1, '#f79a00'); g.fillStyle = q; g.fillText(s, 0, y); });
    x.restore();
  } else if (style === 2) {
    x.fillStyle = '#f7f0ea'; x.fillRect(0, 0, 300, H); x.fillStyle = '#c98cf7';
    for (let i = 0; i < 14; i++) { x.beginPath(); for (let j = 0; j <= 40; j++) { const r = j * 11, a = i * Math.PI / 7 + r * .0042; x.lineTo(150 + r * Math.cos(a), H / 2 + r * Math.sin(a)); } for (let j = 40; j >= 0; j--) { const r = j * 11, a = (i + .5) * Math.PI / 7 + r * .0042; x.lineTo(150 + r * Math.cos(a), H / 2 + r * Math.sin(a)); } x.fill(); }
    x.save(); x.translate(150, H / 2); x.rotate(-.05);
    const eh = L.length > 1 ? 104 : 70;
    for (const [col, g] of [['#1b0a2a', 11], ['#d6ff14', 6], ['#ff1f7a', 0]]) { x.fillStyle = col; x.beginPath(); x.ellipse(0, 0, 134 + g, eh + g, 0, 0, 7); x.fill(); }
    stack(x, L, 0, 0, 212, eh * 1.25, rtl, SHOW, (g, s, y) => { g.strokeStyle = '#1b0a2a'; g.lineWidth = 15; g.strokeText(s, 0, y); g.fillStyle = '#d6ff14'; g.fillText(s, 0, y); });
    x.restore(); x.fillStyle = '#ffe11a'; x.strokeStyle = '#1b0a2a'; x.lineWidth = 3;
    for (const [a, b, r] of [[52, 58, 24], [246, H - 66, 28], [250, 74, 12], [60, H - 60, 13]]) { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, R = i % 2 ? r * .34 : r; x.lineTo(a + R * Math.sin(q), b - R * Math.cos(q)); } x.closePath(); x.stroke(); x.fill(); }
  } else if (style === 3) {
    x.fillStyle = '#10100f'; x.fillRect(0, 0, 300, H);
    const g = x.createLinearGradient(60, H * .2, 240, H * .6); g.addColorStop(0, '#fbe3b0'); g.addColorStop(.45, '#c98d42'); g.addColorStop(.6, '#f3cf90'); g.addColorStop(1, '#a86f2c');
    x.strokeStyle = g; x.lineWidth = 2; x.strokeRect(18, 18, 264, H - 36);
    x.fillStyle = g; const ch = [...name.trim()][0] || ''; fit(x, ch.toUpperCase(), SHOW, 400, 150, H * .40, 150, H * .34, rtl);
    x.fillRect(120, H * .66, 60, 2); fit(x, name, SANS, 400, 150, H * .77, 220, rtl ? 38 : 28, rtl);
  } else {
    x.fillStyle = RED; x.fillRect(0, 0, 300, H); const one = L[0].length > L[L.length - 1].length ? L[0] : L[L.length - 1];
    const n = 5; for (let i = 0; i < n; i++) { x.save(); x.globalAlpha = 1; const y = H * (i + .5) / n; if (i === 2) { x.fillStyle = '#fff'; x.fillRect(0, y - H / n / 2, 300, H / n); }
      x.fillStyle = i === 2 ? RED : (i % 2 ? '#0c0c0c' : '#fff'); fit(x, i === 2 ? name : one, SHOW, 400, 150 + (i === 2 ? 0 : (i % 2 ? -26 : 26)), y, i === 2 ? 262 : 330, H / n * .74, rtl); x.restore(); }
  }
  return {c, w, h};
}

/* ---- a wall lamp ---- */
export function lamp(S) {
  const w = 2.6, h = 2.6, [c, x] = sheet(w, h, S); x.scale(w / 260, h / 260);
  x.strokeStyle = '#16181a'; x.lineWidth = 9; x.lineCap = 'round';
  x.beginPath(); x.moveTo(130, 14); x.lineTo(130, 90); x.stroke();
  x.fillStyle = '#1b1d20'; rr(x, 108, 6, 44, 26, 6); x.fill();
  const g = x.createLinearGradient(30, 0, 230, 0); g.addColorStop(0, '#0f1a16'); g.addColorStop(.35, '#3d5a4c'); g.addColorStop(.5, '#1d3329'); g.addColorStop(1, '#08100d');
  x.fillStyle = g; x.beginPath(); x.moveTo(112, 78); x.lineTo(148, 78); x.quadraticCurveTo(156, 118, 226, 166); x.lineTo(34, 166); x.quadraticCurveTo(104, 118, 112, 78); x.fill();
  x.fillStyle = '#0b120f'; x.beginPath(); x.ellipse(130, 166, 96, 15, 0, 0, 7); x.fill();
  x.fillStyle = '#ffe2a6'; x.beginPath(); x.ellipse(130, 168, 74, 9.5, 0, 0, 7); x.fill();
  return {c, w, h};
}
