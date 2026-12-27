/* ---- Edit here ----
   Contact: fill a value to make its button appear on the page. */
const CONTACT = {
  behance: 'https://www.behance.net/Med-Ali-Jobrane',
  whatsapp: '',   // e.g. '21612345678'
  email: 'm.jobrane.contact@gmail.com',
  instagram: 'https://instagram.com/m.jobrane',
  facebook: '',   // full link
  linkedin: ''    // full link
};

/* rows: pictures shown side by side, as [file, width/height] */
const PROJECTS = [
  {id:'batatch', bg:'#ffb60a', fg:'#250404', url:'https://www.behance.net/gallery/255680773/Batatch-',
   title:{en:'Batatch', fr:'Batatch', ar:'بطاطش'},
   kind:{en:'Logo, packaging and advertising', fr:'Logo, packaging et publicité', ar:'شعار وتغليف وإعلان'},
   text:{en:'A crisps brand with an Arabic wordmark that bulges like the bag itself, a potato chip for a crown, and three flavours, each with its own colour.',
         fr:'Une marque de chips : un logo arabe gonflé comme le sachet, une chips en guise de couronne et trois saveurs, chacune avec sa couleur.',
         ar:'علامة شيبس بشعار عربي منتفخ مثل الكيس نفسه، تتوّجه رقاقة بطاطس، وثلاث نكهات لكل منها لونها.'},
   rows:[[['batatch-1',1.775]],[['batatch-2',1.891],['batatch-3',1.499]]]},
  {id:'lostar', bg:'#cb93fa', fg:'#1b0a2a', url:'https://www.behance.net/gallery/255532825/Fashion-Design',
   title:{en:'Lostar', fr:'Lostar', ar:'Lostar'},
   kind:{en:'Streetwear identity', fr:'Identité streetwear', ar:'هوية علامة أزياء شبابية'},
   text:{en:'A Tunisian streetwear brand in neon and pink: logo variations, stickers, clothing, packaging, social posts and the shopfront.',
         fr:'Une marque de streetwear tunisienne en néon et rose : variantes du logo, stickers, vêtements, packaging, posts et devanture.',
         ar:'علامة أزياء تونسية بألوان النيون والوردي: نسخ الشعار، الملصقات، الملابس، التغليف، منشورات التواصل وواجهة المحل.'},
   rows:[[['lostar-1',1.78]],[['lostar-3',1.891],['lostar-2',1.959]],[['lostar-4',1.937],['lostar-5',1.901]]]},
  {id:'menutn', bg:'#0b0b0b', fg:'#f0c987', url:'https://www.behance.net/gallery/255732431/Brand-Identity-Menu-Tn',
   title:{en:'MenuTn', fr:'MenuTn', ar:'MenuTn'},
   kind:{en:'Brand identity and web design', fr:'Identité de marque et web design', ar:'هوية بصرية وتصميم موقع'},
   text:{en:'QR menus for cafés and restaurants. The M and T lock into one gold mark, topped with the squares of a QR code, and carry through to the website.',
         fr:'Des menus QR pour cafés et restaurants. Le M et le T forment un seul signe doré, surmonté des carrés d’un QR code, jusqu’au site web.',
         ar:'قوائم طعام رقمية بالـ QR للمقاهي والمطاعم. يلتحم حرفا M وT في علامة ذهبية واحدة تعلوها مربعات رمز QR، وتمتد الهوية إلى الموقع.'},
   rows:[[['menu-1',1.879]],[['menu-2',1.891],['menu-3',1.881]],[['menu-4',1.891],['menu-5',2.498]]]},
  {id:'ghezal', bg:'#143a5e', fg:'#fffdf5', url:'https://www.behance.net/gallery/256878157/Ghezal-consulting-agency',
   title:{en:'Ghezal Consulting', fr:'Ghezal Consulting', ar:'Ghezal Consulting'},
   kind:{en:'Brand identity', fr:'Identité de marque', ar:'هوية بصرية'},
   text:{en:'A leaping gazelle for a consulting agency that carries its name, applied to icons, business cards, a flyer and a banner.',
         fr:'Une gazelle en plein bond pour une agence de conseil qui en porte le nom, déclinée en icônes, cartes de visite, flyer et bannière.',
         ar:'غزال في قفزة واحدة لوكالة استشارات تحمل اسمه، مطبّق على الأيقونات وبطاقات العمل والمطوية واللافتة.'},
   rows:[[['ghezal-1',1.778]],[['ghezal-2',1.778],['ghezal-5',.716]],[['ghezal-3',1.778],['ghezal-4',1.778]]]},
  {id:'lavie', bg:'#efe9df', fg:'#151415', url:'https://www.behance.net/gallery/255594789/Architecture',
   title:{en:'Lavie', fr:'Lavie', ar:'Lavie'},
   kind:{en:'Interior architecture identity', fr:'Identité d’agence d’architecture intérieure', ar:'هوية وكالة هندسة داخلية'},
   text:{en:'A and V lean into each other to make the monogram. Ivory, charcoal and gold run through the stationery, brochures, roll-ups and signs.',
         fr:'Le A et le V s’appuient l’un sur l’autre pour former le monogramme. Ivoire, charbon et or habillent papeterie, brochures, roll-ups et enseignes.',
         ar:'يتكئ حرفا A وV أحدهما على الآخر ليصنعا الرمز. العاجي والفحمي والذهبي في القرطاسية والكتيبات واللافتات.'},
   rows:[[['lavie-1',1.78]],[['lavie-4',1.891],['lavie-2',1.618]],[['lavie-3',1.893],['lavie-5',1.891]]]},
  {id:'electrosat', bg:'#e8a60e', fg:'#1c1a17', url:'https://www.behance.net/gallery/256241455/Electro-Sat-Social-media-post',
   title:{en:'Electro-Sat', fr:'Electro-Sat', ar:'Electro-Sat'},
   kind:{en:'Social media posts', fr:'Posts réseaux sociaux', ar:'منشورات تواصل اجتماعي'},
   text:{en:'One template for a whole electronics shop: product, name and price read in a second as the feed scrolls past.',
         fr:'Un seul gabarit pour tout un magasin d’électronique : produit, nom et prix se lisent en une seconde dans le fil.',
         ar:'قالب واحد لمتجر إلكترونيات كامل: المنتج واسمه وسعره تُقرأ في ثانية أثناء التصفح.'},
   grid:true,
   rows:[[['electro-1',1],['electro-2',1],['electro-3',1],['electro-4',1],['electro-5',1]]]}
];

