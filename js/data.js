/* ---- Edit here ----
   Contact: fill a value and its strip appears on the flyer at the end of the wall. */
export const CONTACT = {
  behance: 'https://www.behance.net/Med-Ali-Jobrane',
  whatsapp: '',   // e.g. '21612345678'
  email: 'm.jobrane.contact@gmail.com',
  instagram: 'https://instagram.com/m.jobrane',
  facebook: '',   // full link
  linkedin: ''    // full link
};

/* width / height of every poster (files in p/ and small copies in p/s/) */
export const RATIO = {
  portrait: .868,
  'batatch-logo': 1.775, 'batatch-green': .628, 'batatch-red': .627, 'batatch-purple': .63, 'batatch-beach': 1.871, 'batatch-spicy': 1.325, 'batatch-sky': 1.172, 'batatch-story': .784,
  'lostar-logo': 1.779, 'lostar-shop': 1.863, 'lostar-merch': 2.041, 'lostar-vibes': .971, 'lostar-real': .857, 'lostar-tee': .956, 'lostar-music': 1.073, 'lostar-tote': 1.298,
  'lostar-lilac': 1.796, 'lostar-lime': 1.793, 'lostar-pink': 1.804, 'lostar-black': 1.793,
  'menu-logo': 1.88, 'menu-screens': 1.89, 'menu-building': 1.916, 'menu-colours': 2.141, 'menu-web': 2.497,
  'ghezal-logo': 1.779, 'ghezal-banner': 1.779, 'ghezal-icons': 1.779, 'ghezal-cards': 1.779, 'ghezal-flyer': .716, 'ghezal-mark': 1.779,
  'lavie-logo': 1.779, 'lavie-paper': 1.618, 'lavie-board': 1.894, 'lavie-gold': .757, 'lavie-ivory': .757, 'lavie-living': 1.89, 'lavie-terrace': 1.89,
  'electro-1': 1.002, 'electro-2': 1.002, 'electro-3': .998, 'electro-4': .998, 'electro-5': .998
};

/* patch: paint behind the posters, ink: lettering on it.
   shots: every poster of the project, in the order you tear through them.
   wide / tall: where they are pasted, [file, x, y, height, degrees], for landscape and portrait screens.
   x is measured from the middle (wide) or the start (tall) of the project; Arabic is mirrored. */
