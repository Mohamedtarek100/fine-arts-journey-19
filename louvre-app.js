/**
 * =========================================================================
 *  PHOTOREALISTIC PARIS & MUSÉE DU LOUVRE STORY CONTROLLER (louvre-app.js v30)
 *  - Calm, Comfortable Pause-and-Explain Guided Tour w/ Multi-Slide Storytelling
 *  - Interactive BMW Driving Cockpit (Steering Wheel, Gas & Brake Pedals, Sport/Cam)
 *  - Paris Express Train on Steel Rails straight to Musée du Louvre
 *  - Sky Rockets above Louvre, Flying Banner Airplanes & Cake Wisdom Scroll
 *  - Lightest Default Performance Mode ('eco') + Watchdog + PWA + Private Gate
 *  - Strict OWASP Zero-HTML-Injection • Zero Exclamation Marks in UI Copy
 *  - Designed & Developed by ENG / Mohamed Tarek • HEY Edition
 * =========================================================================
 */

import { SITE_CONFIG } from './config.js?v=24';
import { FamilyCloudVault } from './firebase-sync.js?v=38.1';
import { LouvreParisWorld3D, STORY_WAYPOINTS, HIDDEN_SEALS_DATA } from './louvre-world.js?v=37';
import { StoryDirector } from './src/story/StoryDirector.js?v=38';

const VAULT_STORAGE_KEY = 'yomna_family_vault_xix_v1';
const WALL_PAINTING_KEY = 'yomna_louvre_wall_painting_v1';
const SESSION_GATE_KEY = 'yomna_al_rehla_session_v1';
const STORY_ENDINGS_KEY = 'yomna_story_endings_v1';
const STORY_CAMPAIGN_KEY = 'yomna_story_campaign_v33';
const GATE_SALT = 'HEY::AL-REHLA::PARIS-LOUVRE::2026::V29';

// Salted SHA-256 + deterministic fallback digests (ZERO plain-text PINs stored in source!)
const AUTHORIZED_DIGESTS = [
  { roleId: 'essam', sha: 'f0a61281956172139c02ae01615a1ff32a0027b73971c67275dc2ccb66f293c6', fb: '19c35fc6df6d80' },
  { roleId: 'yomna', sha: '90466ee8a211dd85799e1ac6759e01bcb9d6520400960d2881ae05656aa40dfe', fb: '0a9d20b4141b08' },
  { roleId: 'heba', sha: 'e934bcbe9c7d7e22649d573a1616b007c8a51c5d8d40ffed058410f142c0d3c7', fb: '1cedc2f2012c73' },
  { roleId: 'youssef', sha: '37de87a3903560aabd18a9ac9768fccbb7694f4befcdceac58fe6569db2d1298', fb: '0196cea6ea6070' },
  { roleId: 'islam', sha: 'fccdcaef68e1ee1dbba627e211e81065a82ceb59445b2f85c62e8e1448eaae37', fb: '0f1fe2d00647cc' },
  { roleId: 'salwa', sha: 'a86248e02bcc8817a2f574c77add6774b278d4766341c42073f7fa58f389828c', fb: '19f1329b2c6c5f' },
  { roleId: 'mohamed', sha: 'e24ed1e61a8372422eff07e65a84ccc451a21184ac3fb201ba41e9a930bd8b4e', fb: '14e6f74d7b519d' },
  { roleId: 'nada', sha: 'c8c6ccb0b35a41e8ca166c248a58b3bb4dee3239e52c9adb59287166475f917e', fb: '18cb59f3f732bd' },
];

function fallbackPinHash(str) {
  let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

async function verifyAccessPin(pin4) {
  if (!/^\d{4}$/.test(pin4)) return null;
  const payload = `${GATE_SALT}::${pin4}`;
  if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
      const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const match = AUTHORIZED_DIGESTS.find((d) => d.sha === hex);
      return match ? match.roleId : null;
    } catch { /* fallback below */ }
  }
  const fb = fallbackPinHash(payload);
  const match = AUTHORIZED_DIGESTS.find((d) => d.fb === fb);
  return match ? match.roleId : null;
}

// Register Subpath-Safe PWA Service Worker (./sw.js) and track live status
let swLiveStatus = 'unsupported';
if ('serviceWorker' in navigator) {
  swLiveStatus = 'registering';
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((reg) => {
        const syncSw = () => {
          if (reg.active) swLiveStatus = 'active';
          else if (reg.waiting) swLiveStatus = 'waiting';
          else if (reg.installing) swLiveStatus = 'installing';
        };
        syncSw();
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (w) w.addEventListener('statechange', syncSw);
        });
      })
      .catch(() => { swLiveStatus = 'blocked'; });
  });
}
const ALLOWED_SENDERS = new Set(SITE_CONFIG.reception.roles.filter((r) => !r.isHonoree).map((r) => r.id));
const TRACKED_DISCOVERIES = ['fountain', 'childhood', 'easel', 'passion', 'thanaweya', 'fine-arts', 'vault'];

const FOUNTAIN_WISHES = [
  '🪙 أمنية نافورة اللوفر 1: عامكِ الـ 19 بداية فرحة كبيرة وخطوة واثقة نحو كلية الفنون الجميلة. ✨',
  '🪙 أمنية نافورة اللوفر 2: ربنا يرزقكِ السكينة والهدوء في كل يوم من تالتة ثانوي ويفرح قلبكِ بالتفوق. 🕊️',
  '🪙 أمنية نافورة اللوفر 3: أن تظل موهبتكِ وفرحكِ بالرسم كل يوم هما بوصلتكِ الأجمل دائماً. 🎨',
  '🪙 أمنية نافورة اللوفر 4: أن تري لوحاتكِ الحقيقية معلّقة في أجمل المعارض كما تتألق اليوم في اللوفر. 🏛️',
];

const PHOTO_FILTERS = [
  { label: '🎞️ فلتر: طبيعي', css: 'none' },
  { label: '🌅 فلتر: فيلم باريس الذهبي', css: 'contrast(1.08) saturate(1.24) sepia(0.18)' },
  { label: '📜 فلتر: كلاسيكي دافئ', css: 'sepia(0.58) contrast(1.06) brightness(0.98)' },
  { label: '🎬 فلتر: نوار سينمائي', css: 'grayscale(0.92) contrast(1.25)' },
];

/* ==================== INTERCONNECTED 8-CHAPTER PC STORY CAMPAIGN («لغز لوحة العام التاسع عشر») ==================== */
const STORY_RELICS = {
  artist: '🎨 فرشاة الإلهام الذهبية',
  conqueror: '🧭 بوصلة الألف طريق',
  family: '🔑 مفتاح دفء العائلة',
};

const STORY_CHAPTERS = [
  {
    id: 'ch1-arc',
    wpIdx: 0,
    zoneShortAr: 'قوس النصر والشانزليزيه',
    badgeAr: '📖 الفصل 1 من 8 • دعوة أمينة متحف اللوفر (الشانزليزيه)',
    linkSummaryAr: 'تبدأ الحكاية هنا: خطاب مختوم بالشمع يدعو يمنى لجمع 3 أدلة تكشف «لوحة العام التاسع عشر» داخل اللوفر.',
    promptAr: 'وصلت دعوة سرية من أمينة اللوفر: «هناك لوحة مفقودة تخص عامكِ الـ 19 مخبأة بين باريس والمتحف».. بأي روح تبدئين البحث',
    subAr: 'قراركِ الأول أمام قوس النصر سيفتح لكِ أسلوب الحوار والأدلة في الفصول السبعة القادمة ويؤثر في نهاية القصة.',
    choices: [
      { id: 'c1-art', path: 'artist', icon: '🎨', titleAr: 'بعيون الفنانة الباحثة عن الجمال', descAr: 'سأقرأ تفاصيل باريس وألوانها كلوحة حية وأتتبع أول خيط فني نحو منزل باريس.', tagAr: '✦ يوجّه القصة لمسار الفنانة الأسطورية' },
      { id: 'c1-conq', path: 'conqueror', icon: '🚀', titleAr: 'بعزيمة البطلة التي تصنع طريقها', descAr: 'سأتقدم بثقة في الشانزليزيه؛ تالتة ثانوي بداية صغيرة ولديّ ألف طريق للهدف.', tagAr: '✦ يوجّه القصة لمسار ألف وسيلة للقمة' },
      { id: 'c1-fam', path: 'family', icon: '💛', titleAr: 'بحفظ رسائل العائلة كدليل أول', descAr: 'من المؤكد أن عائلتي تركت لي بصمة دافئة في هذا اللغز وسأبحث عنها أولاً.', tagAr: '✦ يوجّه القصة لمسار دفء العائلة الأبدي' },
    ],
  },
  {
    id: 'ch2-house',
    wpIdx: 1,
    zoneShortAr: 'منزل باريس وجاليري الشانزليزيه',
    badgeAr: '📖 الفصل 2 من 8 • الدليل الأول في منزل باريس (الشرفة والجاليري)',
    linkSummaryAr: 'يرتبط بالفصل 1: داخل منزل باريس المفتوح أمام جاليري الشانزليزيه تجدين صفحة اسكتش قديمة تشير شمالاً نحو شرطة باريس.',
    promptAr: 'في منزل باريس المفتوح قرب الشرفة وتلسكوب النجمة يمنى، وجدتِ صفحة اسكتش ناقصة تشير شمالاً.. كيف تفكين أول لغز',
    subAr: 'بجواركِ أضواء جاليري باريس وبرج إيفل، والصفحة تحمل سهماً يقودكِ للمحطة التالية على البوليفارد.',
    choices: [
      { id: 'c2-art', path: 'artist', icon: '🔭', titleAr: 'رصد زوايا النور من شرفة التلسكوب', descAr: 'زاوية الظل والنور في الاسكتش تطابق إطلالة الشرفة على إيفل وتدلني على الخيط الثاني.', tagAr: '✦ يعزز مسار الفنانة الأسطورية' },
      { id: 'c2-conq', path: 'conqueror', icon: '🏎️', titleAr: 'الانطلاق فوراً نحو نقطة شرطة باريس', descAr: 'لا وقت للتردد؛ سأقطع الشانزليزيه بثقة بالـ BMW أو القطار للوصول للخيط الثاني.', tagAr: '✦ يعزز مسار ألف وسيلة للقمة' },
      { id: 'c2-fam', path: 'family', icon: '💌', titleAr: 'قراءة الملاحظة العائلية على هامش الصفحة', descAr: 'على حافة الصفحة خط يد دافئ من العائلة يطمئنني أنني لست وحدي في الرحلة.', tagAr: '✦ يعزز مسار دفء العائلة الأبدي' },
    ],
  },
  {
    id: 'ch3-police',
    wpIdx: 3,
    zoneShortAr: 'شرطة باريس وطريق القطار وإيفل',
    badgeAr: '📖 الفصل 3 من 8 • تصريح العبور وأداة القصة (شرطة باريس وإيفل)',
    linkSummaryAr: 'يرتبط بالفصل 2: عند شرطة باريس وإطلالة إيفل تستلمين أداة خاصة تفتح لكِ بوابة نافورات اللوفر في الفصل 4.',
    promptAr: 'أمام شرطة باريس والطائرات تحلّق بلافتة «الثانوية ليست آخر الطريق».. أي أداة تذكارية تختارين لحملها إلى اللوفر',
    subAr: 'هذه الأداة ستبقى معكِ في سجل القصة وستُستخدم مباشرة لفتح بوابة الهرم الزجاجي في الفصل القادم.',
    choices: [
      { id: 'c3-art', path: 'artist', icon: '🎨', titleAr: 'حمل «فرشاة الإلهام الذهبية»', descAr: 'أداة تضيء الرسائل الفنية المخفية وتفتح لي أسرار مرسم اللوفر.', tagAr: '✦ يمنحكِ أداة: 🎨 فرشاة الإلهام الذهبية' },
      { id: 'c3-conq', path: 'conqueror', icon: '🧭', titleAr: 'حمل «بوصلة الألف طريق»', descAr: 'بوصلة تشير دائماً إلى الهدوء والثقة مهما كانت تحديات هذه السنة.', tagAr: '✦ يمنحكِ أداة: 🧭 بوصلة الألف طريق' },
      { id: 'c3-fam', path: 'family', icon: '🔑', titleAr: 'حمل «مفتاح دفء العائلة»', descAr: 'مفتاح رمزي يربط أقفال باريس الثمانية بصندوق العائلة داخل المتحف.', tagAr: '✦ يمنحكِ أداة: 🔑 مفتاح دفء العائلة' },
    ],
  },
  {
    id: 'ch4-fountains',
    wpIdx: 4,
    zoneShortAr: 'نافورات اللوفر الحية والهرم الزجاجي',
    badgeAr: '📖 الفصل 4 من 8 • بوابة الهرم ونافورات اللوفر الحية (ساحة نابليون)',
    linkSummaryAr: 'يرتبط بالفصل 3: أمام النافورات الحية المتدفقة وسور الأقفال الثمانية تستخدمين أداتكِ لعبور الهرم الزجاجي إلى القاعات.',
    promptAr: 'وصلتِ إلى نافورات متحف اللوفر الحية والهرم الزجاجي وبجانبكِ أقفال العائلة الثمانية.. بأي أمنية تعبرين البوابة',
    subAr: 'أقواس المياه الحية تتلألأ حولكِ وأبواب الهرم تفتح لتدخلكِ إلى أسرار القاعة الكبرى في الفصل الخامس.',
    choices: [
      { id: 'c4-art', path: 'artist', icon: '✨', titleAr: 'أمنية تعليق لوحتي داخل اللوفر', descAr: 'أرمي عملة في النافورة على أمل أن يسطع اسمي كفنانة في أعرق المعارض.', tagAr: '✦ يعزز مسار الفنانة الأسطورية' },
      { id: 'c4-conq', path: 'conqueror', icon: '🌊', titleAr: 'أمنية الهدوء وانسياب الأيام بسلام', descAr: 'أتمنى أن تمر سنتي بانسيابية وصفاء مثل مياه هذه النافورات الباريسية.', tagAr: '✦ يعزز مسار ألف وسيلة للقمة' },
      { id: 'c4-fam', path: 'family', icon: '🔐', titleAr: 'قراءة دعوات سور الأقفال قبل الدخول', descAr: 'أتوقف أمام أقفال العائلة الثمانية لأستمد منها القوة قبل دخول المتحف.', tagAr: '✦ يعزز مسار دفء العائلة الأبدي' },
    ],
  },
  {
    id: 'ch5-easel',
    wpIdx: 6,
    zoneShortAr: 'قاعة الطفولة ومرسم جدار اللوفر',
    badgeAr: '📖 الفصل 5 من 8 • الدليل الثاني: الجذور والمرسم الحي (القاعة الكبرى)',
    linkSummaryAr: 'يرتبط بالفصل 4: داخل اللوفر تربط لوحة الطفولة والمرسم الحي بين رحلة الشانزليزيه وموهبة يمنى منذ صغرها.',
    promptAr: 'داخل القاعة الكبرى بين «لوحة شغف الطفولة» والمرسم الذهبي الـ 3D.. أي توقيع تتركينه على جدار اللوفر',
    subAr: 'الدليل الثاني يكشف أن حلم يمنى بدأ منذ أول قلم ألوان أمسكت به، قبل سنوات طويلة من الثانوية.',
    choices: [
      { id: 'c5-art', path: 'artist', icon: '🖼️', titleAr: 'رسم زخرفة جريئة باسم الفنانة يمنى', descAr: 'أترك بصمة لونية تليق بفنانة لا تتخلى عن ريشتها أبداً.', tagAr: '✦ يعزز مسار الفنانة الأسطورية' },
      { id: 'c5-conq', path: 'conqueror', icon: '⚡', titleAr: 'كتابة عبارة: خطوة كل يوم نحو القمة', descAr: 'أوثّق على جدار المتحف أن الاستمرار الهادئ يهزم أي توتر.', tagAr: '✦ يعزز مسار ألف وسيلة للقمة' },
      { id: 'c5-fam', path: 'family', icon: '🤍', titleAr: 'إهداء اللوحة لكل فرد في عائلتي', descAr: 'أكتب أسماء أهلي في زاوية اللوحة لأنهم أول من شجّع موهبتي.', tagAr: '✦ يعزز مسار دفء العائلة الأبدي' },
    ],
  },
  {
    id: 'ch6-thanaweya',
    wpIdx: 8,
    zoneShortAr: 'لوحة تالتة ثانوي وحلم الفنون الجميلة',
    badgeAr: '📖 الفصل 6 من 8 • نقطة التحول: تالتة ثانوي والفنون الجميلة (اللوفر)',
    linkSummaryAr: 'يرتبط بالفصل 5: لحظة المواجهة الأصدق في القصة بين ضغط تالتة ثانوي وبريق حلم كلية الفنون الجميلة.',
    promptAr: 'تقفين الآن بين لوحة «تالتة ثانوي» ولوحة «كلية الفنون الجميلة».. ما الحقيقة التي تعلنينها في قلب المتحف',
    subAr: 'قراركِ هنا هو محور القصة بأكملها، وسيظهر صداه في ختام اللوفر وتحت القبة الملكية.',
    choices: [
      { id: 'c6-art', path: 'artist', icon: '🎨', titleAr: 'موهبتي أكبر من أي ورقة امتحان', descAr: 'الفن هو هويتي الحقيقية، وكلية الفنون الجميلة هي الأفق الذي أعمل له بحب.', tagAr: '✦ يعزز مسار الفنانة الأسطورية' },
      { id: 'c6-conq', path: 'conqueror', icon: '📜', titleAr: 'ثانوية عامة وسيلة من ضمن 1000 وسيلة', descAr: 'لا طريق واحد للنجاح؛ أمامي ألف باب وفرصة لأحقق هدفي بثقة وفرح.', tagAr: '✦ يعزز مسار ألف وسيلة للقمة' },
      { id: 'c6-fam', path: 'family', icon: '🕊️', titleAr: 'حب عائلتي يحميني من كل قلق', descAr: 'كلما شعرتُ بضغط سأتذكر أن قيمتي في قلوب أهلي لا تتغير أبداً.', tagAr: '✦ يعزز مسار دفء العائلة الأبدي' },
    ],
  },
  {
    id: 'ch7-vault',
    wpIdx: 10,
    zoneShortAr: 'صندوق العائلة السحابي والرسالة الأهم',
    badgeAr: '📖 الفصل 7 من 8 • الدليل الثالث: سر اللوحة الضائعة (صندوق العائلة)',
    linkSummaryAr: 'يرتبط بالفصل 6: تكتمل الأدلة الثلاثة أمام صندوق العائلة السحابي وتنكشف الحقيقة: اللوحة الضائعة هي قصة يمنى نفسها.',
    promptAr: 'انكشف السر أخيراً: «لوحة العام الـ 19» ليست لوحة معلّقة، بل هي حكايتكِ أنتِ مع عائلتكِ.. ماذا تضعين داخل الصندوق',
    subAr: 'أمامكِ صندوق العائلة السحابي والرسالة الأهم، ولم يبقَ سوى خطوة واحدة نحو القبة الملكية وتورتة الـ 19.',
    choices: [
      { id: 'c7-art', path: 'artist', icon: '🌟', titleAr: 'وعد بأول معرض فني حقيقي قريباً', descAr: 'أغلق الصندوق على وعد أن أدعو الجميع قريباً لأول معرض يحمل توقيعي.', tagAr: '✦ يمهّد لنهاية الفنانة الأسطورية' },
      { id: 'c7-conq', path: 'conqueror', icon: '🏆', titleAr: 'تذكرة ثقة ليوم إعلان النتيجة', descAr: 'أضع رسالة لنفسي المستقبلية: فخورة بكِ كيفما كانت النتيجة لأنكِ اجتهدتِ بصدق.', tagAr: '✦ يمهّد لنهاية البطلة الواثقة' },
      { id: 'c7-fam', path: 'family', icon: '💌', titleAr: 'رسالة شكر دافئة لكل الـ 7 أفراد', descAr: 'أشكر عصام وهبة ويوسف وإسلام وسلوى ومحمد وندى على هذه الهدية التي لا تُنسى.', tagAr: '✦ يمهّد لنهاية دفء العائلة الأبدي' },
    ],
  },
  {
    id: 'ch8-rotunda',
    wpIdx: 11,
    zoneShortAr: 'القبة الملكية وتورتة العام الـ 19',
    badgeAr: '📖 الفصل 8 من 8 • الخاتمة الحاسمة (القبة الملكية وتورتة الـ 19)',
    linkSummaryAr: 'الذروة النهائية: تتجمع كل قراراتكِ من الشانزليزيه حتى اللوفر أمام تورتة الـ 19 والورقة الذهبية لإطلاق الفيلم الختامي والنهاية.',
    promptAr: 'تحت القبة الملكية أمام تورتة الـ 19 والورقة الذهبية وبرطمان الطمأنينة.. بأي عهد تختمين حكاية رحلتكِ',
    subAr: 'اختياركِ الحاسم الآن سيجمع كل خيوط الفصول الثمانية ويطلق العرض الختامي السينمائي والدرونز فوق نافورات اللوفر.',
    choices: [
      { id: 'c8-art', path: 'artist', icon: '👑', titleAr: 'عهد انطلاقة الفنانة يمنى للعالم', descAr: 'أختار أن يكون عامي التاسع عشر هو عام الإبداع والطريق المضيء نحو الفنون الجميلة.', tagAr: '✦ يفتح نهاية الفنانة الأسطورية' },
      { id: 'c8-conq', path: 'conqueror', icon: '🚀', titleAr: 'عهد البطلة الواثقة بألف وسيلة', descAr: 'أختار أن أعبر سنتي بسلام وثقة وأثبت أن الثانوية هي البداية الجميلة لا النهاية.', tagAr: '✦ يفتح نهاية البطلة الواثقة' },
      { id: 'c8-fam', path: 'family', icon: '🏛️', titleAr: 'عهد لمة العائلة ونجمة اللوفر', descAr: 'أختار أن تبقى فرحتنا معاً ودعواتنا لبعض هي أعظم لوحة نرسمها في كل عام.', tagAr: '✦ يفتح نهاية دفء العائلة الأبدي' },
    ],
  },
];

const STORY_ENDINGS = {
  artist: {
    id: 'artist',
    shortAr: '🎨 الفنانة الأسطورية',
    badgeAr: '🏆 النهاية الأولى • مسار الإبداع والفنون الجميلة',
    titleAr: 'نهاية الفنانة الأسطورية — وسام أتيليه اللوفر',
    subtitleAr: 'جمعت يمنى كل الأدلة بعين الفن والجمال، فأضاءت الدرونز سماء باريس بلوحة الألوان واسمها المتلألئ فوق نافورات اللوفر.',
    epilogueAr: '«الفنانة الحقيقية لا تنتظر إذناً من أي اختبار لتبدع. عامكِ الـ 19 يا يمنى هو اللوحة الأجمل، وكلية الفنون الجميلة تنتظر بصمتكِ الذهبية.»',
    palette: ['#2e1f14', '#181124', '#0b0812'],
    accent: '#f5c76b',
  },
  conqueror: {
    id: 'conqueror',
    shortAr: '🚀 البطلة الواثقة',
    badgeAr: '🏆 النهاية الثانية • مسار ألف وسيلة للقمة',
    titleAr: 'نهاية البطلة الواثقة — ألف وسيلة لتحقيق الهدف',
    subtitleAr: 'اختارت يمنى الثبات والهدوء في كل محطات باريس، فانطلقت الصواريخ وتشكّل رقم 19 الذهبي فوق نافورات اللوفر تحية لقوتها.',
    epilogueAr: '«ثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف. أنتِ أقوى من أي قلق، وبإصراركِ الهادئ ستصلين إلى كل ما تحلمين به.»',
    palette: ['#102521', '#0e1828', '#070b14'],
    accent: '#8ee8c2',
  },
  family: {
    id: 'family',
    shortAr: '💛 دفء العائلة الأبدي',
    badgeAr: '🏆 النهاية الثالثة • مسار المحبة والامتنان',
    titleAr: 'نهاية دفء العائلة الأبدي — نجمة وهرم اللوفر الملكي',
    subtitleAr: 'حملت يمنى محبة عائلتها في كل فصل من القصة، فحلّقت الفوانيس المضاعفة وتشكّلت نجمة وهرم اللوفر المضيئة بالدرونز في سماء باريس.',
    epilogueAr: '«مهما كبرتِ وعلت أحلامكِ، سيظل بيتكِ وعائلتكِ هم المرسى الأدفأ دائماً. كل عامٍ وأنتِ فرحة عصام وهبة ويوسف وإسلام وسلوى ومحمد وندى.»',
    palette: ['#2c131d', '#190e1c', '#0b0710'],
    accent: '#ffd88a',
  },
};

