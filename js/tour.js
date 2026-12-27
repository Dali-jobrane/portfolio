/* The cat shows a visitor around: it asks first, then walks, talks and opens posters by itself.
   Any touch, wheel or arrow key hands the wall back to the visitor. Sentences live in data.js, the voice in v/. */
import * as wall from './wall.js';
import {TOUR} from './data.js';
import {sound} from './sound.js';

const $ = id => document.getElementById(id), body = document.body;
const STOPS = Object.keys(TOUR), STOP = Symbol('stop');
let lang = 'en', run = 0, at = 0, state = 'off', clips = new Map(), waits = [], last = 0, said = 0;
export const touring = () => state;

/* ---- time: waits stand still while the page is in the background ---- */
export function tick() {
  const now = performance.now(), dt = Math.min(.4, (now - last) / 1000); last = now;
  if (state === 'on') {
    for (const w of waits) w.left -= dt;
    waits.filter(w => w.left <= 0).forEach(w => w.ok()); waits = waits.filter(w => w.left > 0);
    if (said > 0) said -= dt;
    wall.guide.talk = said > 0 ? (sound.on && sound.level()) || (sound.on ? 0 : .25 + .25 * Math.sin(now / 55) * Math.sin(now / 190)) : 0;
  }
  if (!$('say').hidden) place();
}
function place() {
  const h = wall.catHead(), b = $('say'), w = b.offsetWidth, H = b.offsetHeight, M = wall.metrics, m = 12;
  b.classList.toggle('on', h.there && state === 'on');
  const beside = STOPS[at] in {hello: 1, who: 1} && !wall.viewer.on, d = M.dir, gap = M.tall ? 34 : 46 * M.W / 1100; /* never over the portrait */
  b.classList.toggle('beside', beside); b.style.maxWidth = beside && M.tall ? Math.max(170, (d > 0 ? h.x : M.W - h.x) - gap - m) + 'px' : '';
  const x = beside ? (d > 0 ? h.x - w - gap : h.x + gap) : Math.min(M.W - w - m, Math.max(m, h.x - w / 2)), y = beside ? h.y - H * .2 : Math.max(m, h.y - H - 20);
  b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; b.style.setProperty('--tip', Math.min(w - 26, Math.max(26, h.x - x)).toFixed(1) + 'px');
}
document.addEventListener('visibilitychange', () => { if (state === 'on') sound.sleep(document.hidden); last = performance.now(); });

const clip = id => { const k = `${lang}-${id}`; if (!clips.get(k)) clips.set(k, sound.load(`v/${k}.mp3`).catch(() => null)); return clips.get(k); };