const SERVICES = [
  {en:['Brand identity','Logo, colours, type and the rules that hold them together.'],
   fr:['Identité de marque','Logo, couleurs, typographie et les règles qui les relient.'],
   ar:['الهوية البصرية','الشعار والألوان والخطوط والقواعد التي تجمعها.']},
  {en:['Logo design','Arabic or Latin, drawn to work from an app icon to a shopfront.'],
   fr:['Création de logo','Arabe ou latin, pensé de l’icône d’appli à la devanture.'],
   ar:['تصميم الشعارات','بالعربية أو اللاتينية، يصلح من أيقونة التطبيق إلى واجهة المحل.']},
  {en:['Social media','Post templates and campaigns that keep one look all month.'],
   fr:['Réseaux sociaux','Gabarits de posts et campagnes au style constant.'],
   ar:['التواصل الاجتماعي','قوالب منشورات وحملات تحافظ على مظهر واحد.']},
  {en:['Packaging','Bags, boxes and labels, shown in realistic mockups before printing.'],
   fr:['Packaging','Sachets, boîtes et étiquettes, présentés en mockups avant impression.'],
   ar:['التغليف','أكياس وعلب وملصقات، تراها في نماذج واقعية قبل الطباعة.']},
  {en:['Print','Business cards, flyers, brochures, roll-ups and signs.'],
   fr:['Print','Cartes de visite, flyers, brochures, roll-ups et enseignes.'],
   ar:['المطبوعات','بطاقات عمل ومطويات وكتيبات ولافتات.']},
  {en:['Web and interface design','Website pages and app screens that follow your identity.'],
   fr:['Web et interfaces','Pages web et écrans d’appli fidèles à votre identité.'],
   ar:['تصميم المواقع والواجهات','صفحات مواقع وشاشات تطبيقات تتبع هويتك.']}
];