const COMFORT_JAR_NOTES = {
  stress: [
    'خدي نفس عميق بهدوء.. ربنا شايف تعبكِ ومجهودكِ ومش هيضيع منكِ ولا دقيقة صدقيني.',
    'الضغط اللي بتحسيه دلوقتي معناه إنكِ إنسانة مسؤولة ومهتمة، بس افتكري إن صحتكِ وهدوءكِ أهم من أي ورقة امتحان.',
    'ثانوية عامة ما هي إلا محطة واحدة من ضمن 1000 طريق للنجاح. متخليش القلق ينسّيكِ قد إيه أنتِ شاطرة ومميزة.',
    'مش مطلوب منكِ الكمال كل يوم، مطلوب بس تعملي اللي تقدري عليه بحب وتسيبي الباقي على ربنا.',
    'كل اللي حوليكِ بيحبوكِ لذاتكِ يا يمنى قبل أي نتيجة أو مجموع. اطمئني وابتسمي.',
  ],
  tired: [
    'لو تعبتي دلوقتي اقفلي الكتاب 15 دقيقة، اشربي حاجة دافية وريّحي عينيكِ.. الاستراحة جزء من الشطارة.',
    'حتى أعظم فنانين اللوفر كانوا بياخدوا راحة عشان يشوفوا اللوحة بوضوح أكبر. ارتاحي شوية وارجعي أقوى.',
    'تعب النهارده بيتحول بكرة لقصة فخر هتحكيها وأنتِ بتضحكي في كلية الفنون الجميلة إن شاء الله.',
    'خطوة صغيرة النهارده أفضل ألف مرة من التوقف أو جلد الذات. أنتِ ماشية صح جداً.',
    'عائلتكِ كلها فخورة بيكي في لحظات التعب قبل لحظات الإنجاز.. ربنا يقوّيكِ ويهوّن عليكِ كل صعب.',
  ],
  exam: [
    'سمّي الله وابدئي بأسهل سؤال.. ثقتكِ في نفسكِ نص الإجابة، ومخكِ فاكر أكتر بكتير مما تتخيلي.',
    'أي سؤال يقف قدامكِ سيبيه دقيقة وارجعيله بهدوء، الفكرة بتظهر دايماً لما القلب يهدى.',
    'أنتِ عملتي اللي عليكِ وذاكرتي، ادخلي الامتحان بقلب مطمئن وكأنكِ بتحكي قصة فاهماها كويس.',
    'افتكري دايماً: الثانوية ليست آخر الطريق بل هي البداية. ادخلي بابتسامة واثقة.',
    'دعوات بابا وماما وإخوتكِ كلها معاكي جوه اللجنة.. ربنا يفتح عليكِ فتوح العارفين.',
  ],
  joy: [
    'كل عامٍ وأنتِ أجمل فنانة في الدنيا يا يمنى. عامكِ الـ 19 مكتوب فيه فرحة كبيرة مستنياكي.',
    'موهبتكِ في الرسم ونظرتكِ للتفاصيل هبة جميلة جداً، حافظي عليها لأنها هتخلي مستقبلكِ مبهج ومختلف.',
    'تخيّلي نفسكِ السنة الجاية ماسكة أدوات الرسم في كلية الفنون الجميلة وبتفتكري الأيام دي بابتسامة.',
    'أنتِ نور البيت وبهجته، ووجودكِ في حياة كل واحد فينا نعمة بنشكر ربنا عليها كل يوم.',
    'افرحي بنفسكِ اليوم واحتفلي بكل خطوة وصلتيلها لحد دلوقتي.. اللي جاي أجمل بكتير.',
  ],
};

const FAMILY_LOVE_LOCKS = [
  { id: 'essam', nameAr: 'عصام', roleAr: 'والد يمنى' },
  { id: 'heba', nameAr: 'هبة', roleAr: 'والدة يمنى' },
  { id: 'yomna', nameAr: 'يمنى', roleAr: 'وعد يمنى لنفسها' },
  { id: 'youssef', nameAr: 'يوسف', roleAr: 'أخو يمنى' },
  { id: 'islam', nameAr: 'إسلام', roleAr: 'أخو يمنى' },
  { id: 'salwa', nameAr: 'سلوى', roleAr: 'من العائلة' },
  { id: 'mohamed', nameAr: 'محمد', roleAr: 'مصمم الرحلة' },
  { id: 'nada', nameAr: 'ندى', roleAr: 'من العائلة' },
];

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function createRoleCrestSvg(type) {
  const svg = svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  if (type === 'palette') {
    svg.append(svgEl('path', { d: 'M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4.5A4.5 4.5 0 0 0 12 3Z' }), svgEl('circle', { cx: 7.5, cy: 10.5, r: 1 }), svgEl('circle', { cx: 10.5, cy: 7.5, r: 1 }), svgEl('circle', { cx: 15, cy: 8.5, r: 1 }));
  } else if (type === 'pillar') {
    svg.append(svgEl('path', { d: 'M4 20h16M6 20V9M18 20V9M10 20V9M14 20V9' }), svgEl('path', { d: 'M3 9l9-5 9 5H3Z' }));
  } else if (type === 'blossom') {
    svg.append(svgEl('path', { d: 'M12 20c-4.5-3.2-7-6.3-7-9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7 3.4c0 3.3-2.5 6.4-7 9.6Z' }), svgEl('path', { d: 'M12 3v2M5 5l1.5 1.5M19 5l-1.5 1.5' }));
  } else if (type === 'shield') {
    svg.append(svgEl('path', { d: 'M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3Z' }), svgEl('path', { d: 'M12 8.5l1.1 2.4 2.6.3-2 1.8.5 2.5-2.2-1.3-2.2 1.3.5-2.5-2-1.8 2.6-.3L12 8.5Z' }));
  } else if (type === 'compass') {
    svg.append(svgEl('circle', { cx: 12, cy: 12, r: 8.5 }), svgEl('polygon', { points: '15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2' }));
  } else if (type === 'laurel') {
    svg.append(svgEl('path', { d: 'M7 19c-2.5-3-3-7.5-1-12 2.5 1 4.5 3.5 5 6.5' }), svgEl('path', { d: 'M17 19c2.5-3 3-7.5 1-12-2.5 1-4.5 3.5-5 6.5' }), svgEl('path', { d: 'M12 5v15' }));
  } else if (type === 'butterfly') {
    svg.append(svgEl('path', { d: 'M12 12c-2-4-6.5-6-7.5-3.2C3.7 11 6.5 13 9 13c-2.2.8-3.8 2.8-2.5 4.8 1.4 2 4.5.2 5.5-2.8Z' }), svgEl('path', { d: 'M12 12c2-4 6.5-6 7.5-3.2.8 2.2-2 4.2-4.5 4.2 2.2.8 3.8 2.8 2.5 4.8-1.4 2-4.5.2-5.5-2.8Z' }), svgEl('path', { d: 'M12 7v11' }));
  } else {
    svg.append(svgEl('path', { d: 'M12 3l6 8-6 10-6-10 6-8Z' }), svgEl('circle', { cx: 12, cy: 11.5, r: 1.5 }), svgEl('path', { d: 'M12 13v8' }));
  }
  return svg;
}

