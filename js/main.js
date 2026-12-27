import * as wall from './wall.js';
import {CONTACT, PROJECTS, SERVICES, TEXT, RATIO} from './data.js';
import {sound} from './sound.js';
import * as tour from './tour.js';

const $ = id => document.getElementById(id), root = document.documentElement, body = document.body;
const all = (s, f) => document.querySelectorAll(s).forEach(f);
const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
let lang = '', live = false;
try { lang = localStorage.getItem('lang') || ''; } catch {}
if (!TEXT[lang]) lang = (navigator.languages || []).map(l => l.slice(0, 2)).find(l => TEXT[l]) || 'en';

const href = (k, v) => k === 'email' ? 'mailto:' + v : k === 'whatsapp' ? 'https://wa.me/' + v : v;
const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

/* ---- words ---- */
function words() {
  const t = TEXT[lang];
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  all('[data-t]', e => { e.textContent = t[e.dataset.t]; });
  all('[data-a]', e => { e.setAttribute('aria-label', t[e.dataset.a]); });
  all('[data-p]', e => { e.placeholder = t[e.dataset.p]; });
  all('[data-lang]', b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('paint').setAttribute('aria-label', t.paint);
  const src = n => live ? '' : `<img src="p/s/${n}.webp" alt="" width="760" height="${Math.round(760 / RATIO[n])}" loading="lazy">`;
  $('flatWork').innerHTML = PROJECTS.map(p => `<section id="${live ? 'text-' : ''}${p.id}" style="--bg:${p.patch};--fg:${p.ink}"><h2>${esc(p.title[lang])}</h2><p><b>${esc(p.kind[lang])}</b></p><p>${esc(p.text[lang])}</p>
    <p><a href="${p.url}" target="_blank" rel="noopener" data-near="${p.id}">${t.more}</a></p><ul>${p.shots.map((s, i) => `<li><button type="button" data-shot="${s}" aria-label="${esc(p.title[lang].replace('\n', ' '))} ${i + 1} / ${p.shots.length}">${src(s)}</button></li>`).join('')}</ul></section>`).join('');
  $('services').innerHTML = `<h2>${esc(t.servicesTitle)}</h2><p>${esc(t.tools)}</p><ul>${SERVICES.map(s => `<li><b>${esc(s[lang][0])}</b><br>${esc(s[lang][1])}</li>`).join('')}</ul>`;
  $('contact').innerHTML = `<h2>${esc(t.contactTitle)}</h2><p>${esc(t.contactText)}</p><ul>${Object.entries(CONTACT).filter(([, v]) => v).map(([k, v]) => `<li><a href="${href(k, v)}" target="_blank" rel="noopener" data-way="${k}">${t[k]}${k === 'email' ? ` <span dir="ltr">${v}</span>` : ''}</a></li>`).join('')}</ul>`;
}

/* ---- the sun follows the visitor along the names in the sky ---- */
let stops = [];
const links = [...document.querySelectorAll('#nav a')];
function measureSky() {
  const z = wall.areas(), at = {work: z.find(q => q.project)?.cam};
  z.forEach(q => { at[q.id] = q.cam; });
  stops = links.map(a => { const r = a.getBoundingClientRect(); return {id: a.dataset.go, l: at[a.dataset.go], x: r.left + r.width / 2, y: r.top}; });
}
function sun(l) {
  if (stops.length < 5) return {x: wall.metrics.W / 2, y: 30, r: 12};
  let i = 0; while (i < 3 && l > stops[i + 1].l) i++;
  const a = stops[i], b = stops[i + 1], k = Math.min(1, Math.max(0, (l - a.l) / (b.l - a.l))), tall = wall.metrics.tall;
  const f = (i + k) / 4, base = stops[2].y - (tall ? 5 : 8), arc = Math.sin(f * Math.PI) * (tall ? 8 : 14), x0 = tall && i === 0 ? a.x + 24 : a.x;
  return {x: x0 + (b.x - x0) * k, y: base - arc + (i === 0 && !tall ? (1 - k) * -4 : 0), r: tall ? 8.5 : 12};
}

const theme = document.querySelector('meta[name=theme-color]');
let opened = false, shownInk = '', shownZone = '', hinted = 0;
const form = $('brand');
function frame(day, cam, zone) {
  const night = day.k > .665;
  const ink = night ? '#ffffff|#0009|#ffb3a8' : '#10233a|#ffffffb3|#b30812';
  if (ink !== shownInk) { shownInk = ink; const [a, b, c] = ink.split('|'); root.style.setProperty('--sky', a); root.style.setProperty('--halo', b); root.style.setProperty('--mark', c); }
  const tint = '#' + day.top.map(v => (Math.round(v * 31) * 8).toString(16).padStart(2, '0')).join('');
  if (tint !== theme.content) theme.content = tint;
  const id = zone.project ? 'work' : zone.id;
  if (id !== shownZone) { shownZone = id; links.forEach(a => a.dataset.go === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  /* the form sits on the wall next to the visitor's poster */
  const q = wall.areas().find(z => z.id === 'brand'), M = wall.metrics;
  if (q) {
    const dx = (q.form.l - cam.l) / M.u, y = (M.hU / 2 - q.form.y) / M.u, near = Math.abs(dx) < M.W * 1.1 && q.t > .5;
    if (form.hidden === near) form.hidden = !near;
    if (near) {
      const w = form.offsetWidth, x = q.form.centre ? M.W / 2 + dx * M.dir - w / 2 : M.dir > 0 ? M.W / 2 + dx : M.W / 2 - dx - w;
      form.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; form.style.opacity = Math.min(1, (q.t - .5) * 2); form.classList.toggle('on', q.t > .8);
    }
  }
  const r = wall.list().find(i => i === ringed);
  if (r) { const b = wall.rectOf(r); $('ring').style.cssText = `opacity:1;transform:translate(${b.x}px,${b.y}px);width:${b.w}px;height:${b.h}px`; }
  hints(cam, zone); tour.tick();
}
function hints(cam, zone) {
  const h = $('hint'), t = TEXT[lang];
  let s = '';
  if (tour.touring() !== 'off' || !$('ask').hidden) s = ''; else if (zone.id === 'home' && zone.t > 3.4 && cam.l < 1.2) s = mouse && hinted % 14 > 7 ? t.paintHint : t.walk;
  else if (zone.project && !opened && zone.t > 1.2) s = t.open;
  if (wall.metrics.tall && !$('clean').hidden) s = '';
  hinted += 1 / 60;
  if (s && h.dataset.s !== s) { if (h.classList.contains('on')) { h.classList.remove('on'); return void (h.dataset.wait = 30); } if (+h.dataset.wait > 0) { h.dataset.wait--; return; } h.dataset.s = s; h.textContent = s; }
  h.classList.toggle('on', !!s && h.dataset.s === s);
}

/* ---- the open poster ---- */
let before = null, tornOnce = false, zoomTold = false;
function viewUI(v, what) {
  const el = $('view'), t = TEXT[lang];
  if (what === 'open') {
    opened = true;
    before = document.activeElement; el.hidden = false; root.classList.add('held'); body.classList.add('viewing');
    requestAnimationFrame(() => el.classList.add('on')); history.pushState({poster: 1}, '');
    if (before && before !== body) $('viewNext').focus({preventScroll: true});
  }
  if (what === 'close' || what === 'tear' || what === 'grab') $('toast').classList.remove('on');
  if (what === 'close') { el.classList.remove('on'); if (history.state?.poster) history.back(); }
  if (what === 'closed') { el.hidden = true; root.classList.remove('held'); body.classList.remove('viewing'); if (before && before !== body) before.focus({preventScroll: true}); }
  if (what === 'tear') { if (tour.touring() !== 'on') tornOnce = true; try { sessionStorage.setItem('torn', 1); } catch {} }
  const c = what === 'tear' ? v.under : what === 'paste' ? v.paste.s : v.cur;
  if (c && what !== 'grab') {
    $('viewTitle').textContent = c.o.p.title[lang].replace('\n', ' '); $('viewCount').textContent = `${c.o.i + 1} / ${c.o.p.shots.length}`; $('viewLink').href = c.o.p.url;
  }
  if (what === 'show' && tour.touring() !== 'on') { if (!tornOnce) toast(t.tear, 3600); else if (!zoomTold) { zoomTold = true; toast(t.zoom, 3200); } }
}
addEventListener('popstate', () => { if (wall.viewer.on) wall.closeShot(); });
$('viewClose').onclick = () => wall.closeShot();
$('viewNext').onclick = () => wall.next();
$('viewPrev').onclick = () => wall.prev();
addEventListener('keydown', e => {
  if (!wall.viewer.on) {
    if (live && !/INPUT/.test(e.target.tagName) && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); scrollBy({top: 320 * (e.key === 'ArrowRight' ? 1 : -1) * wall.metrics.dir, behavior: wall.calm ? 'auto' : 'smooth'}); }
    return;
  }
  const fwd = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight', bwd = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
  if (e.key === 'Escape') wall.closeShot(); else if (e.key === fwd) wall.next(); else if (e.key === bwd) wall.prev(); else if (e.key === 'Tab') {
    const f = [...$('view').querySelectorAll('button,a')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  } else return;
  if (e.key.startsWith('Arrow')) e.preventDefault();
});

let gone = 0;
function toast(s, ms = 2600) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(gone); gone = setTimeout(() => e.classList.remove('on'), ms); }

/* ---- painting, sound, language ---- */
$('paint').onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); wall.setPainting(v); if (v) toast(TEXT[lang].paintHint); };
$('clean').onclick = () => wall.wipe();
$('mute').setAttribute('aria-pressed', sound.on);
$('mute').onclick = e => { const v = sound.toggle(); e.currentTarget.setAttribute('aria-pressed', v); if (v) sound.slap(.5); };
all('[data-lang]', b => { b.onclick = () => {
  if (b.dataset.lang === lang) return;
  lang = b.dataset.lang; try { localStorage.setItem('lang', lang); } catch {}
  words(); if (live) { wall.setLang(lang); measureSky(); tour.speak(lang); }
}; });