const TEXT = {
  en:{skip:'Skip to the work',work:'Work',services:'Services',contact:'Contact',line:'Brands that tell stories.',
    role:'Graphic designer and brand identity designer in Tunisia, available for freelance and full-time work.',
    wipe:'Clean the wall',servicesTitle:'What I can design for you',tools:'I work in Photoshop, Illustrator and After Effects.',
    contactTitle:'Tell me about your brand',contactText:'Send me the name, what you sell and what you need. I am open to freelance projects and full-time positions.',
    up:'Back to the top',prev:'Previous',next:'Next',close:'Close',more:'See it on Behance',open:'Enlarge picture',
    behance:'Message me on Behance',whatsapp:'WhatsApp',email:'Email',instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn'},
  fr:{skip:'Aller aux projets',work:'Projets',services:'Services',contact:'Contact',line:'Des marques qui racontent une histoire.',
    role:'Graphiste et designer d’identité de marque en Tunisie, disponible en freelance et à plein temps.',
    wipe:'Nettoyer le mur',servicesTitle:'Ce que je peux créer pour vous',tools:'Je travaille sur Photoshop, Illustrator et After Effects.',
    contactTitle:'Parlez-moi de votre marque',contactText:'Envoyez-moi le nom, ce que vous vendez et ce dont vous avez besoin. Je suis ouvert aux missions freelance et aux postes à plein temps.',
    up:'Retour en haut',prev:'Précédent',next:'Suivant',close:'Fermer',more:'Voir sur Behance',open:'Agrandir l’image',
    behance:'M’écrire sur Behance',whatsapp:'WhatsApp',email:'E-mail',instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn'},
  ar:{skip:'انتقل إلى الأعمال',work:'الأعمال',services:'الخدمات',contact:'تواصل',line:'علامات تجارية تحكي قصصًا',
    role:'مصمم غرافيك وهويات بصرية من تونس، متاح للعمل الحر وبدوام كامل.',
    wipe:'نظّف الجدار',servicesTitle:'ماذا يمكنني أن أصمم لك',tools:'أعمل ببرامج Photoshop وIllustrator وAfter Effects.',
    contactTitle:'حدّثني عن علامتك',contactText:'أرسل لي الاسم وما تبيعه وما تحتاجه. أنا متاح للمشاريع الحرة وللوظائف بدوام كامل.',
    up:'العودة إلى الأعلى',prev:'السابق',next:'التالي',close:'إغلاق',more:'شاهده على بيهانس',open:'تكبير الصورة',
    behance:'راسلني على بيهانس',whatsapp:'واتساب',email:'البريد الإلكتروني',instagram:'إنستغرام',facebook:'فيسبوك',linkedin:'لينكدإن'}
};

const $ = id => document.getElementById(id);
const latin = (s, l) => l === 'ar' && /^[\x20-\x7e]+$/.test(s) ? ' lang="en" dir="ltr" style="text-align:right"' : '';
let lang = 'en';

function render() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));

  const tilt = [-5, 3, -2, 4, -3, 5], drop = [6, -8, 4, -4, 8, -2];
  $('posters').innerHTML = PROJECTS.map((p, i) =>
    `<li style="--r:${tilt[i]}deg;--y:${drop[i]}px"><a href="#${p.id}" aria-label="${p.title[lang]}"><img src="img/${p.rows[0][0][0]}.webp" alt="" draggable="false"></a></li>`).join('');

  let n = 0;
  $('work').innerHTML = PROJECTS.map(p => `
  <section class="project tear" id="${p.id}" style="--bg:${p.bg};--fg:${p.fg}"><div class="wrap">
    <div class="head"><h2${latin(p.title[lang], lang)}>${p.title[lang]}</h2>
      <div><p class="kind">${p.kind[lang]}</p><p>${p.text[lang]}</p><a href="${p.url}" target="_blank" rel="noopener">${t.more}</a></div></div>
    ${p.rows.map(r => `<div class="row${p.grid ? ' grid' : ''}">${r.map(([f, ar]) =>
      `<button type="button" class="shot" style="--ar:${ar}" data-n="${n++}" aria-label="${t.open}"><img src="img/${f}.webp" alt="${p.title[lang]}, ${p.kind[lang]}" width="1400" height="${Math.round(1400 / ar)}" loading="lazy"></button>`).join('')}</div>`).join('')}
  </div></section>`).join('');

  $('serviceList').innerHTML = SERVICES.map(s => `<li><b>${s[lang][0]}</b><span>${s[lang][1]}</span></li>`).join('');
  const link = {whatsapp: v => 'https://wa.me/' + v, email: v => 'mailto:' + v};
  $('ways').innerHTML = Object.entries(CONTACT).filter(([, v]) => v).map(([k, v]) =>
    `<a href="${link[k] ? link[k](v) : v}" target="_blank" rel="noopener">${t[k]}${k === 'email' ? `<small dir="ltr">${v}</small>` : ''}</a>`).join('');
  tear();
}