export const PROJECTS = [
  {id: 'batatch', patch: '#ffb400', ink: '#3a0705', url: 'https://www.behance.net/gallery/255680773/Batatch-',
   title: {en: 'Batatch', fr: 'Batatch', ar: 'بطاطش'},
   kind: {en: 'Logo, packaging and advertising', fr: 'Logo, packaging et publicité', ar: 'شعار وتغليف وإعلان'},
   text: {en: 'A crisps brand with an Arabic wordmark that bulges like the bag itself, a potato chip for a crown, and three flavours, each with its own colour.',
          fr: 'Une marque de chips : un logo arabe gonflé comme le sachet, une chips en guise de couronne et trois saveurs, chacune avec sa couleur.',
          ar: 'علامة شيبس بشعار عربي منتفخ مثل الكيس نفسه، تتوّجه رقاقة بطاطس، وثلاث نكهات لكل منها لونها.'},
   shots: ['batatch-logo', 'batatch-green', 'batatch-red', 'batatch-purple', 'batatch-beach', 'batatch-spicy', 'batatch-sky', 'batatch-story'],
   wide: {w: 21.4, posters: [['batatch-beach', -2.0, -1.95, 2.75, 2.2], ['batatch-logo', -2.0, 1.25, 3.15, -2], ['batatch-green', 2.55, .25, 5.3, 1.4], ['batatch-red', 5.65, -.2, 5.3, -1.8], ['batatch-purple', 8.75, .25, 5.3, 2]]},
   tall: {w: 14.6, posters: [['batatch-logo', 3, -2.45, 2.95, -2], ['batatch-beach', 8.6, -2.2, 2.75, 2], ['batatch-green', 7.7, 1.75, 4.4, -1.6], ['batatch-red', 10.35, 1.5, 4.4, 1.6], ['batatch-purple', 13, 1.8, 4.4, -1.4], ['batatch-spicy', 13, -2.2, 2.7, -2.5]]}},
  {id: 'lostar', patch: '#c98cf7', ink: '#22063a', url: 'https://www.behance.net/gallery/255532825/Fashion-Design',
   title: {en: 'Lostar', fr: 'Lostar', ar: 'Lostar'},
   kind: {en: 'Streetwear identity', fr: 'Identité streetwear', ar: 'هوية علامة أزياء شبابية'},
   text: {en: 'A Tunisian streetwear brand in neon and pink: logo variations, stickers, clothing, packaging, social posts and the shopfront.',
          fr: 'Une marque de streetwear tunisienne en néon et rose : variantes du logo, stickers, vêtements, packaging, posts et devanture.',
          ar: 'علامة أزياء تونسية بألوان النيون والوردي: نسخ الشعار، الملصقات، الملابس، التغليف، منشورات التواصل وواجهة المحل.'},
   shots: ['lostar-logo', 'lostar-real', 'lostar-tee', 'lostar-vibes', 'lostar-shop', 'lostar-merch', 'lostar-music', 'lostar-tote', 'lostar-lilac', 'lostar-lime', 'lostar-pink', 'lostar-black'],
   wide: {w: 22, posters: [['lostar-lime', -4.0, -2.25, 1.62, 2], ['lostar-pink', -1.35, -2.4, 1.62, -1.6], ['lostar-black', 1.25, -2.2, 1.62, 2.4], ['lostar-logo', -1.7, 1.0, 3.75, -1.8], ['lostar-shop', 9.3, 1.5, 2.95, -1.6], ['lostar-real', 3.65, .55, 4.2, 2], ['lostar-tee', 6.55, 1.35, 3.1, -2.6], ['lostar-vibes', 6.3, -1.75, 3, 1.8], ['lostar-tote', 9.55, -1.55, 2.95, -2]]},
   tall: {w: 16.2, posters: [['lostar-logo', 3, -2.45, 3, -2], ['lostar-real', 7.9, 1.9, 4, 1.6], ['lostar-tee', 11.4, 2.05, 3.5, -2], ['lostar-vibes', 7.8, -2.1, 3.5, -1.6], ['lostar-shop', 12, -1.7, 2.6, 1.8], ['lostar-lime', 14.7, 2.7, 1.55, -2], ['lostar-pink', 14.8, .95, 1.55, 2], ['lostar-black', 14.2, -3.5, 1.5, -1.5]]}},
  {id: 'menutn', patch: '#dfa548', ink: '#17110a', url: 'https://www.behance.net/gallery/255732431/Brand-Identity-Menu-Tn',
   title: {en: 'MenuTn', fr: 'MenuTn', ar: 'MenuTn'},
   kind: {en: 'Brand identity and web design', fr: 'Identité de marque et web design', ar: 'هوية بصرية وتصميم موقع'},
   text: {en: 'QR menus for cafés and restaurants. The M and T lock into one gold mark, topped with the squares of a QR code, and carry through to the website.',
          fr: 'Des menus QR pour cafés et restaurants. Le M et le T forment un seul signe doré, surmonté des carrés d’un QR code, jusqu’au site web.',
          ar: 'قوائم طعام رقمية بالـ QR للمقاهي والمطاعم. يلتحم حرفا M و T في علامة ذهبية واحدة تعلوها مربعات رمز QR، وتمتد الهوية إلى الموقع.'},
   shots: ['menu-logo', 'menu-building', 'menu-screens', 'menu-web', 'menu-colours'],
   wide: {w: 20.6, posters: [['menu-web', -1.5, -2.1, 2.35, 1.6], ['menu-logo', -1.5, 1.05, 3.5, -1.5], ['menu-colours', 4.0, -1.95, 2.35, -2], ['menu-building', 5.0, 1.2, 3.5, 1.6], ['menu-screens', 8.2, -1.5, 3, -1.8]]},
   tall: {w: 16.8, posters: [['menu-logo', 3, -2.45, 2.8, -1.6], ['menu-building', 8.9, 2.0, 2.95, 1.6], ['menu-screens', 8.9, -1.9, 2.95, -1.6], ['menu-colours', 14, -1.9, 2.3, 2], ['menu-web', 14.1, 1.9, 2.05, -2]]}},
  {id: 'ghezal', patch: '#12395f', ink: '#fffdf0', url: 'https://www.behance.net/gallery/256878157/Ghezal-consulting-agency',
   title: {en: 'Ghezal\nConsulting', fr: 'Ghezal\nConsulting', ar: 'Ghezal\nConsulting'},
   kind: {en: 'Brand identity', fr: 'Identité de marque', ar: 'هوية بصرية'},
   text: {en: 'A leaping gazelle for a consulting agency that carries its name, applied to icons, business cards, a flyer and a banner.',
          fr: 'Une gazelle en plein bond pour une agence de conseil qui en porte le nom, déclinée en icônes, cartes de visite, flyer et bannière.',
          ar: 'غزال في قفزة واحدة لوكالة استشارات تحمل اسمه، مطبّق على الأيقونات وبطاقات العمل والمطوية واللافتة.'},
   shots: ['ghezal-logo', 'ghezal-flyer', 'ghezal-icons', 'ghezal-cards', 'ghezal-mark', 'ghezal-banner'],
   wide: {w: 21.6, posters: [['ghezal-cards', -1.7, -2.05, 2.6, -2], ['ghezal-logo', -1.5, 1.15, 3.5, 1.7], ['ghezal-banner', 9.0, -2.0, 2.6, 1.8], ['ghezal-flyer', 3.75, -.05, 5.5, -1.5], ['ghezal-mark', 7.55, .12, 1.95, -3], ['ghezal-icons', 8.85, 2.1, 2.45, 1.6]]},
   tall: {w: 15.8, posters: [['ghezal-logo', 3, -2.45, 3, 1.8], ['ghezal-flyer', 8.2, .1, 6.1, -1.5], ['ghezal-icons', 13, 2, 2.8, 1.8], ['ghezal-cards', 13, -1.7, 2.7, -2]]}},
  {id: 'lavie', patch: '#d8c6a8', ink: '#17120d', url: 'https://www.behance.net/gallery/255594789/Architecture',
   title: {en: 'Lavie', fr: 'Lavie', ar: 'Lavie'},
   kind: {en: 'Interior architecture identity', fr: 'Identité d’agence d’architecture intérieure', ar: 'هوية وكالة هندسة داخلية'},
   text: {en: 'A and V lean into each other to make the monogram. Ivory, charcoal and gold run through the stationery, brochures, roll-ups and signs.',
          fr: 'Le A et le V s’appuient l’un sur l’autre pour former le monogramme. Ivoire, charbon et or habillent papeterie, brochures, roll-ups et enseignes.',
          ar: 'يتكئ حرفا A و V أحدهما على الآخر ليصنعا الرمز. العاجي والفحمي والذهبي في القرطاسية والكتيبات واللافتات.'},
   shots: ['lavie-logo', 'lavie-gold', 'lavie-ivory', 'lavie-paper', 'lavie-board', 'lavie-living', 'lavie-terrace'],
   wide: {w: 21.8, posters: [['lavie-paper', -1.6, -1.95, 2.95, 1.8], ['lavie-logo', -1.6, 1.2, 3.4, -1.6], ['lavie-terrace', 9.2, -1.6, 2.7, -1.8], ['lavie-living', 9.3, 1.55, 2.8, 1.6], ['lavie-gold', 3.15, .2, 5, 1.5], ['lavie-ivory', 6.4, -.2, 5, -1.8]]},
   tall: {w: 15.8, posters: [['lavie-logo', 3, -2.45, 3, -1.6], ['lavie-living', 8.7, -2.1, 2.75, 1.8], ['lavie-gold', 7.9, 1.8, 4.3, -1.5], ['lavie-ivory', 11.3, 1.6, 4.3, 1.6], ['lavie-paper', 13.2, -2.2, 2.7, -2]]}},
  {id: 'electrosat', patch: '#1d1b19', ink: '#ffb01f', url: 'https://www.behance.net/gallery/256241455/Electro-Sat-Social-media-post',
   title: {en: 'Electro-Sat', fr: 'Electro-Sat', ar: 'Electro-Sat'},
   kind: {en: 'Social media posts', fr: 'Posts réseaux sociaux', ar: 'منشورات تواصل اجتماعي'},
   text: {en: 'One template for a whole electronics shop: product, name and price read in a second as the feed scrolls past.',
          fr: 'Un seul gabarit pour tout un magasin d’électronique : produit, nom et prix se lisent en une seconde dans le fil.',
          ar: 'قالب واحد لمتجر إلكترونيات كامل: المنتج واسمه وسعره تُقرأ في ثانية أثناء التصفح.'},
   shots: ['electro-1', 'electro-2', 'electro-3', 'electro-4', 'electro-5'],
   wide: {w: 21, posters: [['electro-1', -2.7, .75, 3.8, -2], ['electro-2', .5, -.75, 3.8, 1.8], ['electro-3', 3.65, .8, 3.8, -1.4], ['electro-4', 6.8, -.7, 3.8, 2], ['electro-5', 9.3, 1.35, 3.0, -2.6]]},
   tall: {w: 14, posters: [['electro-1', 3, -2.3, 3.9, -2], ['electro-2', 7.9, 2, 3.8, 1.8], ['electro-3', 11.6, 1.8, 3.8, -1.6], ['electro-4', 7.8, -2, 3.8, -1.4], ['electro-5', 11.6, -2.1, 3.8, 2]]}}
];