/* ---- one visit ---- */
async function visit(from) {
  const me = ++run, ok = () => { if (me !== run) throw STOP; };
  const wait = s => new Promise((res, rej) => { waits.push({left: s, ok: res, no: () => rej(STOP)}); }).then(ok);
  const until = async (f, max = 6) => { const end = performance.now() + max * 1000; while (!f() && performance.now() < end) await wait(.05); };
  const say = async id => { /* returns once the sentence starts */
    const c = await Promise.race([clip(id), wait(2.5)]); ok();
    $('sayText').textContent = TOUR[id][lang]; $('say').hidden = false; place();
    said = TOUR[id].s[lang]; wall.guide.pawTo = 1; if (c) sound.speak(c);
    return said;
  };
  const zone = id => wall.areas().find(z => z.id === id);
  const show = async (src, tears = 0, hold = 1.7) => {
    const i = wall.shots.findIndex(o => o.s === src); if (wall.viewer.on) return;
    wall.openShot(i, wall.list().find(p => p.src === src && p.p >= 1)); await until(() => wall.viewer.phase === 'idle'); await wait(hold);
    for (let k = 0; k < tears; k++) { wall.next(); await wait(.5); await until(() => !wall.viewer.tear); await wait(hold - .3); }
    wall.closeShot(); await until(() => !wall.viewer.on);
  };
  const pan = (z, k, dur) => { const M = wall.metrics, end = Math.max(z.cam, z.l0 + z.w - M.wU / 2 + .2); wall.walkTo(z.cam + (end - z.cam) * k, false, dur); };
  const act = {
    hello: async s => { wall.jump(); await wait(s); },
    who: async s => { await wait(.6); const p = wall.list().find(i => i.kind === 'portrait'); if (p) p.kick = 1.4; await wait(s - .6); },
    batatch: async s => { await wait(s * .5); await Promise.all([wait(s * .5), show('batatch-green', 2, 1.1)]); },
    lostar: async s => { pan(zone('lostar'), .75, s * .8); await wait(s); await show('lostar-real', 1, 1.2); },
    menutn: async s => { await wait(s * .4); await Promise.all([wait(s * .6), show('menu-logo', 0, 2.6)]); pan(zone('menutn'), .7, 1.8); await wait(1.7); },
    ghezal: async s => { await wait(s * .45); wall.jump(); await wait(s * .55); await show('ghezal-flyer', 0, 1.5); },
    lavie: async s => { pan(zone('lavie'), .6, s * .9); await wait(s); await show('lavie-gold', 1, 1.1); },
    electrosat: async s => { await wait(s * .35); await Promise.all([wait(s * .65), show('electro-1', 3, .75)]); },
    services: async s => { const l = wall.list().filter(p => p.kind === 'sticker'); await wait(s * .3); pan(zone('services'), .5, s * .6); for (const p of l.slice(0, 6)) { wall.activate(p); await wait(s * .115); } await wait(.3); },
    brand: async s => { await wait(s * .55); $('brandStyle').click(); await wait(s * .35); $('brandStyle').click(); await wait(s * .1 + .5); },
    contact: async s => { await wait(s * .4); for (const p of wall.list().filter(q => q.kind === 'strip')) { p.kick = 1.6; await wait(.25); } await wait(Math.max(.1, s * .6 - .8)); wall.jump(); await wait(1.2); }
  };
  try {
    if (wall.viewer.on) { wall.closeShot(); await until(() => !wall.viewer.on); }
    for (at = from; at < STOPS.length; at++) {
      const id = STOPS[at], z = zone(id === 'hello' || id === 'who' ? 'home' : id); clip(id); if (STOPS[at + 1]) clip(STOPS[at + 1]);
      if (Math.abs(wall.where() - z.cam) > .3) { wall.walkTo(z.cam); const far = Math.abs(wall.where() - z.cam) > 6; if (far) { await wait(.7); if (at % 3 === 1) wall.jump(); } await until(() => Math.abs(wall.where() - z.cam) < .05); await wait(.35); }
      else if (id === 'hello') await until(() => wall.catHead().there && wall.guide.s > .8, 5);
      const s = await say(id);
      await Promise.all([act[id](s), wait(s).then(() => { wall.guide.pawTo = 0; }), wait(s + .7).then(() => { $('say').hidden = true; })]);
      await wait(.15);
    }
    leave();
  } catch (e) { if (e !== STOP) { console.error(e); if (me === run) leave(); } }
}
function halt() { /* whatever was going on, stop it */
  run++; const w = waits; waits = []; w.forEach(q => q.no()); said = 0; sound.hush(); wall.guide.pawTo = wall.guide.talk = 0; $('say').hidden = true;
}
function set(s) {
  state = s; wall.setTour(s === 'on'); body.classList.toggle('touring', s === 'on');
  $('tourBar').hidden = s === 'off'; $('tour').hidden = s !== 'off';
  $('tourNext').hidden = s !== 'on'; $('tourGo').hidden = s !== 'paused';
}
export function begin(from = 0) { sound.unlock(); halt(); last = performance.now(); set('on'); visit(from); }
export function leave() { halt(); set('off'); }
export function pause() { if (state !== 'on') return; halt(); wall.stay(); set('paused'); }
export function speak(l) { lang = l; if (state === 'on') begin(at); }

/* ---- the question at the door ---- */
let back = null;
function ask() {
  const a = $('ask'); back = document.activeElement; a.hidden = false; $('askYes').focus({preventScroll: true});
  requestAnimationFrame(() => requestAnimationFrame(() => a.classList.add('on')));
}
function answer(yes) {
  const a = $('ask'); if (!a.classList.contains('on') || a.dataset.done) return; a.dataset.done = 1;
  try { sessionStorage.setItem('asked', 1); } catch {}
  a.classList.remove('on'); setTimeout(() => { a.hidden = true; }, 600); back?.focus?.({preventScroll: true});
  if (yes) begin();
}
export function init(l) {
  lang = l; if (wall.calm) { $('tour').remove(); return; }
  $('tour').hidden = false;
  $('askYes').onclick = () => answer(true); $('askNo').onclick = () => answer(false);
  $('ask').addEventListener('keydown', e => { if (e.key === 'Escape') answer(false); if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === $('askYes') ? $('askNo') : $('askYes')).focus(); } });
  $('tour').onclick = () => begin(); $('tourGo').onclick = () => begin(at); $('tourEnd').onclick = leave;
  $('tourNext').onclick = () => at + 1 < STOPS.length ? begin(at + 1) : leave();
  const w = $('wall');
  w.addEventListener('pointerdown', pause, true); addEventListener('wheel', pause, {passive: true, capture: true});
  addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End|Escape)/.test(e.key)) pause(); }, true);
  document.querySelectorAll('[data-go]').forEach(e => e.addEventListener('click', pause, true));
  let seen = false; try { seen = !!sessionStorage.getItem('asked'); } catch {}
  if (/[?&]tour\b/.test(location.search) || (!seen && !location.hash)) setTimeout(() => { if (state === 'off' && !wall.viewer.on) ask(); }, 3400);
}