/* Torn paper edge at the top of every band */
function tear() {
  document.querySelectorAll('.tear').forEach((s, k) => {
    let seed = k * 97 + 13;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const steps = Math.max(16, Math.round(innerWidth / 30)), pts = [];
    let y = 16;
    for (let i = 0; i <= steps; i++) {
      y = Math.min(33, Math.max(0, y + (rnd() - .5) * 20));
      pts.push(`${(i / steps * 100).toFixed(2)}% ${y.toFixed(1)}px`);
    }
    s.style.clipPath = `polygon(${pts.join(',')},100% 100%,0 100%)`;
  });
}

/* Red paint: one stroke under the name, then the visitor can draw on the wall */
const hero = $('top'), cv = $('paint'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let bristles = [], last = null, frame = 0;
function brush(size) {
  bristles = Array.from({length: 46}, () => {
    const o = Math.random() * 2 - 1;
    return {o: o * size, w: Math.random() * size * .11 + .6, a: Math.random() * .55 + .4, dry: Math.random()};
  });
}
function dab(a, b, wet = 1) {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = -(b.y - a.y) / d * .35, ny = .94;
  for (const s of bristles) {
    if (s.dry > wet && Math.random() < .75) continue;
    cx.strokeStyle = `rgba(227,10,23,${s.a})`;
    cx.lineWidth = s.w;
    cx.beginPath();
    cx.moveTo(a.x + nx * s.o, a.y + ny * s.o);
    cx.lineTo(b.x + nx * s.o, b.y + ny * s.o);
    cx.stroke();
  }
}
function stroke() {
  cancelAnimationFrame(frame);
  const dpr = Math.min(2, devicePixelRatio || 1), r = hero.getBoundingClientRect();
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  cx.scale(dpr, dpr); cx.lineCap = 'butt';
  $('wipe').hidden = true;
  const n = document.querySelector('.last').getBoundingClientRect();
  const w = Math.min(r.width * .74, n.width), x0 = (r.width - w) / 2, y0 = n.bottom - r.top - n.height * .16;
  const at = k => ({x: x0 + w * k, y: y0 - w * .055 * k + Math.sin(k * 5) * w * .008});
  brush(Math.max(9, r.width * .017));
  let k = 0;
  const go = () => {
    for (let i = 0; i < (calm ? 90 : 3) && k < 1; i++) { dab(at(k), at(k + 1 / 90), 1.25 - k); k += 1 / 90; }
    if (k < 1) frame = requestAnimationFrame(go);
  };
  go();
}
const spot = e => { const r = hero.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
hero.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('a,button')) return;
  last = spot(e); brush(Math.max(9, innerWidth * .012));
});
addEventListener('pointermove', e => {
  if (!last) return;
  const p = spot(e);
  if (Math.hypot(p.x - last.x, p.y - last.y) < 3) return;
  dab(last, p, .9); last = p; $('wipe').hidden = false;
});
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => last = null);
$('wipe').addEventListener('click', stroke);

/* Enlarged pictures */
const box = $('box'), shots = PROJECTS.flatMap(p => p.rows.flat().map(([f]) => [f, p]));
let cur = 0;
function show(i) {
  cur = (i + shots.length) % shots.length;
  const [f, p] = shots[cur];
  $('boxImg').src = `img/${f}.webp`;
  $('boxImg').alt = `${p.title[lang]}, ${p.kind[lang]}`;
  $('count').textContent = `${cur + 1} / ${shots.length}`;
}
$('work').addEventListener('click', e => {
  const b = e.target.closest('.shot');
  if (b) { show(+b.dataset.n); box.showModal(); }
});
$('prev').addEventListener('click', () => show(cur - 1));
$('next').addEventListener('click', () => show(cur + 1));
$('close').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => {
  const d = {ArrowRight: 1, ArrowLeft: -1}[e.key];
  if (d) show(cur + (lang === 'ar' ? -d : d));
});

/* Language: the visitor's own, or the one chosen last time */
try { lang = localStorage.getItem('lang') || ''; } catch { lang = ''; }
if (!TEXT[lang]) lang = (navigator.languages || []).map(l => l.slice(0, 2)).find(l => TEXT[l]) || 'en';
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  render(); stroke();
}));
render();
document.fonts.ready.then(stroke);
let wide = innerWidth;
addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; tear(); stroke(); } });
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