/* shape and colours of each sticker live in art.js, in the same order */
export const SERVICES = [
  {en: ['Brand identity', 'Logo, colours, type and the rules that hold them together.'],
   fr: ['Identité de marque', 'Logo, couleurs, typographie et les règles qui les relient.'],
   ar: ['الهوية البصرية', 'الشعار والألوان والخطوط والقواعد التي تجمعها.']},
  {en: ['Logo design', 'Arabic or Latin, from an app icon to a shopfront.'],
   fr: ['Création de logo', 'Arabe ou latin, de l’icône d’appli à la devanture.'],
   ar: ['تصميم الشعارات', 'بالعربية أو اللاتينية، من أيقونة التطبيق إلى واجهة المحل.']},
  {en: ['Social media', 'Post templates and campaigns that keep one look all month.'],
   fr: ['Réseaux sociaux', 'Gabarits de posts et campagnes au style constant.'],
   ar: ['التواصل الاجتماعي', 'قوالب منشورات وحملات تحافظ على مظهر واحد.']},
  {en: ['Packaging', 'Bags, boxes and labels, seen as mockups before printing.'],
   fr: ['Packaging', 'Sachets, boîtes et étiquettes, en mockups avant impression.'],
   ar: ['التغليف', 'أكياس وعلب وملصقات، تراها في نماذج قبل الطباعة.']},
  {en: ['Print', 'Business cards, flyers, brochures, roll-ups and signs.'],
   fr: ['Print', 'Cartes de visite, flyers, brochures, roll-ups et enseignes.'],
   ar: ['المطبوعات', 'بطاقات عمل ومطويات وكتيبات ولافتات.']},
  {en: ['Web and apps', 'Website pages and app screens that follow your identity.'],
   fr: ['Web et applis', 'Pages web et écrans d’appli fidèles à votre identité.'],
   ar: ['المواقع والتطبيقات', 'صفحات وشاشات تتبع هويتك.']}
];

