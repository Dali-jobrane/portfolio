/* The painted cat that keeps you company along the wall.
   Two poses (walking, sitting) made of the same points, so one can melt into the other. */
const mix = (a, b, t) => a + (b - a) * t;
const P = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/* outline of the body, clockwise from the nape; y is up from the ground */
const WALK = {body: [[50, 88], [22, 80], [-18, 80], [-52, 80], [-70, 66], [-62, 46], [-34, 42], [2, 36], [36, 38], [58, 54], [68, 78]], head: [76, 92], hip: [-52, 60], sh: [42, 58], tail: [[-64, 72], [-96, 70], [-108, 108], [-128, 118]]};
const SIT = {body: [[22, 96], [6, 84], [-14, 62], [-36, 40], [-50, 16], [-38, 2], [-14, 2], [6, 10], [22, 24], [38, 50], [42, 84]], head: [32, 108], hip: [-22, 22], sh: [24, 46], tail: [[-44, 8], [-78, 0], [-96, 8], [-104, 30]]};

function smooth(x, p) { /* closed Catmull-Rom */
  const n = p.length; x.moveTo(p[0][0], -p[0][1]);
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n], k = 5.6;
    x.bezierCurveTo(b[0] + (c[0] - a[0]) / k, -(b[1] + (c[1] - a[1]) / k), c[0] - (d[0] - b[0]) / k, -(c[1] - (d[1] - b[1]) / k), c[0], -c[1]);
  }
}
const part = (list, f) => { const p = new Path2D(); f(p); p.closePath(); list.push(p); };
function limb(o, pts, w) { /* tapering leg: every piece is its own shape, so none cuts a hole in another */
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, c = Math.cos(ang), s = Math.sin(ang), r = w[i] / 2, q = w[i + 1] / 2;
    part(o, x => { x.moveTo(a[0] + c * r, -(a[1] + s * r)); x.lineTo(b[0] + c * q, -(b[1] + s * q)); x.lineTo(b[0] - c * q, -(b[1] - s * q)); x.lineTo(a[0] - c * r, -(a[1] - s * r)); });
    part(o, x => x.arc(b[0], -b[1], q, 0, 7));
  }
  part(o, x => x.arc(pts[0][0], -pts[0][1], w[0] / 2, 0, 7));
}
function joint(a, b, l1, l2, side) { /* knee between hip a and paw b */
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .5), m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
  const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * side;
  return [a[0] + dx * u - dy * h, a[1] + dy * u + dx * h];
}