function sanitizeText(raw, maxLen = 220) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F<>`]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function encodeGiftToken(senderId, message) {
  if (!ALLOWED_SENDERS.has(senderId)) return '';
  const cleanMsg = sanitizeText(message, 220);
  if (!cleanMsg) return '';
  const bytes = new TextEncoder().encode(JSON.stringify({ f: senderId, m: cleanMsg, t: Date.now() }));
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeGiftToken(token) {
  try {
    if (typeof token !== 'string' || token.length < 8 || token.length > 1400 || !/^[A-Za-z0-9_-]+$/.test(token)) return null;
    let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !ALLOWED_SENDERS.has(parsed.f)) return null;
    const msg = sanitizeText(parsed.m, 220);
    return msg ? { senderId: parsed.f, message: msg } : null;
  } catch { return null; }
}

/* ==================== AUDIO ENGINE ==================== */
class LouvreAudio {
  constructor() {
    this.ctx = null; this.gain = null; this.playing = false; this.timer = null; this.step = 0; this.voiceEnabled = false;
    this.ambienceEnabled = true;
    this.spatialReady = false;
    this.waterfallGain = null;
    this.bmwOsc = null;
    this.bmwGain = null;
    this.notes = [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63];
  }
  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx(); this.gain = this.ctx.createGain(); this.gain.gain.value = 0.085; this.gain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.spatialReady) this.initSpatialNodes();
  }
  initSpatialNodes() {
    if (!this.ctx || !this.gain || this.spatialReady) return;
    try {
      this.spatialReady = true;
      // 1. Procedural Soft Rushing Waterfall Ambience (looped filtered pink-like noise, zero external audio download!)
      const len = Math.floor(this.ctx.sampleRate * 2.0);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.95 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.02) * 0.55;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 640; bp.Q.value = 0.55;
      this.waterfallGain = this.ctx.createGain();
      this.waterfallGain.gain.value = 0.0001;
      src.connect(bp); bp.connect(this.waterfallGain); this.waterfallGain.connect(this.gain);
      src.start();

      // 2. Responsive Warm BMW Sport Engine Purr (lowpass-filtered sawtooth scaling smoothly with km/h!)
      this.bmwOsc = this.ctx.createOscillator();
      this.bmwOsc.type = 'sawtooth';
      this.bmwOsc.frequency.value = 56;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 185; lp.Q.value = 1.4;
      this.bmwGain = this.ctx.createGain();
      this.bmwGain.gain.value = 0.0001;
      this.bmwOsc.connect(lp); lp.connect(this.bmwGain); this.bmwGain.connect(this.gain);
      this.bmwOsc.start();
    } catch { this.spatialReady = false; }
  }
  setSpatialAudio(waterfallDist, drivingBmw, bmwKmh, isPaused = false) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.spatialReady) return;
    const now = this.ctx.currentTime;
    const muted = !this.ambienceEnabled || isPaused;
    if (this.waterfallGain) {
      const prox = muted ? 0 : Math.max(0, 1 - waterfallDist / 34);
      const targetW = Math.max(0.0001, prox * prox * 0.32);
      this.waterfallGain.gain.setTargetAtTime(targetW, now, 0.25);
    }
    if (this.bmwGain && this.bmwOsc) {
      if (muted || !drivingBmw) {
        this.bmwGain.gain.setTargetAtTime(0.0001, now, 0.16);
      } else {
        const spdNorm = Math.min(1, bmwKmh / 145);
        this.bmwOsc.frequency.setTargetAtTime(56 + spdNorm * 88, now, 0.12);
        this.bmwGain.gain.setTargetAtTime(0.08 + spdNorm * 0.12, now, 0.14);
      }
    }
  }
  toggleAmbience() {
    this.ambienceEnabled = !this.ambienceEnabled;
    if (this.ambienceEnabled) {
      try { this.ensure(); } catch { /* ignore */ }
    } else if (this.ctx && this.spatialReady) {
      const now = this.ctx.currentTime;
      if (this.waterfallGain) this.waterfallGain.gain.setTargetAtTime(0.0001, now, 0.1);
      if (this.bmwGain) this.bmwGain.gain.setTargetAtTime(0.0001, now, 0.1);
    }
    return this.ambienceEnabled;
  }
  choiceOpen() {
    try {
      this.ensure();
      [220, 277.18, 329.63, 440].forEach((f, i) => setTimeout(() => this.tone(f, 2.4, 0.14, 'sine'), i * 65));
    } catch { /* ignore */ }
  }
  choiceConfirm() {
    try {
      this.ensure();
      [392.0, 493.88, 587.33, 783.99].forEach((f, i) => setTimeout(() => this.tone(f, 1.8, 0.2, 'triangle'), i * 65));
    } catch { /* ignore */ }
  }
  grandHallChord() {
    if (!this.ambienceEnabled) return;
    try {
      this.ensure();
      [261.63, 329.63, 392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        setTimeout(() => this.tone(f, 3.2, 0.14, i % 2 === 0 ? 'sine' : 'triangle'), i * 145);
      });
    } catch { /* ignore */ }
  }
  uvRevealShimmer() {
    if (!this.ambienceEnabled) return;
    try {
      this.ensure();
      [880.0, 1174.66, 1318.51, 1760.0].forEach((f, i) => {
        setTimeout(() => this.tone(f, 2.0, 0.11, 'sine'), i * 85);
      });
    } catch { /* ignore */ }
  }
  finaleSwell() {
    if (!this.ambienceEnabled) return;
    try {
      this.ensure();
      if (!this.ctx || !this.gain) return;
      const now = this.ctx.currentTime;
      const chord = [130.81, 196.0, 261.63, 329.63, 392.0, 493.88];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i < 2 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(i < 2 ? 0.12 : 0.085, now + 1.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 7.2);
        osc.connect(g);
        g.connect(this.gain);
        osc.start(now);
        osc.stop(now + 7.3);
      });
    } catch { /* ignore */ }
  }
  tone(freq, dur = 2.2, vol = 0.24, type = 'sine') {
    if (!this.ctx || !this.gain) return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(this.gain); osc.start(now); osc.stop(now + dur + 0.04);
  }
  footstep(surface = 'stone') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(surface === 'wood' ? 135 : 195, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.065);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.065, now + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(g); g.connect(this.gain); osc.start(now); osc.stop(now + 0.08);
  }
  toggleMusic() {
    if (this.playing) { this.playing = false; clearInterval(this.timer); return false; }
    try {
      this.ensure(); this.playing = true;
      const tick = () => { if (!this.playing) return; this.tone(this.notes[this.step % this.notes.length], 2.6, 0.22); this.step++; };
      tick(); this.timer = window.setInterval(tick, 1450);
      return true;
    } catch { return false; }
  }
  speakAr(text) {
    if (!this.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[^\u0600-\u06FF0-9a-zA-Z\s.,،؟]/g, ' '));
      u.lang = 'ar-EG'; u.rate = 0.96;
      window.speechSynthesis.speak(u);
    } catch { /* ignore */ }
  }
  chime() { try { this.ensure(); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.tone(f, 2.0, 0.22), i * 85)); } catch { /* ignore */ } }
  sparkleChime() { try { this.ensure(); [659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, i) => setTimeout(() => this.tone(f, 1.8, 0.18, 'triangle'), i * 75)); } catch { /* ignore */ } }
  coinSplash() { try { this.ensure(); [987.77, 1318.5, 1567.98].forEach((f, i) => setTimeout(() => this.tone(f, 1.4, 0.2, 'triangle'), i * 70)); } catch { /* ignore */ } }
  carHorn() {
    try {
      this.ensure();
      this.tone(415, 0.28, 0.2, 'sawtooth');
      this.tone(523, 0.28, 0.18, 'sawtooth');
    } catch { /* ignore */ }
  }
  trainHorn() {
    try {
      this.ensure();
      this.tone(311.13, 0.65, 0.2, 'triangle');
      this.tone(392.0, 0.68, 0.18, 'triangle');
      setTimeout(() => {
        this.tone(311.13, 0.42, 0.17, 'triangle');
        this.tone(392.0, 0.45, 0.15, 'triangle');
      }, 280);
    } catch { /* ignore */ }
  }
  trainClack() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      this.tone(118, 0.06, 0.09, 'triangle');
      setTimeout(() => this.tone(92, 0.07, 0.08, 'triangle'), 95);
    } catch { /* ignore */ }
  }
  rocketBoom() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      this.tone(96, 0.34, 0.14, 'triangle');
      setTimeout(() => this.tone(784, 0.36, 0.07, 'sine'), 45);
      setTimeout(() => this.tone(1175, 0.32, 0.05, 'sine'), 100);
    } catch { /* ignore */ }
  }
  pinTap(step = 0) {
    try {
      this.ensure();
      const notes = [523.25, 587.33, 659.25, 783.99];
      this.tone(notes[step % notes.length], 0.24, 0.18, 'sine');
    } catch { /* ignore */ }
  }
  pinError() {
    try {
      this.ensure();
      this.tone(220, 0.22, 0.18, 'triangle');
      setTimeout(() => this.tone(174.61, 0.34, 0.2, 'triangle'), 120);
    } catch { /* ignore */ }
  }
  pinUnlock(isHonoree = false) {
    try {
      this.ensure();
      const seq = isHonoree ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98] : [523.25, 659.25, 783.99, 1046.5];
      seq.forEach((f, i) => setTimeout(() => this.tone(f, 1.4, 0.22, 'sine'), i * 75));
    } catch { /* ignore */ }
  }
  meow() {
    try {
      this.ensure();
      const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(620, now); osc.frequency.exponentialRampToValueAtTime(910, now + 0.14); osc.frequency.exponentialRampToValueAtTime(520, now + 0.42);
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.14, now + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      osc.connect(g); g.connect(this.gain); osc.start(now); osc.stop(now + 0.46);
    } catch { /* ignore */ }
  }
}

class SharedFamilyVault {
  constructor() {
    this.messages = {};
    try {
      const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        for (const id of ALLOWED_SENDERS) if (parsed?.[id]?.message) this.messages[id] = { message: sanitizeText(parsed[id].message, 220), custom: true };
      }
    } catch { /* ignore */ }
  }
  save(id, msg) {
    if (!ALLOWED_SENDERS.has(id)) return;
    const clean = sanitizeText(msg, 220);
    if (!clean) return;
    this.messages[id] = { message: clean, timestamp: Date.now(), custom: true };
    try { window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(this.messages)); } catch { /* ignore */ }
  }
  remove(id) {
    if (!this.messages[id]) return;
    delete this.messages[id];
    try { window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(this.messages)); } catch { /* ignore */ }
  }
  getEntry(role) {
    if (this.messages[role.id]) return { message: this.messages[role.id].message, isCustom: true };
    return { message: '', isCustom: false };
  }
}

function downloadCertificatePng() {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 840;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(600, 300, 60, 600, 420, 760);
  g.addColorStop(0, '#2a1e14'); g.addColorStop(0.65, '#150f0a'); g.addColorStop(1, '#0b0806');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 840);
  ctx.strokeStyle = '#e8c268'; ctx.lineWidth = 4; ctx.strokeRect(30, 30, 1140, 780);
  ctx.textAlign = 'center';
  ctx.direction = 'ltr'; ctx.fillStyle = '#d6ab52'; ctx.font = '600 18px Cinzel, serif';
  ctx.fillText('HEY  •  MUSÉE DU LOUVRE PARIS EDITION  •  5 DECEMBER', 600, 108);
  ctx.direction = 'rtl'; ctx.fillStyle = '#fbf0cf'; ctx.font = '700 50px Amiri, serif';
  ctx.fillText('شهادة فخر ووسام العام التاسع عشر', 600, 192);
  ctx.fillStyle = '#e8c268'; ctx.font = '700 62px Amiri, serif';
  ctx.fillText(`الفنانة ${SITE_CONFIG.artistName}`, 600, 288);
  ctx.fillStyle = '#f8f1e4'; ctx.font = '500 26px Cairo, sans-serif';
  ctx.fillText('ثانوية عامة لم تكن نهاية الرحلة خالص، ولكن هي البداية', 600, 392);
  ctx.fillText('والهدف هو اللي بنشتغل عليه كل يوم وإحنا فرحانين', 600, 444);
  ctx.fillStyle = '#d6ab52'; ctx.font = '600 20px Cairo, sans-serif';
  ctx.fillText('مُهداة وموقّعة بكل فخر ومحبة من عائلتكِ:', 600, 616);
  ctx.fillStyle = '#fbf0cf'; ctx.font = '700 32px Amiri, serif';
  ctx.fillText(SITE_CONFIG.familySignOffAr, 600, 672);
  ctx.direction = 'ltr'; ctx.fillStyle = 'rgba(238,210,138,0.68)'; ctx.font = '500 14px Cinzel, serif';
  ctx.fillText('DESIGNED & DEVELOPED BY ENG / MOHAMED TAREK  •  HEY EDITION', 600, 756);
  const a = document.createElement('a');
  a.download = 'Yomna-Louvre-19th-Certificate-HEY.png'; a.href = c.toDataURL('image/png'); a.click();
}

function downloadEndingCertificatePng(ending) {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 840;
  const ctx = c.getContext('2d');
  const pal = ending.palette || ['#2a1e14', '#150f0a', '#0b0806'];
  const accent = ending.accent || '#e8c268';
  const g = ctx.createRadialGradient(600, 260, 60, 600, 420, 780);
  g.addColorStop(0, pal[0]); g.addColorStop(0.6, pal[1]); g.addColorStop(1, pal[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 840);
  ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.strokeRect(30, 30, 1140, 780);
  ctx.strokeStyle = 'rgba(255,244,210,0.28)'; ctx.lineWidth = 1.5; ctx.strokeRect(46, 46, 1108, 748);
  ctx.textAlign = 'center';
  ctx.direction = 'ltr'; ctx.fillStyle = accent; ctx.font = '600 18px Cinzel, serif';
  ctx.fillText('HEY  •  INTERACTIVE PARIS & LOUVRE STORY ENDING  •  5 DECEMBER 2026', 600, 108);
  ctx.direction = 'rtl'; ctx.fillStyle = '#fbf0cf'; ctx.font = '700 44px Amiri, serif';
  ctx.fillText(ending.titleAr, 600, 192);
  ctx.fillStyle = accent; ctx.font = '700 58px Amiri, serif';
  ctx.fillText(`الفنانة ${SITE_CONFIG.artistName} — العام التاسع عشر`, 600, 286);
  ctx.fillStyle = '#f8f1e4'; ctx.font = '500 24px Cairo, sans-serif';
  const words = ending.epilogueAr.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).length > 52) { lines.push(cur.trim()); cur = w; }
    else cur += ' ' + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 600, 384 + i * 48));
  ctx.fillStyle = accent; ctx.font = '600 20px Cairo, sans-serif';
  ctx.fillText('مُهداة وموقّعة بكل فخر ومحبة من عائلتكِ:', 600, 616);
  ctx.fillStyle = '#fbf0cf'; ctx.font = '700 30px Amiri, serif';
  ctx.fillText(SITE_CONFIG.familySignOffAr, 600, 672);
  ctx.direction = 'ltr'; ctx.fillStyle = 'rgba(238,210,138,0.68)'; ctx.font = '500 14px Cinzel, serif';
  ctx.fillText('DESIGNED & DEVELOPED BY ENG / MOHAMED TAREK  •  HEY EDITION', 600, 756);
  const a = document.createElement('a');
  a.download = `Yomna-Ending-${ending.id}-HEY.png`; a.href = c.toDataURL('image/png'); a.click();
}

/* ==================== MAIN BOOTSTRAP ==================== */
function bootstrap() {
  const audio = new LouvreAudio();
  const vaultStore = new SharedFamilyVault();
  const cloudVault = new FamilyCloudVault();
  const roles = SITE_CONFIG.reception.roles;
  const familyRoles = roles.filter((r) => !r.isHonoree);
  let activeRole = roles[0];
  let shownWelcomeOnce = false;
  let storyEnteredOnce = false;
  const bridgeBus = new Map();
  const emitBridge = (ev, payload) => {
    const set = bridgeBus.get(ev);
    if (set) set.forEach((fn) => { try { fn(payload); } catch { /* ignore */ } });
  };
  let storyDirector = null;
  let wishIdx = 0;
  let currentSlideIdx = 0;
  let filterIdx = 0;
  const discovered = new Set();
  const foundSeals = new Set();

  const preloader = document.getElementById('preloader');
  const dismissPreloader = () => { if (preloader) preloader.classList.add('done'); };
  window.setTimeout(dismissPreloader, 2800);

  // Check incoming ?gift= URL token
  try {
    const params = new URLSearchParams(window.location.search);
    const gift = decodeGiftToken(params.get('gift') || '');
    if (gift) {
      vaultStore.save(gift.senderId, gift.message);
      const senderRole = roles.find((r) => r.id === gift.senderId);
      const banner = document.getElementById('incoming-gift-banner');
      document.getElementById('incoming-gift-text').textContent = `وصلت رسالة تهنئة جديدة ليمنى من ${senderRole ? senderRole.displayFullAr : 'العائلة'} — محفوظة الآن داخل صندوق متحف اللوفر.`;
      banner.classList.add('visible'); banner.setAttribute('aria-hidden', 'false');
    }
  } catch { /* ignore */ }

  const canvasEl = document.getElementById('louvre-canvas');
  const questLabel = document.getElementById('quest-label');
  const discoveryCounter = document.getElementById('discovery-counter');
  const sealsCounter = document.getElementById('seals-counter');
  const mapProgressSummary = document.getElementById('map-progress-summary');
  const mapSealsStrip = document.getElementById('map-seals-strip');
  const catGuideCard = document.getElementById('cat-guide-card');
  const catReopenBtn = document.getElementById('cat-reopen-btn');
  const guideAvatarImg = document.getElementById('guide-avatar-img');
  const guideCardName = document.getElementById('guide-card-name');
  const guideStopBadge = document.getElementById('guide-stop-badge');
  const catGuideText = document.getElementById('cat-guide-text');
  const guideFunfact = document.getElementById('guide-funfact');
  const tourMainBtn = document.getElementById('tour-main-btn');
  const tourSlideBtn = document.getElementById('tour-slide-btn');
  const tourExploreBtn = document.getElementById('tour-explore-btn');
  const tourSpeedBtn = document.getElementById('tour-speed-btn');
  const proximityBtn = document.getElementById('proximity-prompt');
  const proximityText = document.getElementById('proximity-text');
  const visitorBtn = document.getElementById('gt-visitor-btn');
  const timeBtn = document.getElementById('gt-time-btn');
  const zoomTopBtn = document.getElementById('gt-zoom-btn');
  const zoomTrayBtn = document.getElementById('gt-zoom-tray-btn');
  const uvTopBtn = document.getElementById('gt-uv-btn');
  const uvTrayBtn = document.getElementById('gt-uv-tray-btn');
  const toolsTray = document.getElementById('pro-tools-tray');
  const toastEl = document.getElementById('louvre-toast');
  const minimapTelemetry = document.getElementById('minimap-telemetry');

  let activeInteractId = null, toastTimer = 0;
  const showToast = (msg, dur = 5000) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show'); toastEl.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toastEl.classList.remove('show'); toastEl.setAttribute('aria-hidden', 'true'); }, dur);
  };

  const isAnasActive = () => activeRole.id === 'youssef';

  const getSlidesForWaypoint = (wp) => (isAnasActive() ? wp.anasSlides : wp.bobsSlides) || [];

  const renderTourStoryCard = (idx, phaseOverride) => {
    const wp = STORY_WAYPOINTS[idx] || STORY_WAYPOINTS[0];
    const phase = phaseOverride || world.guidePhase;
    const slides = getSlidesForWaypoint(wp);
    if (currentSlideIdx >= slides.length) currentSlideIdx = 0;

    const anas = isAnasActive();
    catGuideCard.classList.toggle('anas-mode', anas);
    catGuideCard.classList.toggle('explaining', phase === 'explaining');
    guideAvatarImg.src = anas ? './assets/guides/anas-habib.jpg' : './assets/guides/bobs-cat.jpg';
    guideAvatarImg.alt = anas ? 'أنس حبيب' : 'القطة بوبس';
    guideCardName.textContent = anas ? '🧭 أنس حبيب — المرشد السياحي' : '🐾 القطة بوبس — مرشدة الجولة';
    catReopenBtn.textContent = anas ? '🧭 أنس حبيب' : '🐾 القطة بوبس';

    document.querySelectorAll('.bobs-only').forEach((n) => n.classList.toggle('panel-hidden', anas));
    document.querySelectorAll('.anas-only').forEach((n) => n.classList.toggle('panel-hidden', !anas));

    const prefix = phase === 'walking' ? 'جاري المسير نحو' : phase === 'explaining' ? 'توقّف للشرح' : 'المحطة';
    guideStopBadge.textContent = `${prefix} ${idx + 1} / ${STORY_WAYPOINTS.length} • ${wp.zoneAr}`;
    questLabel.textContent = `${anas ? '🧭 جولة أنس حبيب' : '🐾 جولة بوبس'} • ${idx + 1} / ${STORY_WAYPOINTS.length} — ${wp.labelAr}`;

    if (phase === 'walking') {
      catGuideText.textContent = anas
        ? `تعالَ معي يا يوسف نحو «${wp.labelAr}»، وسأتوقف هناك لأشرح لك كل تفاصيل المكان.`
        : `تقدّم معي نحو «${wp.labelAr}»، وسأتوقف هناك أمامك لأشرح لك حكاية هذه المحطة.`;
      guideFunfact.textContent = '';
    } else {
      catGuideText.textContent = slides[currentSlideIdx] || '';
      guideFunfact.textContent = wp.funFactAr ? `✦ ${wp.funFactAr}` : '';
    }

    // Slide button visibility
    if (phase !== 'walking' && slides.length > 1) {
      tourSlideBtn.classList.remove('panel-hidden');
      const nextNum = ((currentSlideIdx + 1) % slides.length) + 1;
      tourSlideBtn.textContent = currentSlideIdx === 0 ? `📖 تكملة الشرح (${nextNum}/${slides.length})` : `📖 الشرح السابق (1/${slides.length})`;
    } else {
      tourSlideBtn.classList.add('panel-hidden');
    }

    // Primary Tour Button: Pause-and-Explain explicit state machine!
    tourMainBtn.classList.remove('ready-next');
    if (phase === 'walking') {
      tourMainBtn.textContent = '⏸ إيقاف مؤقت للتجول';
    } else if (phase === 'explaining') {
      if (idx < STORY_WAYPOINTS.length - 1) {
        tourMainBtn.textContent = '← أكمل الجولة للمحطة التالية';
        tourMainBtn.classList.add('ready-next');
      } else {
        tourMainBtn.textContent = '🔄 إعادة الجولة من الشانزليزيه';
      }
    } else {
      tourMainBtn.textContent = anas ? '🧭 ابدأ الجولة مع أنس حبيب' : '🐾 ابدأ الجولة مع بوبس';
    }

    // Contextual Exhibit Explore Button
    if (wp.interactId && phase !== 'walking') {
      tourExploreBtn.classList.remove('panel-hidden');
      const labels = {
        bmw: '🚗 اركب وقُد سيارة BMW',
        'train-ride': '🚆 اركب قطار اللوفر السريع',
        'house-stairs': '🏠 اصعد لشرفة منزل باريس',
        fountain: '🪙 ألقِ عملة في النافورة',
        childhood: '📜 افتح التحفة 01',
        easel: '🎨 افتح مرسم اللوفر',
        passion: '📜 افتح التحفة 02',
        thanaweya: '📜 افتح التحفة 03',
        'fine-arts': '📜 افتح التحفة 04',
        vault: '💌 افتح صندوق العائلة',
        cake: '🎂 احتفل بتورتة الـ 19',
        'cake-scroll': '📜 اقرأ الورقة بجانب التورتة',
        'love-locks': '🔐 افتح أقفال العائلة الثمانية',
        'comfort-jar': '🫙 اسحبي ورقة من برطمان الطمأنينة',
        'star-telescope': '🔭 انظري من تلسكوب النجمة يمنى',
      };
      tourExploreBtn.textContent = labels[wp.interactId] || '📜 استكشف المحطة';
      tourExploreBtn.dataset.interact = wp.interactId;
    } else {
      tourExploreBtn.classList.add('panel-hidden');
    }
  };

  const renderProgressSummaries = () => {
    const n = discovered.size, total = TRACKED_DISCOVERIES.length;
    const s = foundSeals.size, sTotal = HIDDEN_SEALS_DATA.length;
    discoveryCounter.textContent = n === total ? `🏆 الكنوز ${total}/${total}` : `الكنوز: ${n} / ${total}`;
    sealsCounter.textContent = s === sTotal ? `🏅 الأختام ${sTotal}/${sTotal}` : `الأختام: ${s} / ${sTotal}`;
    mapProgressSummary.textContent = (n === total && s === sTotal)
      ? '🏆 اكتملت رحلة باريس ومتحف اللوفر بالكامل — جميع الكنوز السبعة والأختام الذهبية الخمسة.'
      : `اكتشفت ${n} من ${total} كنوز و ${s} من ${sTotal} أختام ذهبية — اضغط على أي محطة للتنقل الفوري وبدء الشرح.`;
    if (mapSealsStrip) {
      mapSealsStrip.replaceChildren(...HIDDEN_SEALS_DATA.map((item) => {
        const isFound = foundSeals.has(item.id);
        return el('span', `seal-chip${isFound ? ' found' : ''}`, `${isFound ? '✓' : '○'} ${item.labelAr}`);
      }));
    }
  };
  renderProgressSummaries();

  const markDiscovered = (id) => {
    if (!TRACKED_DISCOVERIES.includes(id) || discovered.has(id)) return;
    discovered.add(id);
    renderProgressSummaries();
    if (discovered.size === TRACKED_DISCOVERIES.length) {
      audio.chime();
      showToast('🏆 مبروك. حصلت على «وسام مستكشف متحف اللوفر الملكي» لاكتشاف كل الكنوز السبعة. ✨', 6000);
    }
  };

  let telescopeRaf = 0;
  let stopTelescopeRender = () => {};
  let closeStoryChoiceOverlay = () => {};

  const openModal = (id) => {
    const m = document.getElementById(id);
    if (!m) return;
    closeStoryChoiceOverlay(true);
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
    world.pauseGuidedTour();
    world.stopDroneTour();
    world.stopBoulevardCabRide();
    if (world.ridingTrain) world.exitParisTrainRide(false);
  };
  const closeModal = (id) => {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
    if (id === 'telescope-modal') stopTelescopeRender();
  };
  const closeAllModals = () => {
    document.querySelectorAll('.museum-modal.open').forEach((m) => closeModal(m.id));
    if (!storyDirector || storyDirector.mode !== 'story') closeStoryChoiceOverlay(true);
  };

  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));
  document.querySelectorAll('.museum-modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); }));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllModals(); });

  // ==================== BUILD 600M PARIS & LOUVRE 3D WORLD ====================
  const preloaderLabel = document.getElementById('preloader-label');
  const bmwCockpitHud = document.getElementById('bmw-cockpit-hud');
  const bmwSpeedVal = document.getElementById('bmw-speed-val');
  const bmwGearVal = document.getElementById('bmw-gear-val');
  const bmwWheelCtrl = document.getElementById('bmw-wheel-ctrl');
  const bmwWheelSvg = document.getElementById('bmw-wheel-svg');
  const bmwGasPedal = document.getElementById('bmw-gas-pedal');
  const bmwBrakePedal = document.getElementById('bmw-brake-pedal');
  const trainRideBar = document.getElementById('train-ride-bar');
  const trainSpeedVal = document.getElementById('train-speed-val');
  let lastRocketAudioAt = 0;
  let gasPedalHeld = false;
  let brakePedalHeld = false;

  const resetBmwCockpitInputs = () => {
    gasPedalHeld = false;
    brakePedalHeld = false;
    if (bmwGasPedal) bmwGasPedal.classList.remove('pressed');
    if (bmwBrakePedal) bmwBrakePedal.classList.remove('pressed');
    if (bmwWheelSvg) bmwWheelSvg.style.transform = 'rotate(0deg)';
    if (bmwWheelCtrl) bmwWheelCtrl.setAttribute('aria-valuenow', '0');
    if (bmwGearVal) bmwGearVal.textContent = 'P';
    if (bmwSpeedVal) bmwSpeedVal.textContent = '0';
  };

  const world = new LouvreParisWorld3D(canvasEl, SITE_CONFIG, {
    deferHeavyLoad: true,
    onReady() { window.setTimeout(dismissPreloader, 260); },
    onLoadProgress(pct, labelAr) {
      if (preloaderLabel && labelAr) preloaderLabel.textContent = `${labelAr} (${pct}%)`;
    },
    onBmwDriveChange(active, stopIdx, wp) {
      document.body.classList.toggle('bmw-driving', active);
      if (bmwCockpitHud) bmwCockpitHud.setAttribute('aria-hidden', String(!active));
      const anas = isAnasActive();
      const guideAr = anas ? 'أنس حبيب' : 'القطة بوبس';
      if (active) {
        emitBridge('onEnterBMW', { active: true });
        showToast(
          `🚗 ${anas ? 'ركب أنس حبيب' : 'ركبت القطة بوبس'} بجانبك داخل سيارة BMW. تحكّم بالدريكسيون ودواستَي البنزين والفرامل (أو WASD)، واضغط «انزل من BMW» عند الوصول.`,
          5600
        );
      } else {
        emitBridge('onExitBMW', { active: false });
        resetBmwCockpitInputs();
        const targetIdx = typeof stopIdx === 'number' ? stopIdx : world.currentWaypointIdx;
        const stop = wp || STORY_WAYPOINTS[targetIdx] || STORY_WAYPOINTS[0];
        currentSlideIdx = 0;
        catGuideCard.classList.remove('folded');
        renderTourStoryCard(targetIdx, 'explaining');
        refreshMapActive(targetIdx);
        showToast(
          `🚶 نزلت مع ${guideAr} بأمان عند «${stop.labelAr}» ويمكنك الآن استكمال الجولة سيراً على الأقدام.`,
          5200
        );
      }
    },
    onTrainRideChange(active, dest, stopIdx, wp) {
      document.body.classList.toggle('train-riding', active);
      if (trainRideBar) trainRideBar.setAttribute('aria-hidden', String(!active));
      const anas = isAnasActive();
      const guideAr = anas ? 'أنس حبيب' : 'القطة بوبس';
      if (active) {
        emitBridge('onEnterTrain', { active: true, dest });
        const destAr = dest === 'louvre' ? 'ساحة الهرم الزجاجي بمتحف اللوفر مباشرة' : 'محطة الشانزليزيه وقوس النصر';
        showToast(`🚆 انطلق قطار باريس السريع على القضبان معك ومع ${guideAr} نحو ${destAr}.`, 5200);
      } else {
        emitBridge('onExitTrain', { active: false, dest });
        if (trainSpeedVal) trainSpeedVal.textContent = '0';
        const targetIdx = typeof stopIdx === 'number' ? stopIdx : world.currentWaypointIdx;
        const stop = wp || STORY_WAYPOINTS[targetIdx] || STORY_WAYPOINTS[0];
        currentSlideIdx = 0;
        catGuideCard.classList.remove('folded');
        renderTourStoryCard(targetIdx, 'explaining');
        refreshMapActive(targetIdx);
        if (dest === 'louvre') {
          audio.chime();
          showToast(`🏛️ وصلت بقطار اللوفر السريع مباشرة إلى أمام الهرم الزجاجي مع ${guideAr}. تقدّم للدخول إلى القاعات.`, 5800);
        } else {
          showToast(`🚶 نزلت من قطار باريس السريع عند «${stop.labelAr}» ومعك ${guideAr}.`, 4800);
        }
      }
    },
    onTrainClack() { audio.trainClack(); },
    onRocketBurst() {
      const now = performance.now();
      if (now - lastRocketAudioAt > 2400) {
        lastRocketAudioAt = now;
        audio.rocketBoom();
      }
    },
    onWaypointChange(idx, wp) {
      currentSlideIdx = 0;
      renderTourStoryCard(idx);
      refreshMapActive(idx);
    },
    onGuidePhaseChange(phase, idx) {
      renderTourStoryCard(idx, phase);
    },
    onTourStopArrive(idx, wp) {
      currentSlideIdx = 0;
      catGuideCard.classList.remove('folded');
      renderTourStoryCard(idx, 'explaining');
      refreshMapActive(idx);
      audio.chime();
      const firstSlide = getSlidesForWaypoint(wp)[0] || '';
      audio.speakAr(firstSlide);
      if (typeof maybeTriggerChapterAtWaypoint === 'function') maybeTriggerChapterAtWaypoint(idx);
    },
    onGrandFinaleChange(active, endingId) {
      if (typeof handleGrandFinaleState === 'function') handleGrandFinaleState(active, endingId);
    },
    onProximityChange(item) {
      activeInteractId = item?.id || null;
      if (item) {
        proximityText.textContent = item.badgeAr;
        proximityBtn.classList.add('visible'); proximityBtn.setAttribute('aria-hidden', 'false');
      } else {
        proximityBtn.classList.remove('visible'); proximityBtn.setAttribute('aria-hidden', 'true');
      }
    },
    onDroneChange(active) {
      document.body.classList.toggle('cinema-mode', active);
      document.getElementById('cinema-exit-bar').setAttribute('aria-hidden', String(!active));
    },
    onCabRideChange(active) {
      if (active) showToast('🏎️ انطلقت جولة البوليفارد السريعة بطول 500 متر نحو ساحة اللوفر. يمكنك النظر حولك بحرية.', 4500);
    },
    onZoomChange(zoomed) {
      if (zoomTopBtn) { zoomTopBtn.setAttribute('aria-pressed', String(zoomed)); zoomTopBtn.textContent = zoomed ? '🔭 تقريب 2×' : '🔭 تقريب'; }
      if (zoomTrayBtn) { zoomTrayBtn.setAttribute('aria-pressed', String(zoomed)); zoomTrayBtn.textContent = zoomed ? '🔭 عدسة التقريب البصري: 2× مفعّلة' : '🔭 عدسة التقريب البصري: 1×'; }
    },
    onWeatherChange(mode) {
      const lbls = { clear: '☀️ طقس باريس: صحو (أوراق ذهبية)', rain: '🌧️ طقس باريس: مطر ولمعان الشوارع', petals: '🌸 طقس باريس: بتلات ربيع باريس' };
      const wb = document.getElementById('gt-weather-btn');
      if (wb) wb.textContent = lbls[mode] || lbls.clear;
    },
    onFootstep(surface) { audio.footstep(surface); },
    onEnterLouvre() {
      audio.chime();
      showToast('🏛️ أهلاً بك داخل القاعة الكبرى لمتحف اللوفر. جرّب المرسم الذهبي والأختام المخفية وعدسة الأسرار. ✨', 6000);
    },
    onTimeChange(mode) {
      const shortMap = { sunset: '🌇 غروب', day: '☀️ نهار', night: '🌙 ليل', gallery: '🏛️ أتيليه' };
      timeBtn.textContent = shortMap[mode] || '🌇 غروب';
    },
    onGuideTap(guideType) {
      catGuideCard.classList.remove('folded');
      if (guideType === 'anas') {
        audio.chime();
        catGuideText.textContent = 'أهلاً يا يوسف يا بطل. أنا أنس حبيب معك خطوة بخطوة، اضغط «أكمل الجولة» وقت ما تكون جاهز للمحطة اللي بعدها.';
        audio.speakAr(catGuideText.textContent);
      } else {
        audio.meow();
        catGuideText.textContent = 'أنا القطة بوبس، سعيدة جداً بمرافقتك. اضغط «أكمل الجولة» عندما تنتهي من استكشاف هذه المحطة.';
        audio.speakAr(catGuideText.textContent);
      }
    },
    onInteract(id) { handleInteract(id); },
  });

  // Expose live GPU/FPS benchmark telemetry hook & sync subtle tray telemetry pill
  window.__PARIS_PERF__ = () => ({ ...world.getPerfStats(), sw: swLiveStatus });
  const perfReadoutEl = document.getElementById('ptt-perf-readout');
  window.setInterval(() => {
    if (!perfReadoutEl) return;
    const p = world.getPerfStats();
    perfReadoutEl.textContent = `Calls: ${p.calls} | Tris: ${Math.round(p.triangles / 1000)}K | FPS: ${p.avgFps} | DPR: ${p.pixelRatio} | Zone: ${p.zone} | Shadow: ${p.shadowSize} | Watchdog: L${p.watchdogLevel} | SW: ${swLiveStatus}`;
    const qMatch = qualityModes.find((m) => m.id === p.qualityMode);
    if (qMatch && qualityBtn && qualityBtn.textContent !== qMatch.label) qualityBtn.textContent = qMatch.label;
  }, 900);

  // ==================== LIVE 525M PARIS & LOUVRE MINI-MAP RADAR + COMPASS ====================
  const miniCanvas = document.getElementById('louvre-minimap');
  const mctx = miniCanvas ? miniCanvas.getContext('2d') : null;
  const minimapWidget = document.getElementById('minimap-widget');
  if (minimapWidget) minimapWidget.addEventListener('click', () => openModal('map-modal'));

  const drawMiniMap = () => {
    if (!mctx || document.body.classList.contains('portal-open') || document.body.classList.contains('cinema-mode')) return;
    if (window.innerWidth <= 760) return;
    const W = miniCanvas.width, H = miniCanvas.height;
    // Map covers z: -105 (North Rotunda, top) to +445 (South Arc de Triomphe, bottom)
    const toMX = (wx) => W * 0.5 + (wx / 42) * (W * 0.44);
    const toMZ = (wz) => ((wz + 108) / 560) * (H - 14) + 7;

    mctx.clearRect(0, 0, W, H);
    mctx.fillStyle = '#120d09';
    mctx.fillRect(0, 0, W, H);

    // Asphalt Boulevards (z: +32..+445)
    mctx.fillStyle = 'rgba(130, 145, 165, 0.25)';
    mctx.fillRect(toMX(-24), toMZ(32), toMX(-8) - toMX(-24), toMZ(445) - toMZ(32));
    mctx.fillRect(toMX(8), toMZ(32), toMX(24) - toMX(8), toMZ(445) - toMZ(32));

    // Central Pedestrian Champs-Élysées Promenade
    mctx.fillStyle = 'rgba(232, 194, 104, 0.22)';
    mctx.fillRect(toMX(-8), toMZ(32), toMX(8) - toMX(-8), toMZ(445) - toMZ(32));

    // Paris Express Railway Steel Line straight to Louvre (x=+3.35, z=24..382)
    mctx.strokeStyle = 'rgba(142, 224, 255, 0.72)';
    mctx.lineWidth = 1.4;
    mctx.beginPath();
    mctx.moveTo(toMX(3.35), toMZ(24));
    mctx.lineTo(toMX(3.35), toMZ(382));
    mctx.stroke();

    // Mall (East z=290) & Police (West z=170) markers
    mctx.fillStyle = 'rgba(238, 210, 138, 0.55)';
    mctx.fillRect(toMX(26), toMZ(268), 11, 14);
    mctx.fillStyle = 'rgba(84, 168, 255, 0.65)';
    mctx.fillRect(toMX(-36), toMZ(158), 10, 10);

    // Louvre Pyramid diamond (z=7)
    const px0 = toMX(0), pz0 = toMZ(7);
    mctx.strokeStyle = 'rgba(154, 224, 248, 0.85)'; mctx.lineWidth = 1.3;
    mctx.beginPath(); mctx.moveTo(px0, pz0 - 5); mctx.lineTo(px0 + 6, pz0); mctx.lineTo(px0, pz0 + 5); mctx.lineTo(px0 - 6, pz0); mctx.closePath(); mctx.stroke();

    // Louvre Grande Galerie Hall & Rotunda
    mctx.fillStyle = 'rgba(138, 34, 48, 0.45)';
    mctx.fillRect(toMX(-9), toMZ(-80), toMX(9) - toMX(-9), toMZ(-6) - toMZ(-80));
    mctx.beginPath(); mctx.arc(toMX(0), toMZ(-93), 6, 0, Math.PI * 2); mctx.fillStyle = 'rgba(232, 194, 104, 0.4)'; mctx.fill();

    const tel = world.getMiniMapTelemetry();
    if (minimapTelemetry) {
      minimapTelemetry.textContent = tel.ridingTrain
        ? `🚆 ${tel.trainKmh} كم/س • ${tel.distToLouvre} م للوفر`
        : tel.drivingBmw
          ? `🚗 ${tel.bmwKmh} كم/س • ${tel.distToLouvre} م للوفر`
          : tel.inHouseUpperFloor
            ? '🏠 شرفة منزل باريس (الدور 2)'
            : tel.distToLouvre > 0
              ? `${tel.distToLouvre} م للوفر • ${tel.headingAr.split('•')[0].trim()}`
              : `داخل اللوفر • ${tel.headingAr.split('•')[0].trim()}`;
    }

    // Uncollected Seals
    for (const s of tel.seals) {
      if (s.collected) continue;
      mctx.beginPath(); mctx.arc(toMX(s.x), toMZ(s.z), 2.8, 0, Math.PI * 2);
      mctx.fillStyle = '#ff5e66'; mctx.fill();
    }

    // Active Guide dot (Gold for Bobs, Sky Blue for Anas Habib)
    mctx.beginPath(); mctx.arc(toMX(tel.gx), toMZ(tel.gz), 3.2, 0, Math.PI * 2);
    mctx.fillStyle = tel.guideType === 'anas' ? '#76d0ff' : '#ffd26b';
    mctx.fill();

    // Player Directional Arrow
    const ux = toMX(tel.px), uz = toMZ(tel.pz);
    mctx.save(); mctx.translate(ux, uz); mctx.rotate(-tel.yaw);
    mctx.fillStyle = '#ffffff';
    mctx.beginPath(); mctx.moveTo(0, -5); mctx.lineTo(3.8, 4); mctx.lineTo(0, 2); mctx.lineTo(-3.8, 4); mctx.closePath(); mctx.fill();
    mctx.restore();
  };
  window.setInterval(drawMiniMap, 120);

  // Spatial Paris Waterfall Ambience & Responsive BMW Engine Sound Sync (Desktop + Mobile!)
  window.setInterval(() => {
    const tel = world.getMiniMapTelemetry();
    audio.setSpatialAudio(tel.waterfallDist, tel.drivingBmw, tel.bmwKmh, world.portalPaused || world.orientationPaused);
  }, 160);

  // Silky 60FPS requestAnimationFrame BMW Steering Wheel & Speedometer Loop (zero 50ms stutter!)
  let wheelVisualDeg = 0;
  let lastHudTxtAt = 0;
  const syncCockpit60Fps = (now) => {
    requestAnimationFrame(syncCockpit60Fps);
    if (!world.drivingBmw && !world.ridingTrain) return;
    const tel = world.getMiniMapTelemetry();
    if (tel.drivingBmw) {
      const targetDeg = Math.max(-175, Math.min(175, tel.bmwSteerDeg * 1.12));
      wheelVisualDeg += (targetDeg - wheelVisualDeg) * 0.28;
      if (Math.abs(wheelVisualDeg) < 0.15 && Math.abs(targetDeg) < 0.15) wheelVisualDeg = 0;
      if (bmwWheelSvg) bmwWheelSvg.style.transform = `rotate3d(0, 0, 1, ${wheelVisualDeg.toFixed(1)}deg)`;
      if (now - lastHudTxtAt > 55) {
        lastHudTxtAt = now;
        if (bmwSpeedVal) bmwSpeedVal.textContent = String(tel.bmwKmh);
        if (bmwGearVal) bmwGearVal.textContent = tel.bmwGear;
        if (bmwWheelCtrl) bmwWheelCtrl.setAttribute('aria-valuenow', String(Math.round((wheelVisualDeg / 175) * 100)));
      }
    } else if (tel.ridingTrain && trainSpeedVal && now - lastHudTxtAt > 55) {
      lastHudTxtAt = now;
      trainSpeedVal.textContent = String(tel.trainKmh);
    }
  };
  requestAnimationFrame(syncCockpit60Fps);

  // ==================== LIVE 3D PAINTING STUDIO ON LOUVRE WALL ====================
  const paintCanvas = document.getElementById('lw-paint-canvas');
  const pctx = paintCanvas.getContext('2d');
  const brushSizeInput = document.getElementById('lw-brush-size');
  let brushColor = '#f2cc6e', brushWidth = 4.2, symmetry8 = true, painting = false, lastPt = null;

  const resetPaintCanvas = () => {
    const g = pctx.createRadialGradient(320, 220, 30, 320, 240, 390);
    g.addColorStop(0, '#271b12'); g.addColorStop(1, '#110b07');
    pctx.fillStyle = g; pctx.fillRect(0, 0, 640, 480);
    pctx.strokeStyle = 'rgba(232, 194, 104, 0.55)'; pctx.lineWidth = 3; pctx.strokeRect(18, 18, 604, 444);
  };
  resetPaintCanvas();

  try {
    const savedUrl = window.localStorage.getItem(WALL_PAINTING_KEY);
    if (savedUrl && savedUrl.startsWith('data:image/png')) {
      const im = new Image();
      im.onload = () => { pctx.drawImage(im, 0, 0, 640, 480); world.updateCustomLouvreWallPainting(paintCanvas); };
      im.src = savedUrl;
    }
  } catch { /* ignore */ }

  if (brushSizeInput) brushSizeInput.addEventListener('input', () => { brushWidth = Math.max(2, Math.min(14, Number(brushSizeInput.value) || 4)); });

  const getCanvasPt = (e) => {
    const r = paintCanvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 640, y: ((e.clientY - r.top) / r.height) * 480 };
  };
  const strokeSeg = (p0, p1) => {
    pctx.save(); pctx.strokeStyle = brushColor; pctx.lineWidth = brushWidth; pctx.lineCap = 'round'; pctx.shadowColor = brushColor; pctx.shadowBlur = 5;
    if (!symmetry8) { pctx.beginPath(); pctx.moveTo(p0.x, p0.y); pctx.lineTo(p1.x, p1.y); pctx.stroke(); }
    else {
      const cx = 320, cy = 240;
      for (let i = 0; i < 8; i++) { pctx.save(); pctx.translate(cx, cy); pctx.rotate((i * Math.PI) / 4); pctx.beginPath(); pctx.moveTo(p0.x - cx, p0.y - cy); pctx.lineTo(p1.x - cx, p1.y - cy); pctx.stroke(); pctx.restore(); }
    }
    pctx.restore();
  };

  paintCanvas.addEventListener('pointerdown', (e) => { paintCanvas.setPointerCapture(e.pointerId); painting = true; lastPt = getCanvasPt(e); strokeSeg(lastPt, lastPt); });
  paintCanvas.addEventListener('pointermove', (e) => { if (!painting) return; const pt = getCanvasPt(e); strokeSeg(lastPt, pt); lastPt = pt; });
  const stopPaint = () => { painting = false; lastPt = null; };
  paintCanvas.addEventListener('pointerup', stopPaint); paintCanvas.addEventListener('pointercancel', stopPaint);

  document.querySelectorAll('.lw-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      brushColor = sw.dataset.color || '#f2cc6e';
      document.querySelectorAll('.lw-swatch').forEach((b) => b.classList.toggle('active', b === sw));
    });
  });
  const symBtn = document.getElementById('lw-sym-btn');
  symBtn.addEventListener('click', () => {
    symmetry8 = !symmetry8; symBtn.setAttribute('aria-pressed', String(symmetry8));
    symBtn.textContent = symmetry8 ? '❄️ تماثل زخرفي 8×: مفعّل' : '🖌️ رسم حر عادي';
  });
  document.getElementById('lw-stamp-btn').addEventListener('click', () => {
    pctx.save(); pctx.textAlign = 'center'; pctx.direction = 'rtl'; pctx.fillStyle = '#fbf0cf'; pctx.shadowColor = '#e8c268'; pctx.shadowBlur = 12;
    pctx.font = 'bold 36px Amiri, Georgia, serif'; pctx.fillText('كل عامٍ وأنتِ فنانة متألقة يا يمنى • 19 ✦', 320, 245);
    pctx.font = '600 20px Cairo, sans-serif'; pctx.fillStyle = '#e8c268'; pctx.fillText(`إهداء من ${activeRole.displayFullAr} • متحف اللوفر`, 320, 425);
    pctx.restore(); audio.chime();
  });
  document.getElementById('lw-clear-btn').addEventListener('click', resetPaintCanvas);
  document.getElementById('lw-hang-btn').addEventListener('click', () => {
    world.updateCustomLouvreWallPainting(paintCanvas);
    try { window.localStorage.setItem(WALL_PAINTING_KEY, paintCanvas.toDataURL('image/png')); } catch { /* ignore */ }
    markDiscovered('easel');
    closeModal('studio-wall-modal');
    if (!storyDirector || storyDirector.mode !== 'story') world.teleportToWaypoint(6, false);
    audio.chime();
    emitBridge('onAtelierHung');
    showToast('🖼️ تم تعليق لوحتك مباشرة داخل الإطار الذهبي على جدار متحف اللوفر أمامك. ✨', 5600);
  });
  document.getElementById('lw-download-btn').addEventListener('click', () => {
    const a = document.createElement('a'); a.download = 'Yomna-Louvre-Masterpiece.png'; a.href = paintCanvas.toDataURL('image/png'); a.click();
  });

  // ==================== LIVE PARIS EVENTS & WEATHER ====================
  const triggerSkyLanternsEvent = () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    if (world.playerPos.z < 2) world.teleportToWaypoint(4, false);
    world.targetPitch = 0.24;
    world.releaseBirthdayLanterns();
    audio.sparkleChime();
    showToast('🏮 تم إطلاق 19 فانوس أمنيات مضيئاً في سماء باريس احتفاءً بعام يمنى الـ 19. ✨', 6000);
  };

  const triggerEiffelSparkleEvent = () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    if (world.playerPos.z < 12) world.teleportToWaypoint(3, false);
    world.targetYaw = 0.56; world.targetPitch = 0.2;
    world.triggerEiffelSparkleShow();
    audio.sparkleChime();
    showToast('✨ بدأ عرض أضواء برج إيفل المتلألئ مع الكشّاف الدوّار وفوانيس باريس الذهبية.', 6000);
  };

  const triggerCoinFountain = () => {
    world.tossWishingCoin(); audio.coinSplash(); markDiscovered('fountain');
    const msg = FOUNTAIN_WISHES[wishIdx % FOUNTAIN_WISHES.length]; wishIdx++;
    showToast(msg, 5600); audio.speakAr(msg);
    emitBridge('onFountainCoinTossed');
  };

  const toggleUV = () => {
    const next = !world.uvMode; world.setUVMode(next);
    uvTopBtn.setAttribute('aria-pressed', String(next)); uvTrayBtn.setAttribute('aria-pressed', String(next));
    uvTrayBtn.textContent = next ? '🔍 عدسة أسرار اللوحات (UV): شغّالة ✨' : '🔍 عدسة أسرار اللوحات (UV): متوقفة';
    audio.chime();
    showToast(next ? '🔍 تم تشغيل عدسة الأسرار. انظر للوحات الأربع داخل القاعة لقراءة الرسائل الخفية.' : 'تم إغلاق عدسة الأسرار والعودة لإضاءة المتحف الطبيعية.', 4600);
  };
  uvTopBtn.addEventListener('click', toggleUV); uvTrayBtn.addEventListener('click', toggleUV);

  const toggleZoom = () => { world.setZoom(!world.zoomed); audio.chime(); };
  if (zoomTopBtn) zoomTopBtn.addEventListener('click', toggleZoom);
  if (zoomTrayBtn) zoomTrayBtn.addEventListener('click', toggleZoom);

  // ==================== MUSEUM CURATOR GUIDE MODAL ====================
  const wmTitle = document.getElementById('wm-title');
  const wmLead = document.getElementById('wm-personal-lead');
  const refreshWelcomeCopy = () => {
    const anas = isAnasActive();
    wmTitle.textContent = activeRole.isHonoree
      ? 'أهلاً بكِ يا يمنى في مدينة باريس ومتحف اللوفر التفاعلي 3D ✨'
      : `أهلاً بك يا ${activeRole.nameAr} في جولة باريس ومتحف اللوفر لعيد ميلاد يمنى الـ 19 ✨`;
    wmLead.textContent = activeRole.heroNoteAr;
    document.getElementById('wm-guide-icon').textContent = anas ? '🧭' : '🐾';
    document.getElementById('wm-guide-heading').textContent = anas
      ? 'مرشدك السياحي الخاص: أنس حبيب'
      : 'جولة شرح حقيقية مع القطة بوبس';
    document.getElementById('wm-guide-desc').textContent = anas
      ? 'خصصنا لك يا يوسف المرشد السياحي «أنس حبيب» ليرافقك خطوة بخطوة بطول 500 متر في باريس، ويتوقف أمام كل معلم ليشرحه لك وينتظرك حتى تضغط «أكمل الجولة».'
      : 'في كل محطة تتوقف القطة بوبس أمامك وتلتفت إليك لتشرح لك القصة والمعلومة وتنتظرك حتى تستكشف المكان وتضغط «أكمل الجولة للمحطة التالية».';
    document.getElementById('wm-start-auto-label').textContent = anas
      ? '🧭 ابدأ الجولة السياحية مع أنس حبيب الآن ✦'
      : '🐾 ابدأ الجولة السياحية مع القطة بوبس الآن ✦';
  };
  document.getElementById('wm-start-auto-btn').addEventListener('click', () => { closeModal('welcome-museum-modal'); world.startGuidedTour(); if (isAnasActive()) audio.chime(); else audio.meow(); });
  document.getElementById('wm-start-cab-btn').addEventListener('click', () => { closeModal('welcome-museum-modal'); world.startBoulevardCabRide(); audio.chime(); });
  document.getElementById('wm-start-free-btn').addEventListener('click', () => { closeModal('welcome-museum-modal'); renderTourStoryCard(world.currentWaypointIdx, 'explaining'); if (isAnasActive()) audio.chime(); else audio.meow(); });

  // ==================== INTERACTION ROUTER ====================
  function openArtifactModal(chapterId) {
    const ch = SITE_CONFIG.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    markDiscovered(chapterId); audio.chime();
    emitBridge('onPaintingViewed', { id: chapterId });
    document.getElementById('art-kicker').textContent = `التحفة ${ch.number} • متحف اللوفر — ${ch.eraAr}`;
    document.getElementById('art-title-ar').textContent = ch.titleAr;
    document.getElementById('art-title-en').textContent = ch.titleEn;
    const img = document.getElementById('art-img'); img.src = ch.image; img.alt = ch.captionAr;
    document.getElementById('art-caption').textContent = ch.captionAr;
    document.getElementById('art-story').textContent = ch.storyAr;
    document.getElementById('art-quote').textContent = ch.quoteAr;
    audio.speakAr(`${ch.titleAr}. ${ch.storyAr}`);

    const extra = document.getElementById('art-extra-slot');
    extra.replaceChildren();
    if (ch.id === 'thanaweya' && ch.encouragementBodyAr) {
      const box = el('div', 'art-extra-card');
      box.append(el('strong', '', '💌 رسالة الطمأنينة لسنة تالتة ثانوي (90% من طريق الحلم): '), el('p', '', ch.encouragementBodyAr));
      extra.appendChild(box);
    } else if (ch.id === 'fine-arts') {
      const box = el('div', 'art-extra-card');
      box.append(el('strong', '', `✦ بطاقة الحلم القادم: ${SITE_CONFIG.dreamPass.institutionAr}`), el('p', '', `${SITE_CONFIG.artistName} — ${SITE_CONFIG.dreamPass.statusAr} (${SITE_CONFIG.dreamPass.serialNo})`));
      extra.appendChild(box);
    } else if (ch.id === 'passion') {
      const btn = el('button', 'btn-royal-gold compact', '🎨 ارسم وعلّق لوحتك على جدار اللوفر الآن');
      btn.type = 'button'; btn.addEventListener('click', () => { closeModal('artifact-modal'); openModal('studio-wall-modal'); });
      extra.appendChild(btn);
    }
    openModal('artifact-modal');
  }

  // Live Firebase Vault Modal
  const vmInbox = document.getElementById('vm-yomna-inbox'), vmSender = document.getElementById('vm-sender-box');
  const vmTitle = document.getElementById('vm-title'), vmSub = document.getElementById('vm-sub');
  const vmSenderName = document.getElementById('vm-sender-name'), vmPresets = document.getElementById('vm-presets');
  const vmTextarea = document.getElementById('vm-textarea'), vmSendBtn = document.getElementById('vm-send-btn');
  const vmDelivery = document.getElementById('vm-delivery'), vmDeliveryMsg = document.getElementById('vm-delivery-msg');
  const vmWaLink = document.getElementById('vm-wa-link'), vmCopyBtn = document.getElementById('vm-copy-btn');
  const vmPngBtn = document.getElementById('vm-png-btn'), vmCloudStatus = document.getElementById('vm-cloud-status');
  let latestGiftUrl = '';

  function renderVaultModal() {
    vmDelivery.classList.remove('open');
    if (activeRole.isHonoree) {
      vmInbox.classList.remove('panel-hidden'); vmSender.classList.add('panel-hidden');
      const realCount = familyRoles.filter((r) => vaultStore.getEntry(r).isCustom).length;
      vmTitle.textContent = 'صندوق رسائل عائلتكِ داخل متحف اللوفر 💌';
      vmSub.textContent = realCount > 0
        ? `وصلت لكِ الآن ${realCount} من ${familyRoles.length} رسائل حقيقية بعلامة خضراء من عائلتكِ داخل الصندوق الملكي.`
        : 'كل رسالة حقيقية يرسلها أفراد عائلتكِ تصل فوراً سحابياً داخل هذا الصندوق الملكي بعلامة خضراء.';
      vmInbox.replaceChildren(...familyRoles.map((r) => {
        const entry = vaultStore.getEntry(r);
        const card = el('article', `vm-env-card${entry.isCustom ? ' is-real-msg' : ' is-waiting'}`);
        const head = el('div', 'vm-env-head');
        const badge = entry.isCustom
          ? el('span', 'll-verified-badge', '🟢 رسالة حقيقية')
          : el('span', 'll-wait-chip', '🔒 في الانتظار');
        head.append(el('strong', '', r.displayFullAr), badge);
        const bodyTxt = entry.isCustom
          ? `«${entry.message}»`
          : 'لم تُرسل رسالة حقيقية بعد. عند إرسالها ستظهر هنا فوراً بعلامة خضراء.';
        card.append(head, el('p', '', bodyTxt));
        return card;
      }));
    } else {
      vmInbox.classList.add('panel-hidden'); vmSender.classList.remove('panel-hidden');
      vmTitle.textContent = 'أرسل رسالتك الحقيقية لصندوق يمنى داخل اللوفر 💌';
      vmSub.textContent = 'اكتب تهنئتك الحقيقية ليمنى لتصل فوراً سحابياً إلى صندوقها الخاص بعلامة خضراء.';
      vmSenderName.textContent = activeRole.displayFullAr;
      const mine = vaultStore.getEntry(activeRole);
      vmTextarea.value = mine.isCustom ? mine.message : '';
      vmTextarea.placeholder = 'اكتب رسالتك الحقيقية ليمنى لتظهر في صندوقها بعلامة خضراء...';
      vmPresets.replaceChildren(...(activeRole.cardPresets || []).map((txt) => {
        const b = el('button', 'vm-preset-btn', txt); b.type = 'button';
        b.addEventListener('click', () => { vmTextarea.value = txt; });
        return b;
      }));
    }
  }

  vmSendBtn.addEventListener('click', async () => {
    if (activeRole.isHonoree) return;
    const msg = sanitizeText(vmTextarea.value, 220);
    if (msg.length < 3) return;
    vmSendBtn.disabled = true; vaultStore.save(activeRole.id, msg);
    const res = await cloudVault.publishWish(activeRole.id, msg);
    vmSendBtn.disabled = false; audio.chime();
    vmDeliveryMsg.textContent = res.ok
      ? '🟢 وصلت رسالتك الحقيقية سحابياً في نفس اللحظة إلى صندوق يمنى وستظهر لها بعلامة خضراء.'
      : '🟢 تم حفظ رسالتك الحقيقية في الصندوق — يمكنك أيضاً مشاركتها على واتساب:';
    const token = encodeGiftToken(activeRole.id, msg);
    latestGiftUrl = `${window.location.origin}${window.location.pathname}?gift=${encodeURIComponent(token)}`;
    vmWaLink.href = `https://wa.me/?text=${encodeURIComponent(`🎁 رسالة تهنئة خاصة إلى يمنى داخل متحف اللوفر 3D من ${activeRole.displayFullAr}:\n${latestGiftUrl}`)}`;
    vmDelivery.classList.add('open'); vmDelivery.setAttribute('aria-hidden', 'false');
  });

  vmCopyBtn.addEventListener('click', async () => {
    if (!latestGiftUrl) return;
    try { await navigator.clipboard.writeText(latestGiftUrl); vmCopyBtn.textContent = '✓ تم النسخ'; } catch { /* ignore */ }
  });

  vmPngBtn.addEventListener('click', () => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 520;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#150f0a'; ctx.fillRect(0, 0, 900, 520);
    ctx.strokeStyle = '#e8c268'; ctx.lineWidth = 3; ctx.strokeRect(22, 22, 856, 476);
    ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillStyle = '#fbf0cf'; ctx.font = '700 32px Amiri, serif';
    ctx.fillText(`رسالة من متحف اللوفر إلى الفنانة ${SITE_CONFIG.artistName}`, 450, 110);
    ctx.fillStyle = '#f8f1e4'; ctx.font = '500 24px Cairo, sans-serif'; ctx.fillText(sanitizeText(vmTextarea.value, 110), 450, 260);
    ctx.fillStyle = '#e8c268'; ctx.font = '700 24px Amiri, serif'; ctx.fillText(`بكل فخر ودعاء — ${activeRole.displayFullAr}`, 450, 420);
    const a = document.createElement('a'); a.download = `Louvre-Wish-${activeRole.id}-Yomna.png`; a.href = c.toDataURL('image/png'); a.click();
  });

  cloudVault.subscribeAll(
    ({ senderId, message, deleted }) => {
      if (deleted) vaultStore.remove(senderId);
      else vaultStore.save(senderId, message);
      renderVaultModal();
    },
    (connected) => {
      vmCloudStatus.textContent = connected
        ? '🟢 متصل سحابياً الآن (Firebase Cloud Firestore) — الرسائل تظهر لحظياً في صندوق يمنى.'
        : '🔒 وضع الحفظ المحلي + رابط واتساب جاهز.';
    }
  );

  // Manifesto Modal
  const fm = SITE_CONFIG.finalManifesto;
  document.getElementById('mm-man-title').textContent = fm.titleAr;
  document.getElementById('mm-man-quote').textContent = fm.quoteAr;
  document.getElementById('mm-man-pillars').replaceChildren(...fm.pillars.map((p) => {
    const card = el('article', 'mm-pillar'); card.append(el('span', '', p.icon), el('h3', '', p.titleAr), el('p', '', p.descAr)); return card;
  }));
  let capIdx = 0;
  const renderCap = () => { document.getElementById('mm-cap-text').textContent = `«${fm.peaceCapsules[capIdx]}»`; document.getElementById('mm-cap-count').textContent = `${capIdx + 1} / ${fm.peaceCapsules.length}`; };
  renderCap();
  document.getElementById('mm-cap-next').addEventListener('click', () => { capIdx = (capIdx + 1) % fm.peaceCapsules.length; renderCap(); audio.chime(); });
  document.getElementById('mm-pledge-btn').addEventListener('click', (e) => {
    const btn = e.currentTarget, on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', String(on));
    document.getElementById('mm-pledge-msg').textContent = on ? '✦ شكراً لك. الدعم الهادئ والإيمان بالشغف هما أجمل هدية ليمنى. ✦' : '';
    if (on) audio.chime();
  });

  // Cake Celebration + Real Microphone Blow Detector
  let candlesBlown = false;
  const cmStatus = document.getElementById('cm-status'), cmBlowLabel = document.getElementById('cm-blow-label'), cmWishBox = document.getElementById('cm-wish-box');
  document.getElementById('cm-wish-title').textContent = SITE_CONFIG.finale.wishHeadingAr;
  document.getElementById('cm-wish-body').textContent = SITE_CONFIG.finale.wishMessageAr;
  document.getElementById('cm-family-sign').textContent = SITE_CONFIG.familySignOffAr;

  const setBlownState = (blown) => {
    candlesBlown = blown; world.triggerCakeCelebration(blown);
    if (blown) {
      audio.chime(); cmStatus.textContent = SITE_CONFIG.finale.candlesBlownStatusAr; cmBlowLabel.textContent = SITE_CONFIG.finale.buttonAfterAr; cmWishBox.classList.add('open'); cmWishBox.setAttribute('aria-hidden', 'false');
      emitBridge('onCandlesBlown');
    }
    else { cmStatus.textContent = SITE_CONFIG.finale.candlesLitStatusAr; cmBlowLabel.textContent = SITE_CONFIG.finale.buttonAr; }
  };
  document.getElementById('cm-blow-btn').addEventListener('click', () => setBlownState(!candlesBlown));
  document.getElementById('cm-fw-btn').addEventListener('click', () => { world.launchFireworks(); audio.chime(); });
  document.getElementById('cm-cert-btn').addEventListener('click', downloadCertificatePng);
  const cmFinaleBtn = document.getElementById('cm-finale-btn');
  if (cmFinaleBtn) cmFinaleBtn.addEventListener('click', () => { closeModal('cake-modal'); startGrandFinaleExperience(); });

  const micBtn = document.getElementById('cm-mic-btn'), micLbl = document.getElementById('cm-mic-label');
  let micStream = null, micCtx = null, micRaf = 0, micOn = false;
  const stopMic = () => {
    micOn = false; if (micRaf) cancelAnimationFrame(micRaf);
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    if (micCtx) { micCtx.close().catch(() => {}); micCtx = null; }
    world.setCandleWind(0); micBtn.setAttribute('aria-pressed', 'false'); micLbl.textContent = '🎙️ أو انفخي في المايكروفون لإطفاء الشمعتين';
  };
  micBtn.addEventListener('click', async () => {
    if (micOn) { stopMic(); return; }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || window.webkitAudioContext; micCtx = new Ctx();
      const an = micCtx.createAnalyser(); an.fftSize = 256; micCtx.createMediaStreamSource(micStream).connect(an);
      const data = new Uint8Array(an.frequencyBinCount); micOn = true; let charge = 0;
      micBtn.setAttribute('aria-pressed', 'true'); micLbl.textContent = '💨 انفخي الآن نحو المايكروفون (إلغاء)';
      const loop = () => {
        if (!micOn) return; an.getByteFrequencyData(data);
        let sum = 0; for (let i = 1; i <= 18; i++) sum += data[i];
        const lvl = Math.min(1, Math.max(0, (sum / 18 - 36) / 95)); world.setCandleWind(lvl);
        charge = lvl > 0.32 ? Math.min(100, charge + lvl * 5.2) : Math.max(0, charge - 1.4);
        if (charge >= 100) { stopMic(); setBlownState(true); return; }
        micRaf = requestAnimationFrame(loop);
      };
      loop();
    } catch { stopMic(); }
  });

  function handleInteract(id) {
    if (typeof id === 'string' && id.startsWith('seal-')) {
      const collected = world.collectHiddenSeal(id);
      if (collected) {
        foundSeals.add(collected.id); renderProgressSummaries(); audio.sparkleChime();
        if (foundSeals.size === HIDDEN_SEALS_DATA.length) {
          world.releaseBirthdayLanterns(); world.launchFireworks();
          showToast(`🏆 نلتِ «وسام أمينة متحف اللوفر الشرفي» بعد جمع الأختام الذهبية الخمسة بالكامل. «${collected.quoteAr}»`, 7000);
        } else {
          showToast(`🏅 تم جمع ${collected.labelAr} (${foundSeals.size} / ${HIDDEN_SEALS_DATA.length}): «${collected.quoteAr}»`, 6000);
        }
        audio.speakAr(collected.quoteAr);
      }
    } else if (['childhood', 'passion', 'thanaweya', 'fine-arts'].includes(id)) openArtifactModal(id);
    else if (id === 'bmw') {
      if (world.enterBmwDrive()) audio.carHorn();
      else showToast('🚗 جاري تجهيز سيارة BMW الرياضية، حاول بعد ثوانٍ.', 3000);
    } else if (id === 'train-ride') {
      if (world.enterParisTrainRide()) audio.trainHorn();
    } else if (id === 'house-stairs') {
      const goUp = !world.inHouseUpperFloor;
      world.enterParisHouseBalcony(goUp);
      emitBridge('onEnterHouseBalcony', { upper: goUp });
      audio.chime();
      showToast(
        goUp
          ? '🏠 أهلاً بك في الطابق الثاني وشرفة منزل باريس المفتوح المطلة على الشانزليزيه وبرج إيفل. ابحث عن الختم الذهبي على الشرفة.'
          : '🚶 عدت إلى شارع الشانزليزيه أمام منزل باريس.',
        5600
      );
    } else if (id === 'fountain') triggerCoinFountain();
    else if (id === 'easel') { audio.chime(); openModal('studio-wall-modal'); }
    else if (id === 'vault') { markDiscovered('vault'); renderVaultModal(); audio.chime(); openModal('vault-modal'); emitBridge('onFamilyBoxOpened'); }
    else if (id === 'manifesto') { audio.chime(); audio.speakAr(fm.quoteAr); openModal('manifesto-modal'); }
    else if (id === 'cake') { audio.chime(); openModal('cake-modal'); }
    else if (id === 'cake-scroll') {
      audio.chime();
      audio.speakAr('ثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف');
      openModal('cake-scroll-modal');
      emitBridge('onCakeScrollRead');
    } else if (id === 'love-locks') {
      renderLoveLocksModal(true);
      audio.sparkleChime();
      openModal('love-locks-modal');
    } else if (id === 'comfort-jar') {
      audio.chime();
      drawComfortJarNote(true);
      openModal('comfort-jar-modal');
      emitBridge('onComfortJarDrawn');
    } else if (id === 'star-telescope') {
      audio.sparkleChime();
      openModal('telescope-modal');
      startTelescopeRender();
      emitBridge('onTelescopeUsed');
    }
  }
  proximityBtn.addEventListener('click', () => { if (activeInteractId) handleInteract(activeInteractId); });

  // ==================== INTERCONNECTED 8-CHAPTER PC STORY ENGINE & STORY JOURNAL ====================
  const cinemaLetterbox = document.getElementById('cinema-letterbox');
  const storyConsequencePill = document.getElementById('story-consequence-pill');
  const storyConsequenceText = document.getElementById('story-consequence-text');
  const storyChoiceOverlay = document.getElementById('story-choice-overlay');
  const scChapterBadge = document.getElementById('sc-chapter-badge');
  const scPathIndicator = document.getElementById('sc-path-indicator');
  const scLinkCallout = document.getElementById('sc-link-callout');
  const scPromptAr = document.getElementById('sc-prompt-ar');
  const scSubAr = document.getElementById('sc-sub-ar');
  const scChoicesGrid = document.getElementById('sc-choices-grid');
  const scSkipBtn = document.getElementById('sc-skip-btn');
  const scJournalBtn = document.getElementById('sc-journal-btn');

  const grandFinaleOverlay = document.getElementById('grand-finale-overlay');
  const gfEndingTag = document.getElementById('gf-ending-tag');
  const gfSkipBtn = document.getElementById('gf-skip-btn');
  const gfCreditsStage = document.getElementById('gf-credits-stage');
  const gfCreditKicker = document.getElementById('gf-credit-kicker');
  const gfCreditTitle = document.getElementById('gf-credit-title');
  const gfCreditSub = document.getElementById('gf-credit-sub');

  const storySelections = new Array(STORY_CHAPTERS.length).fill(null);
  const autoTriggeredChapters = new Set();
  const unlockedEndings = new Set();
  let activeChoiceChapterIdx = -1;
  let consequenceTimer = 0;
  let finaleCreditTimers = [];
  let suppressEndingOnFinaleStop = false;
  let lastEndingIdShown = 'artist';

  try {
    const savedEndings = JSON.parse(window.localStorage.getItem(STORY_ENDINGS_KEY) || '[]');
    if (Array.isArray(savedEndings)) savedEndings.forEach((id) => { if (STORY_ENDINGS[id]) unlockedEndings.add(id); });
    // Always start the story fresh from Chapter 1 on every visit for every visitor
    window.localStorage.removeItem(STORY_CAMPAIGN_KEY);
  } catch { /* ignore */ }

  const persistUnlockedEndings = () => {
    try { window.localStorage.setItem(STORY_ENDINGS_KEY, JSON.stringify(Array.from(unlockedEndings))); } catch { /* ignore */ }
  };
  const persistStoryCampaign = () => {
    try { window.localStorage.removeItem(STORY_CAMPAIGN_KEY); } catch { /* ignore */ }
  };

  const getEarnedStoryRelic = () => {
    const ch3 = storySelections[2];
    return ch3 ? (STORY_RELICS[ch3.path] || STORY_RELICS.artist) : '';
  };

  const computeDominantEndingId = () => {
    const scores = { artist: 0, conqueror: 0, family: 0 };
    let lastPath = 'artist';
    for (let i = 0; i < storySelections.length; i++) {
      const sel = storySelections[i];
      if (sel && scores[sel.path] !== undefined) {
        scores[sel.path] += i === STORY_CHAPTERS.length - 1 ? 1.5 : 1; // Final Rotunda vow breaks ties!
        lastPath = sel.path;
      }
    }
    const maxScore = Math.max(scores.artist, scores.conqueror, scores.family);
    if (maxScore <= 0) return 'artist';
    if (scores[lastPath] === maxScore) return lastPath;
    if (scores.artist >= scores.conqueror && scores.artist >= scores.family) return 'artist';
    if (scores.conqueror >= scores.family) return 'conqueror';
    return 'family';
  };

  const getPathIndicatorLabel = () => {
    const answered = storySelections.filter(Boolean).length;
    if (answered === 0) return 'مسار الرحلة: في انتظار قراركِ الأول (0 / 8)';
    const dom = STORY_ENDINGS[computeDominantEndingId()];
    return `المسار الغالب (${answered}/${STORY_CHAPTERS.length}): ${dom.shortAr}`;
  };

  const buildStoryLinkCallout = (chapterIdx) => {
    if (chapterIdx <= 0) return '';
    const prev = storySelections[chapterIdx - 1];
    const ch1 = storySelections[0];
    const relic = getEarnedStoryRelic();
    if (chapterIdx === 1 && ch1) {
      return `🔗 امتداداً لقراركِ في الفصل 1 («${ch1.titleAr}»)، تتتبّعين الآن أول خيط فني داخل منزل باريس المفتوح.`;
    }
    if (chapterIdx === 2 && prev) {
      return `🔗 صفحة الاسكتش التي كشفتِ سرّها في منزل باريس («${prev.titleAr}») قادتكِ مباشرة إلى شرطة باريس لاستلام أداة اللوفر.`;
    }
    if (chapterIdx === 3) {
      return relic
        ? `🔗 تحملين الآن أداة الفصل 3 (${relic}) أمام نافورات اللوفر الحية، وهي المفتاح الرمزي لبوابة الهرم الزجاجي.`
        : '🔗 خيوط الشانزليزيه ومنزل باريس وشرطة باريس تتجمع الآن أمام نافورات اللوفر الحية والهرم الزجاجي.';
    }
    if (chapterIdx === 4 && prev) {
      return `🔗 بعد أمنيتكِ عند نافورات اللوفر («${prev.titleAr}»)، انفتحت لكِ القاعة الكبرى لتكشف الدليل الثاني في المرسم.`;
    }
    if (chapterIdx === 5 && prev) {
      return `🔗 توقيعكِ على جدار اللوفر («${prev.titleAr}») يرافقكِ الآن في أهم مواجهة بالمتحف أمام لوحة تالتة ثانوي والفنون الجميلة.`;
    }
    if (chapterIdx === 6 && prev) {
      return `🔗 قراركِ الصادق أمام لوحة تالتة ثانوي («${prev.titleAr}») يفتح الآن سر اللوحة الضائعة داخل صندوق العائلة السحابي.`;
    }
    if (chapterIdx === 7) {
      const doneCnt = storySelections.slice(0, 7).filter(Boolean).length;
      return relic
        ? `🔗 تجمّعت كل قراراتكِ (${doneCnt} فصول سابقة) مع أداتكِ (${relic}) تحت القبة الملكية لتحديد نهاية رحلتكِ الآن.`
        : `🔗 تجمّعت كل محطات باريس والمتحف (${doneCnt} فصول مكتملة) أمام تورتة الـ 19 لحسم النهاية السينمائية.`;
    }
    if (prev) return `🔗 امتداداً لاختياركِ في الفصل ${chapterIdx} («${prev.titleAr}»)، تتواصل فصول الحكاية هنا.`;
    return `🔗 ${STORY_CHAPTERS[chapterIdx].linkSummaryAr}`;
  };

  const syncStoryUiCounters = () => {
    const answered = storySelections.filter(Boolean).length;
    const nextIdx = storySelections.findIndex((s) => !s);
    const sqBtn = document.getElementById('story-quick-btn');
    if (sqBtn) {
      sqBtn.textContent = nextIdx >= 0 ? `📖 تابع القصة (${nextIdx + 1}/${STORY_CHAPTERS.length})` : '🏆 عرض نهاية القصة';
    }
    const gjBtn = document.getElementById('gt-journal-btn');
    if (gjBtn) gjBtn.textContent = `🗂️ سجل فصول القصة وخريطة الترابط (${answered} / ${STORY_CHAPTERS.length})`;
  };

  const renderStoryJournal = () => {
    const answered = storySelections.filter(Boolean).length;
    const nextIdx = storySelections.findIndex((s) => !s);
    const relic = getEarnedStoryRelic();
    const dom = STORY_ENDINGS[computeDominantEndingId()];

    const progEl = document.getElementById('sj-progress-pill');
    const relicEl = document.getElementById('sj-relic-pill');
    const pathEl = document.getElementById('sj-path-pill');
    if (progEl) progEl.textContent = `الفصول المكتملة: ${answered} / ${STORY_CHAPTERS.length}`;
    if (relicEl) {
      relicEl.textContent = relic ? `✦ أداة القصة المكتسبة: ${relic}` : '🔑 أداة القصة: تُكتسب في الفصل 3 (شرطة باريس)';
      relicEl.classList.toggle('found', Boolean(relic));
    }
    if (pathEl) pathEl.textContent = answered > 0 ? `المسار الغالب: ${dom.shortAr}` : 'المسار الحالي: لم يبدأ بعد';

    const timeline = document.getElementById('sj-timeline');
    if (timeline) {
      timeline.replaceChildren(...STORY_CHAPTERS.map((ch, idx) => {
        const picked = storySelections[idx];
        const isNext = idx === nextIdx;
        const btn = el('button', `sj-node${picked ? ' done' : isNext ? ' next-up' : ''}`);
        btn.type = 'button';
        const head = el('div', 'sj-node-head');
        head.append(
          el('span', '', `الفصل ${idx + 1} • ${ch.zoneShortAr}`),
          el('span', '', picked ? '✓ مكتمل' : isNext ? '✦ التالي الآن' : '○ في الانتظار')
        );
        btn.append(
          head,
          el('strong', 'sj-node-title', ch.badgeAr.replace(/^📖\s*/, '')),
          el('span', 'sj-node-link', ch.linkSummaryAr),
          el('span', 'sj-node-choice', picked ? `قراركِ: ${picked.icon} ${picked.titleAr}` : 'اضغطي للانتقال للمكان وفتح مشهد القرار السينمائي ←')
        );
        btn.addEventListener('click', () => {
          closeModal('story-journal-modal');
          openStoryChoice(idx, true);
        });
        return btn;
      }));
    }

    const strip = document.getElementById('sj-endings-strip');
    if (strip) {
      strip.replaceChildren(...Object.values(STORY_ENDINGS).map((end) => {
        const done = unlockedEndings.has(end.id);
        return el('span', `seal-chip${done ? ' found' : ''}`, `${done ? '✓' : '○'} ${end.shortAr}`);
      }));
    }

    const contBtn = document.getElementById('sj-continue-btn');
    if (contBtn) {
      contBtn.textContent = nextIdx >= 0
        ? `📖 الانتقال إلى الفصل ${nextIdx + 1}: ${STORY_CHAPTERS[nextIdx].zoneShortAr} ✦`
        : '🎬 تشغيل العرض الختامي ومشاهدة النهاية ✦';
    }
  };
  syncStoryUiCounters();

  const showConsequenceBanner = (msg) => {
    if (!storyConsequencePill || !storyConsequenceText) return;
    storyConsequenceText.textContent = msg;
    storyConsequencePill.classList.add('show');
    storyConsequencePill.setAttribute('aria-hidden', 'false');
    clearTimeout(consequenceTimer);
    consequenceTimer = window.setTimeout(() => {
      storyConsequencePill.classList.remove('show');
      storyConsequencePill.setAttribute('aria-hidden', 'true');
    }, 4600);
  };

  closeStoryChoiceOverlay = (exitCam = true) => {
    if (activeChoiceChapterIdx < 0 && !storyChoiceOverlay.classList.contains('open')) return;
    activeChoiceChapterIdx = -1;
    storyChoiceOverlay.classList.remove('open');
    storyChoiceOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('story-choice-active');
    if (exitCam) {
      if (cinemaLetterbox && !document.body.classList.contains('grand-finale-active')) {
        cinemaLetterbox.classList.remove('active');
      }
      world.exitStoryChoiceCamera();
    }
  };

  const openStoryChoice = (chapterIdx, teleportIfFar = false) => {
    const ch = STORY_CHAPTERS[chapterIdx];
    if (!ch || !storyChoiceOverlay) return;
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('.museum-modal.open').forEach((m) => closeModal(m.id));
    if (world.grandFinale.active) {
      suppressEndingOnFinaleStop = true;
      world.stopGrandFinaleFlight();
    }
    const wp = STORY_WAYPOINTS[ch.wpIdx];
    if (teleportIfFar && wp && Math.hypot(world.playerPos.x - wp.x, world.playerPos.z - wp.z) > 22) {
      world.teleportToWaypoint(ch.wpIdx, false);
    }
    activeChoiceChapterIdx = chapterIdx;
    autoTriggeredChapters.add(chapterIdx);
    world.enterStoryChoiceCamera();
    audio.choiceOpen();
    document.body.classList.add('story-choice-active');
    if (cinemaLetterbox) cinemaLetterbox.classList.add('active');
    scChapterBadge.textContent = ch.badgeAr;
    scPathIndicator.textContent = getPathIndicatorLabel();
    const linkTxt = buildStoryLinkCallout(chapterIdx);
    if (scLinkCallout) {
      scLinkCallout.textContent = linkTxt;
      scLinkCallout.classList.toggle('panel-hidden', !linkTxt);
    }
    if (scSkipBtn) scSkipBtn.classList.remove('panel-hidden');
    if (scJournalBtn) scJournalBtn.classList.remove('panel-hidden');
    scPromptAr.textContent = ch.promptAr;
    scSubAr.textContent = ch.subAr;

    scChoicesGrid.replaceChildren(...ch.choices.map((choice, idx) => {
      const btn = el('button', 'sc-choice-card');
      btn.type = 'button';
      const top = el('div', 'sc-choice-top');
      top.append(el('span', 'sc-choice-icon', choice.icon), el('span', 'sc-choice-key', String(idx + 1)));
      btn.append(
        top,
        el('strong', 'sc-choice-title', choice.titleAr),
        el('span', 'sc-choice-desc', choice.descAr),
        el('span', 'sc-choice-tag', choice.tagAr)
      );
      btn.addEventListener('click', () => pickStoryChoice(chapterIdx, choice));
      return btn;
    }));

    storyChoiceOverlay.classList.add('open');
    storyChoiceOverlay.setAttribute('aria-hidden', 'false');
    audio.speakAr(ch.promptAr);
  };

  const pickStoryChoice = (chapterIdx, choiceObj) => {
    storySelections[chapterIdx] = {
      chapterIdx,
      chapterTitleAr: STORY_CHAPTERS[chapterIdx].badgeAr,
      ...choiceObj,
    };
    persistStoryCampaign();
    syncStoryUiCounters();
    audio.choiceConfirm();
    const isFinalChapter = chapterIdx === STORY_CHAPTERS.length - 1;
    const relicMsg = chapterIdx === 2 ? ` • حصلتِ على ${STORY_RELICS[choiceObj.path]}` : '';
    const nextCh = STORY_CHAPTERS[chapterIdx + 1];
    showConsequenceBanner(
      isFinalChapter
        ? `اكتملت فصول الحكاية الـ 8 — جاري إطلاق العرض الختامي (${STORY_ENDINGS[computeDominantEndingId()].shortAr})`
        : `سيؤثر هذا الاختيار في الفصول القادمة والنهاية${relicMsg} • الوجهة التالية: ${nextCh.zoneShortAr}`
    );

    if (isFinalChapter) {
      closeStoryChoiceOverlay(false);
      window.setTimeout(() => startGrandFinaleExperience(), 420);
    } else {
      closeStoryChoiceOverlay(true);
    }
  };

  if (scSkipBtn) scSkipBtn.addEventListener('click', () => closeStoryChoiceOverlay(true));
  if (scJournalBtn) scJournalBtn.addEventListener('click', () => { closeStoryChoiceOverlay(true); renderStoryJournal(); openModal('story-journal-modal'); });

  const sjContinueBtn = document.getElementById('sj-continue-btn');
  if (sjContinueBtn) {
    sjContinueBtn.addEventListener('click', () => {
      closeModal('story-journal-modal');
      const nextIdx = storySelections.findIndex((s) => !s);
      if (nextIdx >= 0) openStoryChoice(nextIdx, true);
      else startGrandFinaleExperience();
    });
  }
  const resetFullStoryCampaign = () => {
    for (let i = 0; i < storySelections.length; i++) storySelections[i] = null;
    autoTriggeredChapters.clear();
    persistStoryCampaign();
    syncStoryUiCounters();
  };
  const sjResetBtn = document.getElementById('sj-reset-btn');
  if (sjResetBtn) {
    sjResetBtn.addEventListener('click', () => {
      resetFullStoryCampaign();
      closeModal('story-journal-modal');
      openStoryChoice(0, true);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (activeChoiceChapterIdx < 0 || !storyChoiceOverlay.classList.contains('open')) return;
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const ch = STORY_CHAPTERS[activeChoiceChapterIdx];
      const picked = ch?.choices[Number(e.key) - 1];
      if (picked) { e.preventDefault(); pickStoryChoice(activeChoiceChapterIdx, picked); }
    }
  });

  function maybeTriggerChapterAtWaypoint(wpIdx) {
    if (storyDirector && storyDirector.mode === 'story') return;
    if (world.portalPaused || world.orientationPaused || world.drivingBmw || world.ridingTrain || world.grandFinale.active) return;
    if (document.querySelector('.museum-modal.open')) return;
    // Seamlessly auto-trigger Chapters 2..8 across EVERY Paris & Louvre landmark once on first arrival!
    const chIdx = STORY_CHAPTERS.findIndex((c, i) => i > 0 && c.wpIdx === wpIdx);
    if (chIdx > 0 && !autoTriggeredChapters.has(chIdx) && !storySelections[chIdx]) {
      window.setTimeout(() => {
        if (!document.querySelector('.museum-modal.open') && !world.portalPaused && !world.drivingBmw && !world.ridingTrain && activeChoiceChapterIdx < 0) {
          openStoryChoice(chIdx, false);
        }
      }, 1150);
    }
  }

  // ==================== GRAND FINALE CINEMATIC FILM & BRANCHING ENDING SHOWCASE ====================
  const clearFinaleCredits = () => {
    finaleCreditTimers.forEach((id) => clearTimeout(id));
    finaleCreditTimers = [];
    if (gfCreditsStage) gfCreditsStage.classList.remove('visible');
  };

  const openEndingModal = (endingId) => {
    const ending = STORY_ENDINGS[endingId] || STORY_ENDINGS.artist;
    lastEndingIdShown = ending.id;
    unlockedEndings.add(ending.id);
    persistUnlockedEndings();

    document.getElementById('em-badge').textContent = `${ending.badgeAr} • النهايات المكتشفة: ${unlockedEndings.size} / 3`;
    document.getElementById('em-title').textContent = ending.titleAr;
    document.getElementById('em-subtitle').textContent = ending.subtitleAr;
    document.getElementById('em-epilogue').textContent = ending.epilogueAr;

    const recapHost = document.getElementById('em-choices-recap');
    const chosenItems = storySelections.filter(Boolean);
    if (chosenItems.length) {
      recapHost.replaceChildren(...chosenItems.map((item) => {
        const card = el('div', 'em-recap-item');
        card.append(el('strong', '', `${item.icon} ${item.titleAr}`), el('span', '', item.tagAr));
        return card;
      }));
    } else {
      const card = el('div', 'em-recap-item');
      card.append(el('strong', '', '✨ عرض ختامي مباشر'), el('span', '', 'يمكنكِ خوض فصول القصة الثمانية المترابطة من «سجل القصة» لاكتشاف النهايات الثلاث كلها.'));
      recapHost.replaceChildren(card);
    }

    const strip = document.getElementById('em-unlocked-strip');
    strip.replaceChildren(...Object.values(STORY_ENDINGS).map((end) => {
      const done = unlockedEndings.has(end.id);
      return el('span', `seal-chip${done ? ' found' : ''}`, `${done ? '✓' : '○'} ${end.shortAr}`);
    }));

    audio.sparkleChime();
    openModal('ending-modal');
  };

  function handleGrandFinaleState(active, endingId) {
    if (active) {
      document.body.classList.add('grand-finale-active');
      if (cinemaLetterbox) cinemaLetterbox.classList.add('active');
      if (grandFinaleOverlay) {
        grandFinaleOverlay.classList.add('open');
        grandFinaleOverlay.setAttribute('aria-hidden', 'false');
      }
    } else {
      clearFinaleCredits();
      document.body.classList.remove('grand-finale-active');
      if (cinemaLetterbox && !document.body.classList.contains('story-choice-active')) {
        cinemaLetterbox.classList.remove('active');
      }
      if (grandFinaleOverlay) {
        grandFinaleOverlay.classList.remove('open');
        grandFinaleOverlay.setAttribute('aria-hidden', 'true');
      }
      if (!suppressEndingOnFinaleStop) {
        if (storyDirector && storyDirector.mode === 'story') {
          emitBridge('onFinaleFinished', { endingId: endingId || computeDominantEndingId() });
        } else {
          openEndingModal(endingId || computeDominantEndingId());
        }
      }
      suppressEndingOnFinaleStop = false;
    }
  }

  const startGrandFinaleExperience = (endingOverride = null) => {
    const endingId = endingOverride || computeDominantEndingId();
    const ending = STORY_ENDINGS[endingId] || STORY_ENDINGS.artist;
    closeStoryChoiceOverlay(false);
    document.querySelectorAll('.museum-modal.open').forEach((m) => closeModal(m.id));
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    unlockedEndings.add(ending.id);
    persistUnlockedEndings();

    if (gfEndingTag) gfEndingTag.textContent = `🎬 ${ending.shortAr} • العرض الختامي السينمائي`;
    suppressEndingOnFinaleStop = false;
    world.startGrandFinaleFlight(ending.id);
    audio.sparkleChime();

    clearFinaleCredits();
    const slides = [
      { at: 350, kicker: '🎬 القبة الملكية • احتفال العام التاسع عشر', title: ending.titleAr, sub: ending.subtitleAr },
      { at: 3200, kicker: '✨ الصعود عبر القبة الذهبية إلى سماء باريس', title: 'عائلتكِ معكِ دائماً في كل خطوة', sub: SITE_CONFIG.familySignOffAr },
      { at: 7200, kicker: '✈️ رسالة لا تُنسى من سماء باريس واللوفر', title: 'الثانوية ليست آخر الطريق بل هي البداية', sub: 'ثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف' },
      { at: 10900, kicker: '🌌 انظري للسماء فوق متحف اللوفر الآن', title: 'YOMNA • 19 — الفنانة القادمة', sub: 'عروض الدرونز المضيئة تكتب اسمكِ في سماء باريس احتفالاً بكِ' },
      { at: 14100, kicker: '✦ HEY EDITION • 5 DECEMBER 2026 ✦', title: 'كل عامٍ وأنتِ متألقة وسعيدة يا يمنى', sub: 'التصميم والتطوير بواسطة ENG / Mohamed Tarek' },
    ];
    slides.forEach((sl) => {
      finaleCreditTimers.push(window.setTimeout(() => {
        if (!gfCreditsStage) return;
        gfCreditsStage.classList.remove('visible');
        finaleCreditTimers.push(window.setTimeout(() => {
          gfCreditKicker.textContent = sl.kicker;
          gfCreditTitle.textContent = sl.title;
          gfCreditSub.textContent = sl.sub;
          gfCreditsStage.classList.add('visible');
        }, 240));
      }, sl.at));
    });
  };

  if (gfSkipBtn) gfSkipBtn.addEventListener('click', () => { world.stopGrandFinaleFlight(); });
  const emCertBtn = document.getElementById('em-cert-btn');
  if (emCertBtn) emCertBtn.addEventListener('click', () => downloadEndingCertificatePng(STORY_ENDINGS[lastEndingIdShown] || STORY_ENDINGS.artist));
  const emReplayBtn = document.getElementById('em-replay-finale-btn');
  if (emReplayBtn) emReplayBtn.addEventListener('click', () => startGrandFinaleExperience(lastEndingIdShown));
  const emResetBtn = document.getElementById('em-reset-story-btn');
  if (emResetBtn) {
    emResetBtn.addEventListener('click', () => {
      resetFullStoryCampaign();
      closeModal('ending-modal');
      openStoryChoice(0, true);
    });
  }

  // ==================== MODAL 10: COMFORT JAR FOR THANAWEYA AMMA («برطمان الطمأنينة») ====================
  let activeJarMood = 'stress';
  const jarMoodCursor = { stress: 0, tired: 0, exam: 0, joy: 0 };
  const jarMoodLabels = {
    stress: '😰 ورقة تهدئة للقلق والضغط',
    tired: '🥱 ورقة راحة ودعم وقت التعب',
    exam: '📝 ورقة ثقة وطمأنينة قبل الامتحان',
    joy: '✨ ورقة فرح وفخر بعامكِ الـ 19',
  };
  const cjNoteTag = document.getElementById('cj-note-tag');
  const cjNoteText = document.getElementById('cj-note-text');
  const drawComfortJarNote = (advance = true) => {
    const list = COMFORT_JAR_NOTES[activeJarMood] || COMFORT_JAR_NOTES.stress;
    const idx = jarMoodCursor[activeJarMood] % list.length;
    if (advance) jarMoodCursor[activeJarMood] = (idx + 1) % list.length;
    if (cjNoteTag) cjNoteTag.textContent = `${jarMoodLabels[activeJarMood]} (${idx + 1} / ${list.length})`;
    if (cjNoteText) cjNoteText.textContent = `«${list[idx]}»`;
  };
  drawComfortJarNote(false);
  document.querySelectorAll('#cj-mood-tabs .cj-mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeJarMood = btn.dataset.mood || 'stress';
      document.querySelectorAll('#cj-mood-tabs .cj-mood-btn').forEach((b) => b.classList.toggle('active', b === btn));
      drawComfortJarNote(true);
      audio.chime();
    });
  });
  const cjDrawBtn = document.getElementById('cj-draw-btn');
  if (cjDrawBtn) {
    cjDrawBtn.addEventListener('click', () => {
      drawComfortJarNote(true);
      audio.sparkleChime();
      emitBridge('onComfortJarDrawn');
    });
  }

  // ==================== MODAL 11: PONT DES ARTS 8 LIVE REAL-TIME FAMILY LOVE LOCKS («سور أقفال باريس») ====================
  const llGrid = document.getElementById('ll-locks-grid');
  const llModalSub = document.getElementById('ll-modal-sub');
  const llPrayerBox = document.getElementById('ll-prayer-box');
  const llPrayerFrom = document.getElementById('ll-prayer-from');
  const llVerifiedBadge = document.getElementById('ll-verified-badge');
  const llPrayerText = document.getElementById('ll-prayer-text');
  const llWriterBox = document.getElementById('ll-writer-box');
  const llWriterLabel = document.getElementById('ll-writer-label');
  const llTextarea = document.getElementById('ll-textarea');
  const llSendBtn = document.getElementById('ll-send-btn');
  const llWriterStatus = document.getElementById('ll-writer-status');

  const realLockMessages = new Map();
  let selectedLockId = null;

  function renderLoveLocksPrayer(lk, speakNow = false) {
    if (!lk || !llPrayerBox) return;
    const realEntry = realLockMessages.get(lk.id);
    if (realEntry) {
      llPrayerBox.classList.add('is-real');
      if (llVerifiedBadge) llVerifiedBadge.classList.remove('panel-hidden');
      if (llPrayerFrom) llPrayerFrom.textContent = `🔓 قفل ${lk.nameAr} (${lk.roleAr})`;
      if (llPrayerText) llPrayerText.textContent = `«${realEntry.message}»`;
      if (speakNow) audio.speakAr(realEntry.message);
    } else {
      llPrayerBox.classList.remove('is-real');
      if (llVerifiedBadge) llVerifiedBadge.classList.add('panel-hidden');
      if (llPrayerFrom) llPrayerFrom.textContent = `🔒 قفل ${lk.nameAr} (${lk.roleAr})`;
      if (llPrayerText) {
        const isOwn = activeRole && activeRole.id === lk.id;
        llPrayerText.textContent = isOwn
          ? 'لم تكتب رسالتك على هذا القفل بعد. اكتب رسالتك الحقيقية في الخانة بالأسفل لتظهر ليمنى فوراً بعلامة خضراء.'
          : 'لم تُكتب رسالة حقيقية على هذا القفل بعد. عند كتابتها ستظهر هنا تلقائياً بعلامة خضراء.';
      }
    }
  }

  function renderLoveLocksWriter() {
    if (!llWriterBox || !activeRole) return;
    const ownLock = FAMILY_LOVE_LOCKS.find((item) => item.id === activeRole.id);
    const shouldShow = Boolean(ownLock && (!activeRole.isHonoree || selectedLockId === activeRole.id));
    llWriterBox.classList.toggle('panel-hidden', !shouldShow);
    if (!shouldShow || !ownLock) return;

    const existing = realLockMessages.get(ownLock.id);
    if (llWriterLabel) {
      llWriterLabel.textContent = activeRole.isHonoree
        ? '✍️ اكتبي وعدكِ الحقيقي لنفسكِ على قفل يمنى'
        : `✍️ اكتب رسالتك الحقيقية ليمنى على قفل ${ownLock.nameAr}`;
    }
    if (existing && !existing.isMine) {
      if (llTextarea) {
        llTextarea.value = existing.message;
        llTextarea.disabled = true;
      }
      if (llSendBtn) {
        llSendBtn.disabled = true;
        llSendBtn.textContent = '🟢 تم تثبيت رسالتك الحقيقية على القفل';
      }
      if (llWriterStatus) llWriterStatus.textContent = '🟢 رسالتك محفوظة بالفعل وتظهر ليمنى بعلامة خضراء.';
    } else {
      if (llTextarea) {
        llTextarea.disabled = false;
        if (existing && existing.isMine && !llTextarea.value.trim()) {
          llTextarea.value = existing.message;
        }
      }
      if (llSendBtn) {
        llSendBtn.disabled = false;
        llSendBtn.textContent = existing
          ? '🔐 تحديث رسالتك الحقيقية على القفل'
          : '🔐 حفظ رسالتك الحقيقية على القفل';
      }
    }
  }

  function renderLoveLocksModal(autoFocusOwn = false) {
    if (!llGrid) return;
    const realCount = realLockMessages.size;
    if (llModalSub) {
      if (activeRole?.isHonoree) {
        llModalSub.textContent = realCount > 0
          ? `وصلت لكِ الآن ${realCount} من 8 رسائل حقيقية بعلامة خضراء من عائلتكِ. اضغطي على أي قفل لقراءته.`
          : 'اضغطي على أي قفل لتفقّد الرسائل الحقيقية التي يكتبها أفراد العائلة ليمنى بعلامة خضراء.';
      } else {
        llModalSub.textContent = `يمكنك كتابة رسالتك الحقيقية ليمنى على قفلك (${activeRole?.nameAr || ''}) بالأسفل لتظهر لها فوراً بعلامة خضراء، كما يمكنك قراءة الرسائل الحقيقية الأخرى (${realCount} / 8).`;
      }
    }

    if (autoFocusOwn && activeRole && !activeRole.isHonoree) {
      selectedLockId = activeRole.id;
      if (llWriterStatus) llWriterStatus.textContent = '';
      const mine = realLockMessages.get(activeRole.id);
      if (llTextarea) llTextarea.value = mine ? mine.message : '';
    } else if (autoFocusOwn && activeRole?.isHonoree) {
      if (llWriterStatus) llWriterStatus.textContent = '';
    }

    const lockBtns = FAMILY_LOVE_LOCKS.map((lk) => {
      const hasReal = realLockMessages.has(lk.id);
      const isOwn = Boolean(activeRole && activeRole.id === lk.id);
      const b = el(
        'button',
        `ll-lock-btn${hasReal ? ' has-real-msg unlocked' : ''}${isOwn ? ' is-own-lock' : ''}${selectedLockId === lk.id ? ' active-lock' : ''}`
      );
      b.type = 'button';
      const icon = el('span', 'll-lock-icon', hasReal ? '🔓' : '🔒');
      const statusChip = hasReal
        ? el('span', 'll-real-chip', '🟢 رسالة حقيقية')
        : el('span', `ll-wait-chip${isOwn ? ' own' : ''}`, isOwn ? '✍️ اكتب رسالتك' : 'في الانتظار');
      b.append(icon, el('span', '', lk.nameAr), el('span', 'll-lock-role', lk.roleAr), statusChip);
      b.addEventListener('click', () => {
        selectedLockId = lk.id;
        renderLoveLocksModal(false);
        renderLoveLocksPrayer(lk, true);
        audio.sparkleChime();
        emitBridge('onLocksInspected', { id: lk.id, count: realLockMessages.size });
      });
      return b;
    });
    llGrid.replaceChildren(...lockBtns);

    const activeLock = FAMILY_LOVE_LOCKS.find((item) => item.id === selectedLockId);
    if (activeLock) {
      renderLoveLocksPrayer(activeLock, false);
    } else if (llPrayerBox) {
      llPrayerBox.classList.remove('is-real');
      if (llVerifiedBadge) llVerifiedBadge.classList.add('panel-hidden');
      if (llPrayerFrom) llPrayerFrom.textContent = 'اختاري قفلاً من الأعلى لقراءة رسالته';
      if (llPrayerText) {
        llPrayerText.textContent = realCount > 0
          ? `توجد الآن ${realCount} رسائل حقيقية تحمل العلامة الخضراء من أفراد العائلة.`
          : 'كل رسالة حقيقية يكتبها أحد أفراد العائلة على قفله تظهر هنا فوراً بعلامة خضراء.';
      }
    }
    renderLoveLocksWriter();
  }

  if (llSendBtn && llTextarea) {
    llSendBtn.addEventListener('click', async () => {
      if (!activeRole) return;
      const ownLock = FAMILY_LOVE_LOCKS.find((item) => item.id === activeRole.id);
      if (!ownLock) return;
      const msg = sanitizeText(llTextarea.value, 220);
      if (msg.length < 3) {
        if (llWriterStatus) llWriterStatus.textContent = 'يرجى كتابة رسالة قصيرة من 3 أحرف على الأقل.';
        return;
      }
      llSendBtn.disabled = true;
      if (llWriterStatus) llWriterStatus.textContent = '⏳ جاري حفظ رسالتك الحقيقية سحابياً...';
      const res = await cloudVault.publishLockMessage(ownLock.id, msg);
      llSendBtn.disabled = false;
      if (res.ok) {
        realLockMessages.set(ownLock.id, {
          lockId: ownLock.id,
          message: res.message || msg,
          timestamp: Date.now(),
          isMine: true,
        });
        selectedLockId = ownLock.id;
        audio.sparkleChime();
        renderLoveLocksModal(false);
        renderLoveLocksPrayer(ownLock, false);
        if (llWriterStatus) llWriterStatus.textContent = '🟢 تم حفظ رسالتك الحقيقية بنجاح وستظهر ليمنى فوراً بعلامة خضراء.';
        emitBridge('onLocksInspected', { id: ownLock.id, count: realLockMessages.size });
      } else if (res.reason === 'sealed_by_owner_device') {
        if (llWriterStatus) llWriterStatus.textContent = '🔒 تم تثبيت رسالة حقيقية على هذا القفل مسبقاً من جهاز آخر.';
      } else {
        if (llWriterStatus) llWriterStatus.textContent = '⚠️ تعذّر الاتصال بالسحابة حالياً، يرجى التأكد من الإنترنت والمحاولة مرة أخرى.';
      }
    });
  }

  cloudVault.subscribeLocks((entry) => {
    if (entry.deleted) realLockMessages.delete(entry.lockId);
    else realLockMessages.set(entry.lockId, entry);
    renderLoveLocksModal(false);
  });
  renderLoveLocksModal(false);

  // ==================== MODAL 12: STAR YOMNA TELESCOPE EYEPIECE («تلسكوب النجمة يمنى») ====================
  const teleCanvas = document.getElementById('star-eyepiece-canvas');
  const tctx = teleCanvas ? teleCanvas.getContext('2d') : null;
  const bgStars = Array.from({ length: 110 }, (_, i) => ({
    x: ((i * 73) % 360) + 10,
    y: ((i * 137) % 360) + 10,
    r: 0.7 + (i % 4) * 0.45,
    ph: i * 0.63,
  }));
  // Constellation coordinates forming gleaming "19" in Paris night sky!
  const const19Pts = [
    [136, 132], [156, 112], [156, 252], [134, 252], [178, 252],
    [248, 152], [234, 116], [204, 118], [196, 150], [218, 174], [248, 166], [244, 224], [216, 254], [194, 246],
  ];
  const const19Edges = [
    [0, 1], [1, 2], [3, 4],
    [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 5], [10, 11], [11, 12], [12, 13],
  ];
  stopTelescopeRender = () => {
    if (telescopeRaf) { cancelAnimationFrame(telescopeRaf); telescopeRaf = 0; }
  };
  const startTelescopeRender = () => {
    if (!tctx) return;
    stopTelescopeRender();
    const drawFrame = (ms) => {
      const sec = ms * 0.001;
      const W = teleCanvas.width, H = teleCanvas.height, cx = W * 0.5, cy = H * 0.5;
      const bg = tctx.createRadialGradient(cx, cy - 20, 18, cx, cy, W * 0.52);
      bg.addColorStop(0, '#14234a'); bg.addColorStop(0.55, '#091228'); bg.addColorStop(1, '#03060f');
      tctx.fillStyle = bg; tctx.fillRect(0, 0, W, H);

      // Soft nebula glow
      const neb = tctx.createRadialGradient(cx + 12, cy - 6, 10, cx, cy, 130);
      neb.addColorStop(0, 'rgba(130, 198, 255, 0.22)'); neb.addColorStop(1, 'rgba(130, 198, 255, 0)');
      tctx.fillStyle = neb; tctx.fillRect(0, 0, W, H);

      // Twinkling background starfield
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const a = 0.35 + Math.sin(sec * 2.2 + s.ph) * 0.35;
        tctx.fillStyle = `rgba(225, 240, 255, ${a.toFixed(2)})`;
        tctx.beginPath(); tctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); tctx.fill();
      }

      // Golden constellation lines for "19"
      tctx.strokeStyle = 'rgba(245, 199, 107, 0.72)';
      tctx.lineWidth = 1.8;
      tctx.beginPath();
      for (const [a, b] of const19Edges) {
        tctx.moveTo(const19Pts[a][0], const19Pts[a][1]);
        tctx.lineTo(const19Pts[b][0], const19Pts[b][1]);
      }
      tctx.stroke();

      // Luminous constellation stars
      for (let i = 0; i < const19Pts.length; i++) {
        const [x, y] = const19Pts[i];
        const pulse = 3.2 + Math.sin(sec * 3.1 + i) * 1.1;
        const glow = tctx.createRadialGradient(x, y, 0.5, x, y, pulse * 3.2);
        glow.addColorStop(0, 'rgba(255, 248, 214, 0.98)');
        glow.addColorStop(0.45, 'rgba(245, 199, 107, 0.55)');
        glow.addColorStop(1, 'rgba(245, 199, 107, 0)');
        tctx.fillStyle = glow;
        tctx.beginPath(); tctx.arc(x, y, pulse * 3.2, 0, Math.PI * 2); tctx.fill();
        tctx.fillStyle = '#fff9e6';
        tctx.beginPath(); tctx.arc(x, y, 2.3, 0, Math.PI * 2); tctx.fill();
      }

      // Brass telescope crosshair & lens vignette
      tctx.strokeStyle = 'rgba(245, 199, 107, 0.22)';
      tctx.lineWidth = 1;
      tctx.beginPath();
      tctx.arc(cx, cy, W * 0.44, 0, Math.PI * 2);
      tctx.moveTo(cx - 18, cy); tctx.lineTo(cx + 18, cy);
      tctx.moveTo(cx, cy - 18); tctx.lineTo(cx, cy + 18);
      tctx.stroke();

      tctx.fillStyle = '#ffeab0';
      tctx.font = '700 11px Cinzel, serif';
      tctx.textAlign = 'center';
      tctx.fillText('STAR YOMNA  •  CONSTELLATION XIX', cx, H - 56);

      telescopeRaf = requestAnimationFrame(drawFrame);
    };
    telescopeRaf = requestAnimationFrame(drawFrame);
  };

  // ==================== PRO LIVE EVENTS, WEATHER & TOOLS TRAY ====================
  const timeModes = ['sunset', 'day', 'night', 'gallery'];
  let timeIdx = 0;
  timeBtn.addEventListener('click', () => {
    timeIdx = (timeIdx + 1) % timeModes.length;
    const mode = timeModes[timeIdx]; world.setTimeOfDay(mode); audio.chime();
    const msgs = { sunset: '🌇 إضاءة غروب باريس الذهبي.', day: '☀️ إضاءة نهار باريس الصافي.', night: '🌙 ليل باريس الساحر مع القمر والنجوم وكشّاف برج إيفل.', gallery: '🏛️ أجواء الأتيليه الملكي الدافئة.' };
    showToast(msgs[mode] || msgs.sunset, 3400);
  });

  document.getElementById('gt-tools-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    const open = toolsTray.classList.toggle('open'); toolsTray.setAttribute('aria-hidden', String(!open));
  });
  document.addEventListener('click', (e) => {
    if (!toolsTray.contains(e.target) && !e.target.closest('#gt-tools-btn')) {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    }
  });

  const triggerTrainRide = () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    if (world.enterParisTrainRide()) audio.trainHorn();
  };

  // ==================== NEW V32 PRO TOOLS: STORY CHOICES, DRONE SHOW, FINALE, LOVE LOCKS, JAR, TELESCOPE & AMBIENCE ====================
  const openNextStoryChoiceOrEnding = () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    if (storyDirector) {
      storyDirector.setMode('story');
      return;
    }
    const nextIdx = storySelections.findIndex((s) => !s);
    if (nextIdx >= 0) {
      openStoryChoice(nextIdx, true);
    } else {
      openEndingModal(computeDominantEndingId());
    }
  };
  const gtStoryChoiceBtn = document.getElementById('gt-story-choice-btn');
  if (gtStoryChoiceBtn) gtStoryChoiceBtn.addEventListener('click', openNextStoryChoiceOrEnding);
  const storyQuickBtn = document.getElementById('story-quick-btn');
  if (storyQuickBtn) storyQuickBtn.addEventListener('click', openNextStoryChoiceOrEnding);
  const openStoryJournalModal = () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    renderStoryJournal();
    audio.chime();
    openModal('story-journal-modal');
  };
  const gtJournalBtn = document.getElementById('gt-journal-btn');
  if (gtJournalBtn) gtJournalBtn.addEventListener('click', openStoryJournalModal);
  const storyJournalQuickBtn = document.getElementById('story-journal-quick-btn');
  if (storyJournalQuickBtn) storyJournalQuickBtn.addEventListener('click', openStoryJournalModal);
  const gtDronesBtn = document.getElementById('gt-drones-btn');
  if (gtDronesBtn) {
    gtDronesBtn.addEventListener('click', () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      world.focusLouvreDroneShow(-1);
      audio.sparkleChime();
      showToast('🌌 انظر للسماء فوق متحف اللوفر: عرض الدرونز الـ 3D المضيئة يتشكّل بين 19 ونجمة اللوفر وباليت الفن واسم YOMNA.', 6400);
    });
  }
  const gtFinaleBtn = document.getElementById('gt-finale-btn');
  if (gtFinaleBtn) {
    gtFinaleBtn.addEventListener('click', () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      startGrandFinaleExperience();
    });
  }
  const gtLocksBtn = document.getElementById('gt-locks-btn');
  if (gtLocksBtn) {
    gtLocksBtn.addEventListener('click', () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      world.teleportToWaypoint(4, false);
      renderLoveLocksModal(true);
      audio.sparkleChime();
      openModal('love-locks-modal');
    });
  }
  const gtJarBtn = document.getElementById('gt-jar-btn');
  if (gtJarBtn) {
    gtJarBtn.addEventListener('click', () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      drawComfortJarNote(true);
      audio.chime();
      openModal('comfort-jar-modal');
    });
  }
  const gtTelescopeBtn = document.getElementById('gt-telescope-btn');
  if (gtTelescopeBtn) {
    gtTelescopeBtn.addEventListener('click', () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      world.enterParisHouseBalcony(true);
      audio.sparkleChime();
      openModal('telescope-modal');
      startTelescopeRender();
    });
  }
  const gtAmbienceBtn = document.getElementById('gt-ambience-btn');
  if (gtAmbienceBtn) {
    gtAmbienceBtn.addEventListener('click', () => {
      const on = audio.toggleAmbience();
      gtAmbienceBtn.setAttribute('aria-pressed', String(on));
      gtAmbienceBtn.textContent = on ? '🎧 صوت النافورات الحية ومحرك BMW: مفعّل' : '🔇 صوت النافورات الحية ومحرك BMW: متوقف';
      showToast(on ? '🎧 تم تفعيل صوت نافورات اللوفر الحية ومحرك BMW التفاعلي.' : '🔇 تم كتم الأصوات المحيطة للنافورات والمحرك.', 3200);
    });
  }
  const gtTrainTopBtn = document.getElementById('gt-train-top-btn');
  if (gtTrainTopBtn) gtTrainTopBtn.addEventListener('click', triggerTrainRide);
  const gtTrainBtn = document.getElementById('gt-train-btn');
  if (gtTrainBtn) gtTrainBtn.addEventListener('click', triggerTrainRide);
  const trainHornBtn = document.getElementById('train-horn-btn');
  if (trainHornBtn) trainHornBtn.addEventListener('click', () => audio.trainHorn());
  const trainExitBtn = document.getElementById('train-exit-btn');
  if (trainExitBtn) trainExitBtn.addEventListener('click', () => world.exitParisTrainRide(false));

  document.getElementById('gt-bmw-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    if (world.enterBmwDrive()) audio.carHorn();
    else showToast('🚗 جاري تحميل سيارة BMW، حاول مرة أخرى خلال لحظة.', 3200);
  });
  document.getElementById('gt-rockets-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    if (world.playerPos.z < 12) world.teleportToWaypoint(4, false);
    world.targetPitch = 0.24;
    world.launchLouvreRocketShow();
    audio.sparkleChime();
    showToast('🚀 انطلقت صواريخ وألعاب نارية متواصلة في السماء فوق متحف اللوفر احتفالاً بيمنى. ✨', 5600);
  });
  document.getElementById('gt-planes-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    world.focusSkyBannerPlanes();
    audio.chime();
    showToast('✈️ انظر للسماء الآن: طائرات باريس تحمل بانر «الثانوية ليست آخر الطريق بل هي البداية».', 6000);
  });
  const beaconBtn = document.getElementById('gt-beacon-btn');
  if (beaconBtn) {
    beaconBtn.addEventListener('click', () => {
      const on = world.toggleDestinationBeacon();
      beaconBtn.setAttribute('aria-pressed', String(on));
      beaconBtn.textContent = on ? '🧭 شعاع إرشاد اللوفر السماوي: مفعّل' : '🧭 شعاع إرشاد اللوفر السماوي: مخفي';
      audio.chime();
      showToast(on ? '🧭 تم تفعيل الشعاع الذهبي السماوي فوق متحف اللوفر والتورتة حتى لا تتوه أبداً.' : 'تم إخفاء الشعاع الإرشادي السماوي.', 3600);
    });
  }
  const fullscreenBtn = document.getElementById('gt-fullscreen-btn');
  if (fullscreenBtn) {
    const syncFsLabel = () => {
      const isFs = Boolean(document.fullscreenElement);
      fullscreenBtn.setAttribute('aria-pressed', String(isFs));
      fullscreenBtn.textContent = isFs ? '⛶ الخروج من ملء الشاشة' : '⛶ وضع ملء الشاشة (رؤية أوسع)';
    };
    document.addEventListener('fullscreenchange', syncFsLabel);
    fullscreenBtn.addEventListener('click', async () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        showToast('📱 يمكنك تفعيل ملء الشاشة عبر تثبيت التطبيق على الشاشة الرئيسية.', 3800);
      }
      syncFsLabel();
    });
  }
  const quickSnapBtn = document.getElementById('gt-quick-snap-btn');
  if (quickSnapBtn) {
    quickSnapBtn.addEventListener('click', () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      world.captureLouvrePostcard(PHOTO_FILTERS[filterIdx].css);
      audio.chime();
      showToast('📸 تم التقاط وحفظ بطاقة باريس ومتحف اللوفر التذكارية بجودة عالية.', 4200);
    });
  }
  document.getElementById('gt-house-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    const goUp = !world.inHouseUpperFloor;
    world.enterParisHouseBalcony(goUp);
    audio.chime();
    showToast(
      goUp
        ? '🏠 صعدت إلى الطابق الثاني وشرفة منزل باريس المطلة على الشانزليزيه وبرج إيفل.'
        : '🚶 نزلت من منزل باريس إلى الشارع.',
      5000
    );
  });

  // ==================== INTERACTIVE BMW DRIVING COCKPIT (WHEEL, GAS, BRAKE, SPORT, CAM) ====================
  const bmwSportBtn = document.getElementById('bmw-sport-btn');
  if (bmwSportBtn) {
    bmwSportBtn.addEventListener('click', () => {
      const on = world.toggleBmwSportMode();
      bmwSportBtn.setAttribute('aria-pressed', String(on));
      bmwSportBtn.textContent = on ? '🔥 سبورت مفعّل' : '⚡ سبورت';
      audio.chime();
      showToast(on ? '🔥 تم تفعيل وضع BMW Sport Turbo بسرعة مضاعفة.' : '⚡ عادت BMW إلى وضع القيادة السلس الهادئ.', 3000);
    });
  }
  const bmwCamBtn = document.getElementById('bmw-cam-btn');
  if (bmwCamBtn) {
    bmwCamBtn.addEventListener('click', () => {
      const mode = world.toggleBmwCameraMode();
      bmwCamBtn.textContent = mode === 'cockpit' ? '🎥 داخلية' : '🎥 خلفية';
      audio.chime();
    });
  }
  document.getElementById('bmw-paint-btn').addEventListener('click', () => {
    const p = world.cycleBmwPaint(); audio.chime();
    showToast(`🎨 تم تغيير طلاء BMW Clearcoat إلى: ${p.labelAr}`, 2800);
  });
  document.getElementById('bmw-horn-btn').addEventListener('click', () => audio.carHorn());
  document.getElementById('bmw-exit-btn').addEventListener('click', () => world.exitBmwDrive());

  // Silky Rotary + Horizontal Hybrid BMW Steering Wheel (True Multi-Touch pointerId Isolated!)
  let wheelPointerId = null, wheelCenter = { x: 0, y: 0 }, wheelLastAng = 0, wheelAccumRad = 0, wheelStartX = 0, wheelUsedRotary = false;
  if (bmwWheelCtrl) {
    bmwWheelCtrl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (wheelPointerId !== null) return;
      wheelPointerId = e.pointerId;
      bmwWheelCtrl.setPointerCapture(e.pointerId);
      audio.ensure();
      const r = bmwWheelCtrl.getBoundingClientRect();
      wheelCenter = { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
      const distFromCtr = Math.hypot(e.clientX - wheelCenter.x, e.clientY - wheelCenter.y);
      wheelUsedRotary = distFromCtr > r.width * 0.16;
      wheelLastAng = Math.atan2(e.clientY - wheelCenter.y, e.clientX - wheelCenter.x);
      wheelAccumRad = 0;
      wheelStartX = e.clientX;
    });
    bmwWheelCtrl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== wheelPointerId) return;
      e.stopPropagation();
      let steer = 0;
      if (wheelUsedRotary) {
        const ang = Math.atan2(e.clientY - wheelCenter.y, e.clientX - wheelCenter.x);
        let delta = ang - wheelLastAng;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        wheelLastAng = ang;
        wheelAccumRad = Math.max(-2.1, Math.min(2.1, wheelAccumRad + delta));
        steer = Math.max(-1, Math.min(1, wheelAccumRad / 1.45));
      } else {
        steer = Math.max(-1, Math.min(1, (e.clientX - wheelStartX) / 54));
      }
      world.setBmwWheelSteer(steer);
    });
    const endWheelDrag = (e) => {
      if (e.pointerId !== wheelPointerId) return;
      wheelPointerId = null;
      wheelAccumRad = 0;
      world.setBmwWheelSteer(0);
    };
    bmwWheelCtrl.addEventListener('pointerup', endWheelDrag);
    bmwWheelCtrl.addEventListener('pointercancel', endWheelDrag);
  }
  const bindHoldSteer = (btnEl, dir) => {
    if (!btnEl) return;
    let btnPid = null;
    btnEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      btnPid = e.pointerId;
      btnEl.setPointerCapture(e.pointerId);
      btnEl.classList.add('active');
      audio.ensure();
      world.setBmwWheelSteer(dir);
    });
    const stop = (e) => {
      if (e.pointerId !== btnPid) return;
      btnPid = null;
      btnEl.classList.remove('active');
      world.setBmwWheelSteer(0);
    };
    btnEl.addEventListener('pointerup', stop);
    btnEl.addEventListener('pointercancel', stop);
  };
  bindHoldSteer(document.getElementById('bmw-steer-left'), -1);
  bindHoldSteer(document.getElementById('bmw-steer-right'), 1);

  // Interactive Gas & Brake Pedals (Strict Multi-Touch pointerId Isolation!)
  let gasPid = null, brakePid = null;
  if (bmwGasPedal) {
    bmwGasPedal.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      gasPid = e.pointerId;
      bmwGasPedal.setPointerCapture(e.pointerId);
      audio.ensure();
      gasPedalHeld = true;
      bmwGasPedal.classList.add('pressed');
      world.setBmwPedalInput(gasPedalHeld, brakePedalHeld);
    });
    const endGas = (e) => {
      if (e.pointerId !== gasPid) return;
      gasPid = null;
      gasPedalHeld = false;
      bmwGasPedal.classList.remove('pressed');
      world.setBmwPedalInput(gasPedalHeld, brakePedalHeld);
    };
    bmwGasPedal.addEventListener('pointerup', endGas);
    bmwGasPedal.addEventListener('pointercancel', endGas);
  }
  if (bmwBrakePedal) {
    bmwBrakePedal.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      brakePid = e.pointerId;
      bmwBrakePedal.setPointerCapture(e.pointerId);
      audio.ensure();
      brakePedalHeld = true;
      bmwBrakePedal.classList.add('pressed');
      world.setBmwPedalInput(gasPedalHeld, brakePedalHeld);
    });
    const endBrake = (e) => {
      if (e.pointerId !== brakePid) return;
      brakePid = null;
      brakePedalHeld = false;
      bmwBrakePedal.classList.remove('pressed');
      world.setBmwPedalInput(gasPedalHeld, brakePedalHeld);
    };
    bmwBrakePedal.addEventListener('pointerup', endBrake);
    bmwBrakePedal.addEventListener('pointercancel', endBrake);
  }

  document.getElementById('gt-cab-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    world.startBoulevardCabRide(); audio.chime();
  });
  document.getElementById('gt-lanterns-btn').addEventListener('click', triggerSkyLanternsEvent);
  document.getElementById('gt-sparkle-btn').addEventListener('click', triggerEiffelSparkleEvent);
  document.getElementById('gt-paint-wall-btn').addEventListener('click', () => openModal('studio-wall-modal'));
  document.getElementById('gt-drone-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    world.startDroneTour(); audio.chime();
    showToast('🚁 جولة الدرون السينمائية فوق مدينة باريس ومتحف اللوفر.', 4500);
  });
  document.getElementById('gt-fountain-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    world.teleportToWaypoint(4, false); setTimeout(triggerCoinFountain, 320);
  });

  const weatherModes = ['clear', 'rain', 'petals'];
  let wIdx = 0;
  document.getElementById('gt-weather-btn').addEventListener('click', () => {
    wIdx = (wIdx + 1) % weatherModes.length;
    const mode = weatherModes[wIdx]; world.setWeather(mode); audio.chime();
    const msgs = { clear: '☀️ عادت أجواء باريس الصافية مع أوراق الخريف الذهبية.', rain: '🌧️ هطل مطر باريس الهادئ مع لمعان الأسفلت والشارع.', petals: '🌸 تتساقط بتلات ربيع باريس الوردية على الشانزليزيه.' };
    showToast(msgs[mode], 3800);
  });

  const voiceBtn = document.getElementById('gt-voice-btn');
  voiceBtn.addEventListener('click', () => {
    audio.voiceEnabled = !audio.voiceEnabled;
    voiceBtn.setAttribute('aria-pressed', String(audio.voiceEnabled));
    voiceBtn.textContent = audio.voiceEnabled ? '🗣️ الدليل الصوتي العربي: شغّال' : '🗣️ الدليل الصوتي العربي: متوقف';
    if (audio.voiceEnabled) audio.speakAr('تم تشغيل الدليل الصوتي لجولة باريس ومتحف اللوفر.');
    else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  const audioBtn = document.getElementById('gt-audio-btn');
  audioBtn.addEventListener('click', () => {
    const on = audio.toggleMusic(); audioBtn.setAttribute('aria-pressed', String(on));
    audioBtn.textContent = on ? '🔊 موسيقى باريس: شغّالة' : '🔇 موسيقى باريس: متوقفة';
  });

  const qualityModes = [
    { id: 'eco', label: '🚀 الأداء: خفيف جداً (افتراضي سريع)' },
    { id: 'smooth60', label: '⚡ الأداء: متوسط 60FPS + ظلال' },
    { id: 'ultra', label: '💎 الأداء: سينمائي HDR + ظلال 2K' },
  ];
  let qIdx = Math.max(0, qualityModes.findIndex((m) => m.id === world.qualityMode));
  const qualityBtn = document.getElementById('gt-quality-btn');
  if (qualityBtn) qualityBtn.textContent = qualityModes[qIdx].label;
  qualityBtn.addEventListener('click', () => {
    qIdx = (qIdx + 1) % qualityModes.length; world.setQualityMode(qualityModes[qIdx].id);
    qualityBtn.textContent = qualityModes[qIdx].label; showToast(`تم تفعيل ${qualityModes[qIdx].label}`, 2600);
  });

  const filterBtn = document.getElementById('cinema-filter-btn');
  filterBtn.addEventListener('click', () => {
    filterIdx = (filterIdx + 1) % PHOTO_FILTERS.length;
    filterBtn.textContent = PHOTO_FILTERS[filterIdx].label;
    canvasEl.style.filter = PHOTO_FILTERS[filterIdx].css;
  });

  document.getElementById('gt-cinema-btn').addEventListener('click', () => {
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    document.body.classList.add('cinema-mode'); document.getElementById('cinema-exit-bar').setAttribute('aria-hidden', 'false');
  });
  document.getElementById('cinema-exit-btn').addEventListener('click', () => {
    world.stopDroneTour(); document.body.classList.remove('cinema-mode');
    document.getElementById('cinema-exit-bar').setAttribute('aria-hidden', 'true');
  });
  document.getElementById('cinema-snap-btn').addEventListener('click', () => { world.captureLouvrePostcard(PHOTO_FILTERS[filterIdx].css); audio.chime(); });
  document.getElementById('gt-welcome-btn').addEventListener('click', () => { refreshWelcomeCopy(); openModal('welcome-museum-modal'); });

  // ==================== JOYSTICK, TRUE PAUSE-AND-EXPLAIN TOUR CARD & 12-STATION MAP ====================
  const joyBase = document.querySelector('.joystick-base'), joyKnob = document.getElementById('joystick-knob');
  let joyPointerId = null, joyOrigin = { x: 0, y: 0 };
  const updateJoystick = (cx, cy) => {
    const maxR = 32; let dx = cx - joyOrigin.x, dy = cy - joyOrigin.y;
    const dist = Math.hypot(dx, dy); if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    world.setJoystickInput(-dy / maxR, dx / maxR);
  };
  joyBase.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); if (joyPointerId !== null) return;
    joyPointerId = e.pointerId; joyBase.setPointerCapture(e.pointerId); audio.ensure();
    const r = joyBase.getBoundingClientRect(); joyOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    updateJoystick(e.clientX, e.clientY);
  });
  joyBase.addEventListener('pointermove', (e) => { if (e.pointerId !== joyPointerId) return; e.stopPropagation(); updateJoystick(e.clientX, e.clientY); });
  const endJoy = (e) => { if (e.pointerId !== joyPointerId) return; joyPointerId = null; joyKnob.style.transform = 'translate3d(0, 0, 0)'; world.setJoystickInput(0, 0); };
  joyBase.addEventListener('pointerup', endJoy); joyBase.addEventListener('pointercancel', endJoy);

  document.getElementById('cat-fold-btn').addEventListener('click', () => catGuideCard.classList.add('folded'));
  document.getElementById('cat-reopen-btn').addEventListener('click', () => catGuideCard.classList.remove('folded'));

  // Primary Tour Button: Pause-and-Explain State Machine
  tourMainBtn.addEventListener('click', () => {
    if (world.guidePhase === 'walking') {
      world.pauseGuidedTour();
    } else if (world.guidePhase === 'explaining') {
      if (world.currentWaypointIdx < STORY_WAYPOINTS.length - 1) {
        world.advanceGuidedTour();
        if (isAnasActive()) audio.chime(); else audio.meow();
      } else {
        world.teleportToWaypoint(0, true);
      }
    } else {
      world.startGuidedTour();
      if (isAnasActive()) audio.chime(); else audio.meow();
    }
  });

  tourSlideBtn.addEventListener('click', () => {
    const wp = STORY_WAYPOINTS[world.currentWaypointIdx];
    const slides = getSlidesForWaypoint(wp);
    if (slides.length > 1) {
      currentSlideIdx = (currentSlideIdx + 1) % slides.length;
      renderTourStoryCard(world.currentWaypointIdx);
      audio.speakAr(slides[currentSlideIdx]);
    }
  });

  tourExploreBtn.addEventListener('click', () => {
    const targetId = tourExploreBtn.dataset.interact;
    if (targetId) handleInteract(targetId);
  });

  tourSpeedBtn.addEventListener('click', () => {
    const next = !world.cruiseFast; world.setCruiseFast(next);
    tourSpeedBtn.setAttribute('aria-pressed', String(next));
    tourSpeedBtn.textContent = next ? '🚀 سريع مفعّل' : '⚡ سريع';
  });

  document.getElementById('cat-lick-btn').addEventListener('click', () => {
    world.triggerCatAction('groom');
    catGuideText.textContent = 'لحظة هادئة من بوبس للعناية بالفرو الذهبي قبل استكمال جولة باريس ومتحف اللوفر. 👅🐾';
  });
  document.getElementById('cat-play-btn').addEventListener('click', () => {
    world.triggerCatAction('play'); audio.meow();
    catGuideText.textContent = 'استراحة لطيفة من بوبس مع كرة الخيط الذهبية الـ 3D ثم نكمل جولتنا معاً. 🧶✨';
  });
  document.getElementById('anas-wave-btn').addEventListener('click', () => {
    audio.chime();
    catGuideText.textContent = 'منوّر باريس يا يوسف. خليك معايا لحد ما نوصل تورتة يمنى الـ 19 تحت قبة اللوفر. 👋🧭';
    audio.speakAr(catGuideText.textContent);
  });

  const mapGrid = document.getElementById('map-stations-grid');
  const mapBtns = STORY_WAYPOINTS.map((wp, idx) => {
    const b = el('button', `map-wp-btn${idx === 0 ? ' active' : ''}`, `${idx + 1}. ${wp.labelAr}`);
    b.type = 'button';
    b.addEventListener('click', () => { world.teleportToWaypoint(idx, true); closeModal('map-modal'); if (isAnasActive()) audio.chime(); else audio.meow(); });
    return b;
  });
  mapGrid.replaceChildren(...mapBtns);
  function refreshMapActive(activeIdx) { mapBtns.forEach((b, i) => b.classList.toggle('active', i === activeIdx)); }
  document.getElementById('gt-map-btn').addEventListener('click', () => openModal('map-modal'));

  // ==================== PWA INSTALL BUTTON (ANDROID NATIVE PROMPT + IOS 2-STEP GUIDE) ====================
  const installBtn = document.getElementById('gt-install-btn');
  let deferredInstallPrompt = null;
  const isStandalonePwa = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  const isIosDevice = () => /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  if (installBtn && isStandalonePwa()) installBtn.classList.add('panel-hidden');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn && !isStandalonePwa()) installBtn.classList.remove('panel-hidden');
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add('panel-hidden');
    showToast('📲 تم تثبيت تطبيق «رحلة يمنى» بنجاح على جهازك.', 4800);
  });
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try { await deferredInstallPrompt.userChoice; } catch { /* ignore */ }
        deferredInstallPrompt = null;
      } else if (isIosDevice()) {
        openModal('ios-install-modal');
      } else {
        openModal('ios-install-modal');
      }
    });
  }

  // ==================== PRIVATE ANIMATED ACCESS CODE GATE («الرحلة») + DIRECT PERSONAL ROUTING ====================
  const accessGate = document.getElementById('access-gate');
  const gateCardWrap = document.getElementById('gate-card-wrap');
  const gateStatusMsg = document.getElementById('gate-status-msg');
  const gateWelcomeFlash = document.getElementById('gate-welcome-flash');
  const gateWelcomeText = document.getElementById('gate-welcome-text');
  const gateWelcomeSub = document.getElementById('gate-welcome-sub');
  const pinBoxes = Array.from(document.querySelectorAll('#pin-boxes .pin-box'));
  const gateCanvas = document.getElementById('gate-particles-canvas');
  const gctx = gateCanvas ? gateCanvas.getContext('2d') : null;

  const portal = document.getElementById('louvre-portal');
  const shell = document.getElementById('lp-shell');

  let enteredPin = '';
  let gateBusy = false;
  let gateUnlocked = false;
  let gateParticleRaf = 0;

  // GPU-friendly 60FPS bokeh & confetti celebration canvas (runs ONLY while gate is visible!)
  const bokehOrbs = [];
  const confettiBursts = [];
  const resizeGateCanvas = () => {
    if (!gateCanvas) return;
    const isSmallMob = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmallMob ? 1.0 : 1.5);
    gateCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    gateCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (gctx) gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeGateCanvas();
  window.addEventListener('resize', resizeGateCanvas, { passive: true });

  const bokehColors = ['rgba(245,199,107,0.42)', 'rgba(255,168,196,0.34)', 'rgba(164,124,255,0.34)', 'rgba(255,242,202,0.45)'];
  const bokehCount = window.innerWidth < 768 ? 12 : 30;
  for (let i = 0; i < bokehCount; i++) {
    bokehOrbs.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 3 + Math.random() * 14,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.18 + Math.random() * 0.45),
      ph: Math.random() * Math.PI * 2,
      color: bokehColors[i % bokehColors.length],
    });
  }

  const spawnUnlockCelebration = (isHonoree = false) => {
    const cx = window.innerWidth * 0.5, cy = window.innerHeight * 0.48;
    const count = isHonoree ? 120 : 64;
    const pal = isHonoree
      ? ['#fff6d6', '#f5c76b', '#ffd86b', '#ff9eb5', '#9df5c8', '#ffffff']
      : ['#fff4ce', '#f5c76b', '#e588a2', '#8ee0ff', '#9bf2c0'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (isHonoree ? 3.2 : 2.4) + Math.random() * (isHonoree ? 7.4 : 5.4);
      confettiBursts.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isHonoree ? 2.6 : 1.5),
        size: 3 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        life: 1.0,
        decay: 0.011 + Math.random() * 0.01,
        color: pal[i % pal.length],
        star: isHonoree && i % 3 === 0,
      });
    }
  };

  const tickGateParticles = () => {
    if (!gctx || accessGate.classList.contains('hidden')) { gateParticleRaf = 0; return; }
    const W = window.innerWidth, H = window.innerHeight;
    gctx.clearRect(0, 0, W, H);
    const now = performance.now() * 0.001;

    for (let i = 0; i < bokehOrbs.length; i++) {
      const b = bokehOrbs[i];
      b.x += b.vx + Math.sin(now * 0.7 + b.ph) * 0.22;
      b.y += b.vy;
      if (b.y < -20) { b.y = H + 20; b.x = Math.random() * W; }
      if (b.x < -20) b.x = W + 20;
      if (b.x > W + 20) b.x = -20;
      const alpha = 0.55 + Math.sin(now * 1.4 + b.ph) * 0.35;
      gctx.globalAlpha = alpha;
      gctx.fillStyle = b.color;
      gctx.beginPath();
      gctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      gctx.fill();
    }

    for (let i = confettiBursts.length - 1; i >= 0; i--) {
      const p = confettiBursts[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.99; p.rot += p.vRot; p.life -= p.decay;
      if (p.life <= 0) { confettiBursts.splice(i, 1); continue; }
      gctx.save();
      gctx.globalAlpha = Math.max(0, p.life);
      gctx.translate(p.x, p.y);
      gctx.rotate(p.rot);
      gctx.fillStyle = p.color;
      if (p.star) {
        gctx.beginPath();
        gctx.arc(0, 0, p.size * 0.72, 0, Math.PI * 2);
        gctx.fill();
      } else {
        gctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      }
      gctx.restore();
    }
    gctx.globalAlpha = 1;
    gateParticleRaf = requestAnimationFrame(tickGateParticles);
  };
  const startGateParticles = () => { if (!gateParticleRaf) gateParticleRaf = requestAnimationFrame(tickGateParticles); };
  startGateParticles();

  const populatePersonalLetter = (r) => {
    const crestHost = document.getElementById('letter-crest-icon');
    crestHost.replaceChildren(createRoleCrestSvg(r.icon));
    document.getElementById('letter-role-pill').textContent = r.badgeAr;
    document.getElementById('letter-tag-en').textContent = r.tagEn;
    document.getElementById('letter-title-ar').textContent = r.letterTitleAr;
    document.getElementById('letter-lead-ar').textContent = r.letterLeadAr;
    document.getElementById('letter-body-ar').textContent = r.letterBodyAr;
    document.getElementById('lp-enter-btn-ar').textContent = r.enterBtnAr || 'افتح بوابة باريس ومتحف اللوفر 3D ←';
  };

  const syncRoleAndGuide = (r) => {
    activeRole = r;
    shell.style.setProperty('--portal-accent', r.accentHex || '#e8c268');
    visitorBtn.textContent = r.badgeAr;
    // Automatically swap 3D guide: أنس حبيب exclusively for يوسف, القطة بوبس for everyone else!
    world.setActiveGuide(r.id === 'youssef' ? 'anas' : 'bobs');
    populatePersonalLetter(r);
    renderVaultModal();
    refreshWelcomeCopy();
    renderTourStoryCard(world.currentWaypointIdx);
  };

  const renderPinBoxes = (state = 'normal') => {
    pinBoxes.forEach((box, idx) => {
      box.classList.remove('filled', 'active-cursor', 'error-pulse', 'success-glow');
      const sp = box.querySelector('span');
      if (idx < enteredPin.length) {
        if (sp) sp.textContent = '✦';
        box.classList.add('filled');
      } else {
        if (sp) sp.textContent = '•';
        if (idx === enteredPin.length && state === 'normal') box.classList.add('active-cursor');
      }
      if (state === 'error') box.classList.add('error-pulse');
    });
  };
  renderPinBoxes();

  // ==================== MANDATORY MOBILE LANDSCAPE ROTATION GATE ====================
  const rotateGate = document.getElementById('rotate-landscape-gate');
  const rotateLockBtn = document.getElementById('rotate-lock-btn');
  let inGame3D = false;

  const isPhonePortraitBlocked = () => {
    if (!inGame3D) return false;
    const minDim = Math.min(window.innerWidth, window.innerHeight);
    return minDim <= 600 && window.innerHeight > window.innerWidth;
  };

  const launchActive3DExperience = () => {
    world.setPortalPaused(false);
    world.setOrientationPaused(false);
    if (storyDirector && storyDirector.mode === 'story') {
      if (!storyEnteredOnce) {
        storyEnteredOnce = true;
        emitBridge('onGameEntered');
      }
      return;
    }
    if (!shownWelcomeOnce) {
      shownWelcomeOnce = true;
      refreshWelcomeCopy();
      openModal('welcome-museum-modal');
    } else {
      renderTourStoryCard(world.currentWaypointIdx, 'explaining');
    }
  };

  const syncMobileOrientationGate = () => {
    if (!rotateGate) return;
    const blocked = isPhonePortraitBlocked();
    rotateGate.classList.toggle('open', blocked);
    rotateGate.setAttribute('aria-hidden', String(!blocked));
    document.body.classList.toggle('rotate-locked', blocked);
    if (blocked) {
      world.setOrientationPaused(true);
    } else if (inGame3D) {
      launchActive3DExperience();
    }
  };

  window.addEventListener('resize', syncMobileOrientationGate, { passive: true });
  window.addEventListener('orientationchange', () => window.setTimeout(syncMobileOrientationGate, 120), { passive: true });
  if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener('change', syncMobileOrientationGate);
  }
  if (rotateLockBtn) {
    rotateLockBtn.addEventListener('click', async () => {
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock('landscape');
        }
      } catch {
        showToast('📱 قم بإمالة الهاتف بالعرض يدوياً لتبدأ الرحلة فوراً.', 3600);
      }
      window.setTimeout(syncMobileOrientationGate, 160);
    });
  }

  const openUnlockedLetter = (r) => {
    gateUnlocked = true;
    inGame3D = false;
    world.startHeavyAssets(); // Start loading 3D GLBs & HDRIs silently while user reads their personal letter!
    syncRoleAndGuide(r);
    accessGate.classList.add('hidden');
    accessGate.setAttribute('aria-hidden', 'true');
    accessGate.classList.remove('unlocking');
    gateWelcomeFlash.classList.remove('show');
    gateWelcomeFlash.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gate-locked');
    portal.classList.remove('hidden');
    portal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('portal-open');
    world.setPortalPaused(true);
    syncMobileOrientationGate();
  };

  const lockAccessGate = () => {
    try { window.sessionStorage.removeItem(SESSION_GATE_KEY); } catch { /* ignore */ }
    gateUnlocked = false;
    inGame3D = false;
    gateBusy = false;
    enteredPin = '';
    shownWelcomeOnce = false;
    storyEnteredOnce = false;
    selectedLockId = null;
    closeAllModals();
    emitBridge('onGateLocked');
    toolsTray.classList.remove('open'); toolsTray.setAttribute('aria-hidden', 'true');
    world.setPortalPaused(true);
    world.setOrientationPaused(false);
    world.pauseGuidedTour();
    world.stopDroneTour();
    world.stopBoulevardCabRide();
    closeStoryChoiceOverlay(true);
    if (world.grandFinale.active) { suppressEndingOnFinaleStop = true; world.stopGrandFinaleFlight(); }
    if (world.drivingBmw) world.exitBmwDrive();
    if (world.ridingTrain) world.exitParisTrainRide(false);
    syncMobileOrientationGate();
    portal.classList.add('hidden'); portal.setAttribute('aria-hidden', 'true');
    document.body.classList.add('portal-open', 'gate-locked');
    gateStatusMsg.textContent = ''; gateStatusMsg.classList.remove('ok');
    gateCardWrap.classList.remove('shake', 'error-glow');
    accessGate.classList.remove('hidden', 'unlocking');
    accessGate.setAttribute('aria-hidden', 'false');
    gateWelcomeFlash.classList.remove('show'); gateWelcomeFlash.setAttribute('aria-hidden', 'true');
    renderPinBoxes('normal');
    startGateParticles();
  };

  const submitPin = async () => {
    if (gateBusy || enteredPin.length < 4) {
      if (!gateBusy && enteredPin.length < 4) {
        gateStatusMsg.textContent = 'يرجى إدخال الأرقام الأربعة كاملة';
        gateStatusMsg.classList.remove('ok');
      }
      return;
    }
    gateBusy = true;
    const roleId = await verifyAccessPin(enteredPin);
    const matchedRole = roleId ? roles.find((r) => r.id === roleId) : null;

    if (!matchedRole) {
      audio.pinError();
      gateStatusMsg.textContent = 'الكود غير صحيح — هذا الموقع مخصص لعائلة الرحلة فقط';
      gateStatusMsg.classList.remove('ok');
      gateCardWrap.classList.remove('shake');
      void gateCardWrap.offsetWidth;
      gateCardWrap.classList.add('shake', 'error-glow');
      renderPinBoxes('error');
      window.setTimeout(() => {
        enteredPin = '';
        gateCardWrap.classList.remove('shake', 'error-glow');
        renderPinBoxes('normal');
        gateBusy = false;
      }, 650);
      return;
    }

    // Valid code -> begin background 3D asset preload immediately + play unlock celebration!
    world.startHeavyAssets();
    try { window.sessionStorage.setItem(SESSION_GATE_KEY, JSON.stringify({ roleId: matchedRole.id })); } catch { /* ignore */ }
    audio.pinUnlock(Boolean(matchedRole.isHonoree));
    gateStatusMsg.textContent = `تم التحقق بنجاح — مرحباً يا ${matchedRole.nameAr} ✨`;
    gateStatusMsg.classList.add('ok');

    pinBoxes.forEach((box, i) => {
      window.setTimeout(() => box.classList.add('success-glow'), i * 75);
    });

    window.setTimeout(() => {
      spawnUnlockCelebration(Boolean(matchedRole.isHonoree));
      if (matchedRole.isHonoree) {
        window.setTimeout(() => spawnUnlockCelebration(true), 260);
      }
      gateWelcomeText.textContent = matchedRole.isHonoree
        ? `أهلاً بكِ يا ${matchedRole.nameAr} ✨`
        : `أهلاً بك يا ${matchedRole.nameAr} ✨`;
      gateWelcomeSub.textContent = matchedRole.isHonoree
        ? 'كل عامٍ وأنتِ متألقة في عامكِ الـ 19 — جاري فتح بوابتكِ الخاصة ✦'
        : 'جاري فتح رسالتك الخاصة وبوابة باريس ومتحف اللوفر ✦';
      gateWelcomeFlash.classList.add('show');
      gateWelcomeFlash.setAttribute('aria-hidden', 'false');
      accessGate.classList.add('unlocking');
    }, 340);

    window.setTimeout(() => {
      openUnlockedLetter(matchedRole);
      gateBusy = false;
    }, matchedRole.isHonoree ? 1420 : 1180);
  };

  const appendPinDigit = (d) => {
    if (gateBusy || gateUnlocked || enteredPin.length >= 4) return;
    enteredPin += d;
    audio.pinTap(enteredPin.length - 1);
    gateStatusMsg.textContent = '';
    renderPinBoxes('normal');
    if (enteredPin.length === 4) window.setTimeout(submitPin, 120);
  };

  const backspacePin = () => {
    if (gateBusy || gateUnlocked || !enteredPin.length) return;
    enteredPin = enteredPin.slice(0, -1);
    gateStatusMsg.textContent = '';
    renderPinBoxes('normal');
  };

  const clearPin = () => {
    if (gateBusy || gateUnlocked) return;
    enteredPin = '';
    gateStatusMsg.textContent = '';
    renderPinBoxes('normal');
  };

  // Instant zero-delay touch/pointer keypad response (no 300ms mobile tap delay!)
  document.querySelectorAll('.gate-keypad .kp-key').forEach((btn) => {
    const triggerKey = () => {
      btn.classList.add('pressed');
      window.setTimeout(() => btn.classList.remove('pressed'), 120);
      if (btn.dataset.digit) appendPinDigit(btn.dataset.digit);
      else if (btn.dataset.action === 'back') backspacePin();
      else if (btn.dataset.action === 'clear') clearPin();
    };
    let lastPtrAt = 0;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      lastPtrAt = performance.now();
      triggerKey();
    });
    btn.addEventListener('click', (e) => {
      if (performance.now() - lastPtrAt < 450) { e.preventDefault(); return; }
      triggerKey();
    });
  });

  document.getElementById('gate-submit-btn').addEventListener('click', submitPin);

  window.addEventListener('keydown', (e) => {
    if (gateUnlocked || accessGate.classList.contains('hidden')) return;
    if (e.key >= '0' && e.key <= '9') { e.preventDefault(); appendPinDigit(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); backspacePin(); }
    else if (e.key === 'Delete' || e.key === 'Escape') { e.preventDefault(); clearPin(); }
    else if (e.key === 'Enter') { e.preventDefault(); submitPin(); }
  });

  document.getElementById('lp-switch-code-btn').addEventListener('click', lockAccessGate);
  const switchCodeTrayBtn = document.getElementById('gt-switch-code-tray-btn');
  if (switchCodeTrayBtn) switchCodeTrayBtn.addEventListener('click', lockAccessGate);

  document.getElementById('lp-enter-btn').addEventListener('click', () => {
    portal.classList.add('hidden');
    portal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('portal-open');
    inGame3D = true;
    audio.chime();
    if (isPhonePortraitBlocked()) {
      syncMobileOrientationGate();
      return;
    }
    launchActive3DExperience();
    if (shownWelcomeOnce) {
      if (isAnasActive()) showToast('🧭 مرشدك السياحي الخاص «أنس حبيب» جاهز لمرافقتك الآن يا يوسف.', 4800);
      else window.setTimeout(() => audio.meow(), 350);
    }
  });

  visitorBtn.addEventListener('click', () => {
    if (!gateUnlocked) { lockAccessGate(); return; }
    inGame3D = false;
    syncMobileOrientationGate();
    if (world.drivingBmw) world.exitBmwDrive();
    if (world.ridingTrain) world.exitParisTrainRide(false);
    closeStoryChoiceOverlay(true);
    if (world.grandFinale.active) { suppressEndingOnFinaleStop = true; world.stopGrandFinaleFlight(); }
    populatePersonalLetter(activeRole);
    portal.classList.remove('hidden'); portal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('portal-open');
    world.setPortalPaused(true); world.pauseGuidedTour(); world.stopDroneTour(); world.stopBoulevardCabRide();
  });

  // ==================== CLEAN MODULAR STORY DIRECTOR BRIDGE (window.JourneyWorldBridge) ====================
  window.JourneyWorldBridge = {
    getPlayerPosition: () => {
      const px = world.drivingBmw ? world.bmwPos.x : world.ridingTrain ? 3.35 : world.playerPos.x;
      const pz = world.drivingBmw ? world.bmwPos.z : world.ridingTrain ? world.trainZ : world.playerPos.z;
      return { x: px, y: world.playerPos.y, z: pz };
    },
    getBmwPosition: () => ({ x: world.bmwPos.x, y: 0, z: world.bmwPos.z }),
    getTrainPosition: () => ({ x: 3.35, y: 0, z: world.trainZ }),
    isInBMW: () => Boolean(world.drivingBmw),
    isInTrain: () => Boolean(world.ridingTrain),
    isInHouseUpperFloor: () => Boolean(world.inHouseUpperFloor),
    getActiveRole: () => activeRole,
    isPortalOrGateActive: () => !gateUnlocked || !portal.classList.contains('hidden') || document.body.classList.contains('rotate-locked'),
    isModalOpen: () => Boolean(document.querySelector('.museum-modal.open')),
    isStandalonePwa: () => isStandalonePwa(),
    setWaypoint: (x, y, z, colorHex) => world.setStoryWaypoint(x, y, z, colorHex),
    clearWaypoint: () => world.clearStoryWaypoint(),
    focusCameraTo: (targetPos, durationSec, fromPos, fromLook, onDone) => world.focusCameraTo(targetPos, durationSec, fromPos, fromLook, onDone),
    playCinemaSequence: (keyframes, onComplete) => world.playCinemaSequence(keyframes, onComplete),
    skipCinemaSequence: () => world.skipCinemaSequence(),
    igniteMuseumDominoSpotlights: (onStep) => world.igniteMuseumDominoSpotlights(onStep),
    setMuseumAtmosphere: (mode, level) => world.setMuseumAtmosphere(mode, level),
    enterChoiceCamera: () => world.enterStoryChoiceCamera(),
    releaseCamera: () => world.releaseStoryCamera(),
    teleportTo: (x, z, yaw, upperFloor) => world.teleportToCoords(x, z, yaw, upperFloor),
    setTimeOfDay: (mode) => world.setTimeOfDay(mode),
    setUVMode: (on) => {
      world.setUVMode(Boolean(on));
      uvTopBtn.setAttribute('aria-pressed', String(Boolean(on)));
      uvTrayBtn.setAttribute('aria-pressed', String(Boolean(on)));
    },
    closeAllModals: () => closeAllModals(),
    setMode: () => {},
    showToast: (msg, dur) => showToast(msg, dur),
    showConsequencePill: (msg) => showConsequenceBanner(msg),
    speakAr: (txt) => audio.speakAr(txt),
    playSound: (kind) => {
      if (kind === 'chime') audio.chime();
      else if (kind === 'sparkle') audio.sparkleChime();
      else if (kind === 'choiceOpen') audio.choiceOpen();
      else if (kind === 'choiceConfirm') audio.choiceConfirm();
      else if (kind === 'grandHallChord') audio.grandHallChord();
      else if (kind === 'uvRevealShimmer') audio.uvRevealShimmer();
      else if (kind === 'finaleSwell') audio.finaleSwell();
      else if (kind === 'meow') audio.meow();
      else if (kind === 'carHorn') audio.carHorn();
      else if (kind === 'trainHorn') audio.trainHorn();
    },
    triggerFinaleShow: (endingId) => startGrandFinaleExperience(endingId),
    openFeature: (featureId, arg) => {
      if (featureId === 'exitBmw') { if (world.drivingBmw) world.exitBmwDrive(); return true; }
      if (featureId === 'toggleAudio') {
        const on = audio.toggleMusic();
        audioBtn.setAttribute('aria-pressed', String(on));
        audioBtn.textContent = on ? '🔊 موسيقى باريس: شغّالة' : '🔇 موسيقى باريس: متوقفة';
        return on;
      }
      if (featureId === 'cycleQuality') {
        qIdx = (qIdx + 1) % qualityModes.length;
        world.setQualityMode(qualityModes[qIdx].id);
        qualityBtn.textContent = qualityModes[qIdx].label;
        return qualityModes[qIdx].label;
      }
      if (featureId === 'installPwa') {
        if (deferredInstallPrompt) { deferredInstallPrompt.prompt(); deferredInstallPrompt = null; }
        else openModal('ios-install-modal');
        return true;
      }
      if (featureId === 'switchCode') { lockAccessGate(); return true; }
      if (featureId === 'downloadEndingCert') { downloadEndingCertificatePng(arg || STORY_ENDINGS.artist); return true; }
      handleInteract(featureId);
      return true;
    },
    on: (ev, fn) => {
      if (!bridgeBus.has(ev)) bridgeBus.set(ev, new Set());
      bridgeBus.get(ev).add(fn);
    },
    off: (ev, fn) => {
      const set = bridgeBus.get(ev);
      if (set) set.delete(fn);
    },
    emit: (ev, payload) => emitBridge(ev, payload),
  };

  storyDirector = new StoryDirector(window.JourneyWorldBridge);
  window.JourneyStoryDirector = storyDirector;

  // Restore verified session smoothly on page reload (never exposes other names!)
  try {
    const savedSess = JSON.parse(window.sessionStorage.getItem(SESSION_GATE_KEY) || 'null');
    const savedRole = savedSess?.roleId ? roles.find((r) => r.id === savedSess.roleId) : null;
    if (savedRole) openUnlockedLetter(savedRole);
  } catch { /* keep gate locked */ }
}

bootstrap();