/* ---- the way along the wall ---- */
all('[data-go]', a => a.addEventListener('click', e => {
  if (!live) return; e.preventDefault(); const id = a.dataset.go; wall.goto(id === 'work' ? PROJECTS[0].id : id); history.replaceState(history.state, '', id === 'home' ? location.pathname + location.search : '#' + id);
}));
let ringed = null;
$('flat').addEventListener('focusin', e => {
  if (!live) return; const d = e.target.dataset, L = wall.list();
  let it = d.shot ? L.find(i => i.src === d.shot) || L.find(i => i.project?.shots.includes(d.shot)) : d.near ? L.find(i => i.zone.id === d.near && i.kind === 'label') : d.way ? L.find(i => i.way === d.way) : null;
  ringed = it; if (it) wall.goto(it.zone.id);
});
$('flat').addEventListener('focusout', () => { ringed = null; $('ring').style.opacity = 0; });
$('flat').addEventListener('click', e => { const s = e.target.closest('[data-shot]')?.dataset.shot; if (s && live) wall.openShot(wall.shots.findIndex(o => o.s === s), wall.list().find(i => i.src === s)); });

/* ---- the visitor's brand ---- */
const field = $('brandName'); let style = Math.floor(Math.random() * 3);
field.addEventListener('input', () => wall.setBrand(field.value, style));
$('brandStyle').onclick = () => { style = (style + 1) % 5; wall.setBrand(field.value, style); };
form.onsubmit = e => {
  e.preventDefault(); const n = field.value.trim(); if (!n) { field.focus(); return; }
  if (e.submitter !== $('brandSend')) { field.blur(); return; }
  const t = TEXT[lang]; location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(t.mailSubject + n)}&body=${encodeURIComponent(t.mailBody.replace('%', n))}`;
};

/* ---- go ---- */
(async () => {
  live = true; words();
  let ok = false;
  try { ok = await wall.start(lang, {sun, frame, view: viewUI, toast, painted: v => { $('clean').hidden = !v; }, built: () => { wall.brand.style = style; measureSky(); }, focusBrand: () => field.focus()}); } catch (e) { console.error(e); }
  if (!ok) { live = false; root.classList.add('flat'); words(); body.classList.remove('boot'); $('boot').remove(); return; }
  root.classList.add('live'); wall.setBrand(field.value, style, true); measureSky();
  document.fonts?.ready.then(measureSky);
  const id = location.hash.slice(1); if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (id && id !== 'home') wall.goto(id === 'work' ? PROJECTS[0].id : id, true);
  body.classList.remove('boot'); setTimeout(() => $('boot').remove(), 900);
  tour.init(lang);
})();
