/**
 * =========================================================================
 *  PHOTOREALISTIC PARIS HAUSSMANN & MUSÉE DU LOUVRE 3D ENGINE (v28)
 *  - ZERO cartoon/Kenney assets: Real 1K Poly Haven HDRI Skyboxes directly
 *    as scene.background & scene.environment (Sunset, Day, Night)
 *  - Authentic 6-Story Parisian Haussmann Limestone Buildings w/ Extruded
 *    Cornices, 2nd/5th Floor Wrought-Iron Balconies, Recessed HDRI-Reflecting
 *    Glass Windows, Steep Slate Mansard Roofs, Dormers, Chimneys & Awnings
 *  - Beaux-Arts Galeries Lafayette / Grand Palais + Eiffel Bronze Tower
 *  - Slim Cast-Iron Parisian Réverbères Streetlamps + Multi-Layered Plane Trees
 *  - Hero Drivable BMW Vision Showcase Right at Station 1 + Guide Rides in
 *    Passenger Seat With You & Steps Out Beside You at the Louvre
 *  - Realistic Metallic Automotive Traffic (Zero Toy Cars) + Wet PBR Asphalt
 *  - Auto-Cinematic Quality on Desktop (2048px Shadows + Subtle Bloom + SMAA)
 *  - Designed & Developed by ENG / Mohamed Tarek • HEY Edition
 * =========================================================================
 */

import * as THREE from './vendor/three.module.min.js';
import * as SkeletonUtils from './vendor/SkeletonUtils.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from './vendor/postprocessing/SMAAPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
import { ASSET_MANIFEST } from './src/assets/assetManifest.js?v=29';
import { AssetManager } from './src/assets/AssetManager.js?v=29';
import { CinematicCamera } from './src/story/CinematicCamera.js?v=35';
import { createParisSkyTexture } from './src/world/ParisSkyGenerator.js?v=37';

const CAT_TAIL_BONES = ['Wolf_Tail_01_02SHJnt_37', 'Wolf_Tail_01_03SHJnt_36', 'Wolf_Tail_01_04SHJnt_35', 'Wolf_Tail_01_05SHJnt_34'];
const _TMP_V1 = new THREE.Vector3();
const _TMP_V2 = new THREE.Vector3();
const _TMP_M4 = new THREE.Matrix4();
const _TMP_Q1 = new THREE.Quaternion();
const _TMP_E1 = new THREE.Euler();
const _TMP_S1 = new THREE.Vector3(1, 1, 1);

function createRadialContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(6, 5, 5, 0.72)');
  g.addColorStop(0.55, 'rgba(6, 5, 5, 0.36)');
  g.addColorStop(1, 'rgba(6, 5, 5, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.generateMipmaps = true;
  return tex;
}
import {
  createGlowTexture,
  createLightBeamTexture,
  createWetAsphaltPatchMap,
  createHaussmannFacadePBR,
  createGrandPalaisFacadePBR,
  createAwningStripeTexture,
  createPlaneTreeBarkTexture,
  createRealisticPlaneLeafClusterTexture,
  createDistrictSignTexture,
  createAnasJerseyTexture,
  createGuideBadgeTexture,
  createLouvrePalacePBR,
  createMansardRoofPBR,
  createEiffelLatticeTexture,
  createLouvreWallPanelPBR,
  createParchmentTexture,
  createUVSecretOverlayTexture,
  createDefaultCustomLouvreCanvas,
  createLouvreSignTexture,
  createPawPrintTexture,
  createBmwRoundelTexture,
  createBmwLicensePlateTexture,
  createSkyBannerTexture,
  createTrainLiveryTexture,
  createCakeScrollTexture,
  createFlowingWaterfallTexture,
  createRealisticWaterRipplesTexture,
  createComfortJarLabelTexture,
} from './louvre-assets.js?v=33';

export const BMW_PAINTS = [
  { id: 'sapphire', labelAr: 'أزرق ياقوتي BMW', hex: 0x0b3b78 },
  { id: 'champagne', labelAr: 'ذهبي ملكي HEY', hex: 0xc99c3e },
  { id: 'crimson', labelAr: 'أحمر رياضي BMW', hex: 0x92121e },
  { id: 'obsidian', labelAr: 'أسود ليلي لامع', hex: 0x12141a },
  { id: 'alpine', labelAr: 'أبيض لؤلؤي نقي', hex: 0xe8edf4 },
];

export const STORY_WAYPOINTS = [
  {
    id: 'champs-elysees',
    zoneAr: 'الشانزليزيه • بداية الرحلة',
    labelAr: 'الشانزليزيه، سيارة BMW وقوس النصر',
    x: -1.2, z: 377.7, guideX: -1.45, guideZ: 376.2, lookAtX: -3.0, lookAtY: 1.5, lookAtZ: 369.0, interactId: 'bmw',
    bobsSlides: [
      'أهلاً بك بهدوء في شوارع باريس وقت الغروب. أنا القطة بوبس، وسأكون معك في كل لحظة من هذه الرحلة، سواء مشياً على الأقدام أو راكبةً بجانبك داخل سيارة الـ BMW.',
      'أمامك على يسار الرصيف سيارة الـ BMW جاهزة للانطلاق بطول الشانزليزيه نحو متحف اللوفر، وخلفها يرتفع برج إيفل وسط سماء الغروب. خذ وقتك في التأمل، وعندما ترتاح نكمل معاً.',
    ],
    anasSlides: [
      'أهلاً يا يوسف يا بطل، منوّر باريس. أنا أنس حبيب هكون معاك طول الجولة، ولو ركبت الـ BMW اللي قدامك على الشمال هركب جنبك ونوصل سوا لحد باب اللوفر.',
      'خد راحتك واتفرج على الشانزليزيه والمباني الهوسمانية وبرج إيفل في الأفق، ولما تحب نتحرك سوا اضغط أكمل الجولة أو اركب الـ BMW.',
    ],
    funFactAr: 'معلومة هادئة: يمكنك ركوب الـ BMW وسأركب معك مباشرة في المقعد المجاور، وعند نزولك أمام اللوفر أنزل معك لاستكمال الجولة.',
  },
  {
    id: 'paris-mall',
    zoneAr: 'جاليري باريس ومنزل باريس المفتوح',
    labelAr: 'منزل باريس المفتوح وجاليري لافاييت',
    x: 0, z: 298, guideX: 2.0, guideZ: 294, lookAtX: -18, lookAtY: 5.0, lookAtZ: 300, interactId: 'house-stairs',
    bobsSlides: [
      'هنا يتقابل جمال العمارة الباريسية على جانبي الطريق: على يمينك واجهة جاليري باريس الحجرية بقبتها الزجاجية، وعلى يسارك منزل باريس المفتوح الذي يمكنك دخوله والصعود إلى شرفته العلوية.',
      'تأمل الشرفات الحديدية السوداء والأسقف المائلة الهادئة، وإذا رغبت في إطلالة بانورامية على الشارع وبرج إيفل جرّب الصعود إلى الشرفة قبل أن نواصل المسير.',
    ],
    anasSlides: [
      'بص الجمال هنا يا يوسف: على يمينك قصر جاليري باريس الحجري بقبته الزجاجية، وعلى شمالك منزل باريس اللي تقدر تدخله وتطلع البلكونة في الدور التاني.',
      'المكان هادي ومريح جداً للتأمل والتصوير، ولما تكون جاهز نكمل ناحية ميدان الكونكورد.',
    ],
    funFactAr: 'لمسة معمارية: تتميز مباني هوسمان في باريس بالحجر الجيري الكريمي والشرفات الحديدية الممتدة في الطابقين الثاني والخامس.',
  },
  {
    id: 'police-plaza',
    zoneAr: 'ميدان الكونكورد • شرطة باريس',
    labelAr: 'ميدان الكونكورد وإطلالة برج إيفل',
    x: 0, z: 174, guideX: -2.2, guideZ: 170, lookAtX: -24, lookAtY: 12, lookAtZ: 160,
    bobsSlides: [
      'نقف الآن في ميدان الكونكورد الهادئ بجانب قسم شرطة باريس الوطني. من هذه النقطة ينكشف برج إيفل البرونزي بوضوح رائع وسط ضباب الغروب الدافئ.',
      'انظر لانعكاس المصابيح الباريسية الهادئة على الأسفلت الرطب. كل خطوة تقرّبنا أكثر من بوابة متحف اللوفر وحكاية يمنى.',
    ],
    anasSlides: [
      'وصلنا ميدان الكونكورد يا يوسف، وهنا قسم شرطة باريس وإشارة المرور، وبرج إيفل البرونزي بقى واضح قدامنا وسط جو الغروب.',
      'لو حابب تقرّب الصورة على برج إيفل بعدسة التقريب أو تشغّل عرض الأضواء المتلألئة هيبقى مشهد رهيب قبل ما نروح اللوفر.',
    ],
    funFactAr: 'معلومة باريسية: يُطلى برج إيفل بلون برونزي خاص يتدرج في ثلاثة ظلال ليبدو متناسقاً مع السماء من كل زاوية.',
  },
  {
    id: 'rivoli-cafes',
    zoneAr: 'شارع ريفولي • مترو باريس',
    labelAr: 'شارع ريفولي وبوابة المترو التاريخي',
    x: 0, z: 68, guideX: -1.6, guideZ: 64, lookAtX: -12, lookAtY: 10, lookAtZ: 28,
    bobsSlides: [
      'وصلنا إلى شارع ريفولي حيث تطل بوابة مترو باريس التاريخية الخضراء بين أشجار الدلب العتيقة والمقاهي الدافئة.',
      'أمامنا مباشرة تبدأ ساحة نابليون وهرم اللوفر الزجاجي الذي يعكس ألوان الغروب. نكمل معاً بهدوء نحو المدخل.',
    ],
    anasSlides: [
      'ده شارع ريفولي يا يوسف وبوابة المترو الباريسية، وخلاص خطوات بسيطة وندخل ساحة متحف اللوفر.',
      'لو كنت سايق الـ BMW تقدر تركنها بهدوء قدام الساحة وننزل سوا نستمتع بجولة المتحف.',
    ],
    funFactAr: 'لمسة فنية: أشجار الدلب الباريسية المصطفة على طول الشوارع تُعد جزءاً أساسياً من الطابع الفني والجمالي لباريس.',
  },
  {
    id: 'pyramid',
    zoneAr: 'ساحة نابليون • بوابة اللوفر',
    labelAr: 'ساحة نابليون، النافورة وبوابة الهرم',
    x: 0, z: 18, guideX: 0.8, guideZ: 14.5, lookAtX: 0, lookAtY: 5.5, lookAtZ: 6, interactId: 'fountain',
    bobsSlides: [
      'مرحباً بك في ساحة نابليون أمام الهرم الزجاجي لمتحف اللوفر. هنا تبدأ القصة الحقيقية التي أُعدّ هذا المتحف من أجلها: رحلة يمنى في عامها التاسع عشر.',
      'يمكنك إلقاء عملة أمنية هادئة في النافورة على يمينك، وعندما نخطو نحو الهرم تنفتح أبوابه الزجاجية تلقائياً لنعبر معاً إلى القاعة الكبرى.',
    ],
    anasSlides: [
      'أهلاً بيك يا يوسف قدام هرم اللوفر الزجاجي. هنا بتبدأ الحكاية الحقيقية لعيد ميلاد يمنى الـ 19.',
      'ارمِ لها أمنية حلوة في النافورة على يمينك، وتعالى ندخل من باب الهرم الأوتوماتيك للقاعة الكبرى.',
    ],
    funFactAr: 'بوابة القصة: صُمّم مسار القاعة الكبرى ليكون مفتوحاً ومريحاً بالكامل بدون أي عوائق أثناء مرافقتك للمرشد.',
  },
  {
    id: 'artifact-1',
    zoneAr: 'القاعة الكبرى • الفصل الأول',
    labelAr: 'التحفة 01 • البدايات والطفولة',
    x: 0, z: -20, guideX: -1.8, guideZ: -21.2, lookAtX: -7.5, lookAtY: 3.1, lookAtZ: -20, interactId: 'childhood',
    bobsSlides: [
      'تحت أضواء القاعة الهادئة، يبدأ الفصل الأول من قصة يمنى: «البدايات والطفولة»، حيث كانت الألوان الأولى مجرد لعب بريء، لكنها كانت تخبّئ عين فنانة ترى التفاصيل بصدق.',
      'افتح الورقة الذهبية عندما تحب لتقرأ القصة كاملة، وجرّب عدسة الأسرار UV لتشاهد الرسالة الخفية المضيئة فوق اللوحة.',
    ],
    anasSlides: [
      'ده الفصل الأول في معرض يمنى يا يوسف: «البدايات والطفولة»، من أول ما مسكت الألوان وبدأت موهبتها تبان.',
      'افتح الورقة الذهبية براحتك واقرأ القصة، ولما تخلص نتحرك للمرسم التفاعلي.',
    ],
    funFactAr: 'همسة فنية: كل لوحة في القاعة تحمل رسالة خفية يمكن قراءتها بتفعيل «عدسة الأسرار UV».',
  },
  {
    id: 'easel',
    zoneAr: 'القاعة الكبرى • مرسم الزوار الحي',
    labelAr: 'مرسم الزوار • علّق لوحتك باللوفر',
    x: 0, z: -27, guideX: 1.8, guideZ: -28.2, lookAtX: 7.5, lookAtY: 3.1, lookAtZ: -27, interactId: 'easel',
    bobsSlides: [
      'هنا وقفة لطيفة ومختلفة أمام الحامل الذهبي. يتيح لك المتحف أن تترك بصمتك الخاصة وترسم أو توقّع لوحة تذكارية ليمنى.',
      'بمجرد الانتهاء تُعلّق لوحتك مباشرة داخل الإطار المذهب على جدار اللوفر أمامك لتكون جزءاً من المعرض.',
    ],
    anasSlides: [
      'هنا تقدر تسيب بصمتك يا يوسف وترسم أو تختم تهنئة ليمنى وتلاقيها اتعلقت فوراً جوه الإطار الذهبي على حائط اللوفر.',
      'جرّبها براحتك وبعدها نكمل للفصل التاني في الحكاية.',
    ],
    funFactAr: 'ذكرى حية: تُحفظ لوحتك تلقائياً وتبقى معلّقة على جدار المتحف طوال زيارتك.',
  },
  {
    id: 'artifact-2',
    zoneAr: 'القاعة الكبرى • الفصل الثاني',
    labelAr: 'التحفة 02 • روح الأتيليه والشغف',
    x: 0, z: -34, guideX: 1.8, guideZ: -35.2, lookAtX: 7.5, lookAtY: 3.1, lookAtZ: -34, interactId: 'passion',
    bobsSlides: [
      'في الفصل الثاني نرى كيف نضج شغف يمنى بالرسم، وتحوّلت الساعات الهادئة بين الورق والألوان إلى مساحة راحة وصدق تعبّر فيها عن روحها.',
      'تأمل اللوحة والمجسم الذهبي على يمينك، وافتح تفاصيل التحفة لقراءة كلماتها.',
    ],
    anasSlides: [
      'الفصل التاني بيحكي عن شغف يمنى الحقيقي بالرسم والأتيليه، وإزاي الموهبة بتكبر بالصبر والهدوء كل يوم.',
      'افتح تفاصيل اللوحة واتفرج عليها براحتك قبل ما نوصل لمحطة تالتة ثانوي.',
    ],
    funFactAr: 'حكمة فنية: الشغف الحقيقي هو الشيء الذي يمنحك طاقة وراحة كلما عدت إليه.',
  },
  {
    id: 'artifact-3',
    zoneAr: 'القاعة الكبرى • الفصل الثالث',
    labelAr: 'التحفة 03 • تالتة ثانوي وبداية الطريق',
    x: 0, z: -48, guideX: -1.8, guideZ: -49.2, lookAtX: -7.5, lookAtY: 3.1, lookAtZ: -48, interactId: 'thanaweya',
    bobsSlides: [
      'أمامنا الساعة الرملية الذهبية التي تذكّرنا بأن تالتة ثانوي مجرد مرحلة عابرة وهادئة، وليست نهاية الطريق أبداً، بل بداية جميلة لرحلة أكبر.',
      'افتح هذه الورقة الذهبية لتقرأ رسالة الطمأنينة المخصّصة ليمنى في هذه السنة.',
    ],
    anasSlides: [
      'هنا محطة تالتة ثانوي يا يوسف.. تذكير هادي وجميل إن السنة دي مجرد محطة بتعدي بهدوء وبدعم العيلة، ومش هي اللي بتقيس قيمة الإنسان ولا حلمه.',
      'افتح الورقة الذهبية هنا واقرأ رسالة الطمأنينة المكتوبة لها.',
    ],
    funFactAr: 'كلمة طمأنينة: الدعم الهادئ من العائلة يهوّن أصعب الخطوات ويجعل الرحلة أجمل.',
  },
  {
    id: 'artifact-4',
    zoneAr: 'القاعة الكبرى • الفصل الرابع',
    labelAr: 'التحفة 04 • تمثال الرخام وحلم الفنون الجميلة',
    x: 0, z: -62, guideX: 1.8, guideZ: -63.2, lookAtX: 7.5, lookAtY: 3.1, lookAtZ: -62, interactId: 'fine-arts',
    bobsSlides: [
      'نقف أمام المنحوتة الكلاسيكية من رخام كارارا؛ رمزاً للأفق القادم الذي تسعى إليه يمنى بحب: كلية الفنون الجميلة.',
      'افتح بطاقة الحلم الرسمية، ثم نتجه معاً بهدوء إلى قلب المتحف حيث تنتظرنا رسائل العائلة والرسالة الأهم.',
    ],
    anasSlides: [
      'ودي المنحوتة الكلاسيكية وحلم كلية الفنون الجميلة بإذن الله. افتح بطاقة الحلم الرسمية ليمنى وشوف تفاصيلها.',
      'بعدها خطوتين ونوصل لصندوق رسائل العيلة والرسالة الأهم وتورتة الـ 19.',
    ],
    funFactAr: 'أفق جديد: كل فنان عظيم بدأ يوماً بحلم صغير آمن به واشتغل عليه بفرح.',
  },
  {
    id: 'vault-manifesto',
    zoneAr: 'قلب المتحف • الصندوق والمسلّة',
    labelAr: 'صندوق العيلة والرسالة الأهم ★',
    x: 0, z: -74, guideX: -1.6, guideZ: -75.4, lookAtX: 0, lookAtY: 2.0, lookAtZ: -75, interactId: 'vault',
    bobsSlides: [
      'وصلنا إلى أصدق محطة في المتحف: على يسارك صندوق رسائل العائلة السحابي الذي يحفظ كل كلمة محبة تصل ليمنى لحظياً، وعلى يمينك مسلّة الرسالة الأهم لكل العائلة.',
      'توقف هنا بهدوء لقراءة الرسالة الأهم وتصفّح كبسولة الطمأنينة، أو إرسال تهنئتك إلى صندوق يمنى.',
    ],
    anasSlides: [
      'أهم وقفة في الرحلة يا يوسف: على شمالك صندوق رسائل العيلة السحابي، وعلى يمينك مسلّة الرسالة الأهم لكل العيلة وليمنى.',
      'ابعت كلمتك الحلوة ليمنى في الصندوق واقرأ الرسالة الأهم قبل ختام القبة الملكية.',
    ],
    funFactAr: 'رسالة سحابية: كل رسالة تُكتب هنا تُحفظ لحظياً وتظهر ليمنى داخل صندوقها الخاص في المتحف.',
  },
  {
    id: 'cake',
    zoneAr: 'القبة الملكية • ختام العام التاسع عشر',
    labelAr: 'القبة الملكية وتورتة الـ 19',
    x: 0, z: -87.2, guideX: 2.2, guideZ: -90.4, lookAtX: 0, lookAtY: 2.9, lookAtZ: -93, interactId: 'cake',
    bobsSlides: [
      'وصلنا معاً إلى القبة الملكية في ختام رحلتنا، حيث تتألق تورتة العام التاسع عشر بشمعتي «1» و«9» المضيئتين.',
      'اضغط للاحتفال وإطفاء الشمعتين بالزر أو بالنفخ في المايكروفون، وإطلاق الألعاب النارية وحفظ شهادة الفخر. كل عامٍ ويمنى بألف خير.',
    ],
    anasSlides: [
      'وصلنا الختام يا يوسف تحت القبة الملكية قدام تورتة الـ 19 بشمعتي 1 و 9.',
      'تقدر تفتح الاحتفال وتولّع الألعاب النارية وتحفظ شهادة الفخر ليمنى. كانت جولة جميلة ومريحة جداً معاك يا بطل.',
    ],
    funFactAr: 'الختام الملكي: يمكنك إطفاء شمعتي 1 و 9 بالزر أو بالنفخ الحقيقي في المايكروفون.',
  },
];

export const HIDDEN_SEALS_DATA = [
  { id: 'seal-1', x: -24.5, z: 300, y: 5.9, labelAr: 'ختم شرفة منزل باريس', quoteAr: 'من شرفة باريس العالية تبدو الأحلام قريبة وواضحة لمن يؤمن بشغفه.' },
  { id: 'seal-2', x: -5.4, z: 10.6, y: 1.35, labelAr: 'ختم ساحة هرم اللوفر', quoteAr: 'كل خطوة هادئة نحو الحلم تصنع أثراً يبقى مدى الحياة.' },
  { id: 'seal-3', x: -6.0, z: -15.5, y: 1.35, labelAr: 'ختم ألوان البداية', quoteAr: 'الفن الحقيقي يبدأ بعينٍ تلاحظ الجمال حيث يغفل الآخرون.' },
  { id: 'seal-4', x: -6.0, z: -53.5, y: 1.35, labelAr: 'ختم الطمأنينة والثبات', quoteAr: 'ثانوية عامة جسرٌ تعبرينه بهدوءٍ وثقة، وعائلتكِ سندكِ الدائم.' },
  { id: 'seal-5', x: 5.2, z: -90.5, y: 1.35, labelAr: 'ختم القبة الملكية', quoteAr: 'عامكِ التاسع عشر بداية إشراقة جديدة نحو كلية الفنون الجميلة.' },
];

const TIME_PRESETS = {
  sunset: {
    labelAr: '🌇 غروب باريس', hdriKey: 'sunset', bgBlur: 0, bgIntensity: 1.0, envIntensity: 1.05, bgRotY: 0.28,
    sunColor: 0xffc685, sunIntensity: 2.55, sunPos: new THREE.Vector3(-55, 28, -32),
    hemiSky: 0xffe4c4, hemiGround: 0x302420, hemiIntensity: 0.88,
    fogColor: 0xc98a63, fogDensity: 0.0018, groundColor: 0x3b2c27, exposure: 0.96, bloomStrength: 0.2,
    windowEmissive: 0.95, lampFilament: 3.4, searchlightOpacity: 0.12,
  },
  day: {
    labelAr: '☀️ نهار باريس', hdriKey: 'day', bgBlur: 0, bgIntensity: 1.0, envIntensity: 1.2, bgRotY: 0.2,
    sunColor: 0xfff5e4, sunIntensity: 3.1, sunPos: new THREE.Vector3(-34, 72, -18),
    hemiSky: 0xdcecff, hemiGround: 0x5c5348, hemiIntensity: 1.15,
    fogColor: 0xb5cfe8, fogDensity: 0.0014, groundColor: 0x6f7c8a, exposure: 0.98, bloomStrength: 0.16,
    windowEmissive: 0.08, lampFilament: 0.4, searchlightOpacity: 0.0,
  },
  night: {
    labelAr: '🌙 ليل باريس', hdriKey: 'night', bgBlur: 0, bgIntensity: 1.0, envIntensity: 0.44, bgRotY: 1.45,
    sunColor: 0x9ab5e8, sunIntensity: 0.9, sunPos: new THREE.Vector3(36, 48, -50),
    hemiSky: 0x354970, hemiGround: 0x1c1512, hemiIntensity: 0.72,
    fogColor: 0x0c1529, fogDensity: 0.0021, groundColor: 0x0b1220, exposure: 1.05, bloomStrength: 0.38,
    windowEmissive: 1.48, lampFilament: 4.5, searchlightOpacity: 0.52,
  },
  gallery: {
    labelAr: '🏛️ أتيليه دافئ', hdriKey: 'sunset', bgBlur: 0, bgIntensity: 1.0, envIntensity: 1.05, bgRotY: 0.45,
    sunColor: 0xffd28e, sunIntensity: 2.35, sunPos: new THREE.Vector3(-28, 42, -30),
    hemiSky: 0xffebd0, hemiGround: 0x332419, hemiIntensity: 1.05,
    fogColor: 0x6b4d3a, fogDensity: 0.0018, groundColor: 0x2f231f, exposure: 1.06, bloomStrength: 0.26,
    windowEmissive: 1.1, lampFilament: 3.4, searchlightOpacity: 0.16,
  },
};

export class LouvreParisWorld3D {
  constructor(canvas, config, callbacks = {}) {
    this.canvas = canvas;
    this.config = config;
    this.callbacks = callbacks;

    this.isMobile = window.innerWidth < 900 || Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    // Default ALL devices to lightest ultra-fast mode ('eco') on first load so every phone & laptop runs butter-smooth!
    // Users can switch to 'smooth60' (shadows) or 'ultra' (HDR Bloom + 2K shadows) anytime in Tools!
    this.qualityMode = 'eco';
    this.timeOfDay = 'sunset';
    this.weatherMode = 'clear';
    this.uvMode = false;
    this.zoomed = false;
    this.portalPaused = true;
    this.orientationPaused = false;
    this.heavyAssetsStarted = false;
    this.renderedInitialIdleFrame = false;
    this.portalTickAccum = 0;
    this.fontRedrawTextures = [];

    // Adaptive FPS Watchdog (3-second rolling window -> auto step-down DPR / post-processing if FPS < 32)
    this.dprCeiling = this.isMobile ? 1.15 : 1.5;
    this.watchdogDpr = this.dprCeiling;
    this.watchdogLevel = 0;
    this.fpsFrames = 0;
    this.fpsAccum = 0;
    this.fpsHistory = [];
    this.avgFps = 60;
    this.lastShadowSnapX = Infinity;
    this.lastShadowSnapZ = Infinity;
    this.shadowMapSize = this.isMobile ? 1024 : 2048;
    this.activeZone = 'outdoor';

    // Interactive BMW Cockpit Controls (Steering Wheel + Gas/Brake Pedals + Sport Turbo + Chase/Cockpit Cam)
    this.bmwPedalThrottle = 0;
    this.bmwPedalBrake = false;
    this.bmwWheelSteer = 0;
    this.bmwSportMode = false;
    this.bmwCameraMode = 'chase';

    // Paris Express Train on Real Steel Rails (Direct Champs-Élysées <-> Musée du Louvre Shuttle!)
    this.ridingTrain = false;
    this.trainRoot = null;
    this.trainZ = 372;
    this.trainDir = -1; // -1 = North toward Louvre (z=28), +1 = South toward Champs-Élysées (z=372)
    this.trainSpeed = 0;
    this.trainWaitTimer = 3.0;
    this.trainTargetZ = 28;
    this.trainClackAccum = 0;

    // Sky Banner Planes, Louvre Fireworks Rockets, 3D Morphing Drone Show & Destination Sky-Beacon
    this.skyPlanes = [];
    this.skyRockets = [];
    this.rocketBurstParticles = [];
    this.rocketSpawnTimer = 0.8;
    this.rocketBarrageQueue = 0;
    this.destinationBeacon = null;
    this.beaconEnabled = true;

    // Photorealistic Flowing Waterfalls, 3D Sky Drone Show, Carpet Halos, PC Choice Camera & Grand Finale
    this.waterfallTex = null;
    this.waterfallMistPoints = null;
    this.waterfallMistData = [];
    this.droneShowPoints = null;
    this.droneShowTargets = [];
    this.droneShowFormationIdx = 0;
    this.droneShowTimer = 0;
    this.droneShowLockedFormation = -1;
    this.carpetHalos = [];
    this.carpetHaloIdx = 0;
    this.storyChoiceCam = { active: false, anchor: new THREE.Vector3(), orbitAngle: 0, savedYaw: 0, savedPitch: 0 };
    this.grandFinale = { active: false, time: 0, endingId: 'artist', dur: 17.5 };
    this.cinemaCam = null;
    this.paintingSpotCones = [];
    this.hallSkylightMat = null;
    this.hallBeamMat = null;
    this.atelierSpotCone = null;
    this.innerArchGlow = null;
    this.rotundaDomeMat = null;
    this.museumDustPoints = null;
    this.museumDustData = [];
    this.atelierSparklePoints = null;
    this.atelierSparkleVels = [];
    this.atelierSparkleTime = -1;
    this.dominoTimers = [];
    this.museumAtmosphere = { mode: 'default', level: 0 };

    // Zone-based scene groups for instant indoor/outdoor culling
    this.outdoorCityGroup = new THREE.Group();
    this.plazaBridgeGroup = new THREE.Group();
    this.louvreInteriorGroup = new THREE.Group();
    this.louvreSpotLights = [];

    this.activeGuideType = 'bobs';
    this.guidePhase = 'idle';
    this.cruiseFast = false;
    this.cabRideActive = false;

    // HERO DRIVABLE BMW SHOWCASE UNOBSTRUCTED LEFT-OF-CENTER AT STATION 1!
    this.drivingBmw = false;
    this.bmwRoot = null;
    this.bmwPassengerSlot = new THREE.Group();
    this.bmwWheels = [];
    this.bmwPaintMats = [];
    this.bmwBrakeMats = [];
    this.bmwPaintIdx = 0;
    this.bmwPos = new THREE.Vector3(-4.8, 0, 369.0);
    this.bmwYaw = 0.56; // Iconic 3/4 front-quarter showcase showing kidney grille, glowing headlights & clearcoat reflections!
    this.bmwSpeed = 0;
    this.bmwSteer = 0;
    this.bmwBraking = false;
    this.bmwLoaded = false;

    this.playerFloorY = 0;
    this.inHouseUpperFloor = false;

    this.droneActive = false;
    this.droneTime = 0;
    this.sparkleShowTimer = 0;
    this.disposed = false;
    this.isHidden = false;

    // Start on Champs-Élysées framing Hero BMW (unobstructed left), Bobs (center), Haussmann Buildings, Plane Trees, Eiffel Tower & Sunset HDRI!
    this.playerPos = new THREE.Vector3(-1.2, 1.68, 383.2);
    this.playerYaw = 0.06;
    this.playerPitch = 0.015;
    this.targetYaw = 0.06;
    this.targetPitch = 0.015;
    this.baseFov = window.innerWidth / Math.max(1, window.innerHeight) < 0.85 ? 64 : 52;
    this.walkBobPhase = 0;
    this.footstepAccum = 0;
    this.moveInput = { forward: 0, strafe: 0 };
    this.keys = {};
    this.currentWaypointIdx = 0;
    this.enteredLouvreOnce = false;

    this.circleColliders = [];
    this.boxColliders = [];
    this.pyramidDoors = [];
    this.flyingCoins = [];
    this.skyLanterns = [];
    this.hiddenSeals = [];
    this.uvSecretMeshes = [];

    this.intersections = [];
    this.trafficVehicles = [];
    this.policeLightBars = [];
    this.treeCanopyGroups = [];
    this.asphaltMat = null;
    this.cobbleMat = null;
    this.lampFilamentMat = null;
    this.hdriMaps = { sunset: null, day: null, night: null };
    this.skyTextures = {};
    this.horizonGroundMat = null;

    this.isLooking = false;
    this.lookPointerId = null;
    this.lookStart = { x: 0, y: 0 };
    this.dragMoved = 0;
    this.interactables = [];
    this.nearestInteractable = null;

    this.guideRoot = new THREE.Group();
    this.guidePos = new THREE.Vector3(-1.45, 0, 376.2);
    this.guideYaw = 0.16;
    this.bobsGroup = new THREE.Group();
    this.anasGroup = new THREE.Group();
    this.anasGroup.visible = false;

    this.catMixer = null; this.catBoneInfo = {}; this.catLoaded = false;
    this.catStride = 0; this.catStepAccum = 0; this.catState = 'guide'; this.catStateTimer = 0; this.catStateDur = 10;
    this.catManualAction = false;
    this.catBlend = { walk: 0, groom: 0, play: 0 };
    this.pawPrints = []; this.pawIdx = 0;

    this.anasMixer = null; this.anasWalkAction = null; this.anasIdleAction = null; this.anasCurAnim = 'idle'; this.anasLoaded = false;

    this.humanVisitors = [];
    this.candlesLit = true; this.candleWind = 0;
    this.cakeFlames = []; this.smokePuffs = []; this.smokeTime = -1; this.fireworksTime = -1;

    this.floatingProps = []; this.parchments = [];
    this.fallingLeaves = []; this.rainDrops = null; this.rainPositions = null;
    this.eiffelSparkles = []; this.fountainRings = []; this.emissiveBuildingMats = [];

    this.raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._qDelta = new THREE.Quaternion();
    this._tmpLook = new THREE.Vector3();

    this.clock = new THREE.Clock();
    this.init();
  }

  /* ==================== INIT PHOTOREALISTIC HDRI & POST-PROCESSING RENDERER ==================== */
  init() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2d201a); // Replaced immediately by real 1K HDRI photograph!
    this.scene.fog = new THREE.FogExp2(0xc98a63, 0.0019);
    this.scene.add(this.outdoorCityGroup, this.plazaBridgeGroup, this.louvreInteriorGroup);

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.baseFov = aspect < 0.85 ? 64 : 52;
    // Match camera.far (435m) so Louvre sky-rockets & Eiffel Tower shine cleanly from Station 1 while zone-culling interior/plaza!
    this.camera = new THREE.PerspectiveCamera(this.baseFov, aspect, 0.3, 435);
    this.camera.position.copy(this.playerPos);
    this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
    this.cinemaCam = new CinematicCamera(this.camera);

    this.glContextLost = false;
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.glContextLost = true;
    }, false);
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.glContextLost = false;
      this.applyQualitySettings();
      this.updateZoneCulling(true);
    }, false);

    this.assets = new AssetManager(this.renderer, (pct, labelAr) => {
      if (this.callbacks.onLoadProgress) this.callbacks.onLoadProgress(pct, labelAr);
    });
    this.texLoader = this.assets.texLoader;
    this.contactShadowTex = createRadialContactShadowTexture();

    this.composer = null;
    this.bloomPass = null;
    this.smaaPass = null;
    this.applyQualitySettings();

    // Cap anisotropy strictly to <= 4 (2 on mobile, 4 on desktop)
    const aniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), this.isMobile ? 2 : 4);

    // Real Poly Haven Photogrammetry PBR Sets
    this.asphaltScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.asphalt, 3, 64, aniso);
    this.cobbleScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.cobble, 5, 110, aniso);
    this.flagstoneScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.stone, 2, 130, aniso);
    this.plazaCobbleScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.cobble, 14, 14, aniso);
    this.parquetScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.parquet, 6, 24, aniso);
    this.marbleScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.marble, 2, 2, aniso);
    this.stoneScan = this.assets.loadPBRSet(ASSET_MANIFEST.pbrTextures.stone, 4, 2, aniso);

    this.glowTex = createGlowTexture();
    this.beamTex = createLightBeamTexture();
    this.pawTex = createPawPrintTexture();
    this.wetAsphaltPatchMap = createWetAsphaltPatchMap(aniso);
    this.haussmannPBR0 = createHaussmannFacadePBR(aniso, 0);
    this.haussmannPBR1 = createHaussmannFacadePBR(aniso, 1);
    this.haussmannPBR2 = createHaussmannFacadePBR(aniso, 2);
    this.grandPalaisPBR = createGrandPalaisFacadePBR(aniso);
    this.awningBurgundyTex = createAwningStripeTexture('#5e1923', '#ece2ce');
    this.awningNavyTex = createAwningStripeTexture('#19283e', '#ece2ce');
    this.barkTex = createPlaneTreeBarkTexture();
    this.planeLeafTex = createRealisticPlaneLeafClusterTexture();
    this.louvrePBR = createLouvrePalacePBR(aniso);
    this.mansardTex = createMansardRoofPBR(aniso);
    this.eiffelLatticeTex = createEiffelLatticeTexture(aniso);
    this.wallPanelTex = createLouvreWallPanelPBR(aniso);

    const overlayMat = (opts) => new THREE.MeshStandardMaterial({
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...opts,
    });

    const makeHaussmannMat = (pbr) => new THREE.MeshPhysicalMaterial({
      map: pbr.map, normalMap: this.stoneScan.normalMap, normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: pbr.roughnessMap, roughness: 0.82, metalness: 0.08, clearcoat: 0.12,
      emissive: new THREE.Color(0xffc773), emissiveMap: pbr.emissiveMap, emissiveIntensity: 0.92,
    });

    this.lampFilamentMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d6, emissive: 0xffcf7a, emissiveIntensity: 3.2, roughness: 0.1,
    });

    this.mats = {
      gold: new THREE.MeshStandardMaterial({ color: 0xdfc06c, metalness: 0.9, roughness: 0.2 }),
      goldOverlay: overlayMat({ color: 0xdfc06c, metalness: 0.85, roughness: 0.24 }),
      goldGlow: new THREE.MeshStandardMaterial({ color: 0xfff0be, emissive: 0xe6a02e, emissiveIntensity: 0.95, metalness: 0.72, roughness: 0.2 }),
      waxCrimson: new THREE.MeshStandardMaterial({ color: 0xa11e2b, emissive: 0x5c0e16, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.2 }),
      marble: new THREE.MeshStandardMaterial({ map: this.marbleScan.map, normalMap: this.marbleScan.normalMap, normalScale: new THREE.Vector2(0.35, 0.35), color: 0xf6f0e6, roughness: 0.16, metalness: 0.06 }),
      limestone: new THREE.MeshStandardMaterial({ map: this.stoneScan.map, normalMap: this.stoneScan.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), color: 0xd8ccb8, roughness: 0.76, metalness: 0.02 }),
      limestoneTrim: new THREE.MeshStandardMaterial({ map: this.stoneScan.map, normalMap: this.stoneScan.normalMap, normalScale: new THREE.Vector2(0.35, 0.35), color: 0xe6dac5, roughness: 0.68, metalness: 0.03 }),
      haussmann0: makeHaussmannMat(this.haussmannPBR0),
      haussmann1: makeHaussmannMat(this.haussmannPBR1),
      haussmann2: makeHaussmannMat(this.haussmannPBR2),
      grandPalais: new THREE.MeshPhysicalMaterial({
        map: this.grandPalaisPBR.map, normalMap: this.stoneScan.normalMap, normalScale: new THREE.Vector2(0.3, 0.3),
        roughnessMap: this.grandPalaisPBR.roughnessMap, roughness: 0.68, metalness: 0.14, clearcoat: 0.25,
        emissive: new THREE.Color(0xffd284), emissiveMap: this.grandPalaisPBR.emissiveMap, emissiveIntensity: 0.92,
      }),
      louvrePalace: new THREE.MeshStandardMaterial({
        map: this.louvrePBR.map, normalMap: this.stoneScan.normalMap, normalScale: new THREE.Vector2(0.3, 0.3),
        emissive: new THREE.Color(0xffc975), emissiveMap: this.louvrePBR.emissiveMap, emissiveIntensity: 0.85, roughness: 0.64, metalness: 0.06,
      }),
      mansard: new THREE.MeshStandardMaterial({ map: this.mansardTex, color: 0x3a424d, roughness: 0.52, metalness: 0.42 }),
      terracotta: new THREE.MeshStandardMaterial({ color: 0x99583e, roughness: 0.78, metalness: 0.04 }),
      ironDark: new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.86, roughness: 0.28 }),
      parisGreenIron: new THREE.MeshStandardMaterial({ color: 0x182620, metalness: 0.82, roughness: 0.32 }),
      awningBurgundy: new THREE.MeshStandardMaterial({ map: this.awningBurgundyTex, roughness: 0.85 }),
      awningNavy: new THREE.MeshStandardMaterial({ map: this.awningNavyTex, roughness: 0.85 }),
      metroGreen: new THREE.MeshStandardMaterial({ color: 0x1d523d, metalness: 0.68, roughness: 0.3 }),
      policeBlue: new THREE.MeshStandardMaterial({ color: 0x152f5e, roughness: 0.42, metalness: 0.28 }),
      eiffelBronze: new THREE.MeshStandardMaterial({ color: 0x4a4138, metalness: 0.82, roughness: 0.3 }),
      eiffelLattice: new THREE.MeshStandardMaterial({ map: this.eiffelLatticeTex, color: 0x625649, alphaTest: 0.32, side: THREE.DoubleSide, metalness: 0.82, roughness: 0.3 }),
      bark: new THREE.MeshStandardMaterial({ map: this.barkTex, roughness: 0.88, metalness: 0.02 }),
      planeLeaf: new THREE.MeshStandardMaterial({ map: this.planeLeafTex, alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.72, metalness: 0.02 }),
      velvetRed: overlayMat({ color: 0x6b1522, roughness: 0.86 }),
      runnerOverlay: overlayMat({ color: 0x3b2316, roughness: 0.65 }),
      promenadeFlagstone: overlayMat({
        map: this.flagstoneScan.map, normalMap: this.flagstoneScan.normalMap, normalScale: new THREE.Vector2(0.42, 0.42),
        roughnessMap: this.flagstoneScan.roughnessMap, color: 0xd6cab6, roughness: 0.66, metalness: 0.06,
      }),
      crosswalkStripe: overlayMat({ color: 0xeae4d6, roughness: 0.72 }),
      laneDash: overlayMat({ color: 0xede7d8, roughness: 0.68 }),
      woodDark: new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.46, metalness: 0.06 }),
      lanternPaper: new THREE.MeshStandardMaterial({ color: 0xffdca0, emissive: 0xffa638, emissiveIntensity: 1.4, roughness: 0.38, transparent: true, opacity: 0.94 }),
      glassLantern: new THREE.MeshPhysicalMaterial({ color: 0xfff3d8, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.1, ior: 1.5, clearcoat: 1.0 }),
      glassPyramid: new THREE.MeshPhysicalMaterial({
        color: 0xdaf2fa, emissive: 0x6e4a18, emissiveIntensity: 0.14, transparent: true, opacity: 0.38,
        roughness: 0.04, metalness: 0.14, ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.04, side: THREE.DoubleSide,
      }),
      glassDoor: new THREE.MeshPhysicalMaterial({
        color: 0xe8f9ff, transparent: true, opacity: 0.44, roughness: 0.03, metalness: 0.18, ior: 1.5, clearcoat: 1.0, side: THREE.DoubleSide,
      }),
      waterPool: new THREE.MeshPhysicalMaterial({
        color: 0x102236, normalMap: this.marbleScan.normalMap, normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.03, metalness: 0.55, clearcoat: 1.0, reflectivity: 1.0,
      }),
      cakeCream: new THREE.MeshStandardMaterial({ color: 0xfbf3e4, roughness: 0.48 }),
      cakeFrosting: new THREE.MeshStandardMaterial({ color: 0xfff8ed, roughness: 0.36 }),
      cakeGanache: new THREE.MeshStandardMaterial({ color: 0x351a0f, roughness: 0.14, metalness: 0.18 }),
      strawberry: new THREE.MeshStandardMaterial({ color: 0xc22b38, roughness: 0.24 }),
      macaronRose: new THREE.MeshStandardMaterial({ color: 0xe2988d, roughness: 0.36 }),
      macaronGold: new THREE.MeshStandardMaterial({ color: 0xe6be68, roughness: 0.28, metalness: 0.4 }),
      candleNumber: new THREE.MeshStandardMaterial({ color: 0xfff4d9, emissive: 0x5c370c, emissiveIntensity: 0.28, roughness: 0.24, metalness: 0.25 }),
    };
    this.emissiveBuildingMats.push(this.mats.haussmann0, this.mats.haussmann1, this.mats.haussmann2, this.mats.grandPalais, this.mats.louvrePalace);

    this.setupLighting();
    this.buildGrand525mWetBoulevardAndHaussmannCity();
    this.buildEnterableParisianHaussmannHouse();
    this.buildOrnateParisianStreetlampsAndPlaneTrees();
    this.buildWorkingTrafficLightsAndIntersections();
    this.buildBronzeEiffelTower();
    this.buildParisExpressRailwayAndTrain();
    this.buildSkyBannerPlanes();
    this.buildLouvreSkyRockets();
    this.buildLouvreDroneShow();
    this.buildDestinationSkyBeacon();
    this.buildStoryWaypointRig();
    this.buildOpenPortalLouvrePyramidAndFountain();
    this.buildLouvreGrandGalleryInterior();
    this.buildFourInteractiveArtifactsAndSculpture();
    this.buildLiveLouvreWallPaintingEasel();
    this.buildFiveHiddenMuseumSeals();
    this.buildRoyalFamilyVaultAndManifesto();
    this.buildGrandRotundaAndRealisticCake();
    this.buildLouvreGoldenDustMotes();
    this.buildAtelierSparkles();
    this.buildWeatherParticles();
    this.buildPawPrintPool();
    this.buildCarpetHaloPool();

    // Freeze matrixAutoUpdate on ALL static city, plaza & museum meshes so Three.js skips thousands of matrix rebuilds!
    this.freezeStaticTree(this.outdoorCityGroup);
    this.freezeStaticTree(this.plazaBridgeGroup);
    this.freezeStaticTree(this.louvreInteriorGroup);
    this.updateZoneCulling(true);

    // Re-render Arabic canvas textures (sky banners, parchment scrolls) once Google Fonts finish loading!
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        for (let i = 0; i < this.fontRedrawTextures.length; i++) {
          const fn = this.fontRedrawTextures[i]?.userData?.redraw;
          if (typeof fn === 'function') fn();
        }
      }).catch(() => {});
    }

    this.setTimeOfDay('sunset');
    this.updateFollowingShadowFrustum(true);
    this.bindEvents();
    if (!this.callbacks.deferHeavyLoad) this.startHeavyAssets();
    if (this.callbacks.onReady) this.callbacks.onReady();
    this.animate();
  }

  startHeavyAssets() {
    if (this.heavyAssetsStarted) return;
    this.heavyAssetsStarted = true;
    // Load Real Photographic HDRI Skyboxes (Sunset, Day, Night) + Draco Hero BMW & Realistic Traffic + Rigged Guides
    this.loadRealHDRISkyboxes();
    this.loadHeroBMWAndRealisticTraffic();
    this.loadOptimizedMocapHumanVisitorsAndAnasGuide();
    this.loadAnatomicallyFixedBobsPersianCat();
  }

  setOrientationPaused(paused) {
    this.orientationPaused = Boolean(paused);
    if (!this.orientationPaused) {
      this.applyQualitySettings();
      this.updateZoneCulling(true);
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  freezeStaticTree(root) {
    root.updateMatrixWorld(true);
    root.traverse((obj) => {
      if (obj.userData && obj.userData.dynamic) return;
      if (obj.isMesh || obj.isInstancedMesh || obj.isPoints) {
        obj.updateMatrix();
        obj.matrixAutoUpdate = false;
      }
    });
  }

  getPerfStats() {
    const info = this.renderer?.info?.render || { calls: 0, triangles: 0 };
    return {
      calls: info.calls,
      triangles: info.triangles,
      avgFps: Math.round(this.avgFps),
      pixelRatio: Number((this.renderer?.getPixelRatio() || 1).toFixed(2)),
      zone: this.activeZone,
      shadowSize: this.renderer?.shadowMap?.enabled ? this.shadowMapSize : 0,
      composerActive: this.qualityMode === 'ultra' && Boolean(this.composer) && !this.isMobile,
      watchdogLevel: this.watchdogLevel,
      qualityMode: this.qualityMode,
    };
  }

  async loadRealHDRISkyboxes() {
    const sunsetEnv = await this.assets.loadHDRI(ASSET_MANIFEST.hdris.sunset, 'تحميل سماء غروب باريس الحقيقية HDRI');
    if (sunsetEnv) {
      this.hdriMaps.sunset = sunsetEnv;
      if (this.timeOfDay === 'sunset' || this.timeOfDay === 'gallery') this.applyCurrentHDRI();
    }
    const dayEnv = await this.assets.loadHDRI(ASSET_MANIFEST.hdris.day, 'تحميل سماء نهار باريس HDRI');
    if (dayEnv) {
      this.hdriMaps.day = dayEnv;
      if (this.timeOfDay === 'day') this.applyCurrentHDRI();
    }
    const nightEnv = await this.assets.loadHDRI(ASSET_MANIFEST.hdris.night, 'تحميل سماء ليل باريس HDRI');
    if (nightEnv) {
      this.hdriMaps.night = nightEnv;
      if (this.timeOfDay === 'night') this.applyCurrentHDRI();
    }
  }

  getParisSkyTexture(mode = 'sunset') {
    const key = TIME_PRESETS[mode] ? mode : 'sunset';
    if (!this.skyTextures[key]) {
      this.skyTextures[key] = createParisSkyTexture(key);
    }
    return this.skyTextures[key];
  }

  applyCurrentHDRI() {
    const p = TIME_PRESETS[this.timeOfDay] || TIME_PRESETS.sunset;
    // Always display our clean photorealistic 360° Paris sky + distant Haussmann skyline on scene.background
    // (eliminates street-level trees & modern buildings baked into raw HDRI photos!)
    this.scene.background = this.getParisSkyTexture(this.timeOfDay);
    if ('backgroundBlurriness' in this.scene) this.scene.backgroundBlurriness = 0;
    if ('backgroundIntensity' in this.scene) this.scene.backgroundIntensity = p.bgIntensity;
    if (this.scene.backgroundRotation) this.scene.backgroundRotation.y = p.bgRotY || 0;

    // Preserve real Poly Haven 1K HDRIs strictly on scene.environment for realistic BMW, glass & metallic reflections
    const tex = this.hdriMaps[p.hdriKey] || this.hdriMaps.sunset || this.hdriMaps.day || this.hdriMaps.night;
    if (!tex) return;
    this.scene.environment = tex;
    if ('environmentIntensity' in this.scene) this.scene.environmentIntensity = p.envIntensity;
    if (this.scene.environmentRotation) this.scene.environmentRotation.y = p.bgRotY || 0;
  }

  ensureUltraComposer() {
    if (this.composer || this.isMobile) return;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    // Half-resolution selective UnrealBloomPass (50% fewer GPU bloom pixels, threshold 1.18 -> zero sky glare!)
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5))),
      0.2, 0.35, 1.18
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  applyQualitySettings() {
    const nativeDpr = window.devicePixelRatio || 1;
    const maxCap = this.isMobile ? 1.25 : 1.5;
    let targetDpr = Math.min(nativeDpr, maxCap, this.watchdogDpr);
    if (this.qualityMode === 'eco') targetDpr = Math.min(targetDpr, 0.95);
    else if (this.qualityMode === 'ultra' && !this.isMobile) {
      this.ensureUltraComposer();
    }
    targetDpr = Math.max(0.85, targetDpr);
    this.renderer.setPixelRatio(targetDpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = this.qualityMode !== 'eco';
    if (this.sunLight) this.sunLight.castShadow = this.qualityMode !== 'eco';
    this.renderer.shadowMap.needsUpdate = true;
    if (this.composer) {
      this.composer.setPixelRatio(targetDpr);
      this.composer.setSize(window.innerWidth, window.innerHeight);
      if (this.bloomPass) {
        this.bloomPass.resolution.set(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5)));
      }
    }
  }

  setQualityMode(mode) { this.qualityMode = mode; this.applyQualitySettings(); if (this.leafInst) this.leafInst.visible = mode !== 'eco' && this.weatherMode !== 'rain'; }
  setPortalPaused(paused) {
    this.portalPaused = Boolean(paused);
    if (!paused) {
      this.applyQualitySettings();
      this.updateZoneCulling(true);
      this.renderer.shadowMap.needsUpdate = true;
    }
  }
  setZoom(enabled) { this.zoomed = Boolean(enabled); if (this.callbacks.onZoomChange) this.callbacks.onZoomChange(this.zoomed); }
  setCruiseFast(fast) { this.cruiseFast = Boolean(fast); }

  setActiveGuide(type) {
    this.activeGuideType = type === 'anas' ? 'anas' : 'bobs';
    this.bobsGroup.visible = this.activeGuideType === 'bobs';
    this.anasGroup.visible = this.activeGuideType === 'anas';
    if (this.drivingBmw) this.seatGuideInsideBmw();
    if (this.callbacks.onGuideTypeChange) this.callbacks.onGuideTypeChange(this.activeGuideType);
  }

  setWeather(mode) {
    this.weatherMode = ['clear', 'rain', 'petals'].includes(mode) ? mode : 'clear';
    const isRain = this.weatherMode === 'rain';
    if (this.rainDrops) this.rainDrops.visible = isRain;
    if (this.leafInst) {
      this.leafInst.visible = !isRain && this.qualityMode !== 'eco';
      this.leafInst.material.color.setHex(this.weatherMode === 'petals' ? 0xffb7cf : 0xe4be6c);
    }
    if (this.asphaltMat) {
      this.asphaltMat.roughness = isRain ? 0.16 : 0.62;
      this.asphaltMat.metalness = isRain ? 0.42 : 0.12;
      this.asphaltMat.clearcoat = isRain ? 0.95 : 0.34;
    }
    if (this.cobbleMat) {
      this.cobbleMat.roughness = isRain ? 0.2 : 0.72;
      this.cobbleMat.metalness = isRain ? 0.28 : 0.08;
    }
    if (this.callbacks.onWeatherChange) this.callbacks.onWeatherChange(this.weatherMode);
  }

  /* ==================== CAMERA-FOLLOWING 45m×45m TEXEL-SNAPPED DIRECTIONAL SHADOWS ==================== */
  setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xffe4c4, 0x302420, 0.88);
    this.scene.add(this.hemiLight);

    this.sunOffset = new THREE.Vector3(-34, 24, -18);
    this.sunLight = new THREE.DirectionalLight(0xffc685, 2.55);
    this.sunLight.position.set(-34, 24, 360);
    this.sunLight.target.position.set(0, 0, 378);
    this.sunLight.castShadow = this.qualityMode !== 'eco';
    this.sunLight.shadow.mapSize.set(this.shadowMapSize, this.shadowMapSize);
    // Tight 45m × 45m shadow box following camera/BMW (massive GPU win + razor-sharp shadows!)
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 115;
    this.sunLight.shadow.camera.left = -22.5;
    this.sunLight.shadow.camera.right = 22.5;
    this.sunLight.shadow.camera.top = 22.5;
    this.sunLight.shadow.camera.bottom = -22.5;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight, this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(0x88a2d8, 0.45);
    this.fillLight.position.set(45, 28, 320);
    this.scene.add(this.fillLight);

    this.playerLantern = new THREE.PointLight(0xffdca0, 14, 26, 1.45);
    this.scene.add(this.playerLantern);
  }

  updateFollowingShadowFrustum(force = false) {
    if (!this.sunLight || !this.renderer.shadowMap.enabled) return;
    if (this.activeZone === 'indoor') return;
    const focus = this.drivingBmw ? this.bmwPos : this.playerPos;
    const texelSize = 45.0 / this.shadowMapSize;
    const snapX = Math.round(focus.x / texelSize) * texelSize;
    const snapZ = Math.round((focus.z - 8.0) / texelSize) * texelSize;
    if (!force && Math.abs(snapX - this.lastShadowSnapX) < 0.4 && Math.abs(snapZ - this.lastShadowSnapZ) < 0.4) return;
    this.lastShadowSnapX = snapX;
    this.lastShadowSnapZ = snapZ;
    this.sunLight.target.position.set(snapX, 0, snapZ);
    this.sunLight.position.set(snapX + this.sunOffset.x, this.sunOffset.y, snapZ + this.sunOffset.z);
    this.sunLight.target.updateMatrixWorld();
    this.renderer.shadowMap.needsUpdate = true;
  }

  updateZoneCulling(force = false) {
    const camZ = this.camera.position.z;
    if (this.grandFinale.active) {
      // Keep BOTH Royal Rotunda interior & Paris night skyline visible simultaneously for the continuous skyward zoom-out through the glass dome
      const needUpdate = force || this.activeZone !== 'outdoor' || !this.louvreInteriorGroup.visible || !this.outdoorCityGroup.visible || !this.plazaBridgeGroup.visible;
      if (!needUpdate) return;
      this.activeZone = 'outdoor';
      this.outdoorCityGroup.visible = true;
      this.plazaBridgeGroup.visible = true;
      this.louvreInteriorGroup.visible = true;
      for (let i = 0; i < this.louvreSpotLights.length; i++) this.louvreSpotLights[i].visible = true;
      if (this.sunLight) this.sunLight.castShadow = false;
      return;
    }
    const nextZone = camZ < -8.5 && !this.droneActive ? 'indoor' : 'outdoor';
    const isIndoor = nextZone === 'indoor';
    const showInterior = isIndoor || camZ < 48 || this.droneActive;
    const showPlaza = isIndoor || camZ < 175 || this.droneActive;
    if (this.policeHQGroup) this.policeHQGroup.visible = !isIndoor && (Math.abs(camZ - 170) < 175 || this.droneActive);
    if (this.openHouseGroup) this.openHouseGroup.visible = !isIndoor && (Math.abs(camZ - 300) < 145 || this.droneActive);
    if (this.intersections.length) {
      for (let i = 0; i < this.intersections.length; i++) {
        const inter = this.intersections[i];
        if (inter.lensGroup) inter.lensGroup.visible = !isIndoor && (Math.abs(camZ - inter.z) < 160 || this.droneActive);
      }
    }
    if (!force && nextZone === this.activeZone && this.louvreInteriorGroup.visible === showInterior && this.plazaBridgeGroup.visible === showPlaza) return;
    this.activeZone = nextZone;
    this.outdoorCityGroup.visible = !isIndoor;
    this.plazaBridgeGroup.visible = showPlaza;
    this.louvreInteriorGroup.visible = showInterior;
    for (let i = 0; i < this.louvreSpotLights.length; i++) {
      this.louvreSpotLights[i].visible = isIndoor;
    }
    if (this.sunLight) this.sunLight.castShadow = !isIndoor && this.qualityMode !== 'eco';
    if (!isIndoor) this.updateFollowingShadowFrustum(true);
  }

  setTimeOfDay(mode) {
    const p = TIME_PRESETS[mode] || TIME_PRESETS.sunset;
    this.timeOfDay = mode;
    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = this.uvMode ? 0.4 : p.sunIntensity;
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = this.uvMode ? 0.35 : p.hemiIntensity;
    this.scene.fog.color.setHex(p.fogColor);
    this.scene.fog.density = p.fogDensity;
    this.renderer.toneMappingExposure = p.exposure;
    if (this.bloomPass) this.bloomPass.strength = this.uvMode ? 0.56 : p.bloomStrength;

    this.applyCurrentHDRI();
    if (this.horizonGroundMat && p.groundColor !== undefined) this.horizonGroundMat.color.setHex(p.groundColor);
    this.emissiveBuildingMats.forEach((m) => { m.emissiveIntensity = p.windowEmissive; });
    if (this.lampFilamentMat) this.lampFilamentMat.emissiveIntensity = p.lampFilament;
    if (this.eiffelSearchlightMat) this.eiffelSearchlightMat.opacity = this.sparkleShowTimer > 0 ? 0.56 : p.searchlightOpacity;

    this.renderer.shadowMap.needsUpdate = true;
    if (this.callbacks.onTimeChange) this.callbacks.onTimeChange(mode, p.labelAr);
  }

  setUVMode(enabled) {
    this.uvMode = Boolean(enabled);
    this.uvSecretMeshes.forEach((m) => { m.visible = this.uvMode; });
    this.playerLantern.color.setHex(this.uvMode ? 0x6ce2ff : 0xffdca0);
    this.playerLantern.intensity = this.uvMode ? 22 : 14;
    this.setTimeOfDay(this.timeOfDay);
  }

  releaseBirthdayLanterns() {
    const geo = new THREE.CylinderGeometry(0.36, 0.26, 0.64, 10);
    const centerZ = Math.max(16, this.playerPos.z - 14);
    for (let i = 0; i < 19; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(geo, this.mats.lanternPaper);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffc660, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.set(2.0, 2.0, 1); grp.add(body, halo);
      const ang = (i / 19) * Math.PI * 2 + Math.random() * 0.25, rad = 5.5 + Math.random() * 16;
      grp.position.set(Math.cos(ang) * rad, 2.2 + Math.random() * 4, centerZ + Math.sin(ang) * rad);
      this.scene.add(grp);
      this.skyLanterns.push({ mesh: grp, baseX: grp.position.x, vy: 1.1 + Math.random() * 0.85, phase: Math.random() * Math.PI * 2, life: 0, maxLife: 24 + Math.random() * 6 });
    }
  }

  triggerEiffelSparkleShow() {
    this.sparkleShowTimer = 18.0;
    if (this.timeOfDay === 'day') this.setTimeOfDay('night');
    else if (this.eiffelSearchlightMat) this.eiffelSearchlightMat.opacity = 0.58;
    this.releaseBirthdayLanterns();
  }

  /* ==================== 525M WET CHAMPS-ÉLYSÉES & INSTANCED 6-STORY HAUSSMANN PARIS (<20 DRAW CALLS!) ==================== */
  buildGrand525mWetBoulevardAndHaussmannCity() {
    const city = this.outdoorCityGroup;
    const len = 424, midZ = 244;

    // Continuous distant Parisian ground plane extending to the horizon (eliminates empty void behind Louvre & Dome in aerial views!)
    this.horizonGroundMat = new THREE.MeshBasicMaterial({ color: 0x3b2c27 });
    const horizonGround = new THREE.Mesh(new THREE.CircleGeometry(435, 36), this.horizonGroundMat);
    horizonGround.rotation.x = -Math.PI / 2;
    horizonGround.position.set(0, -0.24, 150);
    city.add(horizonGround);

    this.cobbleMat = new THREE.MeshStandardMaterial({
      map: this.cobbleScan.map, normalMap: this.cobbleScan.normalMap, normalScale: new THREE.Vector2(0.88, 0.88),
      roughnessMap: this.cobbleScan.roughnessMap, roughness: 0.72, metalness: 0.08,
    });
    const centralPromenade = new THREE.Mesh(new THREE.PlaneGeometry(16, len), this.cobbleMat);
    centralPromenade.rotation.x = -Math.PI / 2; centralPromenade.position.set(0, 0, midZ); centralPromenade.receiveShadow = true;
    city.add(centralPromenade);

    const runner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, len - 8), this.mats.promenadeFlagstone);
    runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.042, midZ); runner.receiveShadow = true;
    city.add(runner);
    const trimGeo = new THREE.PlaneGeometry(0.08, len - 8);
    const trimInst = new THREE.InstancedMesh(trimGeo, this.mats.goldOverlay, 2);
    const dummy = new THREE.Object3D();
    [-1.66, 1.66].forEach((x, i) => {
      dummy.position.set(x, 0.048, midZ); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      trimInst.setMatrixAt(i, dummy.matrix);
    });
    city.add(trimInst);

    // Wet-Asphalt Reflective Champs-Élysées Avenues (Poly Haven asphalt_03 + wet reflection patch roughnessMap!)
    this.asphaltMat = new THREE.MeshPhysicalMaterial({
      map: this.asphaltScan.map, normalMap: this.asphaltScan.normalMap, normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: this.wetAsphaltPatchMap, aoMap: this.asphaltScan.aoMap, aoMapIntensity: 0.85,
      color: 0x343840, roughness: 0.62, metalness: 0.12, clearcoat: 0.34, clearcoatRoughness: 0.22,
    });
    [-16, 16].forEach((rx) => {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(16, len), this.asphaltMat);
      road.rotation.x = -Math.PI / 2; road.position.set(rx, 0, midZ); road.receiveShadow = true;
      city.add(road);
    });

    // Crisp White Dashed Lane Markings & Edge Lines (InstancedMesh -> 1 draw call!)
    const dashPositions = [];
    for (let z = 446; z >= 38; z -= 10) dashPositions.push([-16, z], [16, z]);
    const dashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 4.4), this.mats.laneDash, dashPositions.length);
    dashPositions.forEach(([x, z], i) => {
      dummy.position.set(x, 0.046, z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      dashInst.setMatrixAt(i, dummy.matrix);
    });
    city.add(dashInst);

    // Outer Limestone Parisian Sidewalks
    [-44, 44].forEach((sx) => {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(40, len), this.mats.limestone);
      sw.rotation.x = -Math.PI / 2; sw.position.set(sx, 0, midZ); sw.receiveShadow = true;
      city.add(sw);
    });

    // Chamfered Parisian Stone Curbs (1 InstancedMesh!)
    const curbSpecs = [
      [8.1, 0.1, midZ, len], [24.1, 0.1, midZ, len],
      [-8.1, 0.1, 162, 260], [-8.1, 0.1, 382, 148],
      [-24.1, 0.1, 162, 260], [-24.1, 0.1, 382, 148],
    ];
    const curbInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.2, 1), this.mats.limestoneTrim, curbSpecs.length);
    curbInst.receiveShadow = true;
    curbSpecs.forEach(([cx, cy, cz, cl], i) => {
      dummy.position.set(cx, cy, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, cl); dummy.updateMatrix();
      curbInst.setMatrixAt(i, dummy.matrix);
    });
    city.add(curbInst);

    // ---- INSTANCED 6-STORY PARISIAN HAUSSMANN ARCHITECTURE (1,120 meshes -> 14 InstancedMeshes!) ----
    const haussmannSpecs = [];
    [412, 386, 360, 334, 242, 216, 190, 164, 138, 112, 86, 60].forEach((z, i) => {
      haussmannSpecs.push({ x: 35.0, z, rotY: -Math.PI / 2, variant: i % 3 });
    });
    [412, 386, 360, 334, 262, 198, 96, 68].forEach((z, i) => {
      haussmannSpecs.push({ x: -35.0, z, rotY: Math.PI / 2, variant: (i + 1) % 3 });
    });

    const W = 24.0, H = 19.6, D = 13.5;
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const mansardGeo = new THREE.CylinderGeometry(14.6, 17.5, 4.6, 4);
    mansardGeo.rotateY(Math.PI / 4);
    const capGeo = new THREE.CylinderGeometry(0.95, 0.95, 1.32, 8, 1, false, 0, Math.PI);
    capGeo.rotateZ(Math.PI / 2); capGeo.rotateY(Math.PI / 2);
    const potGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.65, 6);
    const paneGeo = new THREE.PlaneGeometry(1.22, 1.55);

    const dormerLitMat = new THREE.MeshStandardMaterial({ color: 0xffd68c, emissive: 0xe69f42, emissiveIntensity: 0.78, roughness: 0.15 });
    const dormerDarkMat = new THREE.MeshPhysicalMaterial({ color: 0x1b2430, roughness: 0.08, metalness: 0.25, clearcoat: 1.0 });
    this.emissiveBuildingMats.push(dormerLitMat);

    const bodyMats = [this.mats.haussmann0, this.mats.haussmann1, this.mats.haussmann2];
    const mBodies = [[], [], []], mTrim = [], mIron = [], mAwnBurg = [], mAwnNavy = [], mMansard = [], mDormerCap = [], mDormerLit = [], mDormerDark = [], mChimney = [], mPot = [];

    const parentMat = new THREE.Matrix4();
    const localMat = new THREE.Matrix4();
    const qRot = new THREE.Quaternion();
    const qAwn = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.34, 0, 0));
    const qIdent = new THREE.Quaternion();
    const vPos = new THREE.Vector3(), vScale = new THREE.Vector3();

    const pushLocal = (arr, px, py, pz, sx, sy, sz, q = qIdent) => {
      localMat.compose(vPos.set(px, py, pz), q, vScale.set(sx, sy, sz));
      arr.push(new THREE.Matrix4().multiplyMatrices(parentMat, localMat));
    };

    haussmannSpecs.forEach((sp) => {
      qRot.setFromAxisAngle(new THREE.Vector3(0, 1, 0), sp.rotY);
      parentMat.compose(vPos.set(sp.x, 0, sp.z), qRot, vScale.set(1, 1, 1));

      // Main 6-story limestone facade body
      pushLocal(mBodies[sp.variant], 0, H * 0.5, 0, W, H, D);

      // 4 Extruded Horizontal Parisian Limestone Cornices
      [4.5, 8.6, 15.6, H].forEach((cy, ci) => {
        pushLocal(mTrim, 0, cy, 0, W + 0.35, ci === 3 ? 0.65 : 0.36, ci === 3 ? D + 0.85 : D + 0.42);
      });

      // 4 Vertical Stone Pilasters
      [-11.6, -3.9, 3.9, 11.6].forEach((px) => {
        pushLocal(mTrim, px, H * 0.5, D * 0.5 + 0.12, 0.65, H, 0.32);
      });

      // Continuous 2nd & 5th Floor Wrought-Iron Balconies
      [8.6, 15.6].forEach((by) => {
        pushLocal(mTrim, 0, by + 0.08, D * 0.5 + 0.52, W - 0.6, 0.24, 1.15);
        pushLocal(mIron, 0, by + 1.05, D * 0.5 + 1.02, W - 0.6, 0.07, 0.07);
        pushLocal(mIron, 0, by + 0.56, D * 0.5 + 1.02, W - 0.6, 0.05, 0.05);
        for (let bx = -11.2; bx <= 11.2; bx += 2.8) {
          pushLocal(mIron, bx, by + 0.6, D * 0.5 + 1.02, 0.055, 0.92, 0.055);
        }
      });

      // Striped Parisian Café Awnings
      const awnArr = sp.variant % 2 === 0 ? mAwnBurg : mAwnNavy;
      [-6.0, 6.0].forEach((ax) => pushLocal(awnArr, ax, 3.85, D * 0.5 + 0.98, 9.6, 0.14, 2.3, qAwn));

      // Steep Dark Zinc/Slate Mansard Roof
      pushLocal(mMansard, 0, H + 2.3, 0, W / 24.4, 1.0, D / 24.4);

      // Protruding 3D Dormer Windows (Lucarnes)
      [-8.4, -2.8, 2.8, 8.4].forEach((dx, di) => {
        pushLocal(mTrim, dx, H + 1.65, D * 0.5 - 0.45, 1.75, 2.1, 1.3);
        pushLocal(mDormerCap, dx, H + 2.7, D * 0.5 - 0.45, 1, 1, 1);
        pushLocal((di + sp.variant) % 2 === 0 ? mDormerLit : mDormerDark, dx, H + 1.65, D * 0.5 + 0.22, 1, 1, 1);
      });

      // Limestone Chimney Stacks & Terracotta Chimney Pots
      [-6.5, 6.5].forEach((cx) => {
        pushLocal(mChimney, cx, H + 5.2, -1.2, 1.8, 2.1, 1.0);
        pushLocal(mPot, cx - 0.45, H + 6.5, -1.2, 1, 1, 1);
        pushLocal(mPot, cx + 0.45, H + 6.5, -1.2, 1, 1, 1);
      });
    });

    const addInst = (geo, mat, matsArr, cast = false, recv = false) => {
      if (!matsArr.length) return;
      const im = new THREE.InstancedMesh(geo, mat, matsArr.length);
      for (let i = 0; i < matsArr.length; i++) im.setMatrixAt(i, matsArr[i]);
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = cast; im.receiveShadow = recv;
      im.computeBoundingSphere();
      city.add(im);
    };

    mBodies.forEach((arr, idx) => addInst(unitBox, bodyMats[idx], arr, true, true));
    addInst(unitBox, this.mats.limestoneTrim, mTrim, false, true);
    addInst(unitBox, this.mats.ironDark, mIron, false, false);
    addInst(unitBox, this.mats.awningBurgundy, mAwnBurg, false, false);
    addInst(unitBox, this.mats.awningNavy, mAwnNavy, false, false);
    addInst(mansardGeo, this.mats.mansard, mMansard, false, false);
    addInst(capGeo, this.mats.mansard, mDormerCap, false, false);
    addInst(paneGeo, dormerLitMat, mDormerLit, false, false);
    addInst(paneGeo, dormerDarkMat, mDormerDark, false, false);
    addInst(unitBox, this.mats.limestone, mChimney, false, false);
    addInst(potGeo, this.mats.terracotta, mPot, false, false);

    // ---- BEAUX-ARTS GALERIES LAFAYETTE / GRAND PALAIS PARIS (East Side x=+35, z=290) ----
    const palais = new THREE.Group(); palais.position.set(35.0, 0, 290);
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(16, 20.5, 44), this.mats.grandPalais);
    pBody.position.set(0, 10.25, 0); pBody.castShadow = true; pBody.receiveShadow = true;
    const pCornice = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.85, 45.2), this.mats.limestoneTrim); pCornice.position.set(0, 20.7, 0);
    const pAttic = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.4, 43.4), this.mats.mansard); pAttic.position.set(0, 22.2, 0);
    const cupolaGlass = new THREE.Mesh(new THREE.SphereGeometry(11.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), this.mats.glassPyramid);
    cupolaGlass.scale.set(0.72, 0.88, 1.45); cupolaGlass.position.set(-0.5, 22.8, 0);
    const ribInst = new THREE.InstancedMesh(new THREE.TorusGeometry(11.3, 0.16, 6, 22, Math.PI), this.mats.gold, 4);
    for (let r = 0; r < 4; r++) {
      dummy.position.set(-0.5, 22.8, -11 + r * 7.3); dummy.rotation.set(0, 0, 0); dummy.scale.set(0.72, 0.88, 1); dummy.updateMatrix();
      ribInst.setMatrixAt(r, dummy.matrix);
    }
    const pSign = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.2), new THREE.MeshBasicMaterial({ map: createDistrictSignTexture('جاليري باريس • قصر الفنون والأزياء', 'GALERIES PARIS • BEAUX-ARTS PALAIS') }));
    pSign.position.set(-8.2, 18.2, 0); pSign.rotation.y = -Math.PI / 2;
    palais.add(pBody, pCornice, pAttic, cupolaGlass, ribInst, pSign);
    city.add(palais);

    // ---- PARIS POLICE PRECINCT (West Side x=-35, z=170) ----
    const policeHQ = new THREE.Group(); policeHQ.position.set(-35, 0, 170);
    const polBody = new THREE.Mesh(new THREE.BoxGeometry(14, 15.6, 26), this.mats.haussmann1);
    polBody.position.y = 7.8; polBody.castShadow = true; polBody.receiveShadow = true;
    const polCornice = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.6, 26.8), this.mats.limestoneTrim); polCornice.position.y = 15.8;
    const polRoof = new THREE.Mesh(mansardGeo, this.mats.mansard); polRoof.scale.set(0.58, 0.85, 1.05); polRoof.position.y = 17.8;
    const polSign = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.4), new THREE.MeshBasicMaterial({ map: createDistrictSignTexture('شرطة باريس الوطنية', 'COMMISSARIAT DE POLICE • PARIS', '#88c5ff', '#10203a') }));
    polSign.position.set(7.25, 11.4, 0); polSign.rotation.y = Math.PI / 2;
    [0x1a3e8c, 0xf2f4f8, 0xb8242e].forEach((hex, idx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.8, 0.72), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 }));
      strip.position.set(7.15, 2.4, -4.6 + idx * 0.75); policeHQ.add(strip);
    });
    policeHQ.add(polBody, polCornice, polRoof, polSign); this.policeHQGroup = policeHQ; city.add(policeHQ);

    // ---- ARC DE TRIOMPHE MONUMENT (z = +444) ----
    const arc = new THREE.Group(); arc.position.set(0, 0, 444);
    [-10, 10].forEach((px) => { const pier = new THREE.Mesh(new THREE.BoxGeometry(9.5, 28, 12), this.mats.limestone); pier.position.set(px, 14, 0); arc.add(pier); });
    const arcTop = new THREE.Mesh(new THREE.BoxGeometry(30, 11, 12.6), this.mats.limestone); arcTop.position.set(0, 33, 0);
    const arcCornice = new THREE.Mesh(new THREE.BoxGeometry(31.5, 1.4, 13.4), this.mats.limestoneTrim); arcCornice.position.set(0, 38.6, 0);
    const arcRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.48, 8, 26, Math.PI), this.mats.gold); arcRing.position.set(0, 22, -6.1);
    const arcSign = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.6), new THREE.MeshBasicMaterial({ map: createDistrictSignTexture('قوس النصر • بوليفارد الشانزليزيه', 'ARC DE TRIOMPHE • CHAMPS-ÉLYSÉES • HEY') }));
    arcSign.position.set(0, 33, -6.45); arcSign.rotation.y = Math.PI;
    arc.add(arcTop, arcCornice, arcRing, arcSign); city.add(arc);

    // ---- ART NOUVEAU MÉTRO PARISIEN ENTRANCE (z = +64, x = +5.8) ----
    const metro = new THREE.Group(); metro.position.set(5.8, 0, 64);
    [-1.4, 1.4].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 8), this.mats.metroGreen); post.position.set(px, 1.6, 0);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), this.lampFilamentMat); globe.position.set(px, 3.3, 0);
      metro.add(post, globe);
    });
    const mArch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 0.16), this.mats.metroGreen); mArch.position.set(0, 3.05, 0);
    const mSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.54), new THREE.MeshBasicMaterial({ map: createDistrictSignTexture('مترو باريس • ريفولي', 'MÉTROPOLITAIN', '#ffdf86', '#164533') }));
    mSign.position.set(0, 3.05, 0.1); const mSignBack = mSign.clone(); mSignBack.position.z = -0.1; mSignBack.rotation.y = Math.PI;
    metro.add(mArch, mSign, mSignBack); this.circleColliders.push({ x: 5.8, z: 64, r: 1.5 }); city.add(metro);
  }

  /* ==================== ENTERABLE 2-STORY PARIS HAUSSMANN APARTMENT «منزل باريس المفتوح» ==================== */
  buildEnterableParisianHaussmannHouse() {
    const house = new THREE.Group();
    house.position.set(-33, 0, 300);

    const walkCarpet = new THREE.Mesh(new THREE.PlaneGeometry(24, 5.2), this.mats.velvetRed);
    walkCarpet.rotation.x = -Math.PI / 2; walkCarpet.position.set(20, 0.055, 0);
    house.add(walkCarpet);

    const gfFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 18), new THREE.MeshStandardMaterial({ map: this.parquetScan.map, roughness: 0.36 }));
    gfFloor.rotation.x = -Math.PI / 2; gfFloor.position.set(0, 0.055, 0);
    house.add(gfFloor);

    const wallMat = this.mats.limestone;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 11.2, 18), wallMat); backWall.position.set(-8, 5.6, 0);
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(16, 11.2, 0.6), wallMat); northWall.position.set(0, 5.6, -9);
    const southWall = new THREE.Mesh(new THREE.BoxGeometry(16, 11.2, 0.6), wallMat); southWall.position.set(0, 5.6, 9);
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(0.6, 11.2, 5.5), wallMat); frontLeft.position.set(8, 5.6, 6.25);
    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(0.6, 11.2, 5.5), wallMat); frontRight.position.set(8, 5.6, -6.25);
    const frontLintel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.2, 7.2), this.mats.limestoneTrim); frontLintel.position.set(8, 4.4, 0);
    const roofCornice = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.6, 19.2), this.mats.limestoneTrim); roofCornice.position.set(0, 11.2, 0);
    const mansardGeo = new THREE.CylinderGeometry(11.4, 13.8, 3.8, 4); mansardGeo.rotateY(Math.PI / 4);
    const mansardRoof = new THREE.Mesh(mansardGeo, this.mats.mansard); mansardRoof.scale.set(0.88, 1, 0.98); mansardRoof.position.set(0, 13.3, 0);
    const houseSign = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 2.7), new THREE.MeshBasicMaterial({ map: createDistrictSignTexture('منزل باريس المفتوح • ادخل واصعد للشرفة', 'MAISON DE PARIS • 2ND FLOOR BALCONY') }));
    houseSign.position.set(8.45, 9.6, 0); houseSign.rotation.y = Math.PI / 2;
    house.add(backWall, northWall, southWall, frontLeft, frontRight, frontLintel, roofCornice, mansardRoof, houseSign);

    const f2Floor = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 17.6), new THREE.MeshStandardMaterial({ map: this.parquetScan.map, roughness: 0.35 }));
    f2Floor.position.set(2.0, 4.45, 0);
    const balconySlab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.32, 12.6), this.mats.limestoneTrim); balconySlab.position.set(9.8, 4.45, 0);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 12.4), this.mats.ironDark); railTop.position.set(11.45, 5.65, 0);
    const hDummy = new THREE.Object3D();
    const balInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6), this.mats.ironDark, 16);
    for (let i = 0; i < 16; i++) { hDummy.position.set(11.45, 5.05, -6.0 + i * 0.8); hDummy.updateMatrix(); balInst.setMatrixAt(i, hDummy.matrix); }
    house.add(f2Floor, balconySlab, railTop, balInst);

    const steps = 16;
    const stepInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.3, 0.72), this.mats.marble, steps);
    for (let i = 0; i < steps; i++) {
      hDummy.position.set(-5.6, 0.15 + i * (4.55 / steps), 5.8 - i * 0.68); hDummy.updateMatrix(); stepInst.setMatrixAt(i, hDummy.matrix);
    }
    house.add(stepInst);
    const landing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 3.4), this.mats.marble); landing.position.set(-5.5, 4.45, -6.5);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 3.8), this.mats.velvetRed); sofa.position.set(2.2, 0.45, -4.5);
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 2.2), this.mats.woodDark); table.position.set(4.1, 0.3, -4.5);
    const lamp1 = new THREE.PointLight(0xffd796, 16, 20, 1.4); lamp1.position.set(1.5, 3.6, 0);
    const lamp2 = new THREE.PointLight(0xffdfa8, 16, 22, 1.4); lamp2.position.set(3.5, 8.6, 0);
    const artDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 2.6), this.mats.woodDark); artDesk.position.set(4.6, 5.0, 3.8);
    const chandelier = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 20), this.mats.goldGlow); chandelier.rotation.x = Math.PI / 2; chandelier.position.set(2.0, 8.8, 0);
    house.add(landing, sofa, table, lamp1, lamp2, artDesk, chandelier);

    // ---- 🔭 STAR YOMNA BRASS TELESCOPE ON 2ND-FLOOR PARIS BALCONY ----
    const teleGrp = new THREE.Group();
    teleGrp.position.set(10.1, 4.61, -1.6); // World (-22.9, 4.61, 298.4)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.35, 6), this.mats.woodDark);
      leg.position.set(Math.cos(a) * 0.28, 0.62, Math.sin(a) * 0.28);
      leg.rotation.set(Math.sin(a) * 0.24, 0, -Math.cos(a) * 0.24);
      teleGrp.add(leg);
    }
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 1.25, 12), this.mats.gold);
    tube.position.set(0.18, 1.44, 0); tube.rotation.z = -1.08;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), this.mats.glassDoor);
    lens.position.set(0.74, 1.72, 0); lens.rotation.y = Math.PI / 2;
    const teleGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffe49e, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
    teleGlow.scale.set(1.1, 1.1, 1); teleGlow.position.set(0.4, 1.72, 0);
    const teleHit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 1.5), new THREE.MeshBasicMaterial({ visible: false }));
    teleHit.position.set(0, 1.1, 0); teleHit.userData.interactId = 'star-telescope';
    teleGrp.add(tube, lens, teleGlow, teleHit);
    house.add(teleGrp);
    this.interactables.push({
      id: 'star-telescope',
      titleAr: 'تلسكوب النجمة يمنى (الشرفة)',
      badgeAr: '🔭 اضغط للنظر عبر تلسكوب النجمة يمنى في سماء باريس',
      mesh: teleHit,
      worldPos: new THREE.Vector3(-22.9, 5.8, 298.4),
      radius: 7.5,
    });

    const stairHit = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.2, 6.5), new THREE.MeshBasicMaterial({ visible: false }));
    stairHit.position.set(6.5, 2.0, 0); stairHit.userData.interactId = 'house-stairs'; house.add(stairHit);
    this.interactables.push({
      id: 'house-stairs', titleAr: 'منزل باريس المفتوح (الطابق الثاني والشرفة)',
      badgeAr: '🏠 اضغط للدخول والصعود لشرفة منزل باريس العلوية',
      mesh: stairHit, worldPos: new THREE.Vector3(-25, 1.6, 300), radius: 14.0,
    });
    this.openHouseGroup = house;
    this.outdoorCityGroup.add(house);
  }

  enterParisHouseBalcony(goUp = true) {
    if (this.drivingBmw) this.exitBmwDrive();
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    if (goUp) {
      this.inHouseUpperFloor = true; this.playerFloorY = 4.65;
      this.playerPos.set(-22.8, 4.65 + 1.68, 300);
      this.targetYaw = -Math.PI * 0.42; this.playerYaw = this.targetYaw;
      this.targetPitch = -0.06; this.playerPitch = -0.06;
    } else {
      this.inHouseUpperFloor = false; this.playerFloorY = 0;
      this.playerPos.set(-6.0, 1.68, 300);
      this.targetYaw = 0; this.playerYaw = 0;
    }
  }

  /* ==================== ORNATE PARISIAN CAST-IRON RÉVERBÈRES & MULTI-LAYERED PLANE TREES ==================== */
  buildOrnateParisianStreetlampsAndPlaneTrees() {
    const lampPositions = [];
    for (let z = 420; z >= 40; z -= 26) {
      if (Math.abs(z - 300) < 12) continue;
      lampPositions.push([-7.3, z], [7.3, z], [-25.1, z], [25.1, z]);
    }
    const n = lampPositions.length;
    // Slim tapered Parisian cast-iron Réverbères (NO thick black cylinders, NO white spheres, NO yellow flare sprites!)
    const baseInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.19, 0.9, 8), this.mats.parisGreenIron, n);
    const poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.085, 3.8, 8), this.mats.parisGreenIron, n);
    const collarInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.06, 0.22, 8), this.mats.gold, n);
    const glassInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.14, 0.56, 6), this.mats.glassLantern, n);
    const capInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.26, 0.28, 6), this.mats.parisGreenIron, n);
    const bulbInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), this.lampFilamentMat, n);
    poleInst.castShadow = !this.isMobile;

    const dummy = new THREE.Object3D();
    lampPositions.forEach(([x, z], i) => {
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      dummy.position.set(x, 0.45, z); dummy.updateMatrix(); baseInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 2.75, z); dummy.updateMatrix(); poleInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 4.66, z); dummy.updateMatrix(); collarInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 5.04, z); dummy.updateMatrix(); glassInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 5.45, z); dummy.updateMatrix(); capInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 5.02, z); dummy.updateMatrix(); bulbInst.setMatrixAt(i, dummy.matrix);
      this.circleColliders.push({ x, z, r: 0.36 });
    });
    this.outdoorCityGroup.add(baseInst, poleInst, collarInst, glassInst, capInst, bulbInst);

    // ---- INSTANCED MULTI-LAYERED PARISIAN PLANE TREES (156 leaf meshes -> 1 InstancedMesh!) ----
    const treePositions = [];
    for (let z = 414; z >= 46; z -= 26) {
      if (Math.abs(z - 300) < 16 || Math.abs(z - 170) < 16 || Math.abs(z - 65) < 14) continue;
      if (z > 358 && z < 382) treePositions.push([-6.5, z]);
      else treePositions.push([-6.5, z], [6.5, z]);
    }
    const tCount = treePositions.length;
    const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.28, 3.8, 8), this.mats.bark, tCount);
    const grateInst = new THREE.InstancedMesh(new THREE.RingGeometry(0.32, 0.92, 10), this.mats.ironDark, tCount);
    trunkInst.castShadow = true;
    const branchInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.14, 2.1, 6), this.mats.bark, tCount * 3);
    const leafGeo = new THREE.PlaneGeometry(4.4, 4.2);
    const leafOffsets = [[0, 0.5, 0, 1.1], [0.9, -0.35, 0.5, 0.86], [-0.85, -0.3, -0.45, 0.88]];
    const canopyInst = new THREE.InstancedMesh(leafGeo, this.mats.planeLeaf, tCount * leafOffsets.length * 2);
    canopyInst.castShadow = true;

    let leafCursor = 0;
    treePositions.forEach(([x, z], i) => {
      dummy.scale.set(1, 1, 1);
      dummy.position.set(x, 1.9, z); dummy.rotation.set(0, i * 0.8, 0); dummy.updateMatrix(); trunkInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.055, z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.updateMatrix(); grateInst.setMatrixAt(i, dummy.matrix);

      for (let b = 0; b < 3; b++) {
        const ang = (b / 3) * Math.PI * 2 + i * 0.5;
        dummy.position.set(x + Math.cos(ang) * 0.48, 4.25, z + Math.sin(ang) * 0.48);
        dummy.rotation.set(Math.sin(ang) * 0.45, ang, -Math.cos(ang) * 0.45);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        branchInst.setMatrixAt(i * 3 + b, dummy.matrix);
      }

      leafOffsets.forEach(([ox, oy, oz, sc], oi) => {
        for (let k = 0; k < 2; k++) {
          dummy.position.set(x + ox, 5.4 + oy, z + oz);
          dummy.scale.setScalar(sc);
          dummy.rotation.set((oi - 1) * 0.14, (k * Math.PI) / 2 + i * 0.6 + oi * 0.4, 0);
          dummy.updateMatrix();
          canopyInst.setMatrixAt(leafCursor++, dummy.matrix);
        }
      });
      this.circleColliders.push({ x, z, r: 0.6 });
    });
    this.outdoorCityGroup.add(trunkInst, grateInst, branchInst, canopyInst);
  }

  /* ==================== HERO BMW (MERGED TO <12 CALLS!) + INSTANCED SLEEK METALLIC TRAFFIC (3 CALLS TOTAL!) ==================== */
  async loadHeroBMWAndRealisticTraffic() {
    const gltf = await this.assets.loadGLB(ASSET_MANIFEST.models.heroBmw, 'جاري تحميل سيارة BMW والمركبات الواقعية');
    if (!gltf) return;

    const baseModel = gltf.scene;
    const rawBox = new THREE.Box3().setFromObject(baseModel);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const scale = 4.68 / Math.max(0.01, Math.max(rawSize.x, rawSize.z));
    baseModel.scale.setScalar(scale);
    if (rawSize.x > rawSize.z) baseModel.rotation.y = Math.PI / 2;

    baseModel.updateMatrixWorld(true);
    let farZ = null, tailZ = null;
    const tmpBox = new THREE.Box3(), tmpCtr = new THREE.Vector3();
    baseModel.traverse((o) => {
      if (!o.isMesh) return;
      const mName = (Array.isArray(o.material) ? o.material.map((m) => m?.name).join(' ') : o.material?.name) || '';
      if (/far/i.test(mName)) { tmpBox.setFromObject(o).getCenter(tmpCtr); farZ = tmpCtr.z; }
      if (/led red/i.test(mName)) { tmpBox.setFromObject(o).getCenter(tmpCtr); tailZ = tmpCtr.z; }
    });
    if (farZ !== null && tailZ !== null && farZ < tailZ) {
      baseModel.rotation.y += Math.PI;
      baseModel.updateMatrixWorld(true);
    }
    const fitBox = new THREE.Box3().setFromObject(baseModel);
    const fitCtr = fitBox.getCenter(new THREE.Vector3());
    baseModel.position.set(-fitCtr.x, -fitBox.min.y + 0.02, -fitCtr.z);
    baseModel.updateMatrixWorld(true);

    // Safe attribute normalizer: converts Draco quantized/interleaved/indexed buffers into clean Float32 buffers (with optional UV preservation for badges & license plates!)
    const normalizeGeomForMerge = (rawGeo, worldMatrix, keepUv = false) => {
      const src = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
      src.applyMatrix4(worldMatrix);
      if (!src.attributes.normal) src.computeVertexNormals();
      const posAttr = src.attributes.position;
      const norAttr = src.attributes.normal;
      const uvAttr = keepUv ? src.attributes.uv : null;
      const count = posAttr.count;
      const pArr = new Float32Array(count * 3);
      const nArr = new Float32Array(count * 3);
      const uArr = keepUv ? new Float32Array(count * 2) : null;
      for (let i = 0; i < count; i++) {
        pArr[i * 3] = posAttr.getX(i); pArr[i * 3 + 1] = posAttr.getY(i); pArr[i * 3 + 2] = posAttr.getZ(i);
        nArr[i * 3] = norAttr.getX(i); nArr[i * 3 + 1] = norAttr.getY(i); nArr[i * 3 + 2] = norAttr.getZ(i);
        if (keepUv) {
          uArr[i * 2] = uvAttr ? uvAttr.getX(i) : 0.5;
          uArr[i * 2 + 1] = uvAttr ? uvAttr.getY(i) : 0.5;
        }
      }
      src.dispose();
      const clean = new THREE.BufferGeometry();
      clean.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
      clean.setAttribute('normal', new THREE.BufferAttribute(nArr, 3));
      if (keepUv) clean.setAttribute('uv', new THREE.BufferAttribute(uArr, 2));
      return clean;
    };

    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: this.contactShadowTex, transparent: true, opacity: 0.88, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const heroPaintMat = new THREE.MeshPhysicalMaterial({
      color: BMW_PAINTS[0].hex, metalness: 0.9, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.5,
    });
    const heroGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d141e, metalness: 0.12, roughness: 0.04, transparent: true, opacity: 0.72, ior: 1.5, clearcoat: 1.0, envMapIntensity: 1.55,
    });
    const heroChromeMat = new THREE.MeshStandardMaterial({ color: 0xe8edf5, metalness: 0.96, roughness: 0.09 });
    const heroHeadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 3.4, roughness: 0.08 });
    const heroTailMat = new THREE.MeshStandardMaterial({ color: 0xff1c24, emissive: 0xff141e, emissiveIntensity: 2.3, roughness: 0.14 });
    const heroDarkMat = new THREE.MeshStandardMaterial({ color: 0x181b20, metalness: 0.45, roughness: 0.52 });
    const heroLeatherMat = new THREE.MeshStandardMaterial({ color: 0x3b261c, metalness: 0.06, roughness: 0.68 });
    const bmwRoundelTex = createBmwRoundelTexture();
    const bmwRoundelMat = new THREE.MeshPhysicalMaterial({
      map: bmwRoundelTex, emissive: 0xffffff, emissiveMap: bmwRoundelTex, emissiveIntensity: 0.32,
      roughness: 0.1, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04, side: THREE.DoubleSide,
    });
    const bmwPlateTex = createBmwLicensePlateTexture();
    const heroPlateMat = new THREE.MeshStandardMaterial({
      map: bmwPlateTex, emissive: 0xffffff, emissiveMap: bmwPlateTex, emissiveIntensity: 0.18, roughness: 0.3, metalness: 0.12,
    });
    this.bmwPaintMats.push(heroPaintMat);
    this.bmwBrakeMats.push(heroTailMat);

    // ---- 1. MERGE HERO DRIVABLE BMW INTO 9 CLEAN DRAW CALLS (KEEPING REAL UV-MAPPED BMW BADGES & PLATES!) ----
    const heroBuckets = { paint: [], glass: [], chrome: [], head: [], tail: [], leather: [], dark: [], badge: [], plate: [] };
    let frontBadgeAnchor = null, rearBadgeAnchor = null, origBmwBadgeMap = null;
    const meshBox = new THREE.Box3(), meshCtr = new THREE.Vector3();
    baseModel.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const matObj = Array.isArray(o.material) ? o.material[0] : o.material;
      const n = (Array.isArray(o.material) ? o.material.map((m) => m?.name).join(' ') : o.material?.name) || '';
      if (/screws|break_disk|brake clipers/i.test(n)) return;
      if (/bmw_badge/i.test(n)) {
        if (!origBmwBadgeMap && matObj && matObj.map) origBmwBadgeMap = matObj.map;
        meshBox.setFromObject(o); meshBox.getCenter(meshCtr);
        if (Math.abs(meshCtr.x) < 0.45) {
          if (meshCtr.z > 0.8 && (!frontBadgeAnchor || meshCtr.z > frontBadgeAnchor.z)) frontBadgeAnchor = meshCtr.clone();
          if (meshCtr.z < -0.8 && (!rearBadgeAnchor || meshCtr.z < rearBadgeAnchor.z)) rearBadgeAnchor = meshCtr.clone();
        }
        heroBuckets.badge.push(normalizeGeomForMerge(o.geometry, o.matrixWorld, true));
        return;
      }
      if (/registarplates/i.test(n)) {
        heroBuckets.plate.push(normalizeGeomForMerge(o.geometry, o.matrixWorld, true));
        return;
      }
      let b = 'dark';
      if (/car paint/i.test(n)) b = 'paint';
      else if (/glass|stuklo/i.test(n)) b = 'glass';
      else if (/chrome|rims|steel/i.test(n)) b = 'chrome';
      else if (/^far$|^led$/i.test(n)) b = 'head';
      else if (/led red/i.test(n)) b = 'tail';
      else if (/koja/i.test(n)) b = 'leather';
      heroBuckets[b].push(normalizeGeomForMerge(o.geometry, o.matrixWorld, false));
    });
    const glbBadgeMat = origBmwBadgeMap
      ? new THREE.MeshPhysicalMaterial({ map: origBmwBadgeMap, emissive: 0xffffff, emissiveMap: origBmwBadgeMap, emissiveIntensity: 0.28, roughness: 0.1, metalness: 0.12, clearcoat: 1.0 })
      : bmwRoundelMat;

    const heroWrapper = new THREE.Group();
    heroWrapper.userData.dynamic = true;
    const bucketDefs = [
      ['paint', heroPaintMat, true],
      ['glass', heroGlassMat, false],
      ['chrome', heroChromeMat, false],
      ['head', heroHeadMat, false],
      ['tail', heroTailMat, false],
      ['leather', heroLeatherMat, false],
      ['dark', heroDarkMat, false],
      ['badge', glbBadgeMat, false],
      ['plate', heroPlateMat, false],
    ];
    for (const [key, mat, castSh] of bucketDefs) {
      const list = heroBuckets[key];
      if (!list.length) continue;
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      if (merged) {
        const mesh = new THREE.Mesh(merged, mat);
        mesh.castShadow = castSh;
        mesh.receiveShadow = false;
        heroWrapper.add(mesh);
      }
    }

    // Compute exact exterior car bounds BEFORE adding ground shadow plane!
    heroWrapper.updateMatrixWorld(true);
    const carBox = new THREE.Box3().setFromObject(heroWrapper);

    const heroShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.4), contactShadowMat);
    heroShadow.rotation.x = -Math.PI / 2; heroShadow.position.y = 0.04;
    heroWrapper.add(heroShadow);

    // ---- AUTHENTIC FACTORY-OEM PROPORTIONED 3D BMW ROUNDELS FLUSH ON FRONT HOOD, REAR TRUNK & STEERING HUB ----
    const makeBmwEmblem3D = (radius = 0.064) => {
      const em = new THREE.Group();
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.07, radius * 1.12, 0.014, 28), heroChromeMat);
      bezel.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), bmwRoundelMat);
      face.position.z = 0.0085;
      em.add(bezel, face);
      return em;
    };
    const frontEmblem = makeBmwEmblem3D(0.064);
    if (frontBadgeAnchor) {
      frontEmblem.position.set(0, frontBadgeAnchor.y + 0.012, frontBadgeAnchor.z + 0.018);
    } else {
      frontEmblem.position.set(0, carBox.max.y * 0.56, carBox.max.z - 0.14);
    }
    frontEmblem.rotation.x = -0.38;

    const rearEmblem = makeBmwEmblem3D(0.062);
    if (rearBadgeAnchor) {
      rearEmblem.position.set(0, rearBadgeAnchor.y + 0.01, rearBadgeAnchor.z - 0.018);
    } else {
      rearEmblem.position.set(0, carBox.max.y * 0.68, carBox.min.z + 0.05);
    }
    rearEmblem.rotation.set(-0.26, Math.PI, 0, 'YXZ');

    const hubEmblem = makeBmwEmblem3D(0.032);
    hubEmblem.position.set(-0.42, 0.88, 0.28);
    hubEmblem.rotation.set(-0.32, Math.PI, 0, 'YXZ');
    heroWrapper.add(frontEmblem, rearEmblem, hubEmblem);

    [-0.7, 0.7].forEach((hx) => {
      const hGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xfff2cc, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
      hGlow.scale.set(1.25, 1.25, 1); hGlow.position.set(hx, 0.65, 2.34);
      const tGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xff2230, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false }));
      tGlow.scale.set(1.05, 1.05, 1); tGlow.position.set(hx, 0.72, -2.32);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 7.0, 10, 1, true), new THREE.MeshBasicMaterial({ map: this.beamTex, color: 0xfff2cc, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
      beam.rotation.x = -Math.PI / 2 + 0.08; beam.position.set(hx, 0.44, 5.7);
      heroWrapper.add(hGlow, tGlow, beam);
    });

    this.bmwRoot = heroWrapper;
    this.bmwWheels = [];

    this.bmwPassengerSlot.position.set(0.42, 0.34, -0.18);
    this.bmwRoot.add(this.bmwPassengerSlot);

    const bmwBadge = new THREE.Sprite(new THREE.SpriteMaterial({ map: createGuideBadgeTexture('سيارة BMW الرياضية', 'اضغط للقيادة مع المرشد في باريس', '#78d2ff'), transparent: true, depthWrite: false }));
    bmwBadge.scale.set(2.05, 0.56, 1); bmwBadge.position.set(0, 2.05, 0);
    this.bmwBadge = bmwBadge; this.bmwRoot.add(bmwBadge);

    const bmwHit = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 5.2), new THREE.MeshBasicMaterial({ visible: false }));
    bmwHit.position.y = 1.1; bmwHit.userData.interactId = 'bmw'; this.bmwRoot.add(bmwHit);

    this.bmwRoot.position.copy(this.bmwPos);
    this.bmwRoot.rotation.y = this.bmwYaw;
    this.bmwLoaded = true;
    this.outdoorCityGroup.add(this.bmwRoot);
    this.updateFollowingShadowFrustum(true);

    this.interactables.push({
      id: 'bmw', titleAr: 'سيارة BMW الرياضية في باريس',
      badgeAr: '🚗 اضغط لركوب وقيادة سيارة BMW مع المرشد في باريس',
      mesh: bmwHit, worldPos: this.bmwPos, radius: 12.0,
    });

    // ---- 2. SLEEK SCULPTED AERODYNAMIC METALLIC EUROPEAN GT TRAFFIC (3 INSTANCED DRAW CALLS TOTAL, <6K TRIS!) ----
    const buildSleekCoupeGeos = () => {
      // Sculpted aerodynamic GT side silhouette extruded across car width
      const bodyShape = new THREE.Shape();
      bodyShape.moveTo(-2.22, 0.28);
      bodyShape.lineTo(-2.28, 0.62);
      bodyShape.quadraticCurveTo(-2.18, 0.86, -1.65, 0.92);
      bodyShape.lineTo(-1.05, 0.98);
      bodyShape.quadraticCurveTo(-0.55, 1.38, 0.25, 1.36);
      bodyShape.quadraticCurveTo(0.92, 1.34, 1.48, 0.94);
      bodyShape.lineTo(2.14, 0.84);
      bodyShape.quadraticCurveTo(2.3, 0.72, 2.26, 0.34);
      bodyShape.lineTo(1.78, 0.26);
      bodyShape.lineTo(-1.78, 0.26);
      bodyShape.closePath();
      const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2 });
      bodyGeo.translate(0, 0, -0.86);
      bodyGeo.rotateY(-Math.PI / 2); // Align nose along +Z

      const cabinShape = new THREE.Shape();
      cabinShape.moveTo(-0.98, 0.96);
      cabinShape.quadraticCurveTo(-0.5, 1.34, 0.24, 1.32);
      cabinShape.quadraticCurveTo(0.86, 1.3, 1.32, 0.95);
      cabinShape.closePath();
      const glassGeo = new THREE.ExtrudeGeometry(cabinShape, { depth: 1.56, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1 });
      glassGeo.translate(0, 0, -0.78);
      glassGeo.rotateY(-Math.PI / 2);

      // 4 sculpted wheels + dark grille/diffuser merged into 1 single dark trim geometry!
      const trimParts = [];
      const wGeoBase = new THREE.CylinderGeometry(0.35, 0.35, 0.26, 14);
      wGeoBase.rotateZ(Math.PI / 2);
      [[-0.86, 0.35, 1.38], [0.86, 0.35, 1.38], [-0.86, 0.35, -1.36], [0.86, 0.35, -1.36]].forEach(([wx, wy, wz]) => {
        const wg = wGeoBase.clone(); wg.translate(wx, wy, wz);
        trimParts.push(normalizeGeomForMerge(wg, new THREE.Matrix4())); wg.dispose();
      });
      const grille = new THREE.BoxGeometry(1.42, 0.28, 0.14); grille.translate(0, 0.56, 2.24);
      trimParts.push(normalizeGeomForMerge(grille, new THREE.Matrix4())); grille.dispose();
      const trimGeo = mergeGeometries(trimParts, false);
      trimParts.forEach((g) => g.dispose());
      return { bodyGeo, glassGeo, trimGeo };
    };

    const { bodyGeo, glassGeo, trimGeo } = buildSleekCoupeGeos();
    const trafficSpecs = [
      { hex: 0x163166, laneX: -25.8, z: 176, dirZ: -1, spd: 0, police: true, parked: true },
      { hex: 0x163166, laneX: -19.5, z: 395, dirZ: -1, spd: 13.5, police: true },
      { hex: 0xbcc4cf, laneX: -12.6, z: 345, dirZ: 1, spd: 12.2, police: false },
      { hex: 0x262930, laneX: -19.5, z: 225, dirZ: -1, spd: 11.8, police: false },
      { hex: 0x1b2b44, laneX: 12.6, z: 280, dirZ: -1, spd: 12.6, police: false },
      { hex: 0xe6eaf0, laneX: 19.5, z: 130, dirZ: 1, spd: 12.0, police: false },
    ];
    const picked = this.isMobile ? trafficSpecs.slice(0, 4) : trafficSpecs;
    const tCount = picked.length;

    const trafficPaintMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0.86, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.4,
    });
    this.trafficBodyInst = new THREE.InstancedMesh(bodyGeo, trafficPaintMat, tCount);
    this.trafficGlassInst = new THREE.InstancedMesh(glassGeo, heroGlassMat, tCount);
    this.trafficTrimInst = new THREE.InstancedMesh(trimGeo, heroDarkMat, tCount);
    this.trafficShadowInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.7, 5.2), contactShadowMat, tCount);
    this.trafficBodyInst.userData.dynamic = true; this.trafficBodyInst.frustumCulled = false;
    this.trafficGlassInst.userData.dynamic = true; this.trafficGlassInst.frustumCulled = false;
    this.trafficTrimInst.userData.dynamic = true; this.trafficTrimInst.frustumCulled = false;
    this.trafficShadowInst.userData.dynamic = true; this.trafficShadowInst.frustumCulled = false;

    const cTmp = new THREE.Color();
    const dummy = new THREE.Object3D();
    picked.forEach((sp, idx) => {
      cTmp.setHex(sp.hex);
      this.trafficBodyInst.setColorAt(idx, cTmp);
      const ry = sp.dirZ > 0 ? 0 : Math.PI;
      dummy.position.set(sp.laneX, 0, sp.z); dummy.rotation.set(0, ry, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      this.trafficBodyInst.setMatrixAt(idx, dummy.matrix);
      this.trafficGlassInst.setMatrixAt(idx, dummy.matrix);
      this.trafficTrimInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(sp.laneX, 0.042, sp.z); dummy.rotation.set(-Math.PI / 2, 0, ry); dummy.updateMatrix();
      this.trafficShadowInst.setMatrixAt(idx, dummy.matrix);

      let policeAnchor = null;
      if (sp.police) {
        policeAnchor = new THREE.Group();
        policeAnchor.userData.dynamic = true;
        policeAnchor.position.set(sp.laneX, 0, sp.z); policeAnchor.rotation.y = ry;
        const barBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.22), this.mats.ironDark); barBase.position.set(0, 1.38, 0.05);
        const redGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xff2838, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
        redGlow.scale.set(1.4, 1.4, 1); redGlow.position.set(-0.28, 1.44, 0.05);
        const blueGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0x2884ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
        blueGlow.scale.set(1.4, 1.4, 1); blueGlow.position.set(0.28, 1.44, 0.05);
        policeAnchor.add(barBase, redGlow, blueGlow);
        this.outdoorCityGroup.add(policeAnchor);
        this.policeLightBars.push({ redGlow, blueGlow, phase: Math.random() * 6 });
      }
      if (!sp.parked) {
        this.trafficVehicles.push({ idx, ry, policeAnchor, laneX: sp.laneX, z: sp.z, dirZ: sp.dirZ, speed: sp.spd * 0.7, maxSpeed: sp.spd });
      }
    });
    if (this.trafficBodyInst.instanceColor) this.trafficBodyInst.instanceColor.needsUpdate = true;
    this.outdoorCityGroup.add(this.trafficBodyInst, this.trafficGlassInst, this.trafficTrimInst, this.trafficShadowInst);
  }

  /* ==================== PASSENGER RIDE: GUIDE HOPS INTO BMW & STEPS OUT BESIDE YOU AT LOUVRE! ==================== */
  seatGuideInsideBmw() {
    if (!this.bmwRoot) return;
    // Reparent guideRoot directly inside BMW open-top passenger seat!
    this.bmwPassengerSlot.add(this.guideRoot);
    if (this.activeGuideType === 'anas') {
      this.guideRoot.position.set(0.05, -0.38, -0.05);
      this.guideRoot.scale.setScalar(0.84);
    } else {
      this.guideRoot.position.set(0.02, 0.24, 0.08);
      this.guideRoot.scale.setScalar(0.82);
    }
    this.guideRoot.rotation.set(0, 0, 0);
    if (this.guideBeaconRing) this.guideBeaconRing.visible = false;
    if (this.bobsShadowDisc) this.bobsShadowDisc.visible = false;
    if (this.anasShadowDisc) this.anasShadowDisc.visible = false;
    if (this.bobsBadge) this.bobsBadge.visible = false;
    if (this.anasBadge) this.anasBadge.visible = false;
  }

  unseatGuideFromBmw(landX, landZ) {
    this.scene.add(this.guideRoot);
    this.guideRoot.scale.setScalar(1.0);
    this.guidePos.set(landX, 0, landZ);
    this.guideRoot.position.copy(this.guidePos);
    if (this.guideBeaconRing) this.guideBeaconRing.visible = true;
    if (this.bobsShadowDisc) this.bobsShadowDisc.visible = true;
    if (this.anasShadowDisc) this.anasShadowDisc.visible = true;
    if (this.bobsBadge) this.bobsBadge.visible = true;
    if (this.anasBadge) this.anasBadge.visible = true;
  }

  enterBmwDrive() {
    if (!this.bmwLoaded) return false;
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    this.inHouseUpperFloor = false; this.playerFloorY = 0;
    this.drivingBmw = true;
    this.bmwSpeed = 0;
    // If BMW was parked in front-3/4 showcase pose at Station 1, orient cleanly North toward the Louvre!
    if (this.bmwPos.z > 362 && Math.cos(this.bmwYaw) > 0) {
      this.bmwYaw = Math.PI;
      if (this.bmwRoot) this.bmwRoot.rotation.y = this.bmwYaw;
    }
    if (this.bmwBadge) this.bmwBadge.visible = false;
    // Guide hops right into the BMW passenger seat beside you!
    this.seatGuideInsideBmw();
    if (this.callbacks.onBmwDriveChange) this.callbacks.onBmwDriveChange(true);
    return true;
  }

  exitBmwDrive() {
    if (!this.drivingBmw) return;
    this.drivingBmw = false;
    this.bmwSpeed = 0;
    this.bmwPedalThrottle = 0;
    this.bmwPedalBrake = false;
    this.bmwWheelSteer = 0;
    if (this.bmwBadge) this.bmwBadge.visible = true;

    // Step out cleanly beside the parked BMW (never overlapping the solid BMW collider!)
    const exitZ = Math.max(18.5, Math.min(420, this.bmwPos.z));
    const exitX = Math.max(-24.5, Math.min(24.5, this.bmwPos.x + (this.bmwPos.x >= 0 ? -2.45 : 2.45)));
    this.playerPos.set(exitX, 1.68, exitZ);
    this.resolveCollisions(this.playerPos);

    // Sync currentWaypointIdx to closest landmark so arriving at the Louvre immediately puts you & guide at Station 5!
    let bestIdx = 0, bestD = Infinity;
    for (let i = 0; i < STORY_WAYPOINTS.length; i++) {
      const d = Math.abs(exitZ - STORY_WAYPOINTS[i].z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    this.currentWaypointIdx = bestIdx;

    // Guide steps right out beside you on the sidewalk!
    const gLandX = Math.max(-5.8, Math.min(5.8, exitX + (exitX >= 0 ? -1.8 : 1.8)));
    const gLandZ = Math.max(14.0, exitZ - 2.6);
    this.unseatGuideFromBmw(gLandX, gLandZ);

    this.targetYaw = 0; this.playerYaw = 0; this.targetPitch = 0.03; this.playerPitch = 0.03;
    if (this.callbacks.onWaypointChange) this.callbacks.onWaypointChange(bestIdx, STORY_WAYPOINTS[bestIdx]);
    if (this.callbacks.onBmwDriveChange) this.callbacks.onBmwDriveChange(false, bestIdx, STORY_WAYPOINTS[bestIdx]);
  }

  cycleBmwPaint() {
    this.bmwPaintIdx = (this.bmwPaintIdx + 1) % BMW_PAINTS.length;
    const p = BMW_PAINTS[this.bmwPaintIdx];
    this.bmwPaintMats.forEach((m) => m.color.setHex(p.hex));
    return p;
  }

  /* ==================== WORKING PARISIAN TRAFFIC LIGHTS (INSTANCED CROSSWALKS & POLES!) ==================== */
  buildWorkingTrafficLightsAndIntersections() {
    const interZList = [{ z: 290, offset: 0 }, { z: 170, offset: 6.5 }, { z: 65, offset: 12.2 }];
    const redOff = new THREE.MeshBasicMaterial({ color: 0x3b1010 });
    const yelOff = new THREE.MeshBasicMaterial({ color: 0x3f300c });
    const grnOff = new THREE.MeshBasicMaterial({ color: 0x0d361c });

    // Instanced zebra crosswalk stripes (1 draw call instead of 42!)
    const stripePositions = [];
    interZList.forEach(({ z }) => { [-16, 16].forEach((rx) => { for (let sx = -6.2; sx <= 6.2; sx += 1.8) stripePositions.push([rx + sx, z]); }); });
    const stripeInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.85, 3.8), this.mats.crosswalkStripe, stripePositions.length);
    const dummy = new THREE.Object3D();
    stripePositions.forEach(([x, z], i) => {
      dummy.position.set(x, 0.048, z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      stripeInst.setMatrixAt(i, dummy.matrix);
    });
    this.outdoorCityGroup.add(stripeInst);

    const poleCount = interZList.length * 2;
    const mastInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.11, 5.6, 8), this.mats.parisGreenIron, poleCount);
    const armInst = new THREE.InstancedMesh(new THREE.BoxGeometry(5.2, 0.1, 0.1), this.mats.parisGreenIron, poleCount);
    const boxInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 1.55, 0.44), this.mats.ironDark, poleCount);
    let pIdx = 0;

    interZList.forEach(({ z, offset }) => {
      const rMat = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2820, emissiveIntensity: 3.2 });
      const yMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0xffb800, emissiveIntensity: 3.2 });
      const gMat = new THREE.MeshStandardMaterial({ color: 0x22e568, emissive: 0x1ed860, emissiveIntensity: 3.0 });
      const lights = [];
      const lensGroup = new THREE.Group();

      [[-8.3, -1], [8.3, 1]].forEach(([px, dir]) => {
        const pz = z + dir * 4.5;
        dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
        dummy.position.set(px, 2.8, pz); dummy.updateMatrix(); mastInst.setMatrixAt(pIdx, dummy.matrix);
        dummy.position.set(px + dir * 2.5, 5.4, pz); dummy.updateMatrix(); armInst.setMatrixAt(pIdx, dummy.matrix);
        dummy.position.set(px + dir * 4.2, 4.9, pz); dummy.updateMatrix(); boxInst.setMatrixAt(pIdx, dummy.matrix);
        pIdx++;

        const lensGeo = new THREE.CircleGeometry(0.16, 10);
        const makeLens = (ly, mat, sideZ) => {
          const m = new THREE.Mesh(lensGeo, mat);
          m.position.set(px + dir * 4.2, 4.9 + ly, pz + sideZ);
          if (sideZ < 0) m.rotation.y = Math.PI;
          lensGroup.add(m);
          return m;
        };
        const r1 = makeLens(0.46, rMat, 0.23), r2 = makeLens(0.46, rMat, -0.23);
        const y1 = makeLens(0.0, yMat, 0.23), y2 = makeLens(0.0, yMat, -0.23);
        const g1 = makeLens(-0.46, gMat, 0.23), g2 = makeLens(-0.46, gMat, -0.23);
        lights.push({ r: [r1, r2], y: [y1, y2], g: [g1, g2] });
      });

      this.outdoorCityGroup.add(lensGroup);
      this.intersections.push({ z, timer: offset, state: 'green', lights, lensGroup, mats: { rMat, yMat, gMat, redOff, yelOff, grnOff } });
    });
    this.outdoorCityGroup.add(mastInst, armInst, boxInst);
  }

  /* ==================== REFINED DARK BRONZE 128M EIFFEL TOWER (1-DRAW-CALL POINTS SPARKLES!) ==================== */
  buildBronzeEiffelTower() {
    const tower = new THREE.Group(); tower.position.set(-86, 0, 135); tower.scale.setScalar(1.42);
    [[-10.5, -10.5], [10.5, -10.5], [10.5, 10.5], [-10.5, 10.5]].forEach(([lx, lz]) => {
      const p0 = new THREE.Vector3(lx, 0, lz), p1 = new THREE.Vector3(lx * 0.48, 22, lz * 0.48), p2 = new THREE.Vector3(lx * 0.24, 42, lz * 0.24);
      [[p0, p1, 1.15, 0.78], [p1, p2, 0.74, 0.46]].forEach(([a, b, r1, r2]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), 6), this.mats.eiffelBronze);
        leg.position.copy(a).lerp(b, 0.5); leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        tower.add(leg);
      });
    });
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 21), this.mats.eiffelLattice);
      panel.position.set(Math.sin(rot) * 7.6, 11, Math.cos(rot) * 7.6); panel.rotation.y = rot; panel.rotation.x = -0.22;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.36, 6, 18, Math.PI), this.mats.eiffelBronze);
      arch.position.set(Math.sin(rot) * 9.8, 5.2, Math.cos(rot) * 9.8); arch.rotation.y = rot;
      tower.add(panel, arch);
    });
    const d1 = new THREE.Mesh(new THREE.BoxGeometry(14.4, 2.0, 14.4), this.mats.eiffelBronze); d1.position.y = 22.4;
    const d1Rim = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.32, 14.8), this.mats.goldGlow); d1Rim.position.y = 23.5;
    const d2 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.6, 8.2), this.mats.eiffelBronze); d2.position.y = 42.4;
    const d2Rim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 8.6), this.mats.goldGlow); d2Rim.position.y = 43.3;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 3.0, 36, 4), this.mats.eiffelLattice); spire.rotation.y = Math.PI / 4; spire.position.y = 61;
    const d3 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 3.2), this.mats.goldGlow); d3.position.y = 80;
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.36, 11, 6), this.mats.gold); ant.position.y = 86;
    tower.add(d1, d1Rim, d2, d2Rim, spire, d3, ant);

    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffe49e, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
    beacon.scale.set(9.0, 9.0, 1); beacon.position.y = 89.5; beacon.userData.dynamic = true; this.eiffelBeacon = beacon; tower.add(beacon);

    this.eiffelSearchlightRig = new THREE.Group(); this.eiffelSearchlightRig.position.y = 88.5; this.eiffelSearchlightRig.userData.dynamic = true;
    this.eiffelSearchlightMat = new THREE.MeshBasicMaterial({ map: this.beamTex, color: 0xfff1c4, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    [0, Math.PI].forEach((rot) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(16, 145, 12, 1, true), this.eiffelSearchlightMat);
      cone.rotation.z = Math.PI / 2 - 0.14; cone.rotation.y = rot; cone.position.set(Math.cos(rot) * 70, -8, Math.sin(rot) * 70);
      cone.userData.dynamic = true;
      this.eiffelSearchlightRig.add(cone);
    });
    tower.add(this.eiffelSearchlightRig);

    // 40 Eiffel Sparkles collapsed into 1 single THREE.Points draw call!
    const spCount = 40;
    const spPos = new Float32Array(spCount * 3);
    for (let i = 0; i < spCount; i++) {
      const h = 10 + (i / spCount) * 72, r = THREE.MathUtils.lerp(9.6, 1.2, h / 82), ang = i * 1.45;
      spPos[i * 3] = Math.cos(ang) * r; spPos[i * 3 + 1] = h; spPos[i * 3 + 2] = Math.sin(ang) * r;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    this.eiffelSparkleMat = new THREE.PointsMaterial({
      size: 2.2, map: this.glowTex, color: 0xffe6a6, transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    this.eiffelSparklePoints = new THREE.Points(spGeo, this.eiffelSparkleMat);
    tower.add(this.eiffelSparklePoints);
    this.outdoorCityGroup.add(tower);
  }

  /* ==================== AUTHENTIC PARIS EXPRESS RAILWAY (STEEL RAILS + TIES + STATIONS + TGV TRAIN) ==================== */
  buildParisExpressRailwayAndTrain() {
    const city = this.outdoorCityGroup;
    const trackX = 3.35, zStart = 382, zEnd = 24, trackLen = zStart - zEnd, midZ = (zStart + zEnd) * 0.5;

    // 1. Crushed Granite Ballast Bed along railway corridor
    const ballastMat = new THREE.MeshStandardMaterial({
      map: this.flagstoneScan.map, color: 0x524c44, roughness: 0.92, metalness: 0.04,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    });
    const ballast = new THREE.Mesh(new THREE.PlaneGeometry(2.35, trackLen + 4), ballastMat);
    ballast.rotation.x = -Math.PI / 2; ballast.position.set(trackX, 0.036, midZ); ballast.receiveShadow = true;
    city.add(ballast);

    // 2. Instanced Weathered Timber / Concrete Railway Sleepers (Cross-Ties -> 1 Draw Call for all 376 ties!)
    const sleeperCount = Math.floor(trackLen / 0.95);
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.86, metalness: 0.05 });
    const sleeperInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.05, 0.09, 0.24), sleeperMat, sleeperCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperCount; i++) {
      dummy.position.set(trackX, 0.06, zEnd + i * 0.95);
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      sleeperInst.setMatrixAt(i, dummy.matrix);
    }
    city.add(sleeperInst);

    // 3. Twin Gleaming Metallic Steel Rails (real gauge 1.435m!)
    const steelRailMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, metalness: 0.94, roughness: 0.22 });
    const railInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.085, 0.12, trackLen + 2), steelRailMat, 2);
    [-0.71, 0.71].forEach((rx, i) => {
      dummy.position.set(trackX + rx, 0.14, midZ); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      railInst.setMatrixAt(i, dummy.matrix);
    });
    city.add(railInst);

    // 4. Overhead Catenary Masts, Cantilever Arms & Copper Power Contact Wire (Instanced!)
    const mastZs = [];
    for (let z = 364; z >= 44; z -= 32) {
      if (Math.abs(z - 300) < 14 || Math.abs(z - 170) < 14 || Math.abs(z - 65) < 14) continue;
      mastZs.push(z);
    }
    const catMastInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.08, 5.1, 7), this.mats.parisGreenIron, mastZs.length);
    const catArmInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.065, 0.065), this.mats.parisGreenIron, mastZs.length);
    mastZs.forEach((z, i) => {
      dummy.position.set(trackX + 1.55, 2.55, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      catMastInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(trackX + 0.65, 4.78, z); dummy.updateMatrix();
      catArmInst.setMatrixAt(i, dummy.matrix);
      this.circleColliders.push({ x: trackX + 1.55, z, r: 0.28 });
    });
    const powerWire = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, trackLen, 6), this.mats.gold);
    powerWire.rotation.x = Math.PI / 2; powerWire.position.set(trackX, 4.72, midZ);
    city.add(catMastInst, catArmInst, powerWire);

    // 5. Two Elegant Parisian Railway Stations (Champs-Élysées Departure & Musée du Louvre Arrival!)
    const buildStationPlatform = (zCenter, titleAr, subEn, id) => {
      const st = new THREE.Group(); st.position.set(trackX + 2.35, 0, zCenter);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 15.0), this.mats.limestoneTrim); deck.position.y = 0.18;
      const safetyEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 15.0), this.mats.goldGlow); safetyEdge.position.set(-0.98, 0.19, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 15.4), this.mats.glassPyramid); roof.position.set(-0.1, 3.45, 0);
      const roofRim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 15.5), this.mats.parisGreenIron); roofRim.position.set(-0.1, 3.36, 0);
      [-5.5, 0, 5.5].forEach((pz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), this.mats.parisGreenIron);
        col.position.set(0.65, 1.78, pz); st.add(col);
        this.circleColliders.push({ x: trackX + 2.35 + 0.65, z: zCenter + pz, r: 0.32 });
      });
      this.boxColliders.push({ minX: trackX + 1.35, maxX: trackX + 3.45, minZ: zCenter - 7.6, maxZ: zCenter + 7.6 });
      const signTex = createDistrictSignTexture(titleAr, subEn, '#f5cb6c', '#101d38');
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.2), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
      sign.position.set(-1.15, 2.85, 0); sign.rotation.y = -Math.PI / 2;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 15.0), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(-1.2, 1.8, 0); hit.userData.interactId = id;
      st.add(deck, safetyEdge, roof, roofRim, sign, hit);
      city.add(st);
      this.interactables.push({
        id, titleAr,
        badgeAr: zCenter > 100 ? '🚆 اضغط لركوب قطار اللوفر السريع (وصول مباشر للمتحف)' : '🚆 اضغط لركوب قطار الشانزليزيه السريع',
        mesh: hit, worldPos: new THREE.Vector3(trackX + 1.2, 1.6, zCenter), radius: 10.5,
      });
    };
    buildStationPlatform(372, '🚆 محطة قطار اللوفر السريع • اركب هنا', 'PARIS EXPRESS • DIRECT TO LOUVRE', 'train-ride');
    buildStationPlatform(28, '🏛️ محطة متحف اللوفر • الهرم أمامك', 'MUSÉE DU LOUVRE STATION', 'train-ride');

    // 6. Realistic Sculpted Aerodynamic Paris Express TGV Train (3 linked carriages riding on the steel rails!)
    const train = new THREE.Group();
    train.userData.dynamic = true;
    const liveryTex = createTrainLiveryTexture();
    const liveryMat = new THREE.MeshPhysicalMaterial({
      map: liveryTex, metalness: 0.58, roughness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.08,
    });
    const noseSilverMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6ecf4, metalness: 0.72, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.06,
    });
    const navySkirtMat = new THREE.MeshStandardMaterial({ color: 0x10203e, metalness: 0.65, roughness: 0.3 });
    const cabGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b121c, metalness: 0.2, roughness: 0.05, clearcoat: 1.0, envMapIntensity: 1.5,
    });
    const bogieMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, metalness: 0.8, roughness: 0.42 });

    // Sculpted aerodynamic TGV bullet nose profile
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, 0.42);
    noseShape.lineTo(3.4, 0.42);
    noseShape.quadraticCurveTo(4.0, 0.52, 3.85, 1.05);
    noseShape.quadraticCurveTo(3.15, 2.15, 1.45, 2.75);
    noseShape.lineTo(0, 2.88);
    noseShape.closePath();
    const noseGeo = new THREE.ExtrudeGeometry(noseShape, { depth: 1.92, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2 });
    noseGeo.translate(0, 0, -0.96);
    noseGeo.rotateY(Math.PI / 2); // Points toward -Z (North)!

    // Build 3 articulated carriages (Front Power Car, Central Coach, Rear Power Car)
    [-9.2, 0, 9.2].forEach((cz, idx) => {
      const car = new THREE.Group(); car.position.z = cz;
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.12, 2.48, 8.6), [
        liveryMat, liveryMat, noseSilverMat, navySkirtMat, navySkirtMat, navySkirtMat,
      ]);
      body.position.y = 1.66;
      const roofPod = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.26, 6.2), navySkirtMat);
      roofPod.position.y = 3.0;
      const bogieFront = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.44, 1.85), bogieMat); bogieFront.position.set(0, 0.38, -2.8);
      const bogieRear = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.44, 1.85), bogieMat); bogieRear.position.set(0, 0.38, 2.8);
      car.add(body, roofPod, bogieFront, bogieRear);

      if (idx === 0 || idx === 2) {
        const nose = new THREE.Mesh(noseGeo, noseSilverMat);
        nose.position.z = idx === 0 ? -4.25 : 4.25;
        if (idx === 2) nose.rotation.y = Math.PI;
        const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.78, 1.85), cabGlassMat);
        windshield.position.set(0, 2.02, idx === 0 ? -5.65 : 5.65);
        windshield.rotation.x = idx === 0 ? -0.52 : 0.52;
        car.add(nose, windshield);

        // Twin glowing LED headlights on front, red LED taillights on rear
        const lightZ = idx === 0 ? -7.95 : 7.95;
        const lightHex = idx === 0 ? 0xfff2cc : 0xff2838;
        [-0.58, 0.58].forEach((lx) => {
          const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: lightHex, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false }));
          glow.scale.set(1.2, 1.2, 1); glow.position.set(lx, 0.96, lightZ);
          car.add(glow);
        });
      }
      if (idx === 1) {
        // Roof diamond pantograph touching overhead catenary wire!
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.06), this.mats.gold); p1.position.set(0, 3.55, -0.35); p1.rotation.x = 0.48;
        const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.06), this.mats.gold); p2.position.set(0, 4.25, -0.35); p2.rotation.x = -0.48;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.14), this.mats.gold); bar.position.set(0, 4.7, 0);
        car.add(p1, p2, bar);
      }
      train.add(car);
    });

    // Soft radial contact shadow under the full 26m train
    const trainShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 27.5),
      new THREE.MeshBasicMaterial({ map: this.contactShadowTex, transparent: true, opacity: 0.82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    trainShadow.rotation.x = -Math.PI / 2; trainShadow.position.y = 0.048;
    const trainBadge = new THREE.Sprite(new THREE.SpriteMaterial({ map: createGuideBadgeTexture('🚆 قطار اللوفر السريع', 'اضغط للوصول المباشر إلى المتحف', '#f5cb6c'), transparent: true, depthWrite: false }));
    trainBadge.scale.set(2.8, 0.72, 1); trainBadge.position.set(0, 4.2, -9.2);
    this.trainBadge = trainBadge;
    const trainHit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 26.5), new THREE.MeshBasicMaterial({ visible: false }));
    trainHit.position.y = 1.7; trainHit.userData.interactId = 'train-ride';
    train.add(trainShadow, trainBadge, trainHit);
    train.traverse((c) => { c.userData.dynamic = true; });
    train.position.set(trackX, 0, this.trainZ);

    this.trainRoot = train;
    city.add(train);
  }

  enterParisTrainRide() {
    if (!this.trainRoot) return false;
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    if (this.drivingBmw) this.exitBmwDrive();
    this.inHouseUpperFloor = false; this.playerFloorY = 0;

    // Decide destination: if in Champs-Élysées (z > 120) -> express straight to Louvre Pyramid (z=28); else back to Champs-Élysées (z=372)!
    const goToLouvre = this.playerPos.z > 120;
    this.trainTargetZ = goToLouvre ? 28 : 372;
    this.trainDir = goToLouvre ? -1 : 1;
    // Bring train right to the visitor's nearest station immediately so there is zero waiting!
    this.trainZ = Math.max(28, Math.min(372, goToLouvre ? Math.max(this.playerPos.z - 6, 85) : Math.min(this.playerPos.z + 6, 315)));
    this.trainRoot.position.z = this.trainZ;
    this.playerPos.set(3.35, 1.68, this.trainZ);
    this.updateZoneCulling(true);
    this.trainSpeed = 0;
    this.trainWaitTimer = 0;
    this.ridingTrain = true;
    if (this.trainBadge) this.trainBadge.visible = false;
    if (this.callbacks.onTrainRideChange) this.callbacks.onTrainRideChange(true, goToLouvre ? 'louvre' : 'champs');
    return true;
  }

  exitParisTrainRide(arrived = false) {
    if (!this.ridingTrain) return;
    this.ridingTrain = false;
    this.trainSpeed = 0;
    this.trainWaitTimer = 4.5;
    if (this.trainBadge) this.trainBadge.visible = true;

    const landZ = Math.max(19.5, Math.min(378, this.trainZ));
    this.playerPos.set(0.2, 1.68, landZ);
    this.resolveCollisions(this.playerPos);

    // Sync closest landmark & place active guide right beside the visitor!
    let bestIdx = 0, bestD = Infinity;
    for (let i = 0; i <= 4; i++) {
      const d = Math.abs(landZ - STORY_WAYPOINTS[i].z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    this.currentWaypointIdx = bestIdx;
    const wp = STORY_WAYPOINTS[bestIdx];
    this.guidePos.set(wp.guideX, 0, Math.max(14.5, landZ - 3.0));
    this.guideRoot.position.copy(this.guidePos);
    this.targetYaw = 0; this.playerYaw = 0; this.targetPitch = 0.03; this.playerPitch = 0.03;
    if (this.callbacks.onWaypointChange) this.callbacks.onWaypointChange(bestIdx, wp);
    if (this.callbacks.onTrainRideChange) this.callbacks.onTrainRideChange(false, arrived ? (landZ < 60 ? 'louvre' : 'champs') : 'stop', bestIdx, wp);
  }

  /* ==================== FLYING AIRPLANES TOWING GLOWING ARABIC SKY BANNERS ==================== */
  buildSkyBannerPlanes() {
    const planeBodyMat = new THREE.MeshStandardMaterial({ color: 0xf2f5fa, metalness: 0.55, roughness: 0.25 });
    const planeTrimMat = new THREE.MeshStandardMaterial({ color: 0x1b3a72, metalness: 0.6, roughness: 0.3 });
    const propMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, metalness: 0.8, roughness: 0.3 });

    const specs = [
      {
        mainAr: 'الثانوية ليست آخر الطريق بل هي البداية',
        subAr: 'هدفكِ تصنعينه كل يوم بشغف وفرح',
        accentHex: '#102148',
        cx: 0, cz: 235, rx: 22, rz: 122, y: 21.5, speed: 0.115, phase: 0.96,
      },
      {
        mainAr: 'كل عامٍ وأنتِ متألقة يا يمنى • 19',
        subAr: 'نحو كلية الفنون الجميلة • HEY',
        accentHex: '#5c1428',
        cx: 2, cz: 205, rx: 32, rz: 138, y: 28.5, speed: 0.095, phase: Math.PI + 0.65,
      },
    ];

    specs.forEach((sp) => {
      const rig = new THREE.Group();
      rig.userData.dynamic = true;

      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 6.2, 10), planeBodyMat);
      fuselage.rotation.x = Math.PI / 2;
      const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 10), planeTrimMat);
      noseCone.rotation.x = Math.PI / 2; noseCone.position.z = 3.7;
      const wings = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 1.55), planeBodyMat);
      wings.position.set(0, 0.1, 0.4);
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 1.45), planeTrimMat);
      tailFin.position.set(0, 0.95, -2.55);
      const tailWing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.85), planeBodyMat);
      tailWing.position.set(0, 0.25, -2.65);
      const prop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.08), propMat);
      prop.position.set(0, 0, 4.4);

      const redStrobe = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xff2c38, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      redStrobe.scale.set(1.6, 1.6, 1); redStrobe.position.set(-4.8, 0.12, 0.4);
      const grnStrobe = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0x30f278, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      grnStrobe.scale.set(1.6, 1.6, 1); grnStrobe.position.set(4.8, 0.12, 0.4);

      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.6, 5), this.mats.gold);
      rope.rotation.x = Math.PI / 2; rope.position.set(0, 0, -5.8);

      // TRUE NON-MIRRORED TWO-SIDED ARABIC BANNER (FrontSide twin panels so Arabic NEVER flips backwards!)
      const bannerTex = createSkyBannerTexture(sp.mainAr, sp.subAr, sp.accentHex);
      this.fontRedrawTextures.push(bannerTex);
      const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.FrontSide });
      const bannerPivot = new THREE.Group();
      bannerPivot.position.set(0, -0.4, -22.8);
      bannerPivot.rotation.y = Math.PI / 2;

      const frontGeo = new THREE.PlaneGeometry(28, 7.0, 10, 1);
      const backGeo = new THREE.PlaneGeometry(28, 7.0, 10, 1);
      const frontMesh = new THREE.Mesh(frontGeo, bannerMat);
      frontMesh.position.z = 0.08;
      const backMesh = new THREE.Mesh(backGeo, bannerMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -0.08;
      bannerPivot.add(frontMesh, backMesh);

      rig.add(fuselage, noseCone, wings, tailFin, tailWing, prop, redStrobe, grnStrobe, rope, bannerPivot);
      rig.traverse((c) => { c.userData.dynamic = true; });
      this.outdoorCityGroup.add(rig);
      this.skyPlanes.push({
        rig, prop, frontMesh, backMesh,
        frontBasePos: frontGeo.attributes.position.array.slice(),
        backBasePos: backGeo.attributes.position.array.slice(),
        ...sp,
      });
    });
  }

  focusSkyBannerPlanes() {
    if (!this.skyPlanes.length) return;
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.ridingTrain) this.exitParisTrainRide(false);
    this.setGuidePhase('idle');
    if (this.playerPos.z < 10) this.teleportToWaypoint(4, false);
    const p = this.skyPlanes[0].rig.position;
    const dx = p.x - this.playerPos.x, dy = p.y - this.playerPos.y, dz = p.z - this.playerPos.z;
    const horiz = Math.max(1, Math.hypot(dx, dz));
    this.targetYaw = Math.atan2(-dx, -dz);
    this.targetPitch = Math.max(-0.2, Math.min(0.58, Math.atan2(dy, horiz)));
    this.setZoom(true);
  }

  /* ==================== SKY ROCKETS & FIREWORKS LAUNCHING OVER MUSÉE DU LOUVRE (2 DRAW CALLS!) ==================== */
  buildLouvreSkyRockets() {
    const maxRockets = 8;
    const rPos = new Float32Array(maxRockets * 3);
    const rCol = new Float32Array(maxRockets * 3);
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    rGeo.setAttribute('color', new THREE.BufferAttribute(rCol, 3));
    this.rocketStreakPoints = new THREE.Points(
      rGeo,
      new THREE.PointsMaterial({ size: 3.4, map: this.glowTex, vertexColors: true, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.rocketStreakPoints.frustumCulled = false;
    this.rocketStreakPoints.userData.dynamic = true;

    const maxBurst = 280;
    const bPos = new Float32Array(maxBurst * 3);
    const bCol = new Float32Array(maxBurst * 3);
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    bGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
    this.rocketBurstPoints = new THREE.Points(
      bGeo,
      new THREE.PointsMaterial({ size: 2.8, map: this.glowTex, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.rocketBurstPoints.frustumCulled = false;
    this.rocketBurstPoints.userData.dynamic = true;

    for (let i = 0; i < maxRockets; i++) {
      this.skyRockets.push({ active: false, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, burstY: 50, color: new THREE.Color(0xffd26b) });
      rPos[i * 3 + 1] = -999;
    }
    for (let i = 0; i < maxBurst; i++) {
      this.rocketBurstParticles.push({ active: false, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.8, r: 1, g: 0.85, b: 0.4 });
      bPos[i * 3 + 1] = -999;
    }
    this.outdoorCityGroup.add(this.rocketStreakPoints, this.rocketBurstPoints);
  }

  spawnSingleLouvreRocket() {
    const slot = this.skyRockets.find((r) => !r.active);
    if (!slot) return;
    const palette = [0xffd86b, 0xff5c8a, 0x5ce1ff, 0x72f5a6, 0xc98eff, 0xff9454];
    slot.active = true;
    slot.x = (Math.random() - 0.5) * 44;
    slot.y = 14;
    slot.z = -18 + Math.random() * 24;
    slot.vx = (Math.random() - 0.5) * 3.5;
    slot.vy = 26 + Math.random() * 11;
    slot.vz = (Math.random() - 0.5) * 2.5;
    slot.burstY = 44 + Math.random() * 22;
    slot.color.setHex(palette[Math.floor(Math.random() * palette.length)]);
  }

  explodeLouvreRocket(rocket) {
    let spawned = 0;
    const count = 42;
    for (let i = 0; i < this.rocketBurstParticles.length && spawned < count; i++) {
      const p = this.rocketBurstParticles[i];
      if (p.active) continue;
      p.active = true;
      p.x = rocket.x; p.y = rocket.y; p.z = rocket.z;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const spd = 6.5 + Math.random() * 11.5;
      p.vx = Math.sin(ph) * Math.cos(th) * spd;
      p.vy = Math.cos(ph) * spd + 2.5;
      p.vz = Math.sin(ph) * Math.sin(th) * spd;
      p.life = 0; p.maxLife = 1.65 + Math.random() * 0.7;
      p.r = rocket.color.r; p.g = rocket.color.g; p.b = rocket.color.b;
      spawned++;
    }
    if (this.callbacks.onRocketBurst && this.activeZone === 'outdoor') this.callbacks.onRocketBurst();
  }

  launchLouvreRocketShow() {
    this.rocketBarrageQueue = 8;
    this.rocketSpawnTimer = 0.05;
    this.spawnSingleLouvreRocket();
    this.spawnSingleLouvreRocket();
  }

  /* ==================== 3D MORPHING AERIAL DRONE LIGHT SHOW OVER MUSÉE DU LOUVRE (1 DRAW CALL!) ==================== */
  buildLouvreDroneShow() {
    const N = 320;
    const makeFormation = (pts) => {
      const arr = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const p = pts[i % pts.length];
        arr[i * 3] = p[0] + (Math.random() - 0.5) * 0.25;
        arr[i * 3 + 1] = p[1] + (Math.random() - 0.5) * 0.25;
        arr[i * 3 + 2] = p[2] + (Math.random() - 0.5) * 0.35;
      }
      return arr;
    };
    const sampleSegs = (segs, perSeg = 14) => {
      const out = [];
      segs.forEach(([x0, y0, x1, y1]) => {
        for (let i = 0; i < perSeg; i++) {
          const t = i / Math.max(1, perSeg - 1);
          out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0]);
        }
      });
      return out;
    };

    // Formation 0: Giant Luminous "19" in Paris Sky
    const pts19 = sampleSegs([
      [-10, -8, -10, 9], [-12.5, 5.5, -10, 9], [-13, -8, -7, -8], // "1"
      [2, 9, 10, 9], [10, 9, 10, -8], [2, 9, 2, 1], [2, 1, 10, 1], [2, -8, 10, -8], // "9"
    ], 34);
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts19.push([Math.cos(a) * 18, Math.sin(a) * 12, -1]); }

    // Formation 1: Royal Louvre Glass Pyramid & 8-Point Golden Star (Family & Paris Emblem — NO Heart!)
    const ptsLouvreStar = sampleSegs([
      [-15, -7, 15, -7], [-15, -7, 0, 8], [15, -7, 0, 8], // Grand Louvre Pyramid silhouette
      [-9, -7, 0, 8], [9, -7, 0, 8], [-7.5, 0.5, 7.5, 0.5], // Architectural glass ribs
      [0, 14.5, 0, 8.5], [-4.2, 11.5, 4.2, 11.5], [-2.8, 13.8, 2.8, 9.2], [-2.8, 9.2, 2.8, 13.8], // Royal 8-point Star above apex
    ], 24);
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      ptsLouvreStar.push([Math.cos(a) * 19, Math.sin(a) * 12.5 + 1.5, -1.5]);
    }

    // Formation 2: Artist Palette & Paintbrush (Fine Arts Ending signature)
    const ptsPalette = [];
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      const r = 11.5 + Math.sin(a * 2) * 1.8 - (Math.cos(a - 0.5) > 0.65 ? 3.2 : 0);
      ptsPalette.push([Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.88, 0]);
    }
    [[-6, 4], [-1, 6], [5, 5], [7, 0], [-6, -2]].forEach(([px, py]) => {
      for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; ptsPalette.push([px + Math.cos(a) * 1.6, py + Math.sin(a) * 1.6, 0.5]); }
    });
    sampleSegs([[-12, -10, 14, 11], [-11, -11, 15, 10]], 35).forEach((p) => ptsPalette.push(p));

    // Formation 3: Glowing "YOMNA" + Star Crown
    const ptsYomna = sampleSegs([
      [-18, 6, -15, 1], [-12, 6, -15, 1], [-15, 1, -15, -5], // Y
      [-9, 6, -5, 6], [-5, 6, -5, -5], [-5, -5, -9, -5], [-9, -5, -9, 6], // O
      [-2, -5, -2, 6], [-2, 6, 1, 1], [1, 1, 4, 6], [4, 6, 4, -5], // M
      [7, -5, 7, 6], [7, 6, 11, -5], [11, -5, 11, 6], // N
      [14, -5, 16.5, 6], [16.5, 6, 19, -5], [15, 0, 18, 0], // A
      [-10, 10, 0, 13], [0, 13, 10, 10], // Star Crown arc
    ], 16);

    this.droneShowTargets = [
      { pos: makeFormation(pts19), colA: new THREE.Color(0xffe28a), colB: new THREE.Color(0x78d2ff), labelAr: 'رقم 19 المضيء' },
      { pos: makeFormation(ptsLouvreStar), colA: new THREE.Color(0xffe796), colB: new THREE.Color(0x88e6ff), labelAr: 'هرم ونجمة متحف اللوفر الملكية' },
      { pos: makeFormation(ptsPalette), colA: new THREE.Color(0xd29bff), colB: new THREE.Color(0xffd26b), labelAr: 'باليت كلية الفنون الجميلة' },
      { pos: makeFormation(ptsYomna), colA: new THREE.Color(0xfff4c8), colB: new THREE.Color(0x7cf0c8), labelAr: 'اسم YOMNA في سماء باريس' },
    ];

    const posArr = new Float32Array(this.droneShowTargets[0].pos);
    const colArr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const c = i % 2 === 0 ? this.droneShowTargets[0].colA : this.droneShowTargets[0].colB;
      colArr[i * 3] = c.r; colArr[i * 3 + 1] = c.g; colArr[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    this.droneShowPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ size: 2.1, map: this.glowTex, vertexColors: true, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.droneShowPoints.position.set(0, 38, -14);
    this.droneShowPoints.userData.dynamic = true;
    this.outdoorCityGroup.add(this.droneShowPoints);
  }

  focusLouvreDroneShow(lockFormationIdx = -1) {
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.ridingTrain) this.exitParisTrainRide(false);
    this.setGuidePhase('idle');
    if (this.playerPos.z < 12 || this.playerPos.z > 130) this.teleportToWaypoint(4, false);
    this.setTimeOfDay('night');
    this.droneShowLockedFormation = lockFormationIdx;
    if (lockFormationIdx >= 0) this.droneShowFormationIdx = lockFormationIdx;
    this.targetYaw = 0;
    this.targetPitch = 0.34;
    this.launchLouvreRocketShow();
  }

  /* ==================== PC-STYLE CINEMATIC CHOICE ZOOM-OUT CAMERA & GRAND FINALE FILM ==================== */
  enterStoryChoiceCamera(anchorPos = null) {
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.ridingTrain) this.exitParisTrainRide(false);
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    this.storyChoiceCam.active = true;
    this.storyChoiceCam.savedYaw = this.targetYaw;
    this.storyChoiceCam.savedPitch = this.targetPitch;
    this.storyChoiceCam.orbitAngle = this.playerYaw;
    this.storyChoiceCam.anchor.copy(anchorPos || this.playerPos);
  }

  exitStoryChoiceCamera() {
    if (!this.storyChoiceCam.active) return;
    this.storyChoiceCam.active = false;
    this.targetYaw = this.storyChoiceCam.savedYaw;
    this.playerYaw = this.storyChoiceCam.savedYaw;
    this.targetPitch = this.storyChoiceCam.savedPitch;
    this.playerPitch = this.storyChoiceCam.savedPitch;
    this.camera.position.copy(this.playerPos);
    this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
  }

  startGrandFinaleFlight(endingId = 'artist') {
    this.exitStoryChoiceCamera();
    if (this.cinemaCam && this.cinemaCam.active) this.cinemaCam.stop(false);
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.ridingTrain) this.exitParisTrainRide(false);
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    this.grandFinale.active = true;
    this.grandFinale.time = 0;
    this.grandFinale.endingId = endingId;
    this.setTimeOfDay('night');
    this.droneShowLockedFormation = 0; // Start with luminous "19", then Royal Star, then "YOMNA"
    this.droneShowFormationIdx = 0;
    this.camera.fov = 46;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0.45, 3.85, -89.4);
    this.camera.lookAt(0, 3.45, -93);
    this.playerPos.set(0, 1.68, 22);
    this.updateZoneCulling(true);
    this.launchFireworks();
    this.releaseBirthdayLanterns();
    if (endingId === 'family') this.releaseBirthdayLanterns();
    this.launchLouvreRocketShow();
    this.triggerEiffelSparkleShow();
    if (this.callbacks.onGrandFinaleChange) this.callbacks.onGrandFinaleChange(true, endingId);
  }

  stopGrandFinaleFlight() {
    if (!this.grandFinale.active) return;
    this.grandFinale.active = false;
    this.droneShowLockedFormation = -1;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
    this.playerPos.set(0, 1.68, 20.5);
    this.targetYaw = 0; this.playerYaw = 0; this.targetPitch = 0.06; this.playerPitch = 0.06;
    this.camera.position.copy(this.playerPos);
    this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
    this.updateZoneCulling(true);
    if (this.callbacks.onGrandFinaleChange) this.callbacks.onGrandFinaleChange(false, this.grandFinale.endingId);
  }

  /* ==================== AAA CINEMA DIRECTOR RIG & LOUVRE ATMOSPHERE CHOREOGRAPHY (v35) ==================== */
  playCinemaSequence(keyframes, onComplete = null) {
    if (!this.cinemaCam || !Array.isArray(keyframes) || !keyframes.length) {
      if (typeof onComplete === 'function') onComplete({ skipped: false });
      return;
    }
    this.exitStoryChoiceCamera();
    if (this.storyCamGlide) { this.storyCamGlide.active = false; this.storyCamGlide.onDone = null; }
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    this.cinemaCam.playSequence(keyframes, {
      restoreFov: this.baseFov,
      onSegmentStart: () => { this.updateZoneCulling(true); },
      restoreFn: () => {
        if (!this.grandFinale.active && !this.drivingBmw && !this.ridingTrain) {
          this.camera.position.copy(this.playerPos);
          this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
          this.updateZoneCulling(true);
        }
      },
      onComplete,
    });
    this.updateZoneCulling(true);
  }

  skipCinemaSequence() {
    if (this.cinemaCam && this.cinemaCam.active) {
      this.cinemaCam.skip();
      return true;
    }
    if (this.grandFinale.active) {
      this.stopGrandFinaleFlight();
      return true;
    }
    return false;
  }

  igniteMuseumDominoSpotlights(onStep = null) {
    for (let i = 0; i < this.dominoTimers.length; i++) clearTimeout(this.dominoTimers[i]);
    this.dominoTimers.length = 0;

    // Momentarily hush hall spotlights so each painting beam ignites in dramatic staggered domino order
    for (let i = 0; i < this.paintingSpotCones.length; i++) {
      this.paintingSpotCones[i].material.opacity = 0.03;
    }
    for (let i = 0; i < this.louvreSpotLights.length; i++) {
      this.louvreSpotLights[i].intensity = 3;
    }
    if (this.hallSkylightMat) this.hallSkylightMat.opacity = 0.24;
    if (this.hallBeamMat) this.hallBeamMat.opacity = 0.14;
    if (this.museumDustPoints) this.museumDustPoints.material.opacity = 0.26;

    const total = Math.max(4, this.paintingSpotCones.length);
    for (let idx = 0; idx < total; idx++) {
      const tid = setTimeout(() => {
        if (this.disposed) return;
        const cone = this.paintingSpotCones[idx];
        if (cone) cone.material.opacity = 0.34;
        const spot = this.louvreSpotLights[idx];
        if (spot) spot.intensity = 28;
        if (this.hallSkylightMat) this.hallSkylightMat.opacity = 0.28 + (idx + 1) * 0.065;
        if (this.hallBeamMat) this.hallBeamMat.opacity = 0.16 + (idx + 1) * 0.035;
        if (this.museumDustPoints) this.museumDustPoints.material.opacity = 0.3 + (idx + 1) * 0.055;
        if (typeof onStep === 'function') onStep(idx);
      }, 420 + idx * 420);
      this.dominoTimers.push(tid);
    }

    const settleId = setTimeout(() => {
      if (this.disposed) return;
      for (let i = 0; i < this.paintingSpotCones.length; i++) {
        this.paintingSpotCones[i].material.opacity = 0.24;
      }
      for (let i = 0; i < this.louvreSpotLights.length; i++) {
        this.louvreSpotLights[i].intensity = 23;
      }
    }, 420 + total * 420 + 600);
    this.dominoTimers.push(settleId);
  }

  setMuseumAtmosphere(mode = 'default', level = 0) {
    this.museumAtmosphere.mode = mode;
    this.museumAtmosphere.level = level;
    if (mode === 'awakening') {
      const lv = Math.max(0, Math.min(4, Number(level) || 0));
      if (this.hallSkylightMat) {
        this.hallSkylightMat.color.setHex(0xffe9be);
        this.hallSkylightMat.opacity = 0.42 + lv * 0.08;
      }
      if (this.hallBeamMat) this.hallBeamMat.opacity = 0.22 + lv * 0.05;
      if (this.museumDustPoints) this.museumDustPoints.material.opacity = 0.3 + lv * 0.08;
      for (let i = 0; i < this.paintingSpotCones.length; i++) {
        this.paintingSpotCones[i].material.opacity = i < lv ? 0.3 : 0.2;
      }
      for (let i = 0; i < this.louvreSpotLights.length; i++) {
        this.louvreSpotLights[i].intensity = 20 + lv * 2.8;
      }
      if (!this.uvMode && this.playerLantern) {
        this.playerLantern.color.setHex(0xffe2a8);
        this.playerLantern.intensity = 14 + lv * 1.5;
      }
    } else if (mode === 'atelier') {
      if (this.atelierSpotCone) this.atelierSpotCone.material.opacity = 0.46;
      if (this.innerArchGlow) this.innerArchGlow.material.opacity = 0.92;
      if (this.museumDustPoints) this.museumDustPoints.material.opacity = 0.56;
      if (this.rotundaDomeMat) this.rotundaDomeMat.opacity = 0.62;
      this.triggerAtelierSparkles();
    } else if (mode === 'intimate') {
      if (this.hallSkylightMat) {
        this.hallSkylightMat.color.setHex(0xffc77a);
        this.hallSkylightMat.opacity = 0.26;
      }
      if (this.hallBeamMat) this.hallBeamMat.opacity = 0.16;
      if (this.innerArchGlow) this.innerArchGlow.material.opacity = 0.72;
      if (this.museumDustPoints) this.museumDustPoints.material.opacity = 0.5;
      if (this.rotundaDomeMat) this.rotundaDomeMat.opacity = 0.68;
      if (!this.uvMode && this.playerLantern) {
        this.playerLantern.color.setHex(0xffbd66);
        this.playerLantern.intensity = 20;
      }
    } else {
      if (this.hallSkylightMat) {
        this.hallSkylightMat.color.setHex(0xffe8b8);
        this.hallSkylightMat.opacity = 0.5;
      }
      if (this.hallBeamMat) this.hallBeamMat.opacity = 0.26;
      if (this.atelierSpotCone) this.atelierSpotCone.material.opacity = 0.16;
      if (this.innerArchGlow) this.innerArchGlow.material.opacity = 0.26;
      if (this.museumDustPoints) this.museumDustPoints.material.opacity = 0.28;
      if (this.rotundaDomeMat) this.rotundaDomeMat.opacity = 0.48;
      for (let i = 0; i < this.paintingSpotCones.length; i++) this.paintingSpotCones[i].material.opacity = 0.2;
      for (let i = 0; i < this.louvreSpotLights.length; i++) this.louvreSpotLights[i].intensity = 22;
      if (!this.uvMode && this.playerLantern) {
        this.playerLantern.color.setHex(0xffdca0);
        this.playerLantern.intensity = 14;
      }
    }
  }

  buildLouvreGoldenDustMotes() {
    const count = this.isMobile ? 105 : 175;
    const pos = new Float32Array(count * 3);
    this.museumDustData = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 14.4;
      const y = 0.9 + Math.random() * 8.1;
      const z = -9.5 - Math.random() * 93.0;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      this.museumDustData.push({
        baseX: x,
        baseY: y,
        z,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.55,
        ampX: 0.14 + Math.random() * 0.26,
        ampY: 0.18 + Math.random() * 0.32,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: this.isMobile ? 0.22 : 0.19,
      map: this.glowTex,
      color: 0xffe49c,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.museumDustPoints = new THREE.Points(geo, mat);
    this.museumDustPoints.userData.dynamic = true;
    this.louvreInteriorGroup.add(this.museumDustPoints);
  }

  buildAtelierSparkles() {
    const count = this.isMobile ? 48 : 76;
    const pos = new Float32Array(count * 3);
    this.atelierSparkleVels = [];
    for (let i = 0; i < count; i++) {
      this.atelierSparkleVels.push({
        x: -(0.8 + Math.random() * 2.2),
        y: (Math.random() - 0.35) * 2.6,
        z: (Math.random() - 0.5) * 3.8,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.34,
      map: this.glowTex,
      color: 0xffea9e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.atelierSparklePoints = new THREE.Points(geo, mat);
    this.atelierSparklePoints.position.set(7.95, 3.75, -27);
    this.atelierSparklePoints.userData.dynamic = true;
    this.louvreInteriorGroup.add(this.atelierSparklePoints);
  }

  triggerAtelierSparkles() {
    if (!this.atelierSparklePoints) return;
    this.atelierSparkleTime = 0;
    const arr = this.atelierSparklePoints.geometry.attributes.position.array;
    for (let i = 0; i < this.atelierSparkleVels.length; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.25;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    this.atelierSparklePoints.geometry.attributes.position.needsUpdate = true;
    this.atelierSparklePoints.material.opacity = 1;
  }

  buildCarpetHaloPool() {
    const geo = new THREE.RingGeometry(0.18, 0.42, 20);
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: 0xffe296, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      );
      m.rotation.x = -Math.PI / 2; m.visible = false;
      this.louvreInteriorGroup.add(m);
      this.carpetHalos.push({ mesh: m, life: 0 });
    }
  }

  spawnCarpetHalo(pos) {
    if (pos.z > -7 || pos.z < -85) return;
    const h = this.carpetHalos[this.carpetHaloIdx];
    this.carpetHaloIdx = (this.carpetHaloIdx + 1) % this.carpetHalos.length;
    h.mesh.position.set(pos.x, 0.065, pos.z);
    h.mesh.scale.setScalar(0.5);
    h.life = 1.0;
    h.mesh.visible = true;
  }

  /* ==================== DESTINATION SKY-BEACON WAYPOINT GUIDE BEAM ==================== */
  buildDestinationSkyBeacon() {
    const beamMat = new THREE.MeshBasicMaterial({
      map: this.beamTex, color: 0xffe08a, transparent: true, opacity: 0.24,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 82, 12, 1, true), beamMat);
    beam.position.set(0, 41, 7.0); // Shines right over the Louvre Glass Pyramid so nobody ever gets lost!
    beam.userData.dynamic = true;
    this.destinationBeacon = beam;
    this.scene.add(beam);
  }

  toggleDestinationBeacon() {
    this.beaconEnabled = !this.beaconEnabled;
    if (this.destinationBeacon) this.destinationBeacon.visible = this.beaconEnabled;
    return this.beaconEnabled;
  }

  /* ==================== POOLED 3D DIEGETIC STORY WAYPOINT BEACON & GOLDEN PATH CHEVRONS (ZERO GC!) ==================== */
  buildStoryWaypointRig() {
    this.storyWaypoint = {
      active: false,
      pos: new THREE.Vector3(),
      group: new THREE.Group(),
      beam: null,
      diamond: null,
      ring: null,
      chevrons: [],
    };
    this.storyCamGlide = {
      active: false,
      time: 0,
      dur: 3.2,
      fromPos: new THREE.Vector3(),
      toPos: new THREE.Vector3(),
      fromLook: new THREE.Vector3(),
      toLook: new THREE.Vector3(),
      onDone: null,
    };

    const beamMat = new THREE.MeshBasicMaterial({
      map: this.beamTex, color: 0xffd970, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.05, 58, 12, 1, true), beamMat);
    beam.position.y = 29;
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe99c, transparent: true, opacity: 0.92 })
    );
    diamond.position.y = 3.2;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.38, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd970, transparent: true, opacity: 0.68, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08;
    this.storyWaypoint.group.add(beam, diamond, ring);
    this.storyWaypoint.group.visible = false;
    this.storyWaypoint.group.userData.dynamic = true;
    this.storyWaypoint.beam = beam;
    this.storyWaypoint.diamond = diamond;
    this.storyWaypoint.ring = ring;
    this.scene.add(this.storyWaypoint.group);

    // 8 pooled golden directional floor chevrons guiding player cleanly from current position toward waypoint!
    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.72); chevShape.lineTo(0.64, -0.36); chevShape.lineTo(0.36, -0.52);
    chevShape.lineTo(0, 0.14); chevShape.lineTo(-0.36, -0.52); chevShape.lineTo(-0.64, -0.36); chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);
    chevGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        chevGeo,
        new THREE.MeshBasicMaterial({ color: 0xffdf78, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      );
      m.visible = false; m.userData.dynamic = true;
      this.scene.add(m);
      this.storyWaypoint.chevrons.push(m);
    }
  }

  setStoryWaypoint(x, y = 0, z = 0, colorHex = 0xffd970) {
    if (!this.storyWaypoint) return;
    this.storyWaypoint.active = true;
    this.storyWaypoint.pos.set(x, y, z);
    this.storyWaypoint.group.position.set(x, y, z);
    this.storyWaypoint.group.visible = true;
    const isIndoor = z < -6;
    this.storyWaypoint.beam.scale.set(isIndoor ? 0.55 : 1, isIndoor ? 0.18 : 1, isIndoor ? 0.55 : 1);
    this.storyWaypoint.beam.position.y = isIndoor ? 5.2 : 29;
    this.storyWaypoint.beam.material.color.setHex(colorHex);
    this.storyWaypoint.diamond.material.color.setHex(colorHex);
    this.storyWaypoint.ring.material.color.setHex(colorHex);
  }

  clearStoryWaypoint() {
    if (!this.storyWaypoint) return;
    this.storyWaypoint.active = false;
    this.storyWaypoint.group.visible = false;
    for (let i = 0; i < this.storyWaypoint.chevrons.length; i++) this.storyWaypoint.chevrons[i].visible = false;
  }

  focusCameraTo(targetPos, durationSec = 3.2, fromPos = null, fromLook = null, onDone = null) {
    if (!this.storyCamGlide) return;
    this.stopDroneTour(); this.stopBoulevardCabRide(); this.setGuidePhase('idle');
    this.storyCamGlide.active = true;
    this.storyCamGlide.time = 0;
    this.storyCamGlide.dur = Math.max(0.8, durationSec);
    if (fromPos) this.storyCamGlide.fromPos.set(fromPos.x, fromPos.y, fromPos.z);
    else this.storyCamGlide.fromPos.copy(this.camera.position);
    this.storyCamGlide.toPos.copy(this.playerPos);
    if (fromLook) this.storyCamGlide.fromLook.set(fromLook.x, fromLook.y, fromLook.z);
    else this.storyCamGlide.fromLook.set(targetPos.x, targetPos.y, targetPos.z);
    this.storyCamGlide.toLook.set(targetPos.x, targetPos.y, targetPos.z);
    this.storyCamGlide.onDone = typeof onDone === 'function' ? onDone : null;
  }

  releaseStoryCamera() {
    if (this.cinemaCam && this.cinemaCam.active) {
      this.cinemaCam.stop(false);
    }
    if (this.storyCamGlide) {
      this.storyCamGlide.active = false;
      this.storyCamGlide.onDone = null;
    }
    this.exitStoryChoiceCamera();
    if (!this.drivingBmw && !this.ridingTrain && !this.grandFinale.active) {
      this.camera.position.copy(this.playerPos);
      this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
    }
  }

  teleportToCoords(x, z, yaw = 0, upperFloor = false) {
    this.stopDroneTour(); this.stopBoulevardCabRide();
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.ridingTrain) this.exitParisTrainRide(false);
    this.setGuidePhase('idle');
    this.inHouseUpperFloor = Boolean(upperFloor);
    this.playerFloorY = upperFloor ? 4.65 : 0;
    this.playerPos.set(x, this.playerFloorY + 1.68, z);
    this.resolveCollisions(this.playerPos);
    this.targetYaw = yaw; this.playerYaw = yaw;
    this.targetPitch = 0.02; this.playerPitch = 0.02;
    this.camera.position.copy(this.playerPos);
    this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
    this.updateZoneCulling(true);
  }

  /* ==================== BMW COCKPIT CONTROLS (WHEEL + PEDALS + SPORT + CAMERA) ==================== */
  setBmwPedalInput(gas, brake) {
    this.bmwPedalThrottle = gas ? 1 : (brake ? -1 : 0);
    this.bmwPedalBrake = Boolean(brake);
  }
  setBmwWheelSteer(val) { this.bmwWheelSteer = Math.max(-1, Math.min(1, Number(val) || 0)); }
  toggleBmwSportMode() { this.bmwSportMode = !this.bmwSportMode; return this.bmwSportMode; }
  toggleBmwCameraMode() { this.bmwCameraMode = this.bmwCameraMode === 'chase' ? 'cockpit' : 'chase'; return this.bmwCameraMode; }

  /* ==================== COUR NAPOLÉON, PHYSICAL GLASS PYRAMID & FOUNTAIN ==================== */
  buildOpenPortalLouvrePyramidAndFountain() {
    const plazaMat = new THREE.MeshStandardMaterial({
      map: this.plazaCobbleScan.map, normalMap: this.plazaCobbleScan.normalMap, normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: this.plazaCobbleScan.roughnessMap, roughness: 0.72, metalness: 0.08,
    });
    const plazaFloor = new THREE.Mesh(new THREE.PlaneGeometry(76, 38), plazaMat);
    plazaFloor.rotation.x = -Math.PI / 2; plazaFloor.position.set(0, 0, 13); plazaFloor.receiveShadow = true;
    this.plazaBridgeGroup.add(plazaFloor);

    const plazaRunner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 38), this.mats.runnerOverlay);
    plazaRunner.rotation.x = -Math.PI / 2; plazaRunner.position.set(0, 0.045, 13); this.plazaBridgeGroup.add(plazaRunner);

    // ---- REALISTIC LIVING PARISIAN MONUMENTAL JET FOUNTAINS (FLANKING LOUVRE PYRAMID — REAL WATER JETS, ARCS & RIPPLES!) ----
    this.waterfallTex = createFlowingWaterfallTexture();
    this.fountainPoolTex = createRealisticWaterRipplesTexture();
    const fountainJetMat = new THREE.MeshPhysicalMaterial({
      map: this.waterfallTex,
      color: 0xdff7ff,
      emissive: 0x3b8bb8,
      emissiveIntensity: 0.36,
      roughness: 0.04,
      metalness: 0.08,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const fountainSurfaceMat = new THREE.MeshPhysicalMaterial({
      map: this.fountainPoolTex,
      color: 0x9de6ff,
      emissive: 0x0f3b54,
      emissiveIntensity: 0.28,
      roughness: 0.05,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.88,
    });
    const poolFloorMat = new THREE.MeshStandardMaterial({ color: 0x0c2c3d, roughness: 0.65, metalness: 0.1 });
    const bronzeNozzleMat = new THREE.MeshStandardMaterial({ color: 0x453b2b, metalness: 0.88, roughness: 0.24 });
    this.fountainJetPlumes = [];

    [-10.2, 10.2].forEach((px) => {
      const pool = new THREE.Group(); pool.position.set(px, 0, 9.4);

      // Sculpted Classical Marble Reflecting Basin w/ Deep Submerged Stone Bed & Living Rippling Water Surface
      const basinWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.5, 11.8), this.mats.marble); basinWall.position.y = 0.25;
      const basinRim = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.12, 12.1), this.mats.limestoneTrim); basinRim.position.y = 0.52;
      const submergedBed = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 11.2), poolFloorMat);
      submergedBed.rotation.x = -Math.PI / 2; submergedBed.position.y = 0.32;
      const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 11.3), fountainSurfaceMat);
      waterSurface.rotation.x = -Math.PI / 2; waterSurface.position.y = 0.47; waterSurface.userData.dynamic = true;
      pool.add(basinWall, basinRim, submergedBed, waterSurface);

      // Classical 2-Tier Sculpted Parisian Centerpiece Pedestal (Place de la Concorde / Louvre Cour Napoléon Style)
      const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.42, 0.45, 16), this.mats.marble);
      basePlinth.position.y = 0.65;
      const lowerBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 0.65, 0.34, 20), this.mats.limestone);
      lowerBowl.position.y = 1.24;
      const bowlWater1 = new THREE.Mesh(new THREE.CircleGeometry(1.38, 20), fountainSurfaceMat);
      bowlWater1.rotation.x = -Math.PI / 2; bowlWater1.position.y = 1.42;
      const midShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.05, 14), this.mats.marble);
      midShaft.position.y = 1.88;
      const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.34, 0.26, 18), this.mats.limestoneTrim);
      upperBowl.position.y = 2.42;
      const finialNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.22, 0.48, 12), bronzeNozzleMat);
      finialNozzle.position.y = 2.74;
      pool.add(basePlinth, lowerBowl, bowlWater1, midShaft, upperBowl, finialNozzle);

      // 1. Tall Bubbling Central Vertical Water Geyser Plume (soars to y = 5.45m!)
      const geyserGeo = new THREE.CylinderGeometry(0.24, 0.085, 2.65, 14, 1, true);
      const geyserMesh = new THREE.Mesh(geyserGeo, fountainJetMat);
      geyserMesh.position.y = 4.18; geyserMesh.userData.dynamic = true;
      const geyserCrown = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xf4fcff, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false }));
      geyserCrown.scale.set(1.4, 1.8, 1); geyserCrown.position.y = 5.35; geyserCrown.userData.dynamic = true;
      pool.add(geyserMesh, geyserCrown);
      this.fountainJetPlumes.push({ mesh: geyserMesh, crown: geyserCrown, phase: px > 0 ? 1.4 : 0 });

      // 2. 8 Graceful 3D Parabolic Water Arcs Shooting Outward from Upper Bowl Into Basin!
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const cosA = Math.cos(ang), sinA = Math.sin(ang);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.16, 8), bronzeNozzleMat);
        nozzle.position.set(cosA * 0.72, 2.52, sinA * 0.72);
        nozzle.rotation.z = -cosA * 0.55; nozzle.rotation.x = sinA * 0.55;
        pool.add(nozzle);

        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(cosA * 0.72, 2.56, sinA * 0.72),
          new THREE.Vector3(cosA * 1.65, 3.68, sinA * 1.65),
          new THREE.Vector3(cosA * 2.52, 0.48, sinA * 2.52)
        );
        const arcTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.048, 7, false), fountainJetMat);
        arcTube.userData.dynamic = true;
        pool.add(arcTube);

        // White Splash Foam Ring right where every parabolic arc strikes the basin water!
        if (k % 2 === 0) {
          const ring = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.28, 18), new THREE.MeshBasicMaterial({ color: 0xecfbff, transparent: true, opacity: 0.62, side: THREE.DoubleSide }));
          ring.rotation.x = -Math.PI / 2; ring.position.set(cosA * 2.52, 0.482, sinA * 2.52); ring.userData.dynamic = true;
          pool.add(ring);
          this.fountainRings.push({ mesh: ring, phase: k * 0.42 + (px > 0 ? 0.5 : 0) });
        }
      }

      // 3. 4 Long Dramatic North/South Basin Rim Arching Jets Firing Inward Toward the Center Pedestal!
      [
        [0, -4.4, 0, -1.35],
        [0, 4.4, 0, 1.35],
        [-2.2, -3.5, -0.95, -0.95],
        [2.2, 3.5, 0.95, 0.95],
      ].forEach(([sx, sz, ex, ez], idx) => {
        const rimNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.24, 8), bronzeNozzleMat);
        rimNozzle.position.set(sx, 0.56, sz);
        pool.add(rimNozzle);
        const arc = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx, 0.62, sz),
          new THREE.Vector3((sx + ex) * 0.5, 3.35, (sz + ez) * 0.5),
          new THREE.Vector3(ex, 0.48, ez)
        );
        const jet = new THREE.Mesh(new THREE.TubeGeometry(arc, 14, 0.052, 7, false), fountainJetMat);
        jet.userData.dynamic = true;
        pool.add(jet);

        const impactRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 18), new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.56, side: THREE.DoubleSide }));
        impactRing.rotation.x = -Math.PI / 2; impactRing.position.set(ex, 0.484, ez); impactRing.userData.dynamic = true;
        pool.add(impactRing);
        this.fountainRings.push({ mesh: impactRing, phase: idx * 0.55 + 0.3 });
      });

      // Soft Luminous Underwater Fountain Uplight Halo (Parisian nighttime fountain brilliance!)
      const underGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0x8ae4ff, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false }));
      underGlow.scale.set(5.4, 4.2, 1); underGlow.position.set(0, 2.2, 0);
      pool.add(underGlow);

      this.boxColliders.push({ minX: px - 3.6, maxX: px + 3.6, minZ: 3.3, maxZ: 15.5 });
      this.plazaBridgeGroup.add(pool);
    });

    // Real Ballistic Fountain Water Droplets & Rising Mist Spray (1 Draw Call across BOTH Fountains!)
    const mCount = this.isMobile ? 160 : 260;
    const mPos = new Float32Array(mCount * 3);
    for (let i = 0; i < mCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const ang = Math.random() * Math.PI * 2;
      const isCentral = i % 2 === 0;
      const cx = side * 10.2, cz = 9.4;
      const rSpd = isCentral ? (0.45 + Math.random() * 1.15) : (1.2 + Math.random() * 1.25);
      const y0 = isCentral ? 2.75 : 2.52;
      const vy0 = isCentral ? (4.4 + Math.random() * 2.2) : (2.6 + Math.random() * 1.4);
      const tSim = Math.random() * 1.1;
      const x = cx + Math.cos(ang) * rSpd * tSim;
      const z = cz + Math.sin(ang) * rSpd * tSim;
      const y = Math.max(0.48, y0 + vy0 * tSim - 0.5 * 6.8 * tSim * tSim);
      mPos[i * 3] = x; mPos[i * 3 + 1] = y; mPos[i * 3 + 2] = z;
      this.waterfallMistData.push({
        side, isCentral, cx, cz,
        x, y, z,
        vx: Math.cos(ang) * rSpd,
        vz: Math.sin(ang) * rSpd,
        vy: vy0 - 6.8 * tSim,
      });
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    this.waterfallMistPoints = new THREE.Points(
      mGeo,
      new THREE.PointsMaterial({ size: 0.36, map: this.glowTex, color: 0xf0fcff, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.waterfallMistPoints.userData.dynamic = true;
    this.plazaBridgeGroup.add(this.waterfallMistPoints);

    // ---- 🔐 PONT DES ARTS FAMILY LOVE LOCKS BALUSTRADE (8 GOLDEN PADLOCKS FOR ALL 8 FAMILY MEMBERS!) ----
    const lockGrp = new THREE.Group();
    lockGrp.position.set(-8.6, 0, 19.2);
    lockGrp.rotation.y = 0.24;
    const railBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.22), this.mats.marble); railBase.position.y = 0.07;
    const railTopBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.12), this.mats.gold); railTopBar.position.y = 1.18;
    const railMidBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.05, 0.08), this.mats.parisGreenIron); railMidBar.position.y = 0.72;
    lockGrp.add(railBase, railTopBar, railMidBar);
    [-1.8, -0.6, 0.6, 1.8].forEach((rx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.18, 8), this.mats.parisGreenIron);
      post.position.set(rx, 0.59, 0); lockGrp.add(post);
    });
    // 8 Gleaming Gold Family Padlocks mounted cleanly along the rail!
    const lockBodyGeo = new THREE.BoxGeometry(0.16, 0.2, 0.07);
    const lockShackleGeo = new THREE.TorusGeometry(0.055, 0.015, 6, 12, Math.PI);
    for (let i = 0; i < 8; i++) {
      const lx = -1.48 + i * 0.42;
      const body = new THREE.Mesh(lockBodyGeo, this.mats.goldGlow); body.position.set(lx, 0.96, 0.06);
      const sh = new THREE.Mesh(lockShackleGeo, this.mats.gold); sh.position.set(lx, 1.07, 0.06);
      lockGrp.add(body, sh);
    }
    const lockSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: createGuideBadgeTexture('🔐 سور أقفال العيلة (8 أقفال)', 'اضغط لفتح دعوات العائلة ليمنى', '#f6d478'), transparent: true, depthWrite: false }));
    lockSign.scale.set(2.1, 0.54, 1); lockSign.position.set(0, 1.88, 0);
    const lockHit = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
    lockHit.position.set(0, 1.1, 0); lockHit.userData.interactId = 'love-locks';
    lockGrp.add(lockSign, lockHit);
    this.plazaBridgeGroup.add(lockGrp);
    this.boxColliders.push({ minX: -10.6, maxX: -6.6, minZ: 18.4, maxZ: 20.0 });
    this.interactables.push({
      id: 'love-locks',
      titleAr: 'سور أقفال باريس التذكارية',
      badgeAr: '🔐 اضغط لفتح أقفال العائلة الثمانية وقراءة دعواتهم السرية ليمنى',
      mesh: lockHit,
      worldPos: new THREE.Vector3(-8.6, 1.3, 19.2),
      radius: 7.5,
    });

    const fHit = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.4, 6.6), new THREE.MeshBasicMaterial({ visible: false }));
    fHit.position.set(9.8, 1.2, 10.0); fHit.userData.interactId = 'fountain'; this.plazaBridgeGroup.add(fHit);
    this.interactables.push({ id: 'fountain', titleAr: 'نافورة أمنيات ساحة اللوفر', badgeAr: '🪙 اضغط لإلقاء عملة أمنية ليمنى في نافورة اللوفر', mesh: fHit, worldPos: new THREE.Vector3(6.8, 1.2, 11.2), radius: 7.8 });

    const B = 5.4, H = 7.9, doorHW = 1.85, doorH = 3.45;
    const pyrGroup = new THREE.Group(); pyrGroup.position.set(0, 0, 7.0);
    [-1, 1].forEach((signX) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([signX * B, 0, B, signX * B, 0, -B, 0, H, 0], 3));
      geo.computeVertexNormals(); pyrGroup.add(new THREE.Mesh(geo, this.mats.glassPyramid));
    });
    this.boxColliders.push({ minX: -5.4, maxX: -1.85, minZ: 1.7, maxZ: 12.3 }, { minX: 1.85, maxX: 5.4, minZ: 1.7, maxZ: 12.3 });

    [1, -1].forEach((signZ) => {
      const zB = signZ * B, frac = doorH / H, zTop = zB * (1 - frac), xSlopeAtDoorTop = B * (1 - frac);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([
        -B, 0, zB, -doorHW, 0, zB, -doorHW, doorH, zTop,
        -B, 0, zB, -doorHW, doorH, zTop, -xSlopeAtDoorTop, doorH, zTop,
        doorHW, 0, zB, B, 0, zB, xSlopeAtDoorTop, doorH, zTop,
        doorHW, 0, zB, xSlopeAtDoorTop, doorH, zTop, doorHW, doorH, zTop,
        -xSlopeAtDoorTop, doorH, zTop, xSlopeAtDoorTop, doorH, zTop, 0, H, 0,
      ], 3));
      geo.computeVertexNormals(); pyrGroup.add(new THREE.Mesh(geo, this.mats.glassPyramid));

      const portalZ = signZ * (B - 0.15);
      const frameGrp = new THREE.Group(); frameGrp.position.set(0, 0, portalZ);
      [-doorHW, doorHW].forEach((px) => { const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, doorH + 0.1, 0.24), this.mats.gold); pillar.position.set(px, doorH * 0.5, 0); frameGrp.add(pillar); });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorHW * 2 + 0.36, 0.2, 0.3), this.mats.goldGlow); lintel.position.set(0, doorH + 0.05, 0); frameGrp.add(lintel);

      const makeDoorLeaf = (side) => {
        const leaf = new THREE.Group(); leaf.userData.dynamic = true;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(doorHW - 0.06, doorH - 0.08, 0.05), this.mats.glassDoor); pane.position.y = doorH * 0.5; pane.userData.dynamic = true;
        const border = new THREE.Mesh(new THREE.BoxGeometry(doorHW - 0.02, 0.1, 0.07), this.mats.gold); border.position.y = doorH - 0.08; border.userData.dynamic = true;
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8), this.mats.goldGlow); handle.position.set(-side * (doorHW * 0.38), 1.35, 0.05); handle.userData.dynamic = true;
        leaf.add(pane, border, handle); leaf.position.x = side * (doorHW * 0.5); return leaf;
      };
      const leftDoor = makeDoorLeaf(-1), rightDoor = makeDoorLeaf(1);
      frameGrp.add(leftDoor, rightDoor); pyrGroup.add(frameGrp);
      this.pyramidDoors.push({ leftDoor, rightDoor, closedLeftX: -doorHW * 0.5, closedRightX: doorHW * 0.5, worldZ: 7.0 + portalZ, openAmt: 0 });
    });

    [[-B, -B], [B, -B], [B, B], [-B, B]].forEach(([cx, cz]) => {
      const p0 = new THREE.Vector3(cx, 0, cz), p1 = new THREE.Vector3(0, H, 0);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, p0.distanceTo(p1), 8), this.mats.gold);
      beam.position.copy(p0).lerp(p1, 0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      pyrGroup.add(beam);
    });
    this.plazaBridgeGroup.add(pyrGroup);

    const facade = new THREE.Group(); facade.position.set(0, 0, -7);
    [-14.5, 14.5].forEach((x) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(19, 13.8, 3.6), this.mats.louvrePalace); wing.position.set(x, 6.9, 0);
      const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(19.2, 3.2, 3.1), this.mats.mansard); wingRoof.position.set(x, 15.4, -0.1);
      facade.add(wing, wingRoof);
      for (let cx = -7.5; cx <= 7.5; cx += 5.0) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 12.8, 12), this.mats.marble); col.position.set(x + cx, 6.6, 1.92); facade.add(col); }
    });
    const topEntablature = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.8, 4.0), this.mats.louvrePalace); topEntablature.position.set(0, 10.4, 0.15);
    const goldCornice = new THREE.Mesh(new THREE.BoxGeometry(49, 0.42, 4.2), this.mats.gold); goldCornice.position.set(0, 13.9, 0.15);
    const pedShape = new THREE.Shape(); pedShape.moveTo(-6.0, 0); pedShape.lineTo(0, 2.55); pedShape.lineTo(6.0, 0); pedShape.closePath();
    const pediment = new THREE.Mesh(new THREE.ExtrudeGeometry(pedShape, { depth: 0.65, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }), this.mats.marble); pediment.position.set(0, 13.95, 1.85);
    const pavDomeGeo = new THREE.CylinderGeometry(3.4, 5.4, 4.8, 4); pavDomeGeo.rotateY(Math.PI / 4);
    const pavDome = new THREE.Mesh(pavDomeGeo, this.mats.mansard); pavDome.scale.set(1.48, 1, 0.58); pavDome.position.set(0, 16.4, 0);
    const pavCrown = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.2), this.mats.goldGlow); pavCrown.position.set(0, 18.88, 0);
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(4.75, 0.24, 12, 44, Math.PI), this.mats.goldGlow); archTrim.position.set(0, 3.2, 2.15);
    const signPlaque = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.75), new THREE.MeshBasicMaterial({ map: createLouvreSignTexture() })); signPlaque.position.set(0, 9.7, 2.24);
    facade.add(topEntablature, goldCornice, pediment, pavDome, pavCrown, archTrim, signPlaque);

    [-22.5, 22.5].forEach((wx) => {
      const sideWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 13.6, 28), this.mats.louvrePalace); sideWing.position.set(wx, 6.8, 14);
      const sideRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 28), this.mats.mansard); sideRoof.position.set(wx, 15.1, 14);
      facade.add(sideWing, sideRoof);
    });
    this.plazaBridgeGroup.add(facade);
    this.boxColliders.push({ minX: -24, maxX: -3.4, minZ: -9.0, maxZ: -4.8 }, { minX: 3.4, maxX: 24, minZ: -9.0, maxZ: -4.8 });
  }

  tossWishingCoin() {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.035, 16), this.mats.goldGlow);
    coin.position.set(5.6, 1.65, 11.2); this.scene.add(coin);
    this.flyingCoins.push({ mesh: coin, t: 0, p0: new THREE.Vector3(5.6, 1.65, 11.2), p1: new THREE.Vector3(9.8, 0.32, 9.4) });
  }

  /* ==================== OBSTRUCTION-FREE LOUVRE GRANDE GALERIE (ZONE-CULLED & INSTANCED!) ==================== */
  buildLouvreGrandGalleryInterior() {
    const hall = this.louvreInteriorGroup;
    const hallLen = 74.4, hallMidZ = -43.2;
    const parquetMat = new THREE.MeshStandardMaterial({
      map: this.parquetScan.map, normalMap: this.parquetScan.normalMap, normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: this.parquetScan.roughnessMap, roughness: 0.34, metalness: 0.1,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18.0, hallLen), parquetMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, hallMidZ); floor.receiveShadow = true;
    hall.add(floor);

    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, hallLen - 0.6), this.mats.velvetRed);
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.045, hallMidZ); hall.add(carpet);
    [-1.76, 1.76].forEach((x) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.08, hallLen - 0.6), this.mats.goldOverlay); b.rotation.x = -Math.PI / 2; b.position.set(x, 0.052, hallMidZ); hall.add(b); });
    [-6.0, -80.4].forEach((tz) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.08, 0.36), this.mats.gold); bar.position.set(0, 0.04, tz); hall.add(bar); });

    const galleryWallMat = new THREE.MeshStandardMaterial({ map: this.wallPanelTex, normalMap: this.stoneScan.normalMap, normalScale: new THREE.Vector2(0.22, 0.22), roughness: 0.62 });
    const wallGeo = new THREE.BoxGeometry(0.8, 9.8, hallLen + 1);
    [-8.8, 8.8].forEach((x) => {
      const wall = new THREE.Mesh(wallGeo, galleryWallMat); wall.position.set(x, 4.9, hallMidZ);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.4, hallLen + 1), this.mats.gold); cornice.position.set(x, 9.45, hallMidZ);
      hall.add(wall, cornice);
    });
    [-6.0, 6.0].forEach((x) => { const ceilSide = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.45, hallLen + 1), this.mats.marble); ceilSide.position.set(x, 9.7, hallMidZ); hall.add(ceilSide); });
    const skylightMat = new THREE.MeshBasicMaterial({ color: 0xffe8b8, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    this.hallSkylightMat = skylightMat;
    const skylight = new THREE.Mesh(new THREE.PlaneGeometry(5.6, hallLen), skylightMat);
    skylight.rotation.x = Math.PI / 2; skylight.position.set(0, 9.85, hallMidZ); hall.add(skylight);

    const colPositions = [];
    for (let z = -12; z >= -78; z -= 9.5) colPositions.push([-7.5, z], [7.5, z]);
    const shaftMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.38, 8.8, 12), this.mats.marble, colPositions.length);
    const capMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.08, 0.46, 1.08), this.mats.gold, colPositions.length);
    const baseMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.08, 0.46, 1.08), this.mats.marble, colPositions.length);
    const dummy = new THREE.Object3D();
    colPositions.forEach(([x, z], i) => {
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      dummy.position.set(x, 4.6, z); dummy.updateMatrix(); shaftMesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 9.15, z); dummy.updateMatrix(); capMesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.23, z); dummy.updateMatrix(); baseMesh.setMatrixAt(i, dummy.matrix);
    });
    hall.add(shaftMesh, capMesh, baseMesh);

    const benchCoords = [[-5.8, -41], [5.8, -55], [-5.8, -68]];
    const bSeat = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.14, 2.2), this.mats.velvetRed, benchCoords.length);
    const bTrim = new THREE.InstancedMesh(new THREE.BoxGeometry(0.78, 0.08, 2.26), this.mats.woodDark, benchCoords.length);
    const bLeg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.64, 0.42, 0.14), this.mats.woodDark, benchCoords.length * 2);
    benchCoords.forEach(([bx, bz], i) => {
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      dummy.position.set(bx, 0.52, bz); dummy.updateMatrix(); bSeat.setMatrixAt(i, dummy.matrix);
      dummy.position.set(bx, 0.44, bz); dummy.updateMatrix(); bTrim.setMatrixAt(i, dummy.matrix);
      dummy.position.set(bx, 0.21, bz - 0.85); dummy.updateMatrix(); bLeg.setMatrixAt(i * 2, dummy.matrix);
      dummy.position.set(bx, 0.21, bz + 0.85); dummy.updateMatrix(); bLeg.setMatrixAt(i * 2 + 1, dummy.matrix);
      this.boxColliders.push({ minX: bx - 0.55, maxX: bx + 0.55, minZ: bz - 1.25, maxZ: bz + 1.25 });
    });
    hall.add(bSeat, bTrim, bLeg);

    const beamZs = [-19, -34, -48, -62, -75];
    const beamMat = new THREE.MeshBasicMaterial({ map: this.beamTex, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    this.hallBeamMat = beamMat;
    const beamInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.6, 10.8), beamMat, beamZs.length);
    beamZs.forEach((z, i) => { dummy.position.set(0, 5.0, z); dummy.rotation.set(0, 0, 0.14); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); beamInst.setMatrixAt(i, dummy.matrix); });
    hall.add(beamInst);

    // Golden Archway Portal illuminating the passage from the Grand Gallery into the Inner Royal Dome Hall
    const innerArchMat = new THREE.MeshBasicMaterial({ color: 0xffe394, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false });
    const innerArch = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.14, 10, 40, Math.PI), innerArchMat);
    innerArch.position.set(0, 4.4, -80.4);
    innerArch.userData.dynamic = true;
    this.innerArchGlow = innerArch;
    hall.add(innerArch);
  }

  buildFiveHiddenMuseumSeals() {
    const discGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.08, 22);
    const rimGeo = new THREE.TorusGeometry(0.32, 0.035, 8, 28);
    HIDDEN_SEALS_DATA.forEach((s, i) => {
      const baseY = s.y || 1.35;
      const grp = new THREE.Group(); grp.position.set(s.x, baseY, s.z);
      const disc = new THREE.Mesh(discGeo, this.mats.waxCrimson); disc.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(rimGeo, this.mats.goldGlow);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffe084, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(1.2, 1.2, 1);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.interactId = s.id; grp.add(disc, rim, glow, hit); this.scene.add(grp);
      this.hiddenSeals.push({ ...s, baseY, mesh: grp, hit, collected: false, phase: i * 1.3 });
      this.interactables.push({ id: s.id, titleAr: s.labelAr, badgeAr: `🏅 اضغط لجمع الختم الذهبي المخفي — ${s.labelAr}`, mesh: hit, worldPos: new THREE.Vector3(s.x, baseY, s.z), radius: 5.2 });
    });
  }

  collectHiddenSeal(sealId) {
    const s = this.hiddenSeals.find((it) => it.id === sealId);
    if (!s || s.collected) return null;
    s.collected = true; s.mesh.visible = false;
    this.interactables = this.interactables.filter((it) => it.id !== sealId);
    if (this.nearestInteractable?.id === sealId) { this.nearestInteractable = null; if (this.callbacks.onProximityChange) this.callbacks.onProximityChange(null); }
    return s;
  }

  createFramedGalleryPainting(imagePath, secretAr, code, w = 3.7, h = 2.75) {
    const group = new THREE.Group(); const border = 0.22;
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(w + border * 2, h + border * 2, 0.18), this.mats.gold);
    const innerLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.22), this.mats.woodDark);
    const tex = this.texLoader.load(imagePath); tex.colorSpace = THREE.SRGBColorSpace;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.04 }));
    art.position.z = 0.115;
    if (secretAr) {
      const uvMesh = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), new THREE.MeshBasicMaterial({ map: createUVSecretOverlayTexture(secretAr, code), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      uvMesh.position.z = 0.14; uvMesh.visible = false; group.add(uvMesh); this.uvSecretMeshes.push(uvMesh);
    }
    const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.65), this.mats.gold); lampArm.position.set(0, h * 0.5 + 0.34, 0.35);
    const lampHood = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.35, 10), this.mats.gold); lampHood.rotation.z = Math.PI / 2; lampHood.position.set(0, h * 0.5 + 0.34, 0.66);
    const spotCone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.2, 14, 1, true), new THREE.MeshBasicMaterial({ map: this.beamTex, color: 0xffe6b0, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
    spotCone.position.set(0, 0.1, 0.65); spotCone.rotation.x = 0.14;
    spotCone.userData.dynamic = true;
    group.userData.spotCone = spotCone;
    group.add(outerFrame, innerLip, art, lampArm, lampHood, spotCone);
    return group;
  }

  buildFourInteractiveArtifactsAndSculpture() {
    const chapters = this.config.chapters || [];
    const uvSecrets = [
      '«موهبتكِ بدأت منذ أول لونٍ رسمتِه بطفولتكِ البريئة ✦»',
      '«كل خطٍ ترسمينه يحمل روح فنانةٍ حقيقية لا تتكرر ✦»',
      '«تالتة ثانوي مجرد جسرٍ قصير، وعائلتكِ كلها سندكِ ✦»',
      '«كلية الفنون الجميلة تنتظر اسمكِ المشرق بإذن الله ✦»',
    ];
    const stations = [
      { id: 'childhood', x: -4.8, z: -20, wallX: -8.24, rotY: Math.PI / 2, num: '01', shortAr: 'البدايات', ch: chapters[0] },
      { id: 'passion', x: 4.8, z: -34, wallX: 8.24, rotY: -Math.PI / 2, num: '02', shortAr: 'الشغف', ch: chapters[1] },
      { id: 'thanaweya', x: -4.8, z: -48, wallX: -8.24, rotY: Math.PI / 2, num: '03', shortAr: 'تالتة ثانوي', ch: chapters[2] },
      { id: 'fine-arts', x: 4.8, z: -62, wallX: 8.24, rotY: -Math.PI / 2, num: '04', shortAr: 'فنون جميلة', ch: chapters[3] },
    ];
    stations.forEach((st, idx) => {
      const grp = new THREE.Group(); grp.position.set(st.x, 0, st.z);
      const pedBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.5), this.mats.gold); pedBase.position.y = 0.09;
      const pedCol = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.16, 1.16), this.mats.marble); pedCol.position.y = 0.74;
      const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 1.34), this.mats.gold); pedTop.position.y = 1.36;
      grp.add(pedBase, pedCol, pedTop);
      this.circleColliders.push({ x: st.x, z: st.z, r: 1.45 });

      [[-1.18, 1.18], [1.18, 1.18], [1.18, -1.18], [-1.18, -1.18]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.88, 8), this.mats.gold); post.position.set(px, 0.44, pz);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), this.mats.goldGlow); knob.position.set(px, 0.9, pz);
        grp.add(post, knob);
      });
      const frontRope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.36, 8), this.mats.velvetRed);
      frontRope.rotation.z = Math.PI / 2; frontRope.position.set(0, 0.76, 1.18); grp.add(frontRope);

      const artCenter = new THREE.Group(); artCenter.position.y = 2.08; artCenter.userData.dynamic = true;
      if (idx === 0) {
        artCenter.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), this.mats.goldGlow));
        [0xf0c05a, 0xd97854, 0x6f98bd, 0x86ad7e, 0xe095a4].forEach((hex, pi) => {
          const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.86, 6), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.38 }));
          const a = (pi / 5) * Math.PI * 2; pen.position.set(Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46); pen.rotation.set(0.35, a, 0.3); artCenter.add(pen);
        });
      } else if (idx === 1) {
        artCenter.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.54, 0), new THREE.MeshStandardMaterial({ color: 0xf5d076, emissive: 0x9e6f1e, emissiveIntensity: 0.4, metalness: 0.85, roughness: 0.2, wireframe: true })), new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), this.mats.marble));
      } else if (idx === 2) {
        const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0.2, clearcoat: 1 });
        const topC = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.48, 14), glassMat); topC.position.y = 0.26; topC.rotation.x = Math.PI;
        const botC = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.48, 14), glassMat); botC.position.y = -0.26;
        const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 16), this.mats.goldGlow); cap1.position.y = 0.52;
        const cap2 = cap1.clone(); cap2.position.y = -0.52; artCenter.add(topC, botC, cap1, cap2);
      } else {
        const pts = [new THREE.Vector2(0.0, -0.48), new THREE.Vector2(0.24, -0.48), new THREE.Vector2(0.20, -0.40), new THREE.Vector2(0.09, -0.32), new THREE.Vector2(0.14, -0.16), new THREE.Vector2(0.28, 0.04), new THREE.Vector2(0.24, 0.22), new THREE.Vector2(0.11, 0.31), new THREE.Vector2(0.15, 0.44), new THREE.Vector2(0.12, 0.54), new THREE.Vector2(0.0, 0.56)];
        artCenter.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), this.mats.marble), new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 8, 32), this.mats.goldGlow));
      }
      artCenter.traverse((c) => { c.userData.dynamic = true; });
      grp.add(artCenter); this.floatingProps.push({ mesh: artCenter, baseY: 2.08, speed: 1.2 + idx * 0.2 });

      const parchment = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.0), new THREE.MeshBasicMaterial({ map: createParchmentTexture(`التحفة ${st.num}`, st.shortAr), side: THREE.DoubleSide }));
      parchment.position.set(st.x < 0 ? 0.96 : -0.96, 1.58, 0.56); parchment.rotation.y = st.x < 0 ? 0.42 : -0.42; parchment.userData.dynamic = true;
      grp.add(parchment); this.parchments.push({ mesh: parchment, baseY: 1.58, phase: idx * 1.4 });

      const wallArt = this.createFramedGalleryPainting(st.ch?.image || './assets/art/chapter1-childhood.jpg', uvSecrets[idx], `CH-0${idx + 1}`);
      wallArt.position.set(st.wallX, 3.7, st.z); wallArt.rotation.y = st.rotY; this.louvreInteriorGroup.add(wallArt);
      if (wallArt.userData.spotCone) this.paintingSpotCones.push(wallArt.userData.spotCone);

      if (!this.isMobile) {
        const spot = new THREE.SpotLight(0xffe7b8, 22, 16, Math.PI / 5, 0.5, 1.4);
        spot.position.set(st.wallX * 0.42, 8.6, st.z); spot.target.position.set(st.wallX, 3.7, st.z);
        spot.visible = false; // Enabled automatically ONLY when inside the Louvre!
        this.louvreInteriorGroup.add(spot, spot.target);
        this.louvreSpotLights.push(spot);
      }

      const hitbox = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.5, 2.7), new THREE.MeshBasicMaterial({ visible: false }));
      hitbox.position.y = 1.7; hitbox.userData.interactId = st.id; grp.add(hitbox);
      this.interactables.push({ id: st.id, titleAr: st.ch?.titleAr || st.shortAr, badgeAr: `📜 اضغط لفتح التحفة ${st.num} — ${st.shortAr}`, mesh: hitbox, worldPos: new THREE.Vector3(st.x, 1.5, st.z), radius: 7.8 });
      this.louvreInteriorGroup.add(grp);
    });
  }

  buildLiveLouvreWallPaintingEasel() {
    this.customPaintingCanvas = createDefaultCustomLouvreCanvas();
    this.customPaintingTex = new THREE.CanvasTexture(this.customPaintingCanvas);
    this.customPaintingTex.colorSpace = THREE.SRGBColorSpace;

    const wallGrp = new THREE.Group(); wallGrp.position.set(8.24, 3.75, -27); wallGrp.rotation.y = -Math.PI / 2;
    const outer = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.15, 0.2), this.mats.goldGlow);
    const canvasPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 2.75), new THREE.MeshStandardMaterial({ map: this.customPaintingTex, roughness: 0.35 }));
    canvasPlane.position.z = 0.12;
    const aArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.68), this.mats.gold); aArm.position.set(0, 1.84, 0.36);
    const aHood = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 10), this.mats.gold); aHood.rotation.z = Math.PI / 2; aHood.position.set(0, 1.84, 0.68);
    const aCone = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4.4, 14, 1, true), new THREE.MeshBasicMaterial({ map: this.beamTex, color: 0xffebae, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
    aCone.position.set(0, 0.12, 0.7); aCone.rotation.x = 0.14; aCone.userData.dynamic = true;
    this.atelierSpotCone = aCone;
    wallGrp.add(outer, canvasPlane, aArm, aHood, aCone); this.louvreInteriorGroup.add(wallGrp);

    const easel = new THREE.Group(); easel.position.set(4.8, 0, -27); easel.rotation.y = -0.55;
    [-0.38, 0.38].forEach((lx) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.35, 8), this.mats.woodDark); leg.position.set(lx, 1.12, 0); leg.rotation.z = -lx * 0.22; leg.rotation.x = -0.14; easel.add(leg); });
    const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.3, 8), this.mats.woodDark); backLeg.position.set(0, 1.08, -0.45); backLeg.rotation.x = 0.32;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.18), this.mats.gold); tray.position.set(0, 0.98, 0.14);
    const miniBoard = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.05), this.mats.gold); miniBoard.position.set(0, 1.46, 0.04); miniBoard.rotation.x = -0.14;
    const miniArt = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.78), new THREE.MeshBasicMaterial({ map: this.customPaintingTex })); miniArt.position.set(0, 1.46, 0.072); miniArt.rotation.x = -0.14;
    const eHit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 2.6), new THREE.MeshBasicMaterial({ visible: false })); eHit.position.y = 1.4; eHit.userData.interactId = 'easel';
    easel.add(backLeg, tray, miniBoard, miniArt, eHit);
    this.circleColliders.push({ x: 4.8, z: -27, r: 0.95 }); this.louvreInteriorGroup.add(easel);
    this.interactables.push({ id: 'easel', titleAr: 'مرسم اللوفر التفاعلي', badgeAr: '🎨 اضغط لرسم لوحة وتعليقها على جدار متحف اللوفر', mesh: eHit, worldPos: new THREE.Vector3(4.8, 1.5, -27), radius: 7.8 });
  }

  updateCustomLouvreWallPainting(sourceCanvas) {
    const ctx = this.customPaintingCanvas.getContext('2d');
    ctx.drawImage(sourceCanvas, 0, 0, this.customPaintingCanvas.width, this.customPaintingCanvas.height);
    this.customPaintingTex.needsUpdate = true;
  }

  buildRoyalFamilyVaultAndManifesto() {
    const vaultGrp = new THREE.Group(); vaultGrp.position.set(-4.6, 0, -75);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.05, 1.42), this.mats.marble); ped.position.y = 0.525;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 1.48), this.mats.velvetRed); cloth.position.y = 1.06;
    const boxBody = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.62, 0.86), this.mats.woodDark); boxBody.position.y = 1.42;
    const boxRim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.1, 0.92), this.mats.goldGlow); boxRim.position.y = 1.72;
    const boxLid = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 1.26, 12, 1, false, 0, Math.PI), this.mats.gold); boxLid.rotation.z = Math.PI / 2; boxLid.position.y = 1.74;
    const envOrbit = new THREE.Group(); envOrbit.position.y = 2.48; envOrbit.userData.dynamic = true;
    for (let i = 0; i < 4; i++) { const env = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.04), this.mats.goldGlow); const a = (i / 4) * Math.PI * 2; env.position.set(Math.cos(a) * 0.64, Math.sin(i * 1.4) * 0.12, Math.sin(a) * 0.64); env.rotation.y = -a; env.userData.dynamic = true; envOrbit.add(env); }
    this.floatingProps.push({ mesh: envOrbit, baseY: 2.48, speed: 1.5 });
    const vHit = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.2, 2.5), new THREE.MeshBasicMaterial({ visible: false })); vHit.position.y = 1.6; vHit.userData.interactId = 'vault';
    vaultGrp.add(ped, cloth, boxBody, boxRim, boxLid, envOrbit, vHit);
    this.circleColliders.push({ x: -4.6, z: -75, r: 1.3 }); this.louvreInteriorGroup.add(vaultGrp);
    this.interactables.push({ id: 'vault', titleAr: 'صندوق رسائل العائلة ليمنى', badgeAr: '💌 اضغط لفتح صندوق رسائل العائلة السحابي', mesh: vHit, worldPos: new THREE.Vector3(-4.6, 1.6, -75), radius: 7.8 });

    const manGrp = new THREE.Group(); manGrp.position.set(4.6, 0, -75);
    const mPed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 1.12), this.mats.marble); mPed.position.y = 0.25;
    const stele = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.62, 0.28), this.mats.marble); stele.position.y = 1.8;
    const steleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.75, 0.2), this.mats.goldGlow); steleFrame.position.y = 1.8;
    const manTex = createParchmentTexture('الرسالة الأهم ★', 'ثانوية عامة البداية');
    const manFace = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.28), new THREE.MeshBasicMaterial({ map: manTex })); manFace.position.set(0, 1.8, 0.155);
    const manFaceBack = manFace.clone(); manFaceBack.position.z = -0.155; manFaceBack.rotation.y = Math.PI;
    const mHit = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.4, 2.3), new THREE.MeshBasicMaterial({ visible: false })); mHit.position.y = 1.7; mHit.userData.interactId = 'manifesto';
    manGrp.add(mPed, steleFrame, stele, manFace, manFaceBack, mHit);
    this.circleColliders.push({ x: 4.6, z: -75, r: 1.3 }); this.louvreInteriorGroup.add(manGrp);
    this.interactables.push({ id: 'manifesto', titleAr: 'الرسالة الأهم في ختام الرحلة', badgeAr: '★ اضغط لقراءة الرسالة الأهم وكبسولة الطمأنينة', mesh: mHit, worldPos: new THREE.Vector3(4.6, 1.7, -75), radius: 7.8 });
  }

  createExtrudedDigit1() {
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0); s.lineTo(0.24, 0); s.lineTo(0.24, 0.13); s.lineTo(0.09, 0.13); s.lineTo(0.09, 0.92); s.lineTo(-0.07, 0.92);
    s.lineTo(-0.26, 0.71); s.lineTo(-0.17, 0.61); s.lineTo(-0.06, 0.73); s.lineTo(-0.06, 0.13); s.lineTo(-0.22, 0.13); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.02, bevelSegments: 3 });
    geo.translate(0, 0, -0.055); return geo;
  }

  createExtrudedDigit9() {
    const s = new THREE.Shape();
    s.moveTo(-0.18, 0.02); s.quadraticCurveTo(0.18, 0.0, 0.28, 0.28); s.quadraticCurveTo(0.34, 0.56, 0.25, 0.76);
    s.quadraticCurveTo(0.14, 0.95, -0.04, 0.94); s.quadraticCurveTo(-0.28, 0.93, -0.31, 0.66); s.quadraticCurveTo(-0.33, 0.4, -0.06, 0.37);
    s.quadraticCurveTo(0.08, 0.36, 0.15, 0.44); s.quadraticCurveTo(0.13, 0.18, -0.14, 0.15); s.lineTo(-0.22, 0.15); s.closePath();
    const hole = new THREE.Path(); hole.absellipse(-0.02, 0.65, 0.125, 0.145, 0, Math.PI * 2, true, 0); s.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.02, bevelSegments: 3 });
    geo.translate(0, 0, -0.055); return geo;
  }

  createCandleFlame(x, y, z) {
    const holder = new THREE.Group(); holder.position.set(x, y, z);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.11, 8), this.mats.woodDark); wick.position.y = 0.04; holder.add(wick);
    const fGrp = new THREE.Group(); fGrp.position.y = 0.14;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 12), new THREE.MeshBasicMaterial({ color: 0xffa834, transparent: true, opacity: 0.94 })); outer.position.y = 0.06;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.16, 10), new THREE.MeshBasicMaterial({ color: 0xfff8dc })); inner.position.y = 0.03;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffc858, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(1.2, 1.2, 1); glow.position.y = 0.08; fGrp.add(outer, inner, glow); holder.add(fGrp);
    const smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xcfc7be, transparent: true, opacity: 0, depthWrite: false }));
    smoke.scale.set(0.45, 0.45, 1); smoke.position.y = 0.16; holder.add(smoke);
    this.cakeFlames.push({ group: fGrp, glow, phase: x * 4 + 1.2 }); this.smokePuffs.push({ sprite: smoke, baseY: 0.16 });
    return holder;
  }

  buildGrandRotundaAndRealisticCake() {
    const rotunda = new THREE.Group(); rotunda.position.set(0, 0, -93);
    this.circleColliders.push({ x: 0, z: -93, r: 3.3 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(12.6, 44), this.mats.marble); floor.rotation.x = -Math.PI / 2; floor.position.y = 0;
    const goldInlay = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.48, 44), this.mats.goldOverlay); goldInlay.rotation.x = -Math.PI / 2; goldInlay.position.y = 0.05;
    const rotWall = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, 10.6, 32, 1, true, Math.PI * 0.18, Math.PI * 1.64), new THREE.MeshStandardMaterial({ map: this.wallPanelTex, roughness: 0.65, side: THREE.BackSide })); rotWall.position.y = 5.3;
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xf4cf7c, metalness: 0.78, roughness: 0.22, wireframe: true, transparent: true, opacity: 0.48 });
    this.rotundaDomeMat = domeMat;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(12.6, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48), domeMat); dome.position.y = 9.6;
    rotunda.add(floor, goldInlay, rotWall, dome);

    const rotCols = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; if (Math.cos(a) <= 0.72) rotCols.push(a); }
    const rotColInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.36, 0.42, 9.6, 10), this.mats.marble, rotCols.length);
    const rDummy = new THREE.Object3D();
    rotCols.forEach((a, idx) => { rDummy.position.set(Math.sin(a) * 10.8, 4.8, Math.cos(a) * 10.8); rDummy.updateMatrix(); rotColInst.setMatrixAt(idx, rDummy.matrix); });
    rotunda.add(rotColInst);

    const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.24, 30), this.mats.marble); dais1.position.y = 0.12;
    const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.85, 30), this.mats.marble); dais2.position.y = 0.65;
    const daisRim = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.045, 8, 36), this.mats.goldGlow); daisRim.rotation.x = Math.PI / 2; daisRim.position.y = 1.07;
    rotunda.add(dais1, dais2, daisRim);

    const cake = new THREE.Group(); cake.position.y = 2.48; cake.scale.setScalar(1.06); cake.userData.dynamic = true;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 0.16, 20), this.mats.gold); foot.position.y = -1.28;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.48, 16), this.mats.marble); stem.position.y = -0.98;
    const platter = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.72, 0.12, 28), this.mats.marble); platter.position.y = -0.7;
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.5, 0.88, 28), this.mats.cakeCream); tier1.position.y = -0.2;
    const tier1Glaze = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.07, 28), this.mats.cakeGanache); tier1Glaze.position.y = 0.23;
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.98, 0.74, 24), this.mats.cakeCream); tier2.position.y = 0.63;
    const tier2Glaze = new THREE.Mesh(new THREE.CylinderGeometry(0.975, 0.975, 0.06, 24), this.mats.cakeGanache); tier2Glaze.position.y = 1.0;
    cake.add(foot, stem, platter, tier1, tier1Glaze, tier2, tier2Glaze);

    const dripInst = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.055, 0.26, 4, 6), this.mats.cakeGanache, 16);
    const pearlInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 6, 6), this.mats.cakeFrosting, 16);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, len = 0.72 + ((i * 7) % 5) * 0.2;
      rDummy.rotation.set(0, 0, 0);
      rDummy.scale.set(1, len, 1); rDummy.position.set(Math.cos(a) * 1.485, 0.15 - len * 0.13, Math.sin(a) * 1.485); rDummy.updateMatrix(); dripInst.setMatrixAt(i, rDummy.matrix);
      rDummy.scale.set(1.15, 0.78, 1.15); rDummy.position.set(Math.cos(a) * 1.54, -0.59, Math.sin(a) * 1.54); rDummy.updateMatrix(); pearlInst.setMatrixAt(i, rDummy.matrix);
    }
    cake.add(dripInst, pearlInst);
    const berryGeo = new THREE.SphereGeometry(0.125, 8, 6), macGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.11, 10);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      if (i % 2 === 0) { const fruit = new THREE.Mesh(berryGeo, this.mats.strawberry); fruit.scale.set(1, 1.25, 1); fruit.position.set(Math.cos(a) * 1.24, 0.36, Math.sin(a) * 1.24); cake.add(fruit); }
      else { const mac = new THREE.Mesh(macGeo, i % 4 === 1 ? this.mats.macaronRose : this.mats.macaronGold); mac.position.set(Math.cos(a) * 1.24, 0.34, Math.sin(a) * 1.24); cake.add(mac); }
    }

    const c1 = new THREE.Group(); c1.position.set(-0.34, 1.12, 0.02);
    const d1 = new THREE.Mesh(this.createExtrudedDigit1(), this.mats.candleNumber);
    const d1Trim = new THREE.Mesh(this.createExtrudedDigit1(), this.mats.gold); d1Trim.scale.set(1.06, 1.04, 0.72); d1Trim.position.z = -0.02;
    c1.add(d1, d1Trim, this.createCandleFlame(0.02, 0.94, 0));

    const c9 = new THREE.Group(); c9.position.set(0.34, 1.12, 0.02);
    const d9 = new THREE.Mesh(this.createExtrudedDigit9(), this.mats.candleNumber);
    const d9Trim = new THREE.Mesh(this.createExtrudedDigit9(), this.mats.gold); d9Trim.scale.set(1.06, 1.04, 0.72); d9Trim.position.z = -0.02;
    c9.add(d9, d9Trim, this.createCandleFlame(-0.02, 0.95, 0));
    cake.add(c1, c9); cake.traverse((c) => { c.userData.dynamic = true; });
    this.cakeGroup = cake; rotunda.add(cake);

    const fCount = this.isMobile ? 160 : 280, fPos = new Float32Array(fCount * 3), fCol = new Float32Array(fCount * 3);
    this.fireworkVels = [];
    const fPal = [new THREE.Color(0xffe89e), new THREE.Color(0xf2b94c), new THREE.Color(0xffffff), new THREE.Color(0xe07b58), new THREE.Color(0x98c494)];
    for (let i = 0; i < fCount; i++) {
      const c = fPal[i % fPal.length]; fCol[i * 3] = c.r; fCol[i * 3 + 1] = c.g; fCol[i * 3 + 2] = c.b;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), spd = 2.8 + Math.random() * 5.8;
      this.fireworkVels.push({ x: Math.sin(ph) * Math.cos(th) * spd, y: Math.abs(Math.cos(ph)) * spd + 2.2, z: Math.sin(ph) * Math.sin(th) * spd });
    }
    const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3)); fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
    this.fireworksPoints = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: 0.45, map: this.glowTex, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.fireworksPoints.position.set(0, 3.8, -93); this.fireworksPoints.userData.dynamic = true; this.louvreInteriorGroup.add(this.fireworksPoints);

    const cakeHit = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 4.6, 12), new THREE.MeshBasicMaterial({ visible: false }));
    cakeHit.position.y = 2.3; cakeHit.userData.interactId = 'cake'; rotunda.add(cakeHit);
    this.interactables.push({ id: 'cake', titleAr: 'تورتة العام التاسع عشر', badgeAr: '🎂 اضغط على التورتة للاحتفال وإطفاء شمعتي 1 و 9', mesh: cakeHit, worldPos: new THREE.Vector3(0, 2.2, -93), radius: 12.5 });

    // ---- ROYAL WISDOM PARCHMENT SCROLL STANDING RIGHT BESIDE THE 3D BIRTHDAY CAKE! ----
    // Displays exact quote: «ثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف»
    const scrollGrp = new THREE.Group();
    scrollGrp.position.set(3.55, 0, 2.6); // World (3.55, 0, -90.4) right beside the cake facing entering visitors!
    scrollGrp.rotation.y = -0.52;
    const sPed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 0.72), this.mats.marble); sPed.position.y = 0.475;
    const sRim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.78), this.mats.goldGlow); sRim.position.y = 0.96;
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.92, 0.12), this.mats.goldGlow); sFrame.position.y = 2.02;
    const scrollTex = createCakeScrollTexture();
    const sFace = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.78), new THREE.MeshBasicMaterial({ map: scrollTex }));
    sFace.position.set(0, 2.02, 0.07);
    const sBack = sFace.clone(); sBack.position.z = -0.07; sBack.rotation.y = Math.PI;
    const sGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffe49e, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
    sGlow.scale.set(2.4, 2.6, 1); sGlow.position.set(0, 2.05, 0.12);
    const sHit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
    sHit.position.y = 1.5; sHit.userData.interactId = 'cake-scroll';
    scrollGrp.add(sPed, sRim, sFrame, sFace, sBack, sGlow, sHit);
    rotunda.add(scrollGrp);
    this.circleColliders.push({ x: 3.55, z: -90.4, r: 0.95 });
    this.interactables.push({
      id: 'cake-scroll',
      titleAr: 'ورقة الحكمة بجانب التورتة',
      badgeAr: '📜 اضغط لقراءة ورقة الحكمة بجانب التورتة',
      mesh: sHit,
      worldPos: new THREE.Vector3(3.55, 1.6, -90.4),
      radius: 8.5,
    });

    // ---- 🫙 COMFORT JAR («برطمان الطمأنينة لتالتة ثانوي») STANDING MIRROR-BALANCED BESIDE THE 3D CAKE! ----
    const jarGrp = new THREE.Group();
    jarGrp.position.set(-3.55, 0, 2.6); // World (-3.55, 0, -90.4)
    jarGrp.rotation.y = 0.52;
    const jPed = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.05, 16), this.mats.marble); jPed.position.y = 0.525;
    const jRim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 16), this.mats.goldGlow); jRim.position.y = 1.08;
    const jGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.84, 18), this.mats.glassLantern); jGlass.position.y = 1.54;
    const jNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 16), this.mats.glassLantern); jNeck.position.y = 2.02;
    const jCork = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.16, 16), this.mats.gold); jCork.position.y = 2.16;
    const noteCols = [0xffe49e, 0xffa6c1, 0x8ce2ff, 0x9cf0ba, 0xd8a8ff];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 6), new THREE.MeshStandardMaterial({ color: noteCols[i % noteCols.length], emissive: noteCols[i % noteCols.length], emissiveIntensity: 0.35, roughness: 0.5 }));
      roll.position.set(Math.cos(a) * 0.16, 1.28 + (i % 3) * 0.18, Math.sin(a) * 0.16);
      roll.rotation.set(0.35 * Math.sin(i), a, 0.42 * Math.cos(i));
      jarGrp.add(roll);
    }
    const jLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), new THREE.MeshBasicMaterial({ map: createComfortJarLabelTexture() }));
    jLabel.position.set(0, 1.56, 0.41);
    const jGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffd89e, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }));
    jGlow.scale.set(1.8, 1.8, 1); jGlow.position.set(0, 1.6, 0);
    const jHit = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.6, 10), new THREE.MeshBasicMaterial({ visible: false }));
    jHit.position.y = 1.3; jHit.userData.interactId = 'comfort-jar';
    jarGrp.add(jPed, jRim, jGlass, jNeck, jCork, jLabel, jGlow, jHit);
    rotunda.add(jarGrp);
    this.circleColliders.push({ x: -3.55, z: -90.4, r: 0.95 });
    this.interactables.push({
      id: 'comfort-jar',
      titleAr: 'برطمان الطمأنينة لتالتة ثانوي',
      badgeAr: '🫙 اضغط لفتح «برطمان الطمأنينة» وسحب رسالة مطمئنة ليمنى',
      mesh: jHit,
      worldPos: new THREE.Vector3(-3.55, 1.5, -90.4),
      radius: 8.5,
    });

    this.louvreInteriorGroup.add(rotunda);
  }

  /* ==================== RIGGED MOCAP HUMANS & CUSTOM ANAS HABIB 3D GUIDE ==================== */
  loadOptimizedMocapHumanVisitorsAndAnasGuide() {
    Promise.all([
      this.assets.loadGLB(ASSET_MANIFEST.models.characters.humanAvatar, 'تحميل الشخصيات الواقعية 3D'),
      this.assets.loadGLB(ASSET_MANIFEST.models.characters.humanWalkAnim),
      this.assets.loadGLB(ASSET_MANIFEST.models.characters.humanIdleAnim),
    ]).then(([avatarGltf, walkGltf, idleGltf]) => {
      if (!avatarGltf) return;
      const walkClip = walkGltf?.animations?.[0];
      const idleClip = idleGltf?.animations?.[0];
      if (walkClip) {
        walkClip.tracks.forEach((tr) => {
          if (tr.name === 'Hips.position') {
            const vals = tr.values, x0 = vals[0], z0 = vals[2];
            for (let i = 0; i < vals.length; i += 3) { vals[i] = x0; vals[i + 2] = z0; }
          }
        });
      }

      const shadowMat = new THREE.MeshBasicMaterial({ map: this.contactShadowTex, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const shadowGeo = new THREE.PlaneGeometry(1.1, 1.1);

      const anas = SkeletonUtils.clone(avatarGltf.scene);
      const jerseyTex = createAnasJerseyTexture();
      let headBone = null;

      anas.traverse((o) => {
        if (o.isBone && o.name === 'Head') headBone = o;
        if (o.isMesh) {
          o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false;
          if (o.name === 'Mesh' || o.material?.name === 'Wolf3D_Headwear') o.visible = false;
          if (o.name === 'Wolf3D_Beard') o.visible = false;
          if (o.material?.name === 'Wolf3D_Skin') { o.material = o.material.clone(); o.material.color.setHex(0xf2d4bd); }
          if (o.material?.name === 'Wolf3D_Outfit_Top') {
            o.material = o.material.clone(); o.material.map = jerseyTex; o.material.color.setHex(0xffffff); o.material.roughness = 0.65; o.material.needsUpdate = true;
          }
          if (o.material?.name === 'Wolf3D_Outfit_Bottom') { o.material = o.material.clone(); o.material.color.setHex(0x1a1d24); }
          if (o.material?.name === 'Wolf3D_Outfit_Footwear') { o.material = o.material.clone(); o.material.color.setHex(0xf4f5f7); }
        }
      });

      if (headBone) {
        const curlGrp = new THREE.Group();
        const curlMat = new THREE.MeshStandardMaterial({ color: 0x1b130e, roughness: 0.92, metalness: 0.04 });
        const curlGeo = new THREE.IcosahedronGeometry(0.036, 1);
        const curlCoords = [
          [0, 0.21, 0.02, 1.25], [-0.05, 0.20, 0.03, 1.15], [0.05, 0.20, 0.03, 1.15],
          [-0.08, 0.17, 0.01, 1.1], [0.08, 0.17, 0.01, 1.1], [0, 0.21, -0.04, 1.2],
          [-0.06, 0.19, -0.05, 1.15], [0.06, 0.19, -0.05, 1.15], [-0.09, 0.15, -0.04, 1.05],
          [0.09, 0.15, -0.04, 1.05], [0, 0.17, -0.09, 1.15], [-0.05, 0.15, -0.09, 1.05],
          [0.05, 0.15, -0.09, 1.05], [-0.09, 0.11, -0.06, 0.95], [0.09, 0.11, -0.06, 0.95],
          [0, 0.12, -0.10, 1.0], [-0.06, 0.11, -0.09, 0.92], [0.06, 0.11, -0.09, 0.92],
          [-0.055, 0.175, 0.082, 1.0], [-0.015, 0.185, 0.092, 1.05], [0.025, 0.182, 0.090, 1.02],
          [0.062, 0.172, 0.078, 0.98], [-0.035, 0.152, 0.098, 0.85], [0.015, 0.154, 0.102, 0.82],
          [0.048, 0.148, 0.094, 0.8], [-0.082, 0.145, 0.055, 0.92], [0.082, 0.145, 0.055, 0.92],
          [-0.094, 0.12, 0.015, 0.85], [0.094, 0.12, 0.015, 0.85], [-0.02, 0.22, 0.06, 1.05],
          [0.03, 0.22, 0.05, 1.05], [-0.07, 0.20, 0.06, 0.95], [0.07, 0.20, 0.06, 0.95], [0, 0.23, -0.01, 1.1],
        ];
        curlCoords.forEach(([x, y, z, s], idx) => {
          const m = new THREE.Mesh(curlGeo, curlMat); m.position.set(x, y, z); m.scale.set(s, s * 0.92, s); m.rotation.set(idx * 0.7, idx * 1.1, idx * 0.4); curlGrp.add(m);
        });
        const chinArc = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.006, 6, 14, Math.PI * 0.82), curlMat);
        chinArc.rotation.set(Math.PI * 0.56, 0, Math.PI * 0.09); chinArc.position.set(0, -0.026, 0.052);
        curlGrp.add(chinArc); headBone.add(curlGrp);
      }

      this.anasBadge = new THREE.Sprite(new THREE.SpriteMaterial({ map: createGuideBadgeTexture('أنس حبيب', 'المرشد السياحي الخاص ليوسف', '#76d0ff'), transparent: true, depthWrite: false }));
      this.anasBadge.scale.set(1.5, 0.42, 1); this.anasBadge.position.set(0, 2.26, 0);
      this.anasShadowDisc = new THREE.Mesh(shadowGeo, shadowMat); this.anasShadowDisc.rotation.x = -Math.PI / 2; this.anasShadowDisc.position.y = 0.045;
      anas.scale.setScalar(1.04); this.anasGroup.add(anas, this.anasBadge, this.anasShadowDisc);

      this.anasMixer = new THREE.AnimationMixer(anas);
      if (walkClip) { this.anasWalkAction = this.anasMixer.clipAction(walkClip); this.anasWalkAction.setEffectiveTimeScale(1.12); }
      if (idleClip) { this.anasIdleAction = this.anasMixer.clipAction(idleClip); this.anasIdleAction.play(); }
      this.anasLoaded = true;

      const outfits = [
        { top: 0x163875, bot: 0x0f1a33, hat: true, beard: false },
        { top: 0x5c202a, bot: 0x1d1f26, hat: false, beard: false },
        { top: 0x9c7b56, bot: 0x24201c, hat: false, beard: true },
        { top: 0x2e4238, bot: 0x212328, hat: true, beard: true },
        { top: 0xd8cfc2, bot: 0x2a3140, hat: false, beard: false },
        { top: 0x222c3d, bot: 0x181a20, hat: false, beard: false },
      ];
      const allSpecs = [
        { x: -24.8, z0: 169, z1: 169, rotY: Math.PI * 0.5, walking: false, scale: 1.02 },
        { x: -4.8, z0: 368, z1: 272, speed: 1.32, walking: true, scale: 0.99 },
        { x: 4.8, z0: 255, z1: 155, speed: 1.24, walking: true, scale: 0.98 },
        { x: -5.0, z0: 110, z1: 22, speed: 1.2, walking: true, scale: 0.97 },
        { x: -6.1, z0: -19.5, z1: -19.5, rotY: -Math.PI * 0.48, walking: false, scale: 0.97 },
        { x: 6.1, z0: -61.5, z1: -61.5, rotY: Math.PI * 0.5, walking: false, scale: 0.96 },
      ];
      const specs = this.isMobile ? [allSpecs[0], allSpecs[1], allSpecs[3], allSpecs[4]] : allSpecs;

      specs.forEach((sp, idx) => {
        const clone = SkeletonUtils.clone(avatarGltf.scene);
        const style = outfits[idx % outfits.length];
        clone.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false;
            if (o.name === 'Wolf3D_Beard') o.visible = style.beard;
            if (o.name === 'Mesh' || o.material?.name === 'Wolf3D_Headwear') o.visible = style.hat;
            if (o.material?.name === 'Wolf3D_Outfit_Top') { o.material = o.material.clone(); o.material.color.setHex(style.top); }
            else if (o.material?.name === 'Wolf3D_Outfit_Bottom') { o.material = o.material.clone(); o.material.color.setHex(style.bot); }
          }
        });
        const disc = new THREE.Mesh(shadowGeo, shadowMat); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.045;
        clone.add(disc); clone.scale.setScalar(sp.scale); clone.position.set(sp.x, 0, sp.z0);
        if (!sp.walking && sp.rotY !== undefined) clone.rotation.y = sp.rotY;

        const mixer = new THREE.AnimationMixer(clone);
        const clip = sp.walking ? walkClip : idleClip;
        if (clip) { const action = mixer.clipAction(clip); action.time = (idx * 0.47) % clip.duration; action.setEffectiveTimeScale(sp.walking ? sp.speed * 0.85 : 0.9); action.play(); }
        this.scene.add(clone);
        this.humanVisitors.push({ root: clone, mixer, ...sp, progress: (idx * 0.31) % 1, dir: 1 });
      });
    });
  }

  /* ==================== WEATHER PARTICLES & PAW PRINTS ==================== */
  buildWeatherParticles() {
    const count = this.isMobile ? 28 : 56;
    this.leafInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ color: 0xe4be6c, side: THREE.DoubleSide, transparent: true, opacity: 0.65 }), count);
    this.leafInst.visible = this.qualityMode !== 'eco';
    this.leafDummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) this.fallingLeaves.push({ x: (Math.random() - 0.5) * 34, y: 1 + Math.random() * 14, z: (Math.random() - 0.5) * 60, spd: 0.38 + Math.random() * 0.55, ph: Math.random() * Math.PI * 2 });
    this.scene.add(this.leafInst);

    const rCount = this.isMobile ? 220 : 420;
    const rPos = new Float32Array(rCount * 6);
    for (let i = 0; i < rCount; i++) {
      const rx = (Math.random() - 0.5) * 44, ry = Math.random() * 22, rz = (Math.random() - 0.5) * 44;
      rPos[i * 6] = rx; rPos[i * 6 + 1] = ry; rPos[i * 6 + 2] = rz;
      rPos[i * 6 + 3] = rx; rPos[i * 6 + 4] = ry - 0.55; rPos[i * 6 + 5] = rz;
    }
    const rGeo = new THREE.BufferGeometry(); rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    this.rainPositions = rPos;
    this.rainDrops = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: 0xbcdcf5, transparent: true, opacity: 0.45 }));
    this.rainDrops.visible = false; this.scene.add(this.rainDrops);
  }

  buildPawPrintPool() {
    const geo = new THREE.PlaneGeometry(0.32, 0.32);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.pawTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.rotation.x = -Math.PI / 2; m.visible = false; this.scene.add(m); this.pawPrints.push({ mesh: m, life: 0 });
    }
  }

  spawnPawPrint(pos, yaw) {
    if (this.activeGuideType !== 'bobs' || this.drivingBmw) return;
    const slot = this.pawPrints[this.pawIdx]; this.pawIdx = (this.pawIdx + 1) % this.pawPrints.length;
    const side = (this.pawIdx % 2 === 0 ? 1 : -1) * 0.13;
    slot.mesh.position.set(pos.x + Math.cos(yaw) * side, 0.058, pos.z - Math.sin(yaw) * side);
    slot.mesh.rotation.set(-Math.PI / 2, 0, yaw); slot.life = 1.0; slot.mesh.visible = true;
  }

  /* ==================== 40-BONE GOLDEN PERSIAN CAT «القطة بوبس» (SUBTLE REFINED GROUNDING) ==================== */
  loadAnatomicallyFixedBobsPersianCat() {
    this.guideRoot.position.copy(this.guidePos);
    this.guideRoot.add(this.bobsGroup, this.anasGroup);
    this.scene.add(this.guideRoot);

    // Subtle ultra-refined translucent aura (no thick cartoon white ring!)
    const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.53, 32), new THREE.MeshBasicMaterial({ color: 0xe6c16a, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    beaconRing.rotation.x = -Math.PI / 2; beaconRing.position.y = 0.054;
    this.guideBeaconRing = beaconRing; this.guideRoot.add(beaconRing);

    const gHit = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.0, 10), new THREE.MeshBasicMaterial({ visible: false }));
    gHit.position.y = 1.0; gHit.userData.interactId = 'guide'; this.guideRoot.add(gHit); this.guideHitMesh = gHit;

    // Soft realistic contact shadow right under Bobs' paws
    this.bobsShadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 20), new THREE.MeshBasicMaterial({ color: 0x050302, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    this.bobsShadowDisc.rotation.x = -Math.PI / 2; this.bobsShadowDisc.position.y = 0.045;
    this.bobsBadge = new THREE.Sprite(new THREE.SpriteMaterial({ map: createGuideBadgeTexture('القطة بوبس', 'مرشدة جولة باريس واللوفر', '#f2cf78'), transparent: true, depthWrite: false }));
    this.bobsBadge.scale.set(1.25, 0.36, 1); this.bobsBadge.position.set(0, 1.22, 0);
    this.bobsGroup.add(this.bobsShadowDisc, this.bobsBadge);

    this.catYarn = new THREE.Group();
    this.catYarn.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe8b954, roughness: 0.72 })));
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.016, 8, 18), this.mats.goldGlow); b.rotation.set(i * 0.8, i * 1.1, i * 0.5); this.catYarn.add(b); }
    this.catYarn.position.set(0.28, 0.13, 0.62); this.catYarn.visible = false; this.bobsGroup.add(this.catYarn);

    const coatTex = this.texLoader.load(ASSET_MANIFEST.models.characters.bobsCoat); coatTex.colorSpace = THREE.SRGBColorSpace; coatTex.flipY = false;

    this.assets.loadGLB(ASSET_MANIFEST.models.characters.bobsCat, 'تحميل القطة بوبس 3D').then((gltf) => {
      if (!gltf) return;
      const model = gltf.scene;

      // Apply the single bind/standing frame ONCE before measuring bounds & capturing bone world axes,
      // and NEVER run catMixer.update(dt) every frame so bones NEVER fight procedural animations!
      if (gltf.animations?.length) {
        const initMixer = new THREE.AnimationMixer(model);
        const act = initMixer.clipAction(gltf.animations[0]);
        act.play();
        initMixer.update(0.0416);
        initMixer.stopAllAction();
      }
      model.traverse((obj) => {
        if (obj.isMesh && Array.isArray(obj.morphTargetInfluences)) {
          for (let i = 0; i < obj.morphTargetInfluences.length; i++) obj.morphTargetInfluences[i] = 0;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.scale.setScalar(0.86 / Math.max(0.01, size.y));
      const box2 = new THREE.Box3().setFromObject(model);
      const c2 = box2.getCenter(new THREE.Vector3());
      model.position.set(-c2.x, -box2.min.y, -c2.z);
      this.bobsGroup.add(model);
      model.updateMatrixWorld(true);

      const invWorldQ = new THREE.Quaternion(), worldQ = new THREE.Quaternion();
      model.traverse((obj) => {
        if (obj.isBone) {
          obj.getWorldQuaternion(worldQ); invWorldQ.copy(worldQ).invert();
          this.catBoneInfo[obj.name] = {
            bone: obj,
            restQuat: obj.quaternion.clone(),
            restPos: obj.position.clone(),
            axisRight: new THREE.Vector3(1, 0, 0).applyQuaternion(invWorldQ).normalize(),
            axisUp: new THREE.Vector3(0, 1, 0).applyQuaternion(invWorldQ).normalize(),
            axisFwd: new THREE.Vector3(0, 0, 1).applyQuaternion(invWorldQ).normalize(),
          };
        }
        if (obj.isMesh) {
          obj.frustumCulled = false;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            const isEye = m.name === 'material';
            if (isEye) {
              // KEEP authentic embedded cat eye texture (NEVER overwrite eyes with fur coat texture!)
              m.side = THREE.FrontSide;
              m.depthWrite = true;
              m.roughness = 0.06;
              m.metalness = 0.06;
              m.emissive = new THREE.Color(0x18140c);
              m.emissiveIntensity = 0.14;
            } else {
              m.map = coatTex;
              m.roughness = 0.78;
              m.metalness = 0.02;
              m.emissive = new THREE.Color(0x3a2410);
              m.emissiveIntensity = 0.12;
            }
            m.needsUpdate = true;
          });
        }
      });

      const jawInfo = this.catBoneInfo.Wolf_Head_JawSHJnt_12;
      if (jawInfo) {
        this.catTongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.032, 6, 8), new THREE.MeshStandardMaterial({ color: 0xf07a8a, roughness: 0.3 }));
        this.catTongue.position.set(0, 0.044, 0.046); this.catTongue.rotation.x = Math.PI * 0.44; this.catTongue.scale.setScalar(0.001); jawInfo.bone.add(this.catTongue);
      }
      const neckInfo = this.catBoneInfo.Wolf_Neck_01SHJnt_16;
      if (neckInfo) { const bell = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), this.mats.goldGlow); bell.position.set(0, 0.036, 0.09); neckInfo.bone.add(bell); }
      this.catLoaded = true;
    });
  }

  applyWorldBoneRot(name, pitchRad = 0, yawRad = 0, rollRad = 0) {
    const info = this.catBoneInfo[name]; if (!info) return;
    if (pitchRad) { this._qDelta.setFromAxisAngle(info.axisRight, pitchRad); info.bone.quaternion.multiply(this._qDelta); }
    if (yawRad) { this._qDelta.setFromAxisAngle(info.axisUp, yawRad); info.bone.quaternion.multiply(this._qDelta); }
    if (rollRad) { this._qDelta.setFromAxisAngle(info.axisFwd, rollRad); info.bone.quaternion.multiply(this._qDelta); }
  }

  resolveCollisions(pos) {
    const playerR = 0.55;
    const inHouseFootprint = pos.x < -7.2 && pos.x >= -40.5 && pos.z >= 291.6 && pos.z <= 308.4;
    if (inHouseFootprint) {
      pos.x = Math.max(-40.2, Math.min(-7.2, pos.x));
      pos.z = Math.max(291.8, Math.min(308.2, pos.z));
      if (pos.x < -36.5 && pos.z <= 306.5 && pos.z >= 293.0) {
        const stairT = Math.max(0, Math.min(1, (306.0 - pos.z) / 11.5));
        this.playerFloorY = stairT * 4.65; this.inHouseUpperFloor = stairT > 0.72;
      } else if (this.inHouseUpperFloor) {
        pos.x = Math.max(-40.2, Math.min(-21.8, pos.x)); this.playerFloorY = 4.65;
      } else this.playerFloorY = 0;
      pos.y = this.playerFloorY + 1.68; return;
    }

    this.inHouseUpperFloor = false; this.playerFloorY = 0; pos.y = 1.68;
    const inRotunda = pos.z < -81, inLouvre = pos.z < -6 && !inRotunda, inPlaza = pos.z >= -6 && pos.z <= 32;
    const allowWestHouseDoor = pos.z >= 296.5 && pos.z <= 303.5;
    // Open up the FULL Parisian Champs-Élysées width (-26.8..+26.8: both asphalt lanes + outer sidewalks up to Haussmann facades!)
    const minX = allowWestHouseDoor ? -40.2 : (inRotunda ? -9.6 : inLouvre ? -6.3 : inPlaza ? -12.6 : -26.8);
    const maxX = inRotunda ? 9.6 : inLouvre ? 6.3 : inPlaza ? 12.6 : 26.8;
    pos.x = Math.max(minX, Math.min(maxX, pos.x));
    pos.z = Math.max(-101, Math.min(428, pos.z));

    const pushOutBox = (minBx, maxBx, minBz, maxBz) => {
      const cx = Math.max(minBx, Math.min(pos.x, maxBx)), cz = Math.max(minBz, Math.min(pos.z, maxBz));
      const dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
      if (d2 < playerR * playerR) {
        if (d2 > 0.00001) { const d = Math.sqrt(d2); pos.x = cx + (dx / d) * playerR; pos.z = cz + (dz / d) * playerR; }
        else {
          const dLeft = Math.abs(pos.x - minBx), dRight = Math.abs(maxBx - pos.x);
          const dBack = Math.abs(pos.z - minBz), dFront = Math.abs(maxBz - pos.z);
          const m = Math.min(dLeft, dRight, dBack, dFront);
          if (m === dLeft) pos.x = minBx - playerR;
          else if (m === dRight) pos.x = maxBx + playerR;
          else if (m === dBack) pos.z = minBz - playerR;
          else pos.z = maxBz + playerR;
        }
      }
    };

    for (const b of this.boxColliders) pushOutBox(b.minX, b.maxX, b.minZ, b.maxZ);
    for (const c of this.circleColliders) {
      const dx = pos.x - c.x, dz = pos.z - c.z, minDist = c.r + playerR, d = Math.hypot(dx, dz);
      if (d < minDist && d > 0.0001) { pos.x = c.x + (dx / d) * minDist; pos.z = c.z + (dz / d) * minDist; }
    }

    // ---- DYNAMIC SOLID COLLIDERS (ZERO CLIP-THROUGH FOR HERO BMW, PARIS EXPRESS TRAIN & TRAFFIC CARS!) ----
    if (!this.drivingBmw && this.bmwLoaded && pos.z > 10) {
      // Exact oriented bounding-box (OBB) collision in Hero BMW local frame
      const dx = pos.x - this.bmwPos.x, dz = pos.z - this.bmwPos.z;
      const cosY = Math.cos(this.bmwYaw), sinY = Math.sin(this.bmwYaw);
      let lx = dx * cosY - dz * sinY;
      let lz = dx * sinY + dz * cosY;
      const hw = 1.18, hl = 2.48;
      const cx = Math.max(-hw, Math.min(lx, hw)), cz = Math.max(-hl, Math.min(lz, hl));
      const ex = lx - cx, ez = lz - cz, d2 = ex * ex + ez * ez;
      if (d2 < playerR * playerR) {
        if (d2 > 0.00001) { const d = Math.sqrt(d2); lx = cx + (ex / d) * playerR; lz = cz + (ez / d) * playerR; }
        else { lx = lx < 0 ? -hw - playerR : hw + playerR; }
        pos.x = this.bmwPos.x + lx * cosY + lz * sinY;
        pos.z = this.bmwPos.z - lx * sinY + lz * cosY;
      }
    }

    if (!this.ridingTrain && this.trainRoot && pos.z > 10) {
      // Solid 3-carriage Paris Express Train collider (trackX = +3.35, full train span +-14.4m)
      pushOutBox(2.05, 4.65, this.trainZ - 14.4, this.trainZ + 14.4);
    }

    if (pos.z > 32 && Math.abs(pos.x) > 7.2) {
      // Solid colliders for all moving metallic traffic cars on both asphalt lanes
      for (let i = 0; i < this.trafficVehicles.length; i++) {
        const v = this.trafficVehicles[i];
        if (Math.abs(pos.z - v.z) > 4.2 || Math.abs(pos.x - v.laneX) > 2.6) continue;
        pushOutBox(v.laneX - 1.12, v.laneX + 1.12, v.z - 2.45, v.z + 2.45);
      }
    }
  }

  /* ==================== CALM, SERENE PAUSE-AND-EXPLAIN GUIDED TOUR ==================== */
  setGuidePhase(phase) {
    this.guidePhase = phase;
    if (phase !== 'idle') { this.stopDroneTour(); if (this.drivingBmw) this.exitBmwDrive(); }
    if (this.callbacks.onGuidePhaseChange) this.callbacks.onGuidePhaseChange(phase, this.currentWaypointIdx, STORY_WAYPOINTS[this.currentWaypointIdx]);
  }

  startGuidedTour() {
    this.cabRideActive = false;
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.inHouseUpperFloor) this.enterParisHouseBalcony(false);
    const wp = STORY_WAYPOINTS[this.currentWaypointIdx];
    const dist = Math.hypot(wp.x - this.playerPos.x, wp.z - this.playerPos.z);
    if (dist < 6.5 && this.guidePhase !== 'explaining') this.enterExplainState(this.currentWaypointIdx, false);
    else this.setGuidePhase('walking');
  }

  advanceGuidedTour() {
    this.cabRideActive = false;
    if (this.drivingBmw) this.exitBmwDrive();
    if (this.inHouseUpperFloor) this.enterParisHouseBalcony(false);
    if (this.currentWaypointIdx < STORY_WAYPOINTS.length - 1) {
      this.currentWaypointIdx++;
      if (this.callbacks.onWaypointChange) this.callbacks.onWaypointChange(this.currentWaypointIdx, STORY_WAYPOINTS[this.currentWaypointIdx]);
      this.setGuidePhase('walking');
    } else this.setGuidePhase('idle');
  }

  pauseGuidedTour() { this.cabRideActive = false; this.setGuidePhase('idle'); }

  enterExplainState(idx, gentleLook = true) {
    const wp = STORY_WAYPOINTS[idx];
    this.setGuidePhase('explaining');
    if (wp) {
      // Gentle, comfortable camera drift ONLY (never jarring snap!)
      if (gentleLook && !this.isLooking) {
        const lx = wp.lookAtX !== undefined ? wp.lookAtX : wp.guideX;
        const lz = wp.lookAtZ !== undefined ? wp.lookAtZ : wp.z - 5;
        this.targetYaw = Math.atan2(-(lx - this.playerPos.x), -(lz - this.playerPos.z));
        this.targetPitch = idx <= 4 ? 0.04 : 0.0;
      }
      if (this.callbacks.onTourStopArrive) this.callbacks.onTourStopArrive(idx, wp);
    }
  }

  startBoulevardCabRide() {
    this.stopDroneTour(); if (this.drivingBmw) this.exitBmwDrive(); this.setGuidePhase('idle');
    this.inHouseUpperFloor = false; this.playerFloorY = 0; this.cabRideActive = true;
    if (this.playerPos.z < 55) this.playerPos.set(0, 1.68, 392);
    this.targetYaw = 0; this.targetPitch = 0.03;
    if (this.callbacks.onCabRideChange) this.callbacks.onCabRideChange(true);
  }
  stopBoulevardCabRide() { if (!this.cabRideActive) return; this.cabRideActive = false; if (this.callbacks.onCabRideChange) this.callbacks.onCabRideChange(false); }
  startDroneTour() { this.stopBoulevardCabRide(); if (this.drivingBmw) this.exitBmwDrive(); this.setGuidePhase('idle'); this.droneActive = true; this.droneTime = 0; if (this.callbacks.onDroneChange) this.callbacks.onDroneChange(true); }
  stopDroneTour() { if (!this.droneActive) return; this.droneActive = false; if (this.callbacks.onDroneChange) this.callbacks.onDroneChange(false); }

  setJoystickInput(forward, strafe) {
    this.moveInput.forward = forward; this.moveInput.strafe = strafe;
    if (!this.drivingBmw && (Math.abs(forward) > 0.12 || Math.abs(strafe) > 0.12)) {
      if (this.guidePhase === 'walking') this.setGuidePhase('idle');
      this.stopDroneTour(); this.stopBoulevardCabRide();
    }
  }

  teleportToWaypoint(idx, triggerExplain = true) {
    this.stopDroneTour(); this.stopBoulevardCabRide(); if (this.drivingBmw) this.exitBmwDrive(); if (this.ridingTrain) this.exitParisTrainRide(false);
    this.inHouseUpperFloor = false; this.playerFloorY = 0;
    const safeIdx = Math.max(0, Math.min(STORY_WAYPOINTS.length - 1, idx));
    const wp = STORY_WAYPOINTS[safeIdx]; if (!wp) return;
    this.currentWaypointIdx = safeIdx;
    const zOffset = safeIdx === 0 ? 5.5 : safeIdx <= 3 ? 6.0 : safeIdx === 4 ? 4.5 : safeIdx === STORY_WAYPOINTS.length - 1 ? 2.6 : 3.2;
    this.playerPos.set(safeIdx === 0 ? -1.2 : wp.x, 1.68, wp.z + zOffset);
    this.resolveCollisions(this.playerPos);
    this.guidePos.set(wp.guideX, 0, wp.guideZ); this.guideRoot.position.copy(this.guidePos);
    const lx = wp.lookAtX !== undefined ? wp.lookAtX : wp.guideX;
    const lz = wp.lookAtZ !== undefined ? wp.lookAtZ : wp.z - 4;
    this.targetYaw = safeIdx === 0 ? 0.06 : Math.atan2(-(lx - this.playerPos.x), -(lz - this.playerPos.z));
    this.playerYaw = this.targetYaw;
    this.targetPitch = safeIdx <= 4 ? 0.015 : 0.0; this.playerPitch = this.targetPitch;
    if (this.callbacks.onWaypointChange) this.callbacks.onWaypointChange(safeIdx, wp);
    if (triggerExplain) this.enterExplainState(safeIdx, false); else this.setGuidePhase('idle');
  }

  triggerCatAction(action) {
    this.catState = action;
    this.catStateTimer = 0;
    this.catManualAction = true;
    this.catStateDur = action === 'groom' ? 6.2 : action === 'play' ? 6.6 : 3.8;
  }
  triggerCakeCelebration(blowOut = true) { this.candlesLit = !blowOut; this.candleWind = 0; if (blowOut) { this.smokeTime = 0; this.launchFireworks(); } else this.smokeTime = -1; }
  setCandleWind(lvl) { this.candleWind = Math.max(0, Math.min(1, Number(lvl) || 0)); }

  launchFireworks() {
    this.fireworksTime = 0;
    const pos = this.fireworksPoints.geometry.attributes.position.array;
    for (let i = 0; i < this.fireworkVels.length; i++) { pos[i * 3] = (Math.random() - 0.5) * 1.4; pos[i * 3 + 1] = (Math.random() - 0.5) * 0.6; pos[i * 3 + 2] = (Math.random() - 0.5) * 1.4; }
    this.fireworksPoints.geometry.attributes.position.needsUpdate = true; this.fireworksPoints.material.opacity = 1;
  }

  captureLouvrePostcard(filterCss = 'none') {
    this.renderFrame();
    const out = document.createElement('canvas'); out.width = 1280; out.height = 760;
    const ctx = out.getContext('2d'); ctx.fillStyle = '#0f0b08'; ctx.fillRect(0, 0, 1280, 760);
    ctx.save(); if (filterCss && filterCss !== 'none') ctx.filter = filterCss;
    ctx.drawImage(this.canvas, 34, 34, 1212, 620); ctx.restore();
    ctx.strokeStyle = '#e8c268'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, 1240, 720);
    ctx.fillStyle = 'rgba(13, 9, 6, 0.92)'; ctx.fillRect(24, 654, 1232, 84);
    ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillStyle = '#fbf0cf'; ctx.font = '700 28px Amiri, Georgia, serif';
    ctx.fillText('جولة باريس ومتحف اللوفر 3D — رحلة يمنى (العام التاسع عشر) ✦ HEY', 640, 695);
    ctx.direction = 'ltr'; ctx.fillStyle = '#d6ab52'; ctx.font = '600 13px Cinzel, Georgia, serif';
    ctx.fillText('PARIS GRAND BOULEVARD & MUSÉE DU LOUVRE  •  ENG / MOHAMED TAREK', 640, 723);
    const a = document.createElement('a'); a.download = `Yomna-Paris-Louvre-3D-${Date.now()}.png`; a.href = out.toDataURL('image/png'); a.click();
  }

  getMiniMapTelemetry() {
    const px = this.drivingBmw ? this.bmwPos.x : this.ridingTrain ? 3.35 : this.playerPos.x;
    const pz = this.drivingBmw ? this.bmwPos.z : this.ridingTrain ? this.trainZ : this.playerPos.z;
    const gx = this.drivingBmw ? this.bmwPos.x : this.ridingTrain ? 3.35 : this.guidePos.x;
    const gz = this.drivingBmw ? this.bmwPos.z : this.ridingTrain ? this.trainZ : this.guidePos.z;
    const yaw = this.drivingBmw ? this.bmwYaw - Math.PI : this.ridingTrain ? (this.trainDir < 0 ? 0 : Math.PI) : this.playerYaw;
    const distToLouvre = Math.max(0, Math.round(pz - 7));
    const deg = (((-yaw * 180) / Math.PI) % 360 + 360) % 360;
    const headingAr = deg < 45 || deg >= 315 ? 'شمال • نحو اللوفر' : deg < 135 ? 'شرق • جاليري باريس' : deg < 225 ? 'جنوب • قوس النصر' : 'غرب • برج إيفل';
    const bmwKmh = Math.round(Math.abs(this.bmwSpeed) * 3.6);
    const bmwGear = Math.abs(this.bmwSpeed) < 0.35 ? 'P' : this.bmwSpeed < 0 ? 'R' : 'D';
    const waterfallDist = Math.min(Math.hypot(px + 10.2, pz - 9.4), Math.hypot(px - 10.2, pz - 9.4));
    return {
      px, pz, yaw, gx, gz, guideType: this.activeGuideType,
      seals: this.hiddenSeals, distToLouvre, headingAr, weather: this.weatherMode,
      guidePhase: this.guidePhase,
      drivingBmw: this.drivingBmw, bmwKmh, bmwGear,
      bmwSteerDeg: Math.round(-this.bmwSteer * 240),
      bmwSportMode: this.bmwSportMode, bmwCameraMode: this.bmwCameraMode,
      ridingTrain: this.ridingTrain, trainKmh: Math.round(Math.abs(this.trainSpeed) * 3.6),
      inHouseUpperFloor: this.inHouseUpperFloor,
      waterfallDist,
      inStoryChoice: this.storyChoiceCam.active,
      inGrandFinale: this.grandFinale.active,
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 900;
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      this.camera.aspect = aspect; this.baseFov = aspect < 0.85 ? 64 : 52;
      this.camera.updateProjectionMatrix(); this.applyQualitySettings();
    }, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      this.keys[e.code] = true;
      if (!this.drivingBmw && ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        if (this.guidePhase === 'walking') this.setGuidePhase('idle');
        this.stopDroneTour(); this.stopBoulevardCabRide();
      }
      if (e.code === 'KeyE' && !document.body.classList.contains('story-mode-active') && this.nearestInteractable && this.callbacks.onInteract) this.callbacks.onInteract(this.nearestInteractable.id);
      if (e.code === 'KeyF' && this.drivingBmw) this.exitBmwDrive();
      if (e.code === 'KeyZ') this.setZoom(!this.zoomed);
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.lookPointerId !== null) return;
      this.lookPointerId = e.pointerId;
      this.isLooking = true;
      this.dragMoved = 0;
      this.lookStart.x = e.clientX;
      this.lookStart.y = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.isLooking || e.pointerId !== this.lookPointerId) return;
      const dx = e.clientX - this.lookStart.x, dy = e.clientY - this.lookStart.y;
      this.dragMoved += Math.hypot(dx, dy); this.lookStart.x = e.clientX; this.lookStart.y = e.clientY;
      this.targetYaw -= dx * 0.0042; this.targetPitch = Math.max(-0.48, Math.min(0.62, this.targetPitch - dy * 0.0032));
    }, { passive: true });

    const endLook = (e) => {
      if (!this.isLooking || (e && e.pointerId !== undefined && e.pointerId !== this.lookPointerId)) return;
      this.isLooking = false;
      this.lookPointerId = null;
      if (this.dragMoved < 10 && e && typeof e.clientX === 'number') {
        this._ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        this.raycaster.setFromCamera(this._ndc, this.camera);
        const targets = this.interactables.map((it) => it.mesh);
        if (this.guideHitMesh && !this.drivingBmw) targets.push(this.guideHitMesh);
        const hits = this.raycaster.intersectObjects(targets, false);
        if (hits.length > 0 && hits[0].object.userData.interactId) {
          const id = hits[0].object.userData.interactId;
          if (id === 'guide') { this.triggerCatAction('pet'); if (this.callbacks.onGuideTap) this.callbacks.onGuideTap(this.activeGuideType); }
          else if (this.callbacks.onInteract) this.callbacks.onInteract(id);
        }
      }
    };
    window.addEventListener('pointerup', endLook); window.addEventListener('pointercancel', endLook);
    document.addEventListener('visibilitychange', () => { this.isHidden = document.hidden; });
  }

  renderFrame() {
    if (this.qualityMode === 'ultra' && this.composer && !this.isMobile) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  /* ==================== SILKY 60FPS SIMULATION LOOP + FPS WATCHDOG + ZONE CULLING ==================== */
  animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this.animate());
    if (this.isHidden) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (this.portalPaused || this.orientationPaused) {
      // ZERO continuous GPU load behind private «الرحلة» gate or mobile rotate screen so PIN entry runs at locked 60FPS!
      if (!this.renderedInitialIdleFrame) {
        this.renderedInitialIdleFrame = true;
        this.renderFrame();
      }
      return;
    }

    // 3-Second Rolling FPS Watchdog (auto-scales DPR down to 0.9 & drops heavy post-processing if FPS < 32)
    this.fpsFrames++;
    this.fpsAccum += dt;
    if (this.fpsAccum >= 1.0) {
      const secFps = this.fpsFrames / this.fpsAccum;
      this.fpsFrames = 0; this.fpsAccum = 0;
      this.fpsHistory.push(secFps);
      if (this.fpsHistory.length > 3) this.fpsHistory.shift();
      let sum = 0;
      for (let i = 0; i < this.fpsHistory.length; i++) sum += this.fpsHistory[i];
      this.avgFps = sum / this.fpsHistory.length;
      if (this.fpsHistory.length === 3 && this.avgFps < 32) {
        if (this.watchdogLevel === 0) {
          this.watchdogLevel = 1;
          if (this.qualityMode === 'ultra') this.qualityMode = 'smooth60';
          else if (this.qualityMode === 'smooth60') this.qualityMode = 'eco';
          this.watchdogDpr = Math.max(0.85, this.watchdogDpr - 0.15);
          this.applyQualitySettings();
          this.fpsHistory.length = 0;
        } else if (this.watchdogLevel === 1) {
          this.watchdogLevel = 2;
          this.qualityMode = 'eco';
          this.watchdogDpr = 0.85;
          this.applyQualitySettings();
          if (this.leafInst) this.leafInst.visible = false;
          this.fpsHistory.length = 0;
        }
      }
    }

    const t = this.clock.getElapsedTime();
    const damp = 1 - Math.exp(-7.2 * dt);

    if (!(this.cinemaCam && this.cinemaCam.active) && !this.grandFinale.active) {
      const speedFovBoost = this.drivingBmw ? Math.min(12, Math.abs(this.bmwSpeed) * 0.35) : 0;
      const desiredFov = this.storyChoiceCam.active
        ? this.baseFov + 14
        : this.zoomed
          ? 24
          : this.baseFov + speedFovBoost;
      if (Math.abs(this.camera.fov - desiredFov) > 0.08) {
        this.camera.fov += (desiredFov - this.camera.fov) * damp;
        this.camera.updateProjectionMatrix();
      }
    }

    this.updateZoneCulling(false);
    const isOutdoor = this.activeZone === 'outdoor';

    // ---- 1. TRAFFIC LIGHTS & REALISTIC METALLIC TRAFFIC (PAUSED AUTOMATICALLY WHEN INSIDE LOUVRE!) ----
    if (isOutdoor) {
      for (let i = 0; i < this.intersections.length; i++) {
        const inter = this.intersections[i];
        inter.timer = (inter.timer + dt) % 19.2;
        const nextState = inter.timer < 9.5 ? 'green' : inter.timer < 11.7 ? 'yellow' : 'red';
        if (nextState !== inter.state) {
          inter.state = nextState;
          const { rMat, yMat, gMat, redOff, yelOff, grnOff } = inter.mats;
          for (let j = 0; j < inter.lights.length; j++) {
            const l = inter.lights[j];
            l.r[0].material = l.r[1].material = nextState === 'red' ? rMat : redOff;
            l.y[0].material = l.y[1].material = nextState === 'yellow' ? yMat : yelOff;
            l.g[0].material = l.g[1].material = nextState === 'green' ? gMat : grnOff;
          }
        }
      }

      for (let i = 0; i < this.policeLightBars.length; i++) {
        const pb = this.policeLightBars[i];
        const flash = Math.sin(t * 14 + pb.phase) > 0;
        pb.redGlow.material.opacity = flash ? 0.96 : 0.08;
        pb.blueGlow.material.opacity = flash ? 0.08 : 0.96;
      }

      let trafficMoved = false;
      for (let i = 0; i < this.trafficVehicles.length; i++) {
        const v = this.trafficVehicles[i];
        let targetSpd = v.maxSpeed;
        for (let k = 0; k < this.intersections.length; k++) {
          const inter = this.intersections[k];
          if (inter.state === 'green') continue;
          const distAhead = (inter.z - v.z) * v.dirZ;
          if (distAhead > 3.5 && distAhead < 19) targetSpd = distAhead < 7.5 ? 0 : Math.min(targetSpd, v.maxSpeed * ((distAhead - 6.5) / 12.5));
        }
        for (let j = 0; j < this.trafficVehicles.length; j++) {
          if (i === j) continue;
          const other = this.trafficVehicles[j];
          if (Math.abs(other.laneX - v.laneX) > 1.5 || other.dirZ !== v.dirZ) continue;
          const gap = (other.z - v.z) * v.dirZ;
          if (gap > 0 && gap < 15) targetSpd = gap < 9.5 ? 0 : Math.min(targetSpd, other.speed);
        }
        // GTA-style pedestrian & Hero BMW safety braking when walking or driving on the asphalt road!
        const checkX = this.drivingBmw ? this.bmwPos.x : this.playerPos.x;
        const checkZ = this.drivingBmw ? this.bmwPos.z : this.playerPos.z;
        if (Math.abs(checkX - v.laneX) < 2.35) {
          const pGap = (checkZ - v.z) * v.dirZ;
          if (pGap > 0 && pGap < 16) targetSpd = pGap < 7.0 ? 0 : Math.min(targetSpd, v.maxSpeed * ((pGap - 6.0) / 10.0));
        }
        v.speed += (targetSpd - v.speed) * Math.min(1, (targetSpd < v.speed ? 14 : 6.5) * dt);
        v.z += v.dirZ * v.speed * dt;
        if (v.dirZ < 0 && v.z < 38) v.z = 444;
        if (v.dirZ > 0 && v.z > 444) v.z = 38;
        if (this.trafficBodyInst) {
          _TMP_Q1.setFromAxisAngle(_TMP_V2.set(0, 1, 0), v.ry);
          _TMP_M4.compose(_TMP_V1.set(v.laneX, 0, v.z), _TMP_Q1, _TMP_S1);
          this.trafficBodyInst.setMatrixAt(v.idx, _TMP_M4);
          this.trafficGlassInst.setMatrixAt(v.idx, _TMP_M4);
          this.trafficTrimInst.setMatrixAt(v.idx, _TMP_M4);
          _TMP_Q1.setFromEuler(_TMP_E1.set(-Math.PI / 2, 0, v.ry));
          _TMP_M4.compose(_TMP_V1.set(v.laneX, 0.042, v.z), _TMP_Q1, _TMP_S1);
          this.trafficShadowInst.setMatrixAt(v.idx, _TMP_M4);
          trafficMoved = true;
        }
        if (v.policeAnchor) v.policeAnchor.position.z = v.z;
      }
      if (trafficMoved && this.trafficBodyInst) {
        this.trafficBodyInst.instanceMatrix.needsUpdate = true;
        this.trafficGlassInst.instanceMatrix.needsUpdate = true;
        this.trafficTrimInst.instanceMatrix.needsUpdate = true;
        this.trafficShadowInst.instanceMatrix.needsUpdate = true;
      }
    }

    // ---- 1B. PARIS EXPRESS TRAIN ON STEEL RAILS (PARKED & WAITING AT STATION UNTIL VISITOR BOARDS!) ----
    if (this.trainRoot && isOutdoor) {
      if (this.ridingTrain && !this.portalPaused && !this.orientationPaused) {
        const rem = Math.abs(this.trainTargetZ - this.trainZ);
        const targetSpd = rem > 36 ? 26.5 : Math.max(4.5, (rem / 36) * 26.5);
        this.trainSpeed += (targetSpd - this.trainSpeed) * Math.min(1, 3.2 * dt);
        const step = Math.min(rem, this.trainSpeed * dt);
        this.trainZ += this.trainDir * step;
        this.trainRoot.position.z = this.trainZ;
        this.trainClackAccum += step;
        if (this.trainClackAccum > 14 && this.callbacks.onTrainClack) {
          this.trainClackAccum = 0; this.callbacks.onTrainClack();
        }
        // Scenic panoramic camera riding cleanly with the Paris Express Train!
        const camZ = this.trainZ - this.trainDir * 11.5;
        const lookZ = this.trainZ + this.trainDir * 24;
        this.camera.position.lerp(_TMP_V1.set(0.6, 3.65, camZ), 1 - Math.exp(-6.5 * dt));
        this.camera.lookAt(2.4, 2.0, lookZ);
        this.playerPos.set(3.35, 1.68, this.trainZ);
        this.guidePos.set(3.35, 0, this.trainZ);
        if (rem < 0.8) this.exitParisTrainRide(true);
      } else {
        // Stay patiently parked right at the station waiting for the visitor to board!
        this.trainSpeed = 0;
        this.trainRoot.position.z = this.trainZ;
      }
    }

    // ---- 1C. FLYING SKY-BANNER AIRPLANES & LOUVRE FIREWORK ROCKETS ----
    if (isOutdoor) {
      for (let i = 0; i < this.skyPlanes.length; i++) {
        const sp = this.skyPlanes[i];
        const ang = t * sp.speed + sp.phase;
        const px = sp.cx + Math.cos(ang) * sp.rx;
        const pz = sp.cz + Math.sin(ang) * sp.rz;
        const vx = -Math.sin(ang) * sp.rx;
        const vz = Math.cos(ang) * sp.rz;
        sp.rig.position.set(px, sp.y + Math.sin(t * 0.9 + i) * 1.1, pz);
        sp.rig.rotation.y = Math.atan2(vx, vz);
        sp.rig.rotation.z = -0.09;
        sp.prop.rotation.z += dt * 36;
        // Synchronized subtle cloth wave across BOTH front & back non-mirrored banner faces!
        const fPos = sp.frontMesh.geometry.attributes.position.array;
        const fBase = sp.frontBasePos;
        const bPos = sp.backMesh.geometry.attributes.position.array;
        const bBase = sp.backBasePos;
        for (let k = 0; k < fPos.length; k += 3) {
          const uF = (fBase[k] + 14) / 28;
          const waveF = Math.sin(t * 4.2 + uF * 5.8 + i) * (0.18 + uF * 0.36);
          fPos[k + 2] = waveF;
          const uB = (-bBase[k] + 14) / 28;
          const waveB = Math.sin(t * 4.2 + uB * 5.8 + i) * (0.18 + uB * 0.36);
          bPos[k + 2] = -waveB;
        }
        sp.frontMesh.geometry.attributes.position.needsUpdate = true;
        sp.backMesh.geometry.attributes.position.needsUpdate = true;
      }

      // Louvre Sky Rockets + Multi-Color Firework Bursts
      this.rocketSpawnTimer -= dt;
      if (this.rocketSpawnTimer <= 0) {
        this.spawnSingleLouvreRocket();
        if (this.rocketBarrageQueue > 0) {
          this.rocketBarrageQueue--;
          this.rocketSpawnTimer = 0.28;
        } else {
          this.rocketSpawnTimer = 3.2 + Math.random() * 2.2;
        }
      }
      if (this.rocketStreakPoints && this.rocketBurstPoints) {
        const rArr = this.rocketStreakPoints.geometry.attributes.position.array;
        const rcArr = this.rocketStreakPoints.geometry.attributes.color.array;
        for (let i = 0; i < this.skyRockets.length; i++) {
          const r = this.skyRockets[i];
          if (!r.active) { rArr[i * 3 + 1] = -999; continue; }
          r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.vy -= 4.2 * dt;
          rArr[i * 3] = r.x; rArr[i * 3 + 1] = r.y; rArr[i * 3 + 2] = r.z;
          rcArr[i * 3] = r.color.r; rcArr[i * 3 + 1] = r.color.g; rcArr[i * 3 + 2] = r.color.b;
          if (r.y >= r.burstY || r.vy <= 2) {
            r.active = false; rArr[i * 3 + 1] = -999;
            this.explodeLouvreRocket(r);
          }
        }
        this.rocketStreakPoints.geometry.attributes.position.needsUpdate = true;
        this.rocketStreakPoints.geometry.attributes.color.needsUpdate = true;

        const bArr = this.rocketBurstPoints.geometry.attributes.position.array;
        const bcArr = this.rocketBurstPoints.geometry.attributes.color.array;
        for (let i = 0; i < this.rocketBurstParticles.length; i++) {
          const p = this.rocketBurstParticles[i];
          if (!p.active) { bArr[i * 3 + 1] = -999; continue; }
          p.life += dt;
          if (p.life >= p.maxLife) { p.active = false; bArr[i * 3 + 1] = -999; continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          p.vy -= 5.8 * dt; p.vx *= 0.985; p.vz *= 0.985;
          const fade = Math.max(0, 1 - p.life / p.maxLife);
          bArr[i * 3] = p.x; bArr[i * 3 + 1] = p.y; bArr[i * 3 + 2] = p.z;
          bcArr[i * 3] = p.r * fade; bcArr[i * 3 + 1] = p.g * fade; bcArr[i * 3 + 2] = p.b * fade;
        }
        this.rocketBurstPoints.geometry.attributes.position.needsUpdate = true;
        this.rocketBurstPoints.geometry.attributes.color.needsUpdate = true;
      }

      // 3D Morphing Aerial Drone Light Show above Musée du Louvre (19 -> Louvre Star -> Artist Palette -> YOMNA!)
      if (this.droneShowPoints && this.droneShowTargets.length) {
        if (this.droneShowLockedFormation < 0) {
          this.droneShowTimer += dt;
          if (this.droneShowTimer > 6.5) {
            this.droneShowTimer = 0;
            this.droneShowFormationIdx = (this.droneShowFormationIdx + 1) % this.droneShowTargets.length;
          }
        }
        const form = this.droneShowTargets[this.droneShowFormationIdx];
        const dPos = this.droneShowPoints.geometry.attributes.position.array;
        const dCol = this.droneShowPoints.geometry.attributes.color.array;
        const mRate = 1 - Math.exp(-3.2 * dt);
        const pulse = 1 + Math.sin(t * 2.6) * 0.035;
        for (let i = 0; i < dPos.length; i += 3) {
          dPos[i] += (form.pos[i] * pulse - dPos[i]) * mRate;
          dPos[i + 1] += (form.pos[i + 1] * pulse + Math.sin(t * 1.8 + i * 0.1) * 0.25 - dPos[i + 1]) * mRate;
          dPos[i + 2] += (form.pos[i + 2] - dPos[i + 2]) * mRate;
          const tc = ((i / 3) % 2 === 0) ? form.colA : form.colB;
          dCol[i] += (tc.r - dCol[i]) * mRate;
          dCol[i + 1] += (tc.g - dCol[i + 1]) * mRate;
          dCol[i + 2] += (tc.b - dCol[i + 2]) * mRate;
        }
        this.droneShowPoints.geometry.attributes.position.needsUpdate = true;
        this.droneShowPoints.geometry.attributes.color.needsUpdate = true;
      }
    }

    // Photorealistic Living Parisian Jet Fountains: Scrolling Water Arcs, Rippling Pool Surface & Ballistic Spray Droplets!
    if (this.plazaBridgeGroup.visible) {
      if (this.waterfallTex) {
        this.waterfallTex.offset.x = (this.waterfallTex.offset.x - dt * 2.2) % 1;
        this.waterfallTex.offset.y = (this.waterfallTex.offset.y - dt * 2.0) % 1;
      }
      if (this.fountainPoolTex) {
        this.fountainPoolTex.offset.x = (this.fountainPoolTex.offset.x + dt * 0.075) % 1;
        this.fountainPoolTex.offset.y = (this.fountainPoolTex.offset.y + dt * 0.052) % 1;
      }
      if (this.fountainJetPlumes) {
        for (let i = 0; i < this.fountainJetPlumes.length; i++) {
          const pl = this.fountainJetPlumes[i];
          const surge = 0.94 + Math.sin(t * 7.4 + pl.phase) * 0.08 + Math.sin(t * 13.1 + pl.phase) * 0.04;
          pl.mesh.scale.set(0.95 + (surge - 0.94) * 0.4, surge, 0.95 + (surge - 0.94) * 0.4);
          pl.crown.position.y = 5.25 + (surge - 1.0) * 1.4;
          pl.crown.material.opacity = 0.68 + Math.sin(t * 8.2 + pl.phase) * 0.16;
        }
      }
      if (this.waterfallMistPoints && this.waterfallMistData.length) {
        const arr = this.waterfallMistPoints.geometry.attributes.position.array;
        for (let i = 0; i < this.waterfallMistData.length; i++) {
          const p = this.waterfallMistData[i];
          p.vy -= 6.8 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          if (p.y < 0.46) {
            const ang = Math.random() * Math.PI * 2;
            const rSpd = p.isCentral ? (0.45 + Math.random() * 1.15) : (1.15 + Math.random() * 1.35);
            p.x = p.cx + Math.cos(ang) * (p.isCentral ? 0.14 : 0.72);
            p.z = p.cz + Math.sin(ang) * (p.isCentral ? 0.14 : 0.72);
            p.y = p.isCentral ? 2.75 : 2.52;
            p.vx = Math.cos(ang) * rSpd;
            p.vz = Math.sin(ang) * rSpd;
            p.vy = p.isCentral ? (4.4 + Math.random() * 2.2) : (2.6 + Math.random() * 1.4);
          }
          arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z;
        }
        this.waterfallMistPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    if (this.destinationBeacon) {
      const storyOwnsBeacon = Boolean(this.storyWaypoint && this.storyWaypoint.active);
      this.destinationBeacon.visible = !storyOwnsBeacon && this.beaconEnabled && (isOutdoor || this.playerPos.z < -6);
      if (this.destinationBeacon.visible) {
        this.destinationBeacon.position.set(0, isOutdoor ? 41 : 5, isOutdoor ? 7.0 : -93);
        this.destinationBeacon.material.opacity = (isOutdoor ? 0.2 : 0.14) + Math.sin(t * 2.4) * 0.06;
      }
    }

    // Pooled 3D Diegetic Story Waypoint Beacon + Directional Road/Floor Chevrons (ZERO per-frame GC!)
    if (this.storyWaypoint && this.storyWaypoint.active) {
      const sw = this.storyWaypoint;
      sw.diamond.rotation.y = t * 2.1;
      sw.diamond.position.y = 3.0 + Math.sin(t * 3.2) * 0.35;
      const pulse = 1 + ((t * 0.85) % 1) * 1.15;
      sw.ring.scale.setScalar(pulse);
      sw.ring.material.opacity = (1 - ((t * 0.85) % 1)) * 0.72;
      sw.beam.material.opacity = 0.24 + Math.sin(t * 2.6) * 0.08;

      const ox = this.drivingBmw ? this.bmwPos.x : this.ridingTrain ? 3.35 : this.playerPos.x;
      const oz = this.drivingBmw ? this.bmwPos.z : this.ridingTrain ? this.trainZ : this.playerPos.z;
      const dx = sw.pos.x - ox, dz = sw.pos.z - oz;
      const dist = Math.hypot(dx, dz);
      const yawTo = Math.atan2(dx, dz);
      const sameFloor = Math.abs((this.playerFloorY || 0) - sw.pos.y) < 2.2;
      const stepDist = dist > 55 ? 8.5 : dist > 20 ? 4.2 : 2.2;
      for (let i = 0; i < sw.chevrons.length; i++) {
        const ch = sw.chevrons[i];
        const dAlong = (i + 1) * stepDist + ((t * 4.5) % stepDist);
        if (!sameFloor || dist < 4.5 || dAlong >= dist - 2.2) {
          ch.visible = false;
        } else {
          const frac = dAlong / dist;
          ch.visible = true;
          ch.position.set(ox + dx * frac, sw.pos.y + 0.09, oz + dz * frac);
          ch.rotation.y = yawTo;
          ch.material.opacity = Math.max(0.12, (1 - i / sw.chevrons.length) * 0.65);
        }
      }
    }

    // ---- 2. AAA CINEMA DIRECTOR RIG, GLIDE, CHOICE ZOOM-OUT, 3-STAGE GRAND FINALE, TRAIN, BMW & FREE WALK ----
    if (this.cinemaCam && this.cinemaCam.active && !this.portalPaused && !this.orientationPaused) {
      this.cinemaCam.update(dt);
    } else if (this.storyCamGlide && this.storyCamGlide.active && !this.portalPaused && !this.orientationPaused) {
      this.storyCamGlide.time += dt;
      const rawP = Math.min(1, this.storyCamGlide.time / this.storyCamGlide.dur);
      const ease = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
      _TMP_V1.lerpVectors(this.storyCamGlide.fromPos, this.storyCamGlide.toPos, ease);
      _TMP_V2.lerpVectors(this.storyCamGlide.fromLook, this.storyCamGlide.toLook, ease);
      this.camera.position.copy(_TMP_V1);
      this.camera.lookAt(_TMP_V2);
      if (rawP >= 1) {
        const cb = this.storyCamGlide.onDone;
        this.storyCamGlide.active = false;
        this.storyCamGlide.onDone = null;
        this.camera.position.copy(this.playerPos);
        this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
        if (cb) cb();
      }
    } else if (this.grandFinale.active && !this.portalPaused && !this.orientationPaused) {
      this.grandFinale.time += dt;
      const ft = this.grandFinale.time;
      const dur = this.grandFinale.dur;
      let targetFov = 68;
      if (ft < 1.8) {
        // Beat 1 (0..1.8s): Tight emotional close-up on candles 1 & 9 extinguishing into embers + indoor fireworks
        const u = Math.min(1, ft / 1.8);
        const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        this.camera.position.set(
          THREE.MathUtils.lerp(0.45, 0.0, e) + Math.sin(ft * 1.4) * 0.04,
          THREE.MathUtils.lerp(3.85, 4.45, e) + Math.cos(ft * 1.1) * 0.03,
          THREE.MathUtils.lerp(-89.4, -88.2, e)
        );
        this._tmpLook.set(0, THREE.MathUtils.lerp(3.45, 3.85, e), -93);
        this.camera.lookAt(this._tmpLook);
        targetFov = THREE.MathUtils.lerp(46, 48, e);
      } else if (ft < 5.6) {
        // Beat 2 (1.8..5.6s): Continuous crane pull-back & skyward ascent rising right up through the golden Royal Dome into Paris night sky
        const u = Math.min(1, (ft - 1.8) / 3.8);
        const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const omp = 1 - e;
        // Quadratic Bezier P0(0, 4.45, -88.2) -> P1(2.2, 32.5, -85.0) -> P2(12.0, 29.0, 46.0) cleanly clears Dome & Louvre roof
        const cx = omp * omp * 0.0 + 2 * omp * e * 2.2 + e * e * 12.0;
        const cy = omp * omp * 4.45 + 2 * omp * e * 32.5 + e * e * 29.0;
        const cz = omp * omp * -88.2 + 2 * omp * e * -85.0 + e * e * 46.0;
        this.camera.position.set(cx, cy, cz);
        this._tmpLook.set(
          THREE.MathUtils.lerp(0, 0, e),
          THREE.MathUtils.lerp(3.85, 29.0, e),
          THREE.MathUtils.lerp(-93.0, -12.0, e)
        );
        this.camera.lookAt(this._tmpLook);
        targetFov = THREE.MathUtils.lerp(48, 72, e);
        if (u > 0.55 && this.droneShowLockedFormation !== 1) {
          this.droneShowLockedFormation = 1; // Morph drones to Royal Louvre Star as we burst into the Paris sky
          this.droneShowFormationIdx = 1;
        }
      } else if (ft < 12.2) {
        // Beat 3a (5.6..12.2s): Hero wide panorama over Cour Napoléon framing Pyramid, 19 Lanterns, Fireworks & 3D Drone Show
        const u = Math.min(1, (ft - 5.6) / 6.6);
        const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        this.camera.position.set(
          THREE.MathUtils.lerp(12.0, 14.5, e) + Math.sin(ft * 0.7) * 0.18,
          THREE.MathUtils.lerp(29.0, 25.0, e) + Math.cos(ft * 0.6) * 0.14,
          THREE.MathUtils.lerp(46.0, 88.0, e)
        );
        this._tmpLook.set(0, THREE.MathUtils.lerp(29.0, 32.5, e), -12.0);
        this.camera.lookAt(this._tmpLook);
        targetFov = THREE.MathUtils.lerp(72, 68, e);
        if (u > 0.42 && this.droneShowLockedFormation !== 3) {
          this.droneShowLockedFormation = 3; // Morph sky drones into luminous "YOMNA" for the climax
          this.droneShowFormationIdx = 3;
        }
      } else {
        // Beat 3b (12.2..17.5s): Grand Paris Skyline Pull-Back uniting Sparkling Eiffel Tower (left) + Louvre YOMNA Drone Show & Fireworks (right)
        const u = Math.min(1, (ft - 12.2) / Math.max(0.5, dur - 12.2));
        const e = 1 - Math.pow(1 - u, 3);
        this.camera.position.set(
          THREE.MathUtils.lerp(14.5, 13.5, e),
          THREE.MathUtils.lerp(25.0, 29.5, e),
          THREE.MathUtils.lerp(88.0, 196.0, e)
        );
        this._tmpLook.set(
          THREE.MathUtils.lerp(0.0, -18.5, e),
          THREE.MathUtils.lerp(32.5, 34.5, e),
          THREE.MathUtils.lerp(-12.0, 40.0, e)
        );
        this.camera.lookAt(this._tmpLook);
        targetFov = THREE.MathUtils.lerp(68, 72, e);
      }
      if (Math.abs(this.camera.fov - targetFov) > 0.03) {
        this.camera.fov = targetFov;
        this.camera.updateProjectionMatrix();
      }
      this.playerPos.set(0, 1.68, Math.max(16, this.camera.position.z));
      if (ft >= dur) this.stopGrandFinaleFlight();
    } else if (this.storyChoiceCam.active && !this.portalPaused && !this.orientationPaused) {
      // Dramatic PC-game cinematic camera zoom-out & gentle 3D orbit around the visitor, guide & landmark!
      this.storyChoiceCam.orbitAngle += dt * 0.14;
      const a = this.storyChoiceCam.anchor;
      const inPlaza = a.z >= -4 && a.z <= 28;
      const inHall = a.z < -6 && a.z > -81;
      if (inPlaza) {
        // Elevated symmetrical Cour Napoléon vista framing BOTH living Parisian Jet Fountains + Louvre Glass Pyramid above the choice cards!
        const cx = Math.sin(this.storyChoiceCam.orbitAngle) * 3.4;
        const cz = 23.2 + Math.cos(this.storyChoiceCam.orbitAngle) * 1.2;
        this.camera.position.lerp(_TMP_V1.set(cx, 5.2, cz), 1 - Math.exp(-3.4 * dt));
        this._tmpLook.set(0, 1.85, 8.2);
        this.camera.lookAt(this._tmpLook);
      } else {
        const dist = a.z < -6 ? 4.4 : 7.8;
        const elev = a.z < -6 ? 2.75 : 4.4;
        let desiredX = a.x + Math.sin(this.storyChoiceCam.orbitAngle) * dist;
        if (inHall) desiredX = Math.max(-6.4, Math.min(6.4, desiredX));
        const desiredZ = a.z + Math.cos(this.storyChoiceCam.orbitAngle) * dist;
        this.camera.position.lerp(_TMP_V1.set(desiredX, a.y + elev - 1.68, desiredZ), 1 - Math.exp(-3.4 * dt));
        this._tmpLook.set(a.x, a.y + (a.z < -6 ? 0.2 : 0.9), a.z - (a.z < -6 ? 4.0 : 8.5));
        this.camera.lookAt(this._tmpLook);
      }
    } else if (this.ridingTrain && !this.portalPaused) {
      // Camera & position already driven by Paris Express Train above!
    } else if (this.drivingBmw && this.bmwRoot && !this.portalPaused) {
      let throttle = this.moveInput.forward + this.bmwPedalThrottle;
      let steerIn = this.moveInput.strafe + this.bmwWheelSteer;
      if (this.keys.KeyW || this.keys.ArrowUp) throttle += 1;
      if (this.keys.KeyS || this.keys.ArrowDown) throttle -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) steerIn += 1;
      if (this.keys.KeyA || this.keys.ArrowLeft) steerIn -= 1;
      throttle = Math.max(-1, Math.min(1, throttle));
      steerIn = Math.max(-1, Math.min(1, steerIn));

      const brakeKey = this.keys.Space;
      const maxForward = this.bmwSportMode ? 48 : 34;
      const accelRate = this.bmwSportMode ? 25.0 : 18.5;
      this.bmwBraking = brakeKey || (this.bmwPedalBrake && this.bmwSpeed > 0.8) || (throttle < -0.1 && this.bmwSpeed > 1.5);
      if (brakeKey) this.bmwSpeed *= Math.max(0, 1 - 6.5 * dt);
      else if (this.bmwPedalBrake && this.bmwSpeed > 1.2) this.bmwSpeed = Math.max(0, this.bmwSpeed - 26.0 * dt);
      else if (Math.abs(throttle) > 0.05) this.bmwSpeed = Math.max(-12, Math.min(maxForward, this.bmwSpeed + throttle * (throttle > 0 ? accelRate : 14.5) * dt));
      else { this.bmwSpeed *= Math.max(0, 1 - 1.9 * dt); if (Math.abs(this.bmwSpeed) < 0.08) this.bmwSpeed = 0; }

      const steerFactor = Math.min(1, Math.abs(this.bmwSpeed) / 1.4);
      const steerLerp = 1 - Math.exp(-13.5 * dt);
      this.bmwSteer += (-steerIn * 0.62 - this.bmwSteer) * steerLerp;
      this.bmwYaw += this.bmwSteer * (this.bmwSpeed >= 0 ? 1 : -1) * steerFactor * 2.35 * dt;

      let nextX = Math.max(-23.2, Math.min(23.2, this.bmwPos.x + Math.sin(this.bmwYaw) * this.bmwSpeed * dt));
      let nextZ = Math.max(20.0, Math.min(425.0, this.bmwPos.z + Math.cos(this.bmwYaw) * this.bmwSpeed * dt));

      // Solid BMW vehicle collisions: NEVER drive through the Paris Express Train, Train Stations, or Traffic Cars!
      const bmwR = 1.45;
      const blockBmwBox = (minBx, maxBx, minBz, maxBz) => {
        const cx = Math.max(minBx, Math.min(nextX, maxBx)), cz = Math.max(minBz, Math.min(nextZ, maxBz));
        const dx = nextX - cx, dz = nextZ - cz, d2 = dx * dx + dz * dz;
        if (d2 < bmwR * bmwR) {
          if (d2 > 0.0001) {
            const d = Math.sqrt(d2);
            nextX = cx + (dx / d) * bmwR;
            nextZ = cz + (dz / d) * bmwR;
          } else {
            nextX = nextX < (minBx + maxBx) * 0.5 ? minBx - bmwR : maxBx + bmwR;
          }
          this.bmwSpeed *= 0.35;
        }
      };
      if (this.trainRoot) blockBmwBox(2.05, 4.65, this.trainZ - 14.4, this.trainZ + 14.4);
      blockBmwBox(4.7, 6.8, 364.4, 379.6);
      blockBmwBox(4.7, 6.8, 20.4, 35.6);
      for (let i = 0; i < this.trafficVehicles.length; i++) {
        const v = this.trafficVehicles[i];
        if (Math.abs(nextZ - v.z) > 5.0 || Math.abs(nextX - v.laneX) > 3.2) continue;
        blockBmwBox(v.laneX - 1.15, v.laneX + 1.15, v.z - 2.45, v.z + 2.45);
      }
      this.bmwPos.x = nextX;
      this.bmwPos.z = nextZ;

      this.bmwRoot.position.copy(this.bmwPos);
      this.bmwRoot.rotation.y = this.bmwYaw;
      // Subtle athletic suspension body roll when carving turns!
      this.bmwRoot.rotation.z = this.bmwSteer * Math.min(1, Math.abs(this.bmwSpeed) / 22) * 0.055;
      this.bmwBrakeMats.forEach((m) => { m.emissiveIntensity = this.bmwBraking ? 4.8 : 2.3; });

      if (this.bmwCameraMode === 'cockpit') {
        // First-Person Driver Seat View looking right over the BMW hood & glowing BMW Roundel!
        const sinY = Math.sin(this.bmwYaw), cosY = Math.cos(this.bmwYaw);
        const eyeX = this.bmwPos.x - cosY * 0.42 - sinY * 0.15;
        const eyeZ = this.bmwPos.z + sinY * 0.42 - cosY * 0.15;
        this.camera.position.lerp(_TMP_V1.set(eyeX, 1.32, eyeZ), 1 - Math.exp(-12 * dt));
        this.camera.lookAt(eyeX + sinY * 14, 1.18, eyeZ + cosY * 14);
      } else {
        const desiredCamX = this.bmwPos.x - Math.sin(this.bmwYaw) * 7.2;
        const desiredCamZ = this.bmwPos.z - Math.cos(this.bmwYaw) * 7.2;
        this.camera.position.lerp(this._tmpLook.set(desiredCamX, 2.85, desiredCamZ), 1 - Math.exp(-7.5 * dt));
        this.camera.lookAt(this.bmwPos.x + Math.sin(this.bmwYaw) * 6, 1.32, this.bmwPos.z + Math.cos(this.bmwYaw) * 6);
      }
      this.playerPos.set(this.bmwPos.x, 1.68, this.bmwPos.z);

      // Update live station while driving so passenger guide always knows where you are!
      let bestIdx = this.currentWaypointIdx, bestD = Infinity;
      for (let i = 0; i <= 4; i++) { const d = Math.abs(this.bmwPos.z - STORY_WAYPOINTS[i].z); if (d < bestD) { bestD = d; bestIdx = i; } }
      if (bestIdx !== this.currentWaypointIdx) {
        this.currentWaypointIdx = bestIdx;
        if (this.callbacks.onWaypointChange) this.callbacks.onWaypointChange(bestIdx, STORY_WAYPOINTS[bestIdx]);
      }
    } else if (this.droneActive) {
      this.droneTime += dt;
      const p = Math.min(1, this.droneTime / 28.0);
      const z = THREE.MathUtils.lerp(405, -86, p);
      const y = z > 18 ? THREE.MathUtils.lerp(24, 3.2, (405 - z) / 387) : 2.2 + Math.sin(p * Math.PI * 5) * 0.2;
      const x = z > 20 ? Math.sin(p * Math.PI * 2.5) * 9.5 : Math.sin(p * Math.PI * 6) * 1.1;
      this.camera.position.set(x, y, z);
      this._tmpLook.set(z > 40 ? -12 : 0, z > 40 ? 10 : 2.3, z - 24);
      this.camera.lookAt(this._tmpLook);
      this.playerPos.set(0, 1.68, Math.max(-87, Math.min(410, z)));
      if (p >= 1) this.stopDroneTour();
    } else if (!this.portalPaused) {
      let fwd = this.moveInput.forward, str = this.moveInput.strafe;
      if (this.keys.KeyW || this.keys.ArrowUp) fwd += 1;
      if (this.keys.KeyS || this.keys.ArrowDown) fwd -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) str += 1;
      if (this.keys.KeyA || this.keys.ArrowLeft) str -= 1;

      let movedStep = 0;
      if (this.cabRideActive) {
        const destZ = 18, rem = this.playerPos.z - destZ;
        if (rem > 1.2) {
          movedStep = Math.min(rem, 24.0 * dt); this.playerPos.z -= movedStep;
          this.playerPos.x += (0 - this.playerPos.x) * Math.min(1, 3 * dt);
          if (!this.isLooking) { this.targetYaw += (0 - this.targetYaw) * Math.min(1, 2.5 * dt); this.targetPitch += (0.03 - this.targetPitch) * Math.min(1, 2.5 * dt); }
        } else { this.stopBoulevardCabRide(); this.currentWaypointIdx = 4; this.enterExplainState(4, true); }
      } else if (this.guidePhase === 'walking') {
        const wp = STORY_WAYPOINTS[this.currentWaypointIdx];
        const targetX = Math.abs(wp.z - this.playerPos.z) > 4.0 ? 0 : wp.x;
        const dx = targetX - this.playerPos.x, dz = wp.z - this.playerPos.z, dist = Math.hypot(dx, dz);
        if (!this.isLooking) {
          const desiredYaw = Math.atan2(-dx, -dz);
          let diff = desiredYaw - this.targetYaw;
          while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
          this.targetYaw += diff * (1 - Math.exp(-3.2 * dt));
          this.targetPitch += (0.015 - this.targetPitch) * (1 - Math.exp(-2.8 * dt));
        }
        const moveRate = this.playerPos.z > 24 ? (this.cruiseFast ? 22.0 : 13.5) : (this.cruiseFast ? 8.2 : 5.4);
        if (dist > 2.2) {
          movedStep = Math.min(dist, moveRate * dt);
          this.playerPos.x += (dx / dist) * movedStep; this.playerPos.z += (dz / dist) * movedStep;
        } else this.enterExplainState(this.currentWaypointIdx, true);
      } else {
        const mag = Math.hypot(fwd, str);
        if (mag > 0.05) {
          const normF = fwd / Math.max(1, mag), normS = str / Math.max(1, mag);
          movedStep = (this.playerPos.z > 24 ? (this.cruiseFast ? 18.0 : 10.2) : (this.cruiseFast ? 8.0 : 6.0)) * dt;
          const sinY = Math.sin(this.playerYaw), cosY = Math.cos(this.playerYaw);
          this.playerPos.x += (-sinY * normF + cosY * normS) * movedStep;
          this.playerPos.z += (-cosY * normF - sinY * normS) * movedStep;
        }
      }

      if (movedStep > 0) {
        this.walkBobPhase += movedStep * (this.playerPos.z > 24 ? 1.1 : 2.0);
        this.footstepAccum += movedStep;
        if (this.footstepAccum > (this.playerPos.z > 24 ? 3.2 : 2.1)) {
          this.footstepAccum = 0;
          if (this.playerPos.z < -7 && this.playerPos.z > -85) this.spawnCarpetHalo(this.playerPos);
          if (this.callbacks.onFootstep) this.callbacks.onFootstep(this.playerPos.z < -6 ? 'wood' : 'stone');
        }
      }
      this.resolveCollisions(this.playerPos);
      this.playerYaw += (this.targetYaw - this.playerYaw) * damp;
      this.playerPitch += (this.targetPitch - this.playerPitch) * damp;
      this.camera.position.set(this.playerPos.x, this.playerPos.y + Math.sin(this.walkBobPhase) * 0.022, this.playerPos.z);
      this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
    } else {
      // Calm golden-hour framing of Hero BMW, Haussmann Avenue & Eiffel Tower behind Portal!
      this.camera.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
      this.camera.rotation.set(0.025, -0.06 + Math.sin(t * 0.22) * 0.025, 0, 'YXZ');
    }

    for (const d of this.pyramidDoors) {
      const near = (Math.abs(this.playerPos.z - d.worldZ) < 12.0 && Math.abs(this.playerPos.x) < 5.5) || Math.abs(this.guidePos.z - d.worldZ) < 10.5 || (this.droneActive && Math.abs(this.camera.position.z - d.worldZ) < 14);
      d.openAmt += ((near ? 1 : 0) - d.openAmt) * (1 - Math.exp(-6.0 * dt));
      d.leftDoor.position.x = d.closedLeftX - d.openAmt * 1.75;
      d.rightDoor.position.x = d.closedRightX + d.openAmt * 1.75;
    }

    if (!this.enteredLouvreOnce && this.playerPos.z < -7.5) {
      this.enteredLouvreOnce = true; if (this.callbacks.onEnterLouvre) this.callbacks.onEnterLouvre();
    }
    this.playerLantern.position.set(this.camera.position.x, this.camera.position.y + 1.5, this.camera.position.z - 2.4);

    if (this.guidePhase === 'idle' && !this.droneActive && !this.portalPaused && !this.drivingBmw) {
      let bestIdx = this.currentWaypointIdx, bestD = Infinity;
      for (let i = 0; i < STORY_WAYPOINTS.length; i++) { const d = Math.abs(this.playerPos.z - STORY_WAYPOINTS[i].z); if (d < bestD) { bestD = d; bestIdx = i; } }
      if (bestIdx !== this.currentWaypointIdx) {
        this.currentWaypointIdx = bestIdx; if (this.callbacks.onWaypointChange) this.callbacks.onWaypointChange(bestIdx, STORY_WAYPOINTS[bestIdx]);
      }
    }

    let closest = null, minD = Infinity;
    for (const it of this.interactables) {
      if (this.drivingBmw && it.id === 'bmw') continue;
      const d = Math.hypot(this.playerPos.x - it.worldPos.x, this.playerPos.z - it.worldPos.z);
      const dy = Math.abs(this.playerPos.y - it.worldPos.y);
      if (d < it.radius && dy < 3.4 && d < minD) { minD = d; closest = it; }
    }
    if (closest?.id !== this.nearestInteractable?.id) {
      this.nearestInteractable = closest; if (this.callbacks.onProximityChange) this.callbacks.onProximityChange(closest);
    }

    // ---- 3. UNIFIED DUAL 3D TOUR GUIDE (SIDEWALK WALKING OR SEATED IN BMW PASSENGER SEAT!) ----
    let guideMoving = false, guideSpd = 0;
    if (!this.drivingBmw) {
      const wp = STORY_WAYPOINTS[this.currentWaypointIdx];
      const targetGX = this.guidePhase === 'walking' && Math.abs(wp.guideZ - this.guidePos.z) > 4.0 ? 0 : wp.guideX;
      const targetGZ = this.guidePhase === 'explaining' ? wp.guideZ : Math.max(wp.guideZ, this.playerPos.z - 6.8);
      const gdx = targetGX - this.guidePos.x, gdz = targetGZ - this.guidePos.z, gDist = Math.hypot(gdx, gdz);
      if (gDist > 0.35 && !this.portalPaused) {
        const maxGSpd = this.playerPos.z > 24 ? (this.cruiseFast ? 24 : 15.5) : 7.5;
        const step = Math.min(gDist, Math.max(2.8, gDist * 1.65) * dt, maxGSpd * dt);
        this.guidePos.x += (gdx / gDist) * step; this.guidePos.z += (gdz / gDist) * step;
        guideSpd = step / Math.max(0.001, dt);
        this.catStride += step * 3.8; this.catStepAccum += step;
        if (this.catStepAccum > 0.62) { this.catStepAccum = 0; this.spawnPawPrint(this.guidePos, this.guideYaw); }
      }
      this.guideRoot.position.copy(this.guidePos);
      guideMoving = guideSpd > 0.3;
      const desiredGuideYaw = guideMoving
        ? Math.atan2(gdx, gdz)
        : Math.atan2(this.playerPos.x - this.guidePos.x, this.playerPos.z - this.guidePos.z) + (this.activeGuideType === 'bobs' && this.guidePhase !== 'explaining' ? 0.35 : 0);
      let gyDiff = desiredGuideYaw - this.guideYaw;
      while (gyDiff > Math.PI) gyDiff -= Math.PI * 2; while (gyDiff < -Math.PI) gyDiff += Math.PI * 2;
      this.guideYaw += gyDiff * (1 - Math.exp(-6.2 * dt));
      this.guideRoot.rotation.y = this.guideYaw;
      if (this.guideBeaconRing) {
        this.guideBeaconRing.rotation.z = t * 0.9;
        this.guideBeaconRing.material.color.setHex(this.activeGuideType === 'anas' ? 0x76d0ff : 0xe6c16a);
      }
    }

    if (this.anasLoaded && this.activeGuideType === 'anas') {
      this.anasMixer.update(dt);
      const want = guideMoving && !this.drivingBmw ? 'walk' : 'idle';
      if (want !== this.anasCurAnim && this.anasWalkAction && this.anasIdleAction) {
        this.anasCurAnim = want;
        if (want === 'walk') { this.anasWalkAction.reset().fadeIn(0.22).play(); this.anasIdleAction.fadeOut(0.22); }
        else { this.anasIdleAction.reset().fadeIn(0.25).play(); this.anasWalkAction.fadeOut(0.25); }
      }
    }

    this.catStateTimer += dt;
    if (guideMoving || this.drivingBmw) {
      this.catState = 'guide';
      this.catManualAction = false;
    } else if (this.catManualAction) {
      if (this.catStateTimer > this.catStateDur) {
        this.catState = 'guide';
        this.catManualAction = false;
        this.catStateTimer = 0;
        this.catStateDur = 11 + Math.random() * 5;
      }
    } else if (this.guidePhase !== 'explaining') {
      if (this.catState !== 'guide' && this.catStateTimer > this.catStateDur) {
        this.catState = 'guide'; this.catStateTimer = 0; this.catStateDur = 10 + Math.random() * 5;
      } else if (this.catState === 'guide' && this.catStateTimer > this.catStateDur) {
        this.catState = Math.random() < 0.5 ? 'groom' : 'play'; this.catStateTimer = 0; this.catStateDur = 5.8;
      }
    } else {
      this.catState = 'guide';
    }

    const wantWalk = guideMoving && !this.drivingBmw ? Math.min(1, guideSpd / 2.2) : 0;
    const wantGroom = !guideMoving && !this.drivingBmw && this.catState === 'groom' ? 1 : 0;
    const wantPlay = !guideMoving && !this.drivingBmw && this.catState === 'play' ? 1 : 0;
    const bRate = 1 - Math.exp(-7.5 * dt);
    this.catBlend.walk += (wantWalk - this.catBlend.walk) * bRate;
    this.catBlend.groom += (wantGroom - this.catBlend.groom) * bRate;
    this.catBlend.play += (wantPlay - this.catBlend.play) * bRate;

    this.catYarn.visible = this.activeGuideType === 'bobs' && this.catBlend.play > 0.08 && !guideMoving && !this.drivingBmw;
    if (this.catYarn.visible) {
      const sw = Math.sin(t * 3.8);
      this.catYarn.position.set(0.14 + sw * 0.24, 0.13 + Math.abs(Math.cos(t * 3.8)) * 0.1, 0.54 + Math.cos(t * 1.9) * 0.08);
      this.catYarn.rotation.z -= dt * 4.5 * Math.sign(sw || 1);
    }

    if (this.catLoaded && this.activeGuideType === 'bobs') {
      // Reset ALL bones cleanly to captured standing rest pose every frame (zero accumulated drift or limb twist!)
      for (const name in this.catBoneInfo) {
        const info = this.catBoneInfo[name];
        info.bone.quaternion.copy(info.restQuat);
        if (info.restPos) info.bone.position.copy(info.restPos);
      }

      const bw = this.catBlend.walk;
      const bg = this.catBlend.groom;
      const bp = this.catBlend.play;
      const breath = Math.sin(t * 2.1) * 0.018;

      // Subtle living breathing motion across torso
      this.applyWorldBoneRot('Wolf_Spine_02SHJnt_20', breath, 0, 0);
      this.applyWorldBoneRot('Wolf_Spine_04SHJnt_18', -breath * 0.8, 0, 0);

      // 1. Clean Diagonal Quadruped Walk Gait
      if (bw > 0.01) {
        const s = this.catStride;
        const fl = Math.sin(s), fr = Math.sin(s + Math.PI), hl = Math.sin(s + Math.PI * 0.92), hr = Math.sin(s - Math.PI * 0.08);
        this.applyWorldBoneRot('Wolf_Spine_02SHJnt_20', Math.sin(s) * 0.035 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_Spine_04SHJnt_18', -Math.sin(s) * 0.04 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_l_FrontLeg_HipSHJnt_4', -fl * 0.26 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_l_FrontLeg_KneeSHJnt_3', Math.max(0, Math.cos(s)) * 0.3 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_HipSHJnt_10', -fr * 0.26 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_KneeSHJnt_9', Math.max(0, Math.cos(s + Math.PI)) * 0.3 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_l_HindLeg_HipSHJnt_27', -hl * 0.24 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_l_HindLeg_Knee2SHJnt_25', -Math.max(0, Math.cos(s + Math.PI * 0.92)) * 0.28 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_r_HindLeg_HipSHJnt_33', -hr * 0.24 * bw, 0, 0);
        this.applyWorldBoneRot('Wolf_r_HindLeg_Knee2SHJnt_31', -Math.max(0, Math.cos(s - Math.PI * 0.08)) * 0.28 * bw, 0, 0);
      }

      // 2. Anatomically Natural Paw-Licking («الحسي كفك») — gentle sit-back, right paw raised cleanly to chin, head dips & licks rhythmically!
      if (bg > 0.01) {
        const lickCycle = Math.sin(t * 5.8);
        const lickStroke = Math.max(0, lickCycle);
        const rootInfo = this.catBoneInfo.Wolf_ROOTSHJnt_38;
        if (rootInfo && rootInfo.restPos) rootInfo.bone.position.y = rootInfo.restPos.y - 0.035 * bg;
        this.applyWorldBoneRot('Wolf_Spine_01SHJnt_21', -0.09 * bg, 0, 0);
        this.applyWorldBoneRot('Wolf_Spine_03SHJnt_19', 0.06 * bg, 0, 0);
        this.applyWorldBoneRot('Wolf_Spine_04SHJnt_18', 0.1 * bg, 0, 0);
        // Slightly bend hind knees to support seated balance
        this.applyWorldBoneRot('Wolf_l_HindLeg_HipSHJnt_27', -0.18 * bg, 0, 0);
        this.applyWorldBoneRot('Wolf_r_HindLeg_HipSHJnt_33', -0.18 * bg, 0, 0);
        // Raise right front shoulder, elbow & curl wrist directly in front of Bobs' mouth
        this.applyWorldBoneRot('Wolf_r_Clavicle_01_01SHJnt_11', -0.18 * bg, 0.12 * bg, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_HipSHJnt_10', (-0.98 + lickStroke * 0.06) * bg, 0.28 * bg, -0.18 * bg);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_KneeSHJnt_9', (0.86 + lickStroke * 0.05) * bg, 0, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_AnkleSHJnt_8', 0.56 * bg, 0.1 * bg, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_BallSHJnt_7', 0.28 * bg, 0, 0);
        // Dip & turn neck/head warmly toward the raised paw + synchronized jaw & pink tongue stroke!
        this.applyWorldBoneRot('Wolf_Neck_01SHJnt_16', 0.22 * bg, -0.14 * bg, 0);
        this.applyWorldBoneRot('Wolf_Neck_02SHJnt_15', (0.2 + lickCycle * 0.07) * bg, -0.1 * bg, 0.05 * bg);
        this.applyWorldBoneRot('Wolf_Neck_TopSHJnt_14', (0.1 + lickCycle * 0.04) * bg, 0, 0);
        this.applyWorldBoneRot('Wolf_Head_JawSHJnt_12', (0.04 + lickStroke * 0.1) * bg, 0, 0);
        if (this.catTongue) this.catTongue.scale.setScalar(Math.max(0.001, (0.25 + lickStroke * 0.85) * bg));
      } else if (this.catTongue) {
        this.catTongue.scale.setScalar(0.001);
      }

      // 3. Playful Yarn-Ball Batting («العبي») — crouching playfully & alternating paw swats tracking the rolling ball!
      if (bp > 0.01) {
        const batR = Math.max(0, Math.sin(t * 4.4));
        const batL = Math.max(0, Math.sin(t * 4.4 + Math.PI));
        this.applyWorldBoneRot('Wolf_Spine_04SHJnt_18', 0.1 * bp, 0, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_HipSHJnt_10', -batR * 0.62 * bp, 0.14 * batR * bp, 0);
        this.applyWorldBoneRot('Wolf_r_FrontLeg_KneeSHJnt_9', batR * 0.44 * bp, 0, 0);
        this.applyWorldBoneRot('Wolf_l_FrontLeg_HipSHJnt_4', -batL * 0.52 * bp, -0.14 * batL * bp, 0);
        this.applyWorldBoneRot('Wolf_l_FrontLeg_KneeSHJnt_3', batL * 0.36 * bp, 0, 0);
        this.applyWorldBoneRot('Wolf_Neck_01SHJnt_16', 0.14 * bp, Math.sin(t * 3.8) * 0.16 * bp, 0);
        this.applyWorldBoneRot('Wolf_Neck_02SHJnt_15', 0.12 * bp, Math.sin(t * 3.8) * 0.18 * bp, 0);
      }

      // 4. Calm Attentive Head Motion (Explaining / BMW Passenger / Gentle Idle)
      const idleWeight = Math.max(0, 1 - bw - bg - bp);
      if (idleWeight > 0.02) {
        if (this.guidePhase === 'explaining' || this.drivingBmw) {
          this.applyWorldBoneRot('Wolf_Neck_02SHJnt_15', (-0.04 + Math.sin(t * 2.1) * 0.035) * idleWeight, Math.sin(t * 1.05) * 0.1 * idleWeight, 0);
        } else {
          this.applyWorldBoneRot('Wolf_Neck_02SHJnt_15', -0.03 * idleWeight, (-0.1 + Math.sin(t * 1.15) * 0.08) * idleWeight, 0);
        }
      }

      // 5. Expressive Smooth Tail Sway
      for (let i = 0; i < CAT_TAIL_BONES.length; i++) {
        const tailLift = bp > 0.2 ? -0.18 : (i === 0 ? -0.1 : -0.04);
        const tailFreq = guideMoving ? 4.8 : bp > 0.2 ? 5.2 : 2.1;
        const tailAmp = guideMoving ? 0.15 : bp > 0.2 ? 0.2 : 0.1;
        this.applyWorldBoneRot(CAT_TAIL_BONES[i], tailLift, Math.sin(t * tailFreq - i * 0.55) * tailAmp, 0);
      }
    }

    for (let i = 0; i < this.pawPrints.length; i++) {
      const p = this.pawPrints[i];
      if (p.life > 0) { p.life -= dt * 0.35; p.mesh.material.opacity = Math.max(0, p.life * 0.65); if (p.life <= 0) p.mesh.visible = false; }
    }
    for (let i = 0; i < this.carpetHalos.length; i++) {
      const h = this.carpetHalos[i];
      if (h.life > 0) {
        h.life -= dt * 0.72;
        const sc = 0.5 + (1 - h.life) * 2.1;
        h.mesh.scale.setScalar(sc);
        h.mesh.material.opacity = Math.max(0, h.life * 0.52);
        if (h.life <= 0) h.mesh.visible = false;
      }
    }

    // Tight camera-following 45m×45m texel-snapped directional shadow frustum update!
    this.updateFollowingShadowFrustum(false);

    // 45-Meter NPC AnimationMixer Culling + 75m Visibility Culling (eliminates distant skinned draw calls!)
    const camX = this.camera.position.x, camZ = this.camera.position.z;
    for (let i = 0; i < this.humanVisitors.length; i++) {
      const v = this.humanVisitors[i];
      const dx = camX - v.root.position.x, dz = camZ - v.root.position.z;
      const d2 = dx * dx + dz * dz;
      const visibleNow = d2 < 5625 && (isOutdoor ? v.root.position.z > -10 : v.root.position.z <= 2);
      v.root.visible = visibleNow;
      if (visibleNow && d2 < 2025) v.mixer.update(dt);
      if (v.walking && (isOutdoor || v.z0 < 0)) {
        const span = Math.max(1, Math.abs(v.z1 - v.z0));
        v.progress += (v.speed * dt * v.dir) / span;
        if (v.progress >= 1) { v.progress = 1; v.dir = -1; }
        else if (v.progress <= 0) { v.progress = 0; v.dir = 1; }
        v.root.position.z = THREE.MathUtils.lerp(v.z0, v.z1, v.progress);
        v.root.rotation.y = (v.z1 > v.z0 ? v.dir > 0 : v.dir < 0) ? 0 : Math.PI;
      }
    }

    for (let i = 0; i < this.hiddenSeals.length; i++) {
      const s = this.hiddenSeals[i];
      if (!s.collected) { s.mesh.rotation.y += dt * 1.4; s.mesh.position.y = s.baseY + Math.sin(t * 2.2 + s.phase) * 0.12; }
    }

    for (let i = this.skyLanterns.length - 1; i >= 0; i--) {
      const ln = this.skyLanterns[i]; ln.life += dt; ln.mesh.position.y += ln.vy * dt;
      ln.mesh.position.x = ln.baseX + Math.sin(t * 0.7 + ln.phase) * 1.2; ln.mesh.rotation.y += dt * 0.4;
      if (ln.life > ln.maxLife) { this.scene.remove(ln.mesh); this.skyLanterns.splice(i, 1); }
    }

    for (let i = this.flyingCoins.length - 1; i >= 0; i--) {
      const fc = this.flyingCoins[i]; fc.t += dt * 1.15; const p = Math.min(1, fc.t);
      fc.mesh.position.lerpVectors(fc.p0, fc.p1, p); fc.mesh.position.y += Math.sin(p * Math.PI) * 2.4;
      fc.mesh.rotation.x += dt * 14; fc.mesh.rotation.y += dt * 9;
      if (fc.t >= 1) { this.scene.remove(fc.mesh); this.flyingCoins.splice(i, 1); }
    }

    // Outdoor-only Eiffel Tower, Fountain & Weather updates
    if (isOutdoor) {
      if (this.sparkleShowTimer > 0) this.sparkleShowTimer = Math.max(0, this.sparkleShowTimer - dt);
      const sparkleBoost = this.sparkleShowTimer > 0;
      if (this.eiffelBeacon) this.eiffelBeacon.scale.setScalar((sparkleBoost ? 12 : 8.5) + Math.sin(t * (sparkleBoost ? 7 : 3.5)) * 1.5);
      if (this.eiffelSearchlightRig) this.eiffelSearchlightRig.rotation.y = t * (sparkleBoost ? 1.1 : 0.55);
      if (this.eiffelSparkleMat) {
        const baseOp = sparkleBoost ? 0.5 : (this.timeOfDay === 'day' ? 0.08 : 0.28);
        this.eiffelSparkleMat.opacity = baseOp + Math.abs(Math.sin(t * (sparkleBoost ? 7.5 : 3.2))) * 0.48;
        this.eiffelSparkleMat.size = sparkleBoost ? 3.2 : 2.1;
      }

      for (let i = 0; i < this.fountainRings.length; i++) {
        const fr = this.fountainRings[i];
        const f = (t * 0.55 + fr.phase) % 1;
        fr.mesh.scale.setScalar(0.6 + f * 3.6); fr.mesh.material.opacity = (1 - f) * 0.48;
      }

      if (this.rainDrops && this.rainDrops.visible) {
        this.rainDrops.position.set(camX, 0, camZ);
        const rPos = this.rainPositions, dropDy = 24 * dt;
        for (let i = 0; i < rPos.length; i += 6) {
          rPos[i + 1] -= dropDy; rPos[i + 4] -= dropDy;
          if (rPos[i + 1] < 0.2) { rPos[i + 1] = 22; rPos[i + 4] = 21.45; }
        }
        this.rainDrops.geometry.attributes.position.needsUpdate = true;
      }

      if (this.leafInst && this.leafInst.visible) {
        for (let i = 0; i < this.fallingLeaves.length; i++) {
          const lf = this.fallingLeaves[i]; lf.y -= lf.spd * dt; if (lf.y < 0.2) lf.y = 14;
          this.leafDummy.position.set(lf.x + Math.sin(t + lf.ph) * 0.45, lf.y, camZ + lf.z);
          this.leafDummy.rotation.set(t + lf.ph, t * 0.7, lf.ph);
          this.leafDummy.updateMatrix(); this.leafInst.setMatrixAt(i, this.leafDummy.matrix);
        }
        this.leafInst.instanceMatrix.needsUpdate = true;
      }
    }

    // Indoor-only Louvre Gallery, Golden Dust Motes, Atelier Sparkles & Birthday Cake updates
    if (this.louvreInteriorGroup.visible && (camZ < 28 || this.grandFinale.active)) {
      if (this.museumDustPoints && this.museumDustData.length) {
        const dArr = this.museumDustPoints.geometry.attributes.position.array;
        for (let i = 0; i < this.museumDustData.length; i++) {
          const md = this.museumDustData[i];
          const ph = t * md.speed + md.phase;
          dArr[i * 3] = md.baseX + Math.sin(ph) * md.ampX;
          dArr[i * 3 + 1] = md.baseY + Math.cos(ph * 0.8) * md.ampY;
        }
        this.museumDustPoints.geometry.attributes.position.needsUpdate = true;
      }
      if (this.atelierSparkleTime >= 0 && this.atelierSparklePoints) {
        this.atelierSparkleTime += dt;
        const sArr = this.atelierSparklePoints.geometry.attributes.position.array;
        for (let i = 0; i < this.atelierSparkleVels.length; i++) {
          const sv = this.atelierSparkleVels[i];
          sArr[i * 3] += sv.x * dt;
          sArr[i * 3 + 1] += (sv.y - 0.65 * this.atelierSparkleTime) * dt;
          sArr[i * 3 + 2] += sv.z * dt;
        }
        this.atelierSparklePoints.geometry.attributes.position.needsUpdate = true;
        this.atelierSparklePoints.material.opacity = Math.max(0, 1 - this.atelierSparkleTime / 3.4);
        if (this.atelierSparkleTime > 3.4) this.atelierSparkleTime = -1;
      }
      for (let i = 0; i < this.floatingProps.length; i++) { const fp = this.floatingProps[i]; fp.mesh.position.y = fp.baseY + Math.sin(t * fp.speed) * 0.09; fp.mesh.rotation.y += dt * 0.4; }
      for (let i = 0; i < this.parchments.length; i++) { const pc = this.parchments[i]; pc.mesh.position.y = pc.baseY + Math.sin(t * 1.8 + pc.phase) * 0.07; }

      if (this.cakeGroup) this.cakeGroup.rotation.y = Math.sin(t * 0.52) * 0.24;
      for (let i = 0; i < this.cakeFlames.length; i++) {
        const f = this.cakeFlames[i];
        f.group.visible = this.candlesLit;
        if (this.candlesLit) {
          const fl = Math.sin(t * 13 + f.phase) * 0.1 + Math.sin(t * 21 + f.phase) * 0.06;
          f.group.scale.set(1 + fl * 0.45, Math.max(0.45, 1 + fl - this.candleWind * 0.35), 1 + fl * 0.45);
          f.group.rotation.z = Math.sin(t * 9 + f.phase) * 0.08 + this.candleWind * 0.55;
          f.glow.material.opacity = 0.85 + fl * 0.5;
        }
      }
      if (this.smokeTime >= 0) {
        this.smokeTime += dt;
        for (let i = 0; i < this.smokePuffs.length; i++) { const sm = this.smokePuffs[i]; const p = Math.min(1, this.smokeTime / 3.0); sm.sprite.position.y = sm.baseY + p * 1.4; sm.sprite.scale.setScalar(0.35 + p * 1.1); sm.sprite.material.opacity = Math.sin(p * Math.PI) * 0.45; }
        if (this.smokeTime >= 3.0) this.smokeTime = -1;
      }
      if (this.fireworksTime >= 0) {
        this.fireworksTime += dt;
        const arr = this.fireworksPoints.geometry.attributes.position.array;
        for (let i = 0; i < this.fireworkVels.length; i++) { const v = this.fireworkVels[i]; arr[i * 3] += v.x * dt; arr[i * 3 + 1] += (v.y - 3.6 * this.fireworksTime) * dt; arr[i * 3 + 2] += v.z * dt; }
        this.fireworksPoints.geometry.attributes.position.needsUpdate = true;
        this.fireworksPoints.material.opacity = Math.max(0, 1 - this.fireworksTime / 3.6);
        if (this.fireworksTime > 3.6) this.fireworksTime = -1;
      }
    }

    this.renderFrame();
  }
}