export const TEXT = {
  en: {home: 'Start of the wall', work: 'Work', services: 'Services', brand: 'Your brand', contact: 'Contact',
    line: 'Brands that tell stories.', role: 'Graphic designer and brand identity designer in Tunisia, available for freelance and full-time work.',
    walk: 'Scroll to walk along the wall', paintHint: 'Hold and drag to paint on the wall', paint: 'Paint on the wall', clean: 'Clean the wall',
    more: 'See it on Behance', open: 'Open any poster',
    servicesTitle: 'What I can\ndesign for you', tools: 'I work in Photoshop, Illustrator and After Effects.', stickers: 'Pick up a sticker and put it where you like.',
    brandTitle: 'What if your brand\nwas here?', brandText: 'Type its name and watch it go up on the wall.', brandInput: 'Your brand name', brandStyle: 'Change the design', brandSend: 'Send it to me',
    mailSubject: 'A new brand: ', mailBody: 'Hello Mohamed Ali,\n\nMy brand is called “%”. I would like to talk about its identity.\n\nWhat we sell:\nWhat we need:\n',
    contactTitle: 'Tell me about\nyour brand', contactText: 'Send me the name, what you sell and what you need. I am open to freelance projects and full-time positions.', take: 'Take a strip',
    again: 'Back to the start of the wall', copied: 'Email address copied',
    prev: 'Previous', next: 'Next', close: 'Back to the wall', tear: 'Drag the poster to tear it off', zoom: 'Tap the poster to look closer', sound: 'Sound', lang: 'Language', nav: 'Along the wall',
    behance: 'Behance', whatsapp: 'WhatsApp', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn'},
  fr: {home: 'Début du mur', work: 'Projets', services: 'Services', brand: 'Votre marque', contact: 'Contact',
    line: 'Des marques qui racontent une histoire.', role: 'Graphiste et designer d’identité de marque en Tunisie, disponible en freelance et à plein temps.',
    walk: 'Faites défiler pour longer le mur', paintHint: 'Maintenez et glissez pour peindre sur le mur', paint: 'Peindre sur le mur', clean: 'Nettoyer le mur',
    more: 'Voir sur Behance', open: 'Ouvrez une affiche',
    servicesTitle: 'Ce que je peux\ncréer pour vous', tools: 'Je travaille sur Photoshop, Illustrator et After Effects.', stickers: 'Décollez un sticker et posez-le où vous voulez.',
    brandTitle: 'Et si votre marque\nétait ici ?', brandText: 'Écrivez son nom et regardez-la s’afficher au mur.', brandInput: 'Nom de votre marque', brandStyle: 'Changer le design', brandSend: 'Me l’envoyer',
    mailSubject: 'Une nouvelle marque : ', mailBody: 'Bonjour Mohamed Ali,\n\nMa marque s’appelle « % ». J’aimerais parler de son identité.\n\nCe que nous vendons :\nCe dont nous avons besoin :\n',
    contactTitle: 'Parlez-moi de\nvotre marque', contactText: 'Envoyez-moi le nom, ce que vous vendez et ce dont vous avez besoin. Je suis ouvert aux missions freelance et aux postes à plein temps.', take: 'Prenez une languette',
    again: 'Retour au début du mur', copied: 'Adresse e-mail copiée',
    prev: 'Précédent', next: 'Suivant', close: 'Retour au mur', tear: 'Tirez sur l’affiche pour l’arracher', zoom: 'Touchez l’affiche pour voir de près', sound: 'Son', lang: 'Langue', nav: 'Le long du mur',
    behance: 'Behance', whatsapp: 'WhatsApp', email: 'E-mail', instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn'},
  ar: {home: 'أول الجدار', work: 'الأعمال', services: 'الخدمات', brand: 'علامتك', contact: 'تواصل',
    line: 'علامات تجارية تحكي قصصًا', role: 'مصمم غرافيك وهويات بصرية من تونس، متاح للعمل الحر وبدوام كامل.',
    walk: 'مرّر لتمشي على طول الجدار', paintHint: 'اضغط واسحب لترسم على الجدار', paint: 'ارسم على الجدار', clean: 'نظّف الجدار',
    more: 'شاهده على بيهانس', open: 'افتح أي ملصق',
    servicesTitle: 'ماذا يمكنني\nأن أصمم لك؟', tools: 'أعمل ببرامج Photoshop و Illustrator و After Effects.', stickers: 'اقلع أي ملصق وضعه حيث تريد.',
    brandTitle: 'ماذا لو كانت\nعلامتك هنا؟', brandText: 'اكتب اسمها وشاهدها تُلصق على الجدار.', brandInput: 'اسم علامتك', brandStyle: 'غيّر التصميم', brandSend: 'أرسلها إليّ',
    mailSubject: 'علامة جديدة: ', mailBody: 'مرحبًا محمد علي،\n\nاسم علامتي «%» وأريد أن نتحدث عن هويتها.\n\nماذا نبيع:\nماذا نحتاج:\n',
    contactTitle: 'حدّثني\nعن علامتك', contactText: 'أرسل لي الاسم وما تبيعه وما تحتاجه. أنا متاح للمشاريع الحرة وللوظائف بدوام كامل.', take: 'خذ قصاصة',
    again: 'عد إلى أول الجدار', copied: 'نُسخ عنوان البريد',
    prev: 'السابق', next: 'التالي', close: 'أعده إلى الجدار', tear: 'اسحب الملصق لتمزّقه', zoom: 'اضغط على الملصق لتقترب منه', sound: 'الصوت', lang: 'اللغة', nav: 'على طول الجدار',
    behance: 'بيهانس', whatsapp: 'واتساب', email: 'البريد', instagram: 'إنستغرام', facebook: 'فيسبوك', linkedin: 'لينكدإن'}
};