/* s: 0 walking .. 1 sitting, ph: step phase, run: 0..1, t: time, look: [-1..1, -1..1], blink 0..1 */
export function drawCat(x, W, H, {s, ph, run, t, look, blink, face, night, talk = 0, paw = 0}) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  const k = H / 158; x.translate(W / 2 + 16 * k * face, H - 7 * k); x.scale(k * face, k); x.lineJoin = x.lineCap = 'round';
  const A = mix(21, 40, run), up = mix(9, 20, run), bob = (1 - s) * (run * 7 * Math.sin(ph * 6.283 + .6) + (1 - run) * 1.4 * Math.sin(ph * 12.57)), arch = (1 - s) * run * 9 * Math.sin(ph * 6.283);
  const body = WALK.body.map((p, i) => { const q = P(p, SIT.body[i], s); q[1] += bob + (i > 0 && i < 4 ? arch : i > 5 && i < 9 ? arch * .7 : 0); return q; });
  const breathe = s * Math.sin(t * 2.2) * .9; body[8][0] += breathe; body[9][0] += breathe;
  const head = P(WALK.head, SIT.head, s); head[1] += bob * .6 + (1 - s) * (1 - run) * 1.6 * Math.sin(ph * 12.57 + 1); head[0] += run * (1 - s) * 5; head[1] -= run * (1 - s) * 8;
  const hip = P(WALK.hip, SIT.hip, s), sh = P(WALK.sh, SIT.sh, s); hip[1] += bob; sh[1] += bob;
  const off = run > .5 ? [0, .10, .48, .60] : [0, .5, .27, .77];
  const foot = (i, base) => {
    let p = (ph + off[i]) % 1; const st = mix(.62, .46, run); let fx, fy = 0;
    if (p < st) fx = mix(A, -A, p / st); else { const q = (p - st) / (1 - st); fx = mix(-A, A, q * q * (3 - 2 * q)); fy = Math.sin(q * Math.PI) * up; }
    return [base + fx, fy + 4];
  };
  const legs = [
    {f: P(foot(1, -50), [4, 4], s), a: hip, b: 1}, {f: P(foot(3, 44), [40, 4], s), a: sh, b: 0},
    {f: P(foot(0, -50), [-2, 4], s), a: hip, b: 1}, {f: P(foot(2, 44), [30, 4], s), a: sh, b: 0}];
  if (paw > .01) { const f = legs[3].f; f[0] = mix(f[0], 66 + 3 * Math.sin(t * 9), paw); f[1] = mix(f[1], 84 + 7 * Math.sin(t * 9 + 1), paw); }
  const near = [], far = [], main = [], hd = [];
  legs.forEach((l, i) => {
    const o = i < 2 ? far : near, L = l.b ? [30, 36] : [27, 33];
    const knee = joint(l.a, l.f, L[0], L[1], l.b ? 1 : -1);
    if (l.b && s < .6) { const hock = [mix(knee[0], l.f[0], .55) - 6 * (1 - s), mix(knee[1], l.f[1], .55) + 2]; limb(o, [l.a, knee, hock, l.f], [24, 15, 9, 9]); }
    else if (l.b) limb(o, [[l.f[0] - 16, 5], l.f], [10, 10]);
    else limb(o, [l.a, knee, l.f], [19, 12, 9]);
    if (paw > .3 && i === 3) part(o, x => x.arc(l.f[0] + 1, -l.f[1] - 2, 7.5, 0, 7)); else part(o, x => x.ellipse(l.f[0] + 3.5, -l.f[1] + .4, 8, 4.8, 0, 0, 7));
  });
  part(main, x => smooth(x, body));
  if (s > .3) part(main, x => x.ellipse(hip[0] + 1, -hip[1] - 1, 27 * s, 23 * s, 0, 0, 7));
  /* neck */
  limb(main, [[mix(50, 20, s), mix(72, 78, s) + bob], head], [mix(34, 34, s), 24]);
  const turn = s; /* the sitting cat turns its face to you */
  const hx = head[0], hy = -head[1];
  part(hd, x => x.ellipse(hx, hy, mix(19, 23, turn), mix(17, 19.5, turn), 0, 0, 7));
  if (turn < .95) part(hd, x => x.ellipse(hx + mix(15, 0, turn), hy + 5, mix(12, 6, turn), 8.5, .1, 0, 7));
  const ear = (ax, lean) => part(hd, x => { x.moveTo(hx + ax - 10, hy - 9); x.quadraticCurveTo(hx + ax - 9 + lean, hy - 26, hx + ax - 3 + lean, hy - 34); x.quadraticCurveTo(hx + ax + 7 + lean, hy - 24, hx + ax + 10, hy - 7); });
  const tw = s * Math.max(0, Math.sin(t * .9 + 2) - .93) * 60;
  ear(mix(-7, -14, turn), mix(-1, -3, turn) - tw); ear(mix(7, 14, turn), mix(1, 4, turn));
  /* tail */
  const T = WALK.tail.map((p, i) => P(p, SIT.tail[i], s)), sw = Math.sin(t * (s > .5 ? 1.8 : 3.2));
  T.forEach((p, i) => { p[1] += bob * (1 - i * .2) * (1 - s); }); T[3][0] += sw * mix(9, 6, s); T[3][1] += mix(sw * 7, Math.max(0, Math.sin(t * 1.8)) * 16, s) - run * (1 - s) * 34; T[2][1] -= run * (1 - s) * 22;
  const tail = new Path2D(); tail.moveTo(T[0][0], -T[0][1]); tail.bezierCurveTo(T[1][0], -T[1][1], T[2][0], -T[2][1], T[3][0], -T[3][1]);

  const ink = '#0b0a0a', rim = '#f4f0e8';
  x.strokeStyle = rim; x.fillStyle = rim; x.lineWidth = 7.5;
  for (const p of [...far, ...near, ...main, ...hd]) { x.stroke(p); x.fill(p); }
  x.lineWidth = 17; x.stroke(tail);
  x.fillStyle = x.strokeStyle = ink; far.forEach(p => x.fill(p)); x.lineWidth = 10; x.stroke(tail);
  x.save(); x.globalAlpha = .8; x.lineWidth = 2.6; x.strokeStyle = rim; near.forEach(p => x.stroke(p)); x.restore();
  for (const p of [...near, ...main, ...hd]) x.fill(p);
  if (s > .6) { x.strokeStyle = '#4a4642'; x.lineWidth = 2.2; x.globalAlpha = (s - .6) * 2.5; x.beginPath(); x.ellipse(hip[0] + 1, -hip[1] - 1, 25, 21, 0, -2.2, .5); x.stroke(); x.globalAlpha = 1; }

  /* eyes */
  const open = 1 - blink, eye = night > .4 ? '#ffe45c' : '#ffc81f';
  const E = (ex, w) => { x.fillStyle = eye; x.beginPath(); x.ellipse(hx + ex, hy - .5, w, 6.2 * open + .5, 0, 0, 7); x.fill(); if (open > .4) { x.fillStyle = ink; x.beginPath(); x.ellipse(hx + ex + look[0] * face * 2.3, hy - .5 - look[1] * 1.8, 1.9, 4.6 * open, 0, 0, 7); x.fill(); } };
  if (turn > .5) {
    E(-9, 5.4); E(9, 5.4); x.fillStyle = '#e8909a'; x.beginPath(); x.moveTo(hx - 2.6, hy + 6); x.lineTo(hx + 2.6, hy + 6); x.lineTo(hx, hy + 8.6); x.fill();
    if (talk > .04) { x.fillStyle = '#7d1020'; x.strokeStyle = rim; x.lineWidth = 1.3; x.beginPath(); x.ellipse(hx, hy + 11 + talk * 2.2, 3.6 + talk * 1.6, .8 + talk * 4.4, 0, 0, 7); x.stroke(); x.fill(); if (talk > .4) { x.fillStyle = '#f08a96'; x.beginPath(); x.ellipse(hx, hy + 12.6 + talk * 4.4, 2.6, talk * 1.7, 0, 0, 7); x.fill(); } }
  } else {
    E(mix(9, 9, turn), 4);
    if (talk > .06) { x.fillStyle = '#7d1020'; x.strokeStyle = rim; x.lineWidth = 1.2; x.beginPath(); x.ellipse(hx + 17, hy + 9.5, 5, .6 + talk * 3.4, .15, 0, 7); x.stroke(); x.fill(); }
  }
  /* his crown */
  const cx = hx - mix(1, 0, turn), cy = hy - mix(23, 25, turn);
  x.save(); x.translate(cx, cy); x.rotate(mix(-.10, .05, turn)); x.fillStyle = '#e30a17'; x.strokeStyle = rim; x.lineWidth = 3.4;
  x.beginPath(); x.moveTo(-12, 6); x.lineTo(-14, -10); x.lineTo(-6, -3); x.lineTo(1, -15); x.lineTo(6, -3); x.lineTo(14, -11); x.lineTo(12, 6); x.closePath(); x.stroke(); x.fill(); x.restore();
}
