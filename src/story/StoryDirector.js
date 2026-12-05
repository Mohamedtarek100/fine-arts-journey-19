/**
 * =========================================================================
 *  MODULAR AAA PC-STYLE STORY DIRECTOR (src/story/StoryDirector.js v34)
 *  - Strict Finite State Machine (FSM) driving the entire 8-Chapter Campaign
 *  - Per-family-code localStorage save/resume + 3 Branching Endings
 *  - Minimalist 4-element PC HUD (Mission Card, 3D Waypoint, [E] Pill, Subtitles)
 *  - Discreet Pause Menu w/ Free Roam toggle & anti-stuck "Skip Scene" failsafe
 *  - Strict safe DOM creation (Zero HTML-injection) • Zero exclamation marks in Arabic copy
 *  - Designed & Developed by ENG / Mohamed Tarek • HEY Edition
 * =========================================================================
 */

const SAVE_PREFIX = 'yomna_story_fsm_v34_';
const ENDINGS_KEY = 'yomna_story_endings_v1';

const UV_PAINTINGS = [
  {
    id: 'childhood',
    labelAr: 'لوحة شغف الطفولة (01)',
    x: -4.8,
    z: -20.0,
    wallX: -8.24,
    closePos: { x: -4.2, y: 3.65, z: -20.0 },
    pullPos: { x: -1.1, y: 3.95, z: -17.6 },
    lookPos: { x: -8.24, y: 3.7, z: -20.0 },
    poeticAr: 'من أول خط بقلمكِ الصغير في الطفولة، كانت الموهبة تناديكِ بهدوء وثقة نحو عالم الفن.',
  },
  {
    id: 'passion',
    labelAr: 'لوحة تطور الشغف (02)',
    x: 4.8,
    z: -34.0,
    wallX: 8.24,
    closePos: { x: 4.2, y: 3.65, z: -34.0 },
    pullPos: { x: 1.1, y: 3.95, z: -31.6 },
    lookPos: { x: 8.24, y: 3.7, z: -34.0 },
    poeticAr: 'لم يكن الرسم يوماً مجرد هواية عابرة، بل كان لغتكِ الصادقة التي يراها الجميع في كل لوحة.',
  },
  {
    id: 'thanaweya',
    labelAr: 'لوحة تالتة ثانوي (03)',
    x: -4.8,
    z: -48.0,
    wallX: -8.24,
    closePos: { x: -4.2, y: 3.65, z: -48.0 },
    pullPos: { x: -1.1, y: 3.95, z: -45.6 },
    lookPos: { x: -8.24, y: 3.7, z: -48.0 },
    poeticAr: 'تالتة ثانوي محطة عابرة في قصتكِ، أما إرادتكِ وموهبتكِ فهما البوصلة التي لا تخطئ الطريق.',
  },
  {
    id: 'fine-arts',
    labelAr: 'لوحة كلية الفنون الجميلة (04)',
    x: 4.8,
    z: -62.0,
    wallX: 8.24,
    closePos: { x: 4.2, y: 3.65, z: -62.0 },
    pullPos: { x: 1.1, y: 3.95, z: -59.6 },
    lookPos: { x: 8.24, y: 3.7, z: -62.0 },
    poeticAr: 'كلية الفنون الجميلة ليست حلماً بعيداً، بل مقعد ينتظر توقيع الفنانة يمنى بإذن الله.',
  },
];

export const DIRECTOR_ENDINGS = {
  artist: {
    id: 'artist',
    shortAr: '🎨 الفنانة الأسطورية',
    badgeAr: '🏆 النهاية الأولى • مسار الإبداع والفنون الجميلة',
    titleAr: 'نهاية الفنانة الأسطورية — وسام أتيليه اللوفر',
    subtitleAr: 'عبرت يمنى باريس بعين الفن والجمال، فأضاءت الدرونز سماء اللوفر بباليت الألوان واسمها المتلألئ.',
    epilogueAr: '«الفنانة الحقيقية لا تنتظر إذناً من أي اختبار لتبدع. عامكِ الـ 19 يا يمنى هو اللوحة الأجمل، وكلية الفنون الجميلة تنتظر بصمتكِ الذهبية.»',
    palette: ['#2e1f14', '#181124', '#0b0812'],
    accent: '#f5c76b',
  },
  conqueror: {
    id: 'conqueror',
    shortAr: '🚀 البطلة الواثقة',
    badgeAr: '🏆 النهاية الثانية • مسار ألف وسيلة للقمة',
    titleAr: 'نهاية البطلة الواثقة — ألف وسيلة لتحقيق الهدف',
    subtitleAr: 'اختارت يمنى الثبات والهدوء في كل محطة، فانطلقت الصواريخ وتشكّل رقم 19 الذهبي فوق نافورات اللوفر تحية لقوتها.',
    epilogueAr: '«ثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف. أنتِ أقوى من أي قلق، وبإصراركِ الهادئ ستصلين إلى كل ما تحلمين به.»',
    palette: ['#102521', '#0e1828', '#070b14'],
    accent: '#8ee8c2',
  },
  family: {
    id: 'family',
    shortAr: '💛 دفء العائلة الأبدي',
    badgeAr: '🏆 النهاية الثالثة • مسار المحبة والامتنان',
    titleAr: 'نهاية دفء العائلة الأبدي — نجمة وهرم اللوفر الملكي',
    subtitleAr: 'حملت يمنى محبة عائلتها في كل خطوة، فحلّقت الفوانيس المضاعفة وتشكّلت نجمة وهرم اللوفر المضيئة بالدرونز في سماء باريس.',
    epilogueAr: '«مهما كبرتِ وعلت أحلامكِ، سيظل بيتكِ وعائلتكِ هم المرسى الأدفأ دائماً. كل عامٍ وأنتِ فرحة عصام وهبة ويوسف وإسلام وسلوى ومحمد وندى.»',
    palette: ['#2c131d', '#190e1c', '#0b0710'],
    accent: '#ffd88a',
  },
};

const STORY_CHOICES = {
  ch2_choice1: {
    chapter: 2,
    badgeAr: '📖 الفصل 2 من 8 • قرار القصة الأول (شرفة النجوم)',
    promptAr: 'من شرفة منزل باريس أمام كوكبة «النجمة يمنى 19».. بأي أجواء تكملين رحلتكِ إلى اللوفر',
    subAr: 'اختياركِ الآن سيغيّر إضاءة سماء باريس ويؤثر في مسار النهاية.',
    choices: [
      { id: 'c1-art', path: 'artist', icon: '🎨', sky: 'sunset', titleAr: 'غروب باريس الذهبي بعيون فنانة', descAr: 'ألوان الغروب الدافئة تلهمني وتذكّرني بأن العالم لوحة تنتظر ريشتي.', tagAr: '✦ مسار الفنانة الأسطورية' },
      { id: 'c1-conq', path: 'conqueror', icon: '🚀', sky: 'day', titleAr: 'نهار باريس الصافي بعزيمة واثقة', descAr: 'أريد رؤية الطريق بوضوح تام؛ الثانوية بداية صغيرة ولديّ ألف طريق للهدف.', tagAr: '✦ مسار ألف وسيلة للقمة' },
      { id: 'c1-fam', path: 'family', icon: '💛', sky: 'night', titleAr: 'ليل باريس المرصّع بالنجوم ودفء الأهل', descAr: 'سكون النجوم يذكّرني بدعوات بابا وماما وإخوتي التي تنير طريقي دائماً.', tagAr: '✦ مسار دفء العائلة الأبدي' },
    ],
  },
  ch5_choice2: {
    chapter: 5,
    badgeAr: '📖 الفصل 5 من 8 • قرار القصة الثاني (أسرار اللوحات الأربع)',
    promptAr: 'بعد كشف الأسرار الخفية في اللوحات الأربع بعدسة UV.. ما الحقيقة التي تحملينها في قلبكِ',
    subAr: 'تترابط الآن رحلة الطفولة والشغف وتالتة ثانوي وحلم الفنون الجميلة في اختياركِ.',
    choices: [
      { id: 'c2-art', path: 'artist', icon: '🖼️', titleAr: 'موهبتي هي هويتي التي لا تنطفئ', descAr: 'الفن هو الصوت الأصدق لروحي، وسأرسم بصمتي الخاصة على جدار اللوفر الآن.', tagAr: '✦ مسار الفنانة الأسطورية' },
      { id: 'c2-conq', path: 'conqueror', icon: '📜', titleAr: 'ثانوية عامة وسيلة من ضمن 1000 وسيلة', descAr: 'قيمتي أكبر من أي رقم، وسأحقق حلمي بهدوء وإصرار على طريقتي.', tagAr: '✦ مسار ألف وسيلة للقمة' },
      { id: 'c2-fam', path: 'family', icon: '🕊️', titleAr: 'طمأنينتي تبدأ بسند عائلتي ومحبتهم', descAr: 'كل خطوة تصبح أسهل حين أعرف أن عائلتي فخورة بي في كل وقت.', tagAr: '✦ مسار دفء العائلة الأبدي' },
    ],
  },
  ch7_choice3: {
    chapter: 7,
    badgeAr: '📖 الفصل 7 من 8 • القرار الحاسم للنهاية (القبة الملكية)',
    promptAr: 'بعد رسائل العائلة وبرطمان الطمأنينة والورقة الذهبية.. بأي عهد تستقبلين عامكِ الـ 19',
    subAr: 'هذا القرار الحاسم يحدد نهاية رحلتكِ السينمائية وشكل الاحتفال السماوي بعد إطفاء الشمعتين.',
    choices: [
      { id: 'c3-art', path: 'artist', icon: '👑', titleAr: 'عهد انطلاقة الفنانة يمنى للفنون الجميلة', descAr: 'أختار أن يكون عامي التاسع عشر هو عام الإبداع والمعارض القادمة.', tagAr: '✦ يفتح نهاية الفنانة الأسطورية' },
      { id: 'c3-conq', path: 'conqueror', icon: '🌟', titleAr: 'عهد البطلة الواثقة بألف وسيلة للقمة', descAr: 'أختار أن أعبر هذه السنة بسلام وفخر وأثبت أن البداية أجمل مما نتخيل.', tagAr: '✦ يفتح نهاية البطلة الواثقة' },
      { id: 'c3-fam', path: 'family', icon: '🏛️', titleAr: 'عهد دفء العائلة ونجمة اللوفر الأبدية', descAr: 'أختار أن تبقى لمتنا وفرحتنا معاً هي الكنز الأكبر في كل عام.', tagAr: '✦ يفتح نهاية دفء العائلة الأبدي' },
    ],
  },
};

const CHAPTER_TITLES = {
  1: 'الفصل 1 من 8 • مفاتيح باريس',
  2: 'الفصل 2 من 8 • شرفة النجوم',
  3: 'الفصل 3 من 8 • قطار اللوفر السريع',
  4: 'الفصل 4 من 8 • عهد العائلة وبوابة الهرم',
  5: 'الفصل 5 من 8 • أسرار اللوحات الأربع',
  6: 'الفصل 6 من 8 • بصمة الفنانة',
  7: 'الفصل 7 من 8 • قلب العائلة وبرطمان الطمأنينة',
  8: 'الفصل 8 من 8 • القبة الملكية والاحتفال الكبير',
};

const ORDERED_STEPS = [
  'ch1_intro',
  'ch1_enter_bmw',
  'ch1_drive_house',
  'ch2_balcony',
  'ch2_telescope',
  'ch2_choice1',
  'ch3_train',
  'ch4_fountain',
  'ch4_locks',
  'ch5_uv',
  'ch5_choice2',
  'ch6_atelier',
  'ch7_vault',
  'ch7_jar',
  'ch7_scroll',
  'ch7_choice3',
  'ch8_cake',
  'ch8_finale',
  'completed',
];

function createNode(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}

export class StoryDirector {
  constructor(bridge) {
    this.bridge = bridge;
    this.mode = 'story'; // 'story' (default on entry) | 'freeroam'
    this.step = 'ch1_intro';
    this.choices = {};
    this.scannedPaintings = new Set();
    this.unlockedEndings = new Set();
    this.pendingModalCompletion = null;
    this.activeInteract = null;
    this.subtitleTimer = 0;
    this.tickTimer = 0;
    this.introStartedForSession = false;
    this.pauseOpen = false;
    this.endingCardOpen = false;
    this.lastEndingId = 'artist';
    this.driveSubtitlePlayed = false;
    this.cinemaToken = 0;
    this.cinemaTitleTimer = 0;
    this.pendingPaintingReveal = null;
    this.hallRevealPlayed = false;
    this.domeEntrancePlayed = false;

    this.loadUnlockedEndings();
    this.buildDom();
    this.bindBridgeEvents();
    this.bindKeyboard();
    this.setMode('story', true);
    this.tickTimer = window.setInterval(() => this.tick(), 160);
  }

  /* ==================== SAFE DOM CONSTRUCTION ==================== */
  buildDom() {
    this.hudRoot = createNode('div', 'sd-hud-root');

    // 1. Top-Right Compact Mission Card
    this.missionCard = createNode('aside', 'sd-mission-card');
    this.missionCard.id = 'sd-mission-card';
    this.missionCard.setAttribute('aria-live', 'polite');
    const mTop = createNode('div', 'sd-mission-top');
    this.chapterTagEl = createNode('span', 'sd-chapter-tag', CHAPTER_TITLES[1]);
    this.chapterTagEl.id = 'sd-chapter-tag';
    this.distBadgeEl = createNode('span', 'sd-dist-badge', '');
    this.distBadgeEl.id = 'sd-dist-badge';
    mTop.append(this.chapterTagEl, this.distBadgeEl);
    this.objectiveEl = createNode('p', 'sd-objective-line', '');
    this.objectiveEl.id = 'sd-objective-line';
    const track = createNode('div', 'sd-progress-track');
    this.progressFillEl = createNode('div', 'sd-progress-fill');
    track.appendChild(this.progressFillEl);
    this.missionCard.append(mTop, this.objectiveEl, track);

    // 2. Single Discreet Top-Left Pause Icon (☰)
    this.pauseBtn = createNode('button', 'sd-pause-btn', '☰');
    this.pauseBtn.id = 'sd-pause-btn';
    this.pauseBtn.type = 'button';
    this.pauseBtn.setAttribute('aria-label', 'قائمة الإيقاف المؤقت وخيارات القصة');
    this.pauseBtn.addEventListener('click', () => this.togglePause(true));

    // 3. Contextual Proximity Interact Pill ([E] / Tap)
    this.interactPill = createNode('button', 'sd-interact-pill');
    this.interactPill.id = 'sd-interact-pill';
    this.interactPill.type = 'button';
    this.interactKeyCap = createNode('span', 'sd-key-cap', 'E');
    this.interactLabelEl = createNode('span', '', '');
    this.interactPill.append(this.interactKeyCap, this.interactLabelEl);
    this.interactPill.addEventListener('click', () => this.triggerContextualInteract());

    // 4. Non-Blocking Cinematic Bottom Subtitles
    this.subtitleBar = createNode('div', 'sd-subtitle-bar');
    this.subtitleBar.id = 'sd-subtitle-bar';
    this.subtitleBar.setAttribute('role', 'status');
    this.subtitleBar.setAttribute('aria-live', 'polite');
    this.subAvatarEl = createNode('img', 'sd-sub-avatar');
    this.subAvatarEl.src = './assets/guides/bobs-cat.jpg';
    this.subAvatarEl.alt = 'القطة بوبس';
    const subBody = createNode('div', 'sd-sub-body');
    this.subSpeakerEl = createNode('span', 'sd-sub-speaker', '🐾 القطة بوبس');
    this.subTextEl = createNode('p', 'sd-sub-text', '');
    subBody.append(this.subSpeakerEl, this.subTextEl);
    this.subtitleBar.append(this.subAvatarEl, subBody);

    this.hudRoot.append(this.missionCard, this.pauseBtn, this.interactPill, this.subtitleBar);

    // 5. Clean PC-Style Pause Menu Overlay
    this.pauseOverlay = createNode('div', 'sd-pause-overlay');
    this.pauseOverlay.id = 'sd-pause-overlay';
    this.pauseOverlay.setAttribute('role', 'dialog');
    this.pauseOverlay.setAttribute('aria-modal', 'true');
    this.pauseOverlay.setAttribute('aria-hidden', 'true');
    const pCard = createNode('div', 'sd-pause-card');
    pCard.append(
      createNode('span', 'sd-pause-kicker', '⏸ إيقاف مؤقت • وضع القصة السينمائية'),
      createNode('h2', 'sd-pause-title', 'رحلة يمنى — باريس واللوفر 3D')
    );
    this.pauseChapterSub = createNode('p', 'sd-pause-sub', '');
    pCard.appendChild(this.pauseChapterSub);

    const stack = createNode('div', 'sd-pause-stack');
    const mkBtn = (id, cls, text, fn) => {
      const b = createNode('button', `sd-pause-action ${cls}`.trim(), text);
      b.id = id; b.type = 'button'; b.addEventListener('click', fn);
      return b;
    };

    const resumeBtn = mkBtn('sd-resume-btn', 'primary', '▶ متابعة القصة الآن', () => this.togglePause(false));
    const freeRoamBtn = mkBtn('sd-freeroam-btn', 'accent-free', '🌍 وضع التجوال الحر (فتح كل الأدوات والرحلة الحرة)', () => {
      this.togglePause(false);
      this.setMode('freeroam');
      this.bridge.showToast('🌍 تم تفعيل وضع التجوال الحر. يمكنك الآن استخدام كل الأدوات وجولة الـ 12 محطة بحرية.', 5000);
    });
    const skipBtn = mkBtn('sd-skip-scene-btn', '', '⚡ تخطي للمشهد التالي', () => {
      this.togglePause(false);
      this.skipToNextBeat();
    });

    const rowAudioPerf = createNode('div', 'sd-pause-row-2');
    this.pauseAudioBtn = mkBtn('sd-pause-audio-btn', 'subtle', '🔊 الموسيقى والأصوات', () => {
      const state = this.bridge.openFeature('toggleAudio');
      this.pauseAudioBtn.textContent = state ? '🔊 الموسيقى: شغّالة' : '🔇 الموسيقى: متوقفة';
    });
    this.pauseQualityBtn = mkBtn('sd-pause-quality-btn', 'subtle', '🚀 الأداء والجودة', () => {
      const label = this.bridge.openFeature('cycleQuality');
      if (label) this.pauseQualityBtn.textContent = label;
    });
    rowAudioPerf.append(this.pauseAudioBtn, this.pauseQualityBtn);

    const rowSys = createNode('div', 'sd-pause-row-2');
    this.pausePwaBtn = mkBtn('sd-pause-pwa-btn', 'subtle', '📲 تثبيت التطبيق PWA', () => {
      this.togglePause(false);
      this.bridge.openFeature('installPwa');
    });
    const switchCodeBtn = mkBtn('sd-pause-switch-btn', 'subtle', '🔒 تبديل الكود', () => {
      this.togglePause(false);
      this.bridge.openFeature('switchCode');
    });
    rowSys.append(this.pausePwaBtn, switchCodeBtn);

    const restartBtn = mkBtn('sd-pause-restart-btn', 'subtle', '🔄 إعادة القصة من الفصل الأول', () => {
      this.togglePause(false);
      this.resetCampaign(true);
    });

    stack.append(resumeBtn, freeRoamBtn, skipBtn, rowAudioPerf, rowSys, restartBtn);
    pCard.appendChild(stack);
    this.pauseOverlay.appendChild(pCard);
    this.pauseOverlay.addEventListener('click', (e) => { if (e.target === this.pauseOverlay) this.togglePause(false); });

    // 6. Auto-Finale Personalized Ending Certificate Overlay
    this.endingOverlay = createNode('div', 'sd-ending-overlay');
    this.endingOverlay.id = 'sd-ending-overlay';
    this.endingOverlay.setAttribute('role', 'dialog');
    this.endingOverlay.setAttribute('aria-modal', 'true');
    this.endingOverlay.setAttribute('aria-hidden', 'true');
    const eCard = createNode('div', 'sd-ending-card');
    this.endBadgeEl = createNode('span', 'sd-pause-kicker', '');
    this.endTitleEl = createNode('h2', 'sd-ending-title', '');
    this.endTitleEl.id = 'sd-ending-title';
    this.endSubEl = createNode('p', 'sd-ending-sub', '');
    this.endQuoteEl = createNode('blockquote', 'sd-ending-quote', '');
    this.endStripEl = createNode('div', 'map-seals-strip');
    const eActions = createNode('div', 'sd-ending-actions');
    const certBtn = mkBtn('sd-end-cert-btn', 'primary', '🏆 حفظ شهادة النهاية (PNG) ↓', () => {
      this.bridge.openFeature('downloadEndingCert', DIRECTOR_ENDINGS[this.lastEndingId] || DIRECTOR_ENDINGS.artist);
    });
    const unlockFreeBtn = mkBtn('sd-end-freeroam-btn', 'accent-free', '🌍 استكشاف باريس بحرية (فتح وضع التجوال الحر)', () => {
      this.closeEndingCard();
      this.setMode('freeroam');
      this.bridge.showToast('🌍 تم فتح وضع التجوال الحر بالكامل — استمتع بباريس واللوفر بكل الأدوات والمواصلات.', 5500);
    });
    const replayStoryBtn = mkBtn('sd-end-replay-btn', 'subtle', '🔄 إعادة القصة لاكتشاف نهاية أخرى', () => {
      this.closeEndingCard();
      this.resetCampaign(false);
      this.setMode('story', true);
      this.enterCurrentStep();
    });
    eActions.append(certBtn, unlockFreeBtn, replayStoryBtn);
    eCard.append(this.endBadgeEl, this.endTitleEl, this.endSubEl, this.endQuoteEl, this.endStripEl, eActions);
    this.endingOverlay.appendChild(eCard);

    // 7. v35 AAA Cinema Chapter Title Overlay + Discreet Skip Pill
    this.cinemaTitleCard = createNode('div', 'sd-cinema-title-card');
    this.cinemaTitleCard.id = 'sd-cinema-title-card';
    this.cinemaTitleCard.setAttribute('aria-live', 'polite');
    this.cinemaTitleKickerEl = createNode('span', 'sd-cinema-title-kicker', '');
    this.cinemaTitleMainEl = createNode('h2', 'sd-cinema-title-main', '');
    this.cinemaTitleCard.append(this.cinemaTitleKickerEl, this.cinemaTitleMainEl);

    this.cutsceneSkipBtn = createNode('button', 'sd-cutscene-skip-btn', '⏭ تخطي المشهد • Space');
    this.cutsceneSkipBtn.id = 'sd-cutscene-skip-btn';
    this.cutsceneSkipBtn.type = 'button';
    this.cutsceneSkipBtn.setAttribute('aria-label', 'تخطي المشهد السينمائي الحالي');
    this.cutsceneSkipBtn.addEventListener('click', () => this.skipActiveCutscene());

    document.body.append(this.hudRoot, this.pauseOverlay, this.endingOverlay, this.cinemaTitleCard, this.cutsceneSkipBtn);
  }

  /* ==================== PER-AUTHENTICATED-CODE PERSISTENCE ==================== */
  getSaveKey() {
    const role = this.bridge.getActiveRole();
    return `${SAVE_PREFIX}${role?.id || 'guest'}`;
  }

  loadUnlockedEndings() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(ENDINGS_KEY) || '[]');
      if (Array.isArray(raw)) raw.forEach((id) => { if (DIRECTOR_ENDINGS[id]) this.unlockedEndings.add(id); });
    } catch { /* ignore */ }
  }

  saveUnlockedEndings() {
    try { window.localStorage.setItem(ENDINGS_KEY, JSON.stringify(Array.from(this.unlockedEndings))); } catch { /* ignore */ }
  }

  loadRoleState() {
    // Always restart the story cleanly from Chapter 1 on every site entry for every visitor
    this.step = 'ch1_intro';
    this.choices = {};
    this.scannedPaintings = new Set();
    this.pendingModalCompletion = null;
    this.pendingPaintingReveal = null;
    this.driveSubtitlePlayed = false;
    this.hallRevealPlayed = false;
    this.domeEntrancePlayed = false;
    try {
      window.localStorage.removeItem(this.getSaveKey());
    } catch { /* ignore */ }
  }

  saveRoleState() {
    try {
      window.localStorage.removeItem(this.getSaveKey());
    } catch { /* ignore */ }
  }

  resetCampaign(startImmediately = false) {
    this.closeEndingCard();
    this.step = 'ch1_intro';
    this.choices = {};
    this.scannedPaintings.clear();
    this.pendingModalCompletion = null;
    this.pendingPaintingReveal = null;
    this.driveSubtitlePlayed = false;
    this.hallRevealPlayed = false;
    this.domeEntrancePlayed = false;
    this.introStartedForSession = false;
    this.cleanupCinemaOverlay();
    this.saveRoleState();
    this.bridge.setUVMode(false);
    this.bridge.setMuseumAtmosphere('default', 0);
    this.bridge.setTimeOfDay('sunset');
    this.bridge.teleportTo(-1.2, 383.2, 0.06, false);
    if (startImmediately) this.enterCurrentStep();
  }

  /* ==================== AAA CINEMA SHOT ORCHESTRATOR (ZERO SOFT-LOCKS) ==================== */
  showCinemaTitle(kickerAr, mainAr, durMs = 3600) {
    if (!this.cinemaTitleCard) return;
    clearTimeout(this.cinemaTitleTimer);
    this.cinemaTitleKickerEl.textContent = kickerAr || '';
    this.cinemaTitleMainEl.textContent = mainAr || '';
    this.cinemaTitleCard.classList.add('visible');
    this.cinemaTitleTimer = window.setTimeout(() => this.hideCinemaTitle(), durMs);
  }

  hideCinemaTitle() {
    clearTimeout(this.cinemaTitleTimer);
    if (this.cinemaTitleCard) this.cinemaTitleCard.classList.remove('visible');
  }

  cleanupCinemaOverlay() {
    this.cinemaToken++;
    this.hideCinemaTitle();
    document.body.classList.remove('sd-cutscene-active');
    const lb = document.getElementById('cinema-letterbox');
    if (lb && !document.body.classList.contains('story-choice-active') && !document.body.classList.contains('grand-finale-active')) {
      lb.classList.remove('active');
    }
  }

  skipActiveCutscene() {
    if (this.mode !== 'story') return;
    if (document.body.classList.contains('sd-cutscene-active') || document.body.classList.contains('grand-finale-active')) {
      this.bridge.skipCinemaSequence();
    }
  }

  runCinemaShot({ keyframes, titleKicker = '', titleMain = '', subtitle = '', subtitleDurMs = 5200, onStart = null, onDone = null }) {
    this.cleanupCinemaOverlay();
    const myToken = this.cinemaToken;
    let settled = false;

    this.hideInteractPill();
    document.body.classList.add('sd-cutscene-active');
    const lb = document.getElementById('cinema-letterbox');
    if (lb) lb.classList.add('active');

    if (titleMain) this.showCinemaTitle(titleKicker, titleMain, Math.max(2600, subtitleDurMs - 600));
    if (subtitle) this.playSubtitle(subtitle, subtitleDurMs);
    if (typeof onStart === 'function') onStart();

    const finishOnce = (info = {}) => {
      if (settled || myToken !== this.cinemaToken) return;
      settled = true;
      this.hideCinemaTitle();
      document.body.classList.remove('sd-cutscene-active');
      if (lb && !document.body.classList.contains('story-choice-active') && !document.body.classList.contains('grand-finale-active')) {
        lb.classList.remove('active');
      }
      if (typeof onDone === 'function') onDone(info);
    };

    this.bridge.playCinemaSequence(keyframes, finishOnce);
  }

  /* ==================== MODE SWITCHING (STORY DEFAULT vs FREE ROAM) ==================== */
  setMode(mode, silent = false) {
    this.mode = mode === 'freeroam' ? 'freeroam' : 'story';
    const isStory = this.mode === 'story';
    document.body.classList.toggle('story-mode-active', isStory);
    document.body.classList.toggle('freeroam-mode-active', !isStory);
    this.bridge.setMode(this.mode);
    if (!isStory) {
      this.cleanupCinemaOverlay();
      this.bridge.clearWaypoint();
      this.bridge.releaseCamera();
      this.bridge.setMuseumAtmosphere('default', 0);
      this.hideInteractPill();
      this.hideSubtitle();
    } else if (!silent && !this.bridge.isPortalOrGateActive()) {
      this.enterCurrentStep();
    }
  }

  togglePause(open) {
    if (this.mode !== 'story') return;
    this.pauseOpen = open === undefined ? !this.pauseOpen : Boolean(open);
    this.pauseOverlay.classList.toggle('open', this.pauseOpen);
    this.pauseOverlay.setAttribute('aria-hidden', String(!this.pauseOpen));
    if (this.pauseOpen) {
      const chNum = this.getCurrentChapterNumber();
      this.pauseChapterSub.textContent = `${CHAPTER_TITLES[chNum] || CHAPTER_TITLES[8]} — يمكنك المتابعة أو فتح وضع التجوال الحر أو تخطي المشهد الحالي.`;
      if (this.pausePwaBtn) this.pausePwaBtn.classList.toggle('panel-hidden', Boolean(this.bridge.isStandalonePwa()));
    }
  }

  closeEndingCard() {
    this.endingCardOpen = false;
    this.endingOverlay.classList.remove('open');
    this.endingOverlay.setAttribute('aria-hidden', 'true');
  }

  /* ==================== SUBTITLES & COMPANION AVATAR (BOBS OR ANAS FOR YOUSSEF) ==================== */
  syncGuideIdentity() {
    const role = this.bridge.getActiveRole();
    const isAnas = role?.id === 'youssef';
    this.subAvatarEl.src = isAnas ? './assets/guides/anas-habib.jpg' : './assets/guides/bobs-cat.jpg';
    this.subAvatarEl.alt = isAnas ? 'أنس حبيب' : 'القطة بوبس';
    this.subSpeakerEl.textContent = isAnas ? '🧭 أنس حبيب' : '🐾 القطة بوبس';
    return isAnas;
  }

  playSubtitle(text, durMs = 6200) {
    if (!text || this.mode !== 'story') return;
    this.syncGuideIdentity();
    this.subTextEl.textContent = text;
    this.subtitleBar.classList.add('visible');
    clearTimeout(this.subtitleTimer);
    this.subtitleTimer = window.setTimeout(() => this.hideSubtitle(), durMs);
    this.bridge.speakAr(text);
  }

  hideSubtitle() {
    clearTimeout(this.subtitleTimer);
    this.subtitleBar.classList.remove('visible');
  }

  showInteractPill(labelAr, actionFn) {
    this.activeInteract = actionFn;
    this.interactLabelEl.textContent = labelAr;
    this.interactPill.classList.add('visible');
  }

  hideInteractPill() {
    this.activeInteract = null;
    this.interactPill.classList.remove('visible');
  }

  triggerContextualInteract() {
    if (this.mode !== 'story' || !this.activeInteract || this.pauseOpen || this.endingCardOpen) return;
    const fn = this.activeInteract;
    this.hideInteractPill();
    fn();
  }

  /* ==================== COMPUTE DOMINANT ENDING FROM CHOICES 1, 2 & 3 ==================== */
  computeEndingId() {
    const scores = { artist: 0, conqueror: 0, family: 0 };
    const order = ['ch2_choice1', 'ch5_choice2', 'ch7_choice3'];
    let lastPath = 'artist';
    for (let i = 0; i < order.length; i++) {
      const c = this.choices[order[i]];
      if (c && scores[c.path] !== undefined) {
        scores[c.path] += i === 2 ? 1.5 : 1; // Final defining choice breaks ties!
        lastPath = c.path;
      }
    }
    const maxS = Math.max(scores.artist, scores.conqueror, scores.family);
    if (maxS <= 0) return 'artist';
    if (scores[lastPath] === maxS) return lastPath;
    if (scores.artist >= scores.conqueror && scores.artist >= scores.family) return 'artist';
    if (scores.conqueror >= scores.family) return 'conqueror';
    return 'family';
  }

  getCurrentChapterNumber() {
    if (this.step.startsWith('ch1')) return 1;
    if (this.step.startsWith('ch2')) return 2;
    if (this.step.startsWith('ch3')) return 3;
    if (this.step.startsWith('ch4')) return 4;
    if (this.step.startsWith('ch5')) return 5;
    if (this.step.startsWith('ch6')) return 6;
    if (this.step.startsWith('ch7')) return 7;
    return 8;
  }

  setMissionDisplay(chapterNum, objectiveAr, distMeters = null) {
    this.chapterTagEl.textContent = CHAPTER_TITLES[chapterNum] || CHAPTER_TITLES[8];
    this.objectiveEl.textContent = objectiveAr;
    this.progressFillEl.style.width = `${Math.min(100, Math.round((chapterNum / 8) * 100))}%`;
    if (typeof distMeters === 'number' && Number.isFinite(distMeters)) {
      this.distBadgeEl.textContent = distMeters <= 3 ? 'هنا الآن' : `${Math.round(distMeters)} م`;
      this.distBadgeEl.classList.remove('panel-hidden');
    } else {
      this.distBadgeEl.classList.add('panel-hidden');
    }
  }

  /* ==================== STRICT FSM STEP ENTRY ==================== */
  goToStep(nextStep) {
    if (!ORDERED_STEPS.includes(nextStep)) return;
    this.step = nextStep;
    this.pendingModalCompletion = null;
    this.hideInteractPill();
    this.saveRoleState();
    if (this.mode === 'story' && !this.bridge.isPortalOrGateActive()) {
      this.enterCurrentStep();
    }
  }

  enterCurrentStep() {
    if (this.mode !== 'story') return;
    const role = this.bridge.getActiveRole();
    const isAnas = this.syncGuideIdentity();
    const visitorAr = role?.nameAr || 'يمنى';
    const isYomna = Boolean(role?.isHonoree);

    this.cleanupCinemaOverlay();

    switch (this.step) {
      case 'ch1_intro': {
        this.setMissionDisplay(1, '🎬 مشهد الافتتاح — باريس ترحب بك في رحلة العام التاسع عشر');
        this.bridge.clearWaypoint();
        const introLine = isAnas
          ? 'أهلاً يا يوسف في باريس. النهارده هنعيش مع بعض قصة عيد ميلاد يمنى الـ 19 خطوة بخطوة لحد القبة الملكية في اللوفر.'
          : isYomna
            ? 'أهلاً بكِ في باريس يا يمنى. أنا القطة بوبس، ومفاتيح سيارتكِ الـ BMW تنتظركِ لنبدأ قصة عامكِ التاسع عشر حتى متحف اللوفر.'
            : `أهلاً بك يا ${visitorAr} في قلب باريس. أنا القطة بوبس، ومفاتيح سيارة BMW جاهزة لنبدأ معاً قصة عام يمنى الـ 19 حتى متحف اللوفر.`;
        this.runCinemaShot({
          titleKicker: 'الفصل الأول • باريس الذهبية',
          titleMain: 'مفاتيح رحلة العام التاسع عشر',
          subtitle: introLine,
          subtitleDurMs: 5200,
          keyframes: [
            {
              dur: 3.4,
              fromPos: { x: -24, y: 15.5, z: 344 },
              toPos: { x: -1.2, y: 1.68, z: 383.2 },
              fromLook: { x: -46, y: 18, z: 230 },
              toLook: { x: -1.6, y: 1.5, z: 375 },
              fromFov: 60,
              toFov: 52,
              ease: 'inOutCubic',
            },
          ],
          onDone: () => {
            if (this.step === 'ch1_intro') this.goToStep('ch1_enter_bmw');
          },
        });
        break;
      }

      case 'ch1_enter_bmw': {
        if (this.bridge.isInBMW()) { this.goToStep('ch1_drive_house'); return; }
        const bp = this.bridge.getBmwPosition();
        this.bridge.setWaypoint(bp.x, 0, bp.z, 0xffd970);
        this.setMissionDisplay(1, '🎯 اقترب من سيارة الـ BMW واركبها لبدء رحلة الشانزليزيه');
        this.playSubtitle(
          isAnas
            ? 'يلا يا بطل، اتجه لسيارة الـ BMW المضيئة قدامك واركبها وهنطلع سوا على منزل باريس.'
            : 'تقدّم نحو سيارة الـ BMW المضيئة أمامك واضغط للركوب، وسأجلس بجانبكِ لنقود في الشانزليزيه.',
          5500
        );
        break;
      }

      case 'ch1_drive_house': {
        this.bridge.setWaypoint(-11.5, 0, 300, 0xffd970);
        this.setMissionDisplay(1, '🎯 قُد سيارة الـ BMW على المسار الذهبي نحو منزل باريس المفتوح');
        if (!this.driveSubtitlePlayed) {
          this.driveSubtitlePlayed = true;
          this.playSubtitle('انظري للسماء فوقنا.. طائرات باريس تحمل لافتة: الثانوية ليست آخر الطريق بل هي البداية. اتبعي الأسهم الذهبية نحو منزل باريس.', 6800);
        }
        break;
      }

      case 'ch2_balcony': {
        if (this.bridge.isInHouseUpperFloor()) { this.goToStep('ch2_telescope'); return; }
        this.bridge.setWaypoint(-22.5, 0, 300, 0x8ee4ff);
        this.setMissionDisplay(2, '🎯 ادخل منزل باريس المفتوح واصعد إلى الشرفة العلوية');
        this.playSubtitle('وصلنا أمام منزل باريس المفتوح. انزل من السيارة واصعد للشرفة العلوية حيث ينتظرنا تلسكوب النجوم.', 5800);
        break;
      }

      case 'ch2_telescope': {
        this.bridge.setWaypoint(-22.9, 4.65, 298.4, 0x8ee4ff);
        this.setMissionDisplay(2, '🎯 استخدم تلسكوب «النجمة يمنى» على الشرفة لكشف كوكبة العام الـ 19');
        this.playSubtitle('إطلالة ساحرة على برج إيفل والشانزليزيه. اقتربي من التلسكوب النحاسي لتري الكوكبة المسجّلة باسم يمنى.', 5800);
        break;
      }

      case 'ch2_choice1': {
        this.bridge.clearWaypoint();
        this.setMissionDisplay(2, '📖 قرار القصة الأول — اختر أجواء رحلتكِ إلى اللوفر');
        this.openStoryChoiceBeat('ch2_choice1');
        break;
      }

      case 'ch3_train': {
        this.bridge.setWaypoint(3.35, 0, 298, 0x8ee4ff);
        this.setMissionDisplay(3, '🎯 توجّه لرصيف قطار اللوفر السريع واركبه (أو قُد الـ BMW) نحو ساحة المتحف');
        this.playSubtitle('حان وقت الوصول إلى متحف اللوفر. اتجه نحو المسار المضيء لركوب قطار اللوفر السريع مباشرة إلى الهرم الزجاجي.', 6200);
        break;
      }

      case 'ch4_fountain': {
        this.bridge.setWaypoint(6.8, 0, 11.2, 0x7ce0ff);
        this.setMissionDisplay(4, '🎯 ألقِ عملة أمنية في نافورة اللوفر الحية');
        this.playSubtitle('وصلنا إلى ساحة نابليون أمام نافورات اللوفر الحية والهرم الزجاجي. ابدئي بإلقاء عملة أمنية في النافورة.', 6000);
        break;
      }

      case 'ch4_locks': {
        this.bridge.setWaypoint(-8.6, 0, 19.2, 0xffd970);
        if (isYomna) {
          this.setMissionDisplay(4, '🎯 افتحي سور أقفال العائلة وتفقّدي الرسائل الحقيقية ذات العلامة الخضراء لفتح بوابة الهرم');
          this.playSubtitle('رائع. الآن اتجهي نحو سور أقفال العائلة على يسار الساحة لتفقّد الرسائل الحقيقية ذات العلامة الخضراء وتنشيط بوابة الهرم.', 6400);
        } else {
          this.setMissionDisplay(4, '🎯 افتح سور أقفال العائلة واكتب رسالتك الحقيقية ليمنى على قفلك لتظهر لها بعلامة خضراء');
          this.playSubtitle(
            isAnas
              ? 'يلا يا بطل، افتح سور أقفال العائلة على يسار الساحة واكتب رسالتك الحقيقية ليمنى على قفلك عشان تظهر لها بعلامة خضراء وتفتح بوابة الهرم.'
              : 'اتجه نحو سور أقفال العائلة على يسار الساحة وافتح قفلك لتكتب رسالتك الحقيقية ليمنى فتظهر لها فوراً بعلامة خضراء وتنفتح بوابة الهرم.',
            6600
          );
        }
        break;
      }

      case 'ch5_uv': {
        if (!this.hallRevealPlayed && this.scannedPaintings.size === 0) {
          this.hallRevealPlayed = true;
          this.bridge.setUVMode(false);
          this.bridge.teleportTo(0, -11.5, 0, false);
          this.bridge.clearWaypoint();
          this.setMissionDisplay(5, '🎬 دخول القاعة الكبرى — إضاءة اللوحات الأربع في متحف اللوفر');
          this.runCinemaShot({
            titleKicker: 'الفصل الخامس • القاعة الكبرى',
            titleMain: 'أسرار اللوحات الأربع',
            subtitle: 'مرحباً بكِ داخل القاعة الكبرى في متحف اللوفر. أضواء اللوحات الأربع تتفتح أمامكِ الآن، ولكل لوحة سرّ ينتظر عدسة UV.',
            subtitleDurMs: 6200,
            onStart: () => {
              this.bridge.playSound('grandHallChord');
              this.bridge.igniteMuseumDominoSpotlights(() => this.bridge.playSound('chime'));
            },
            keyframes: [
              {
                dur: 1.6,
                fromPos: { x: 0, y: 1.48, z: -10.2 },
                toPos: { x: 0, y: 2.38, z: -13.6 },
                fromLook: { x: 0, y: 2.5, z: -36 },
                toLook: { x: 0, y: 3.6, z: -56 },
                fromFov: 50,
                toFov: 56,
                ease: 'inOutCubic',
                driftAmp: 0.028,
              },
              {
                dur: 2.6,
                fromPos: { x: 0, y: 2.38, z: -13.6 },
                toPos: { x: 0, y: 5.45, z: -8.8 },
                fromLook: { x: 0, y: 3.6, z: -56 },
                toLook: { x: 0, y: 3.85, z: -68 },
                fromFov: 56,
                toFov: 68,
                ease: 'outQuart',
                driftAmp: 0.036,
              },
            ],
            onDone: () => {
              if (this.step !== 'ch5_uv') return;
              this.bridge.setUVMode(true);
              this.bridge.setMuseumAtmosphere('awakening', this.scannedPaintings.size);
              this.updateUvStepTarget();
            },
          });
        } else {
          this.bridge.setUVMode(true);
          this.bridge.setMuseumAtmosphere('awakening', this.scannedPaintings.size);
          this.updateUvStepTarget();
          this.playSubtitle('تم تفعيل عدسة الأسرار UV داخل القاعة الكبرى. افحصي اللوحات الأربع المضيئة لكشف الرسائل الخفية خلف كل لوحة.', 6200);
        }
        break;
      }

      case 'ch5_choice2': {
        this.bridge.setUVMode(false);
        this.bridge.clearWaypoint();
        this.setMissionDisplay(5, '📖 قرار القصة الثاني — الحقيقة التي تحملينها من اللوحات الأربع');
        this.openStoryChoiceBeat('ch5_choice2');
        break;
      }

      case 'ch6_atelier': {
        this.bridge.setMuseumAtmosphere('awakening', 4);
        this.bridge.setWaypoint(4.8, 0, -27, 0xffd970);
        this.setMissionDisplay(6, '🎯 افتح مرسم جدار اللوفر، أضف لمستكِ أو ختماً وعلّق اللوحة على الجدار');
        this.playSubtitle('حان دور الفنانة يمنى الآن. تقدّمي إلى المرسم المضيء وأضيفي لمسة أو ختماً وعلّقي لوحتكِ على جدار متحف اللوفر.', 6200);
        break;
      }

      case 'ch7_vault': {
        this.bridge.setMuseumAtmosphere('intimate', 0);
        this.bridge.setWaypoint(-4.6, 0, -75, 0xffd970);
        if (isYomna) {
          this.setMissionDisplay(7, '🎯 افتحي صندوق رسائل العائلة السحابي لتقرئي الرسائل الحقيقية ذات العلامة الخضراء');
          this.playSubtitle('هدأت أضواء القاعة في جوٍ دافئ نحو قلب المتحف. افتحي صندوق رسائل العائلة السحابي لتقرئي الرسائل الحقيقية ذات العلامة الخضراء.', 6400);
        } else {
          this.setMissionDisplay(7, '🎯 افتح صندوق رسائل العائلة السحابي واكتب رسالتك الحقيقية ليمنى بعلامة خضراء');
          this.playSubtitle('هدأت أضواء القاعة نحو قلب المتحف. افتح صندوق رسائل العائلة السحابي واكتب رسالتك الحقيقية ليمنى لتظهر لها فوراً بعلامة خضراء.', 6400);
        }
        break;
      }

      case 'ch7_jar': {
        this.bridge.setMuseumAtmosphere('intimate', 0);
        this.bridge.setWaypoint(-3.55, 0, -90.4, 0x9ef0cc);
        this.setMissionDisplay(7, '🎯 اسحبي ورقة دافئة من برطمان الطمأنينة لأيام تالتة ثانوي');
        this.playSubtitle('تقدّمي نحو القبة الملكية واسحبي ورقة من برطمان الطمأنينة الموضوع بجانب التورتة ليبقى معكِ طوال السنة.', 6000);
        break;
      }

      case 'ch7_scroll': {
        this.bridge.setMuseumAtmosphere('intimate', 0);
        this.bridge.setWaypoint(3.55, 0, -90.4, 0xffd970);
        this.setMissionDisplay(7, '🎯 اقرئي الورقة الذهبية بجانب التورتة (رسالة الألف وسيلة)');
        this.playSubtitle('اقرئي الآن الورقة الذهبية الموضوعة على الجانب الآخر من التورتة قبل القرار الأخير.', 5400);
        break;
      }

      case 'ch7_choice3': {
        this.bridge.clearWaypoint();
        this.setMissionDisplay(7, '📖 القرار الحاسم للنهاية — عهدكِ للعام التاسع عشر');
        this.openStoryChoiceBeat('ch7_choice3');
        break;
      }

      case 'ch8_cake': {
        if (!this.domeEntrancePlayed) {
          this.domeEntrancePlayed = true;
          this.bridge.teleportTo(0, -87.4, 0, false);
          this.bridge.clearWaypoint();
          this.setMissionDisplay(8, '🎬 القبة الملكية — تورتة العام التاسع عشر تتلألأ أمامكِ');
          this.runCinemaShot({
            titleKicker: 'الفصل الثامن • الذروة الملكية',
            titleMain: 'تورتة العام التاسع عشر تحت القبة',
            subtitle: 'تحت القبة الذهبية تتلألأ شمعتا 1 و 9 بانتظار أمنيتكِ. اقتربي من التورتة وأطفئي الشمعتين لينطلق احتفال باريس الكبير.',
            subtitleDurMs: 6200,
            onStart: () => {
              this.bridge.playSound('grandHallChord');
              this.bridge.setMuseumAtmosphere('intimate', 0);
            },
            keyframes: [
              {
                dur: 2.8,
                fromPos: { x: 0, y: 1.38, z: -88.8 },
                toPos: { x: 0, y: 4.85, z: -81.8 },
                fromLook: { x: 0, y: 3.1, z: -93 },
                toLook: { x: 0, y: 6.8, z: -93 },
                fromFov: 52,
                toFov: 68,
                ease: 'outQuart',
                driftAmp: 0.032,
              },
            ],
            onDone: () => {
              if (this.step !== 'ch8_cake') return;
              this.bridge.setWaypoint(0, 0, -93, 0xffe48c);
              this.setMissionDisplay(8, '🎯 اقترب من تورتة الـ 19 وأطفئ شمعتي 1 و 9 (بالضغط أو النفخ في المايك)');
            },
          });
        } else {
          this.bridge.setWaypoint(0, 0, -93, 0xffe48c);
          this.setMissionDisplay(8, '🎯 اقترب من تورتة الـ 19 وأطفئ شمعتي 1 و 9 (بالضغط أو النفخ في المايك)');
          this.playSubtitle('وصلنا إلى ذروة رحلتنا تحت القبة الملكية. تمنّي أمنية وأطفئي شمعتي 1 و 9 لينطلق الاحتفال السماوي الكبير.', 6400);
        }
        break;
      }

      case 'ch8_finale': {
        this.bridge.clearWaypoint();
        this.hideInteractPill();
        this.hideSubtitle();
        const endingId = this.computeEndingId();
        this.lastEndingId = endingId;
        this.unlockedEndings.add(endingId);
        this.saveUnlockedEndings();
        this.setMissionDisplay(8, '🎬 العرض الختامي السينمائي لرحلة يمنى');
        this.bridge.playSound('finaleSwell');
        this.bridge.triggerFinaleShow(endingId);
        break;
      }

      case 'completed': {
        this.bridge.clearWaypoint();
        this.hideInteractPill();
        this.showEndingCard(this.lastEndingId || this.computeEndingId());
        break;
      }
    }
  }

  getNextUnscannedPainting() {
    return UV_PAINTINGS.find((p) => !this.scannedPaintings.has(p.id)) || null;
  }

  updateUvStepTarget() {
    const next = this.getNextUnscannedPainting();
    const count = this.scannedPaintings.size;
    if (!next) {
      this.goToStep('ch5_choice2');
      return;
    }
    this.bridge.setWaypoint(next.x, 0, next.z, 0xa88aff);
    this.setMissionDisplay(5, `🎯 افحص اللوحات الأربع بعدسة UV (${count}/4) — التالي: ${next.labelAr}`);
  }

  /* ==================== CINEMATIC LETTERBOX CHOICE RENDERER (REUSES EXISTING CHOICE OVERLAY) ==================== */
  openStoryChoiceBeat(choiceKey) {
    const cfg = STORY_CHOICES[choiceKey];
    const overlay = document.getElementById('story-choice-overlay');
    const letterbox = document.getElementById('cinema-letterbox');
    const badgeEl = document.getElementById('sc-chapter-badge');
    const pathEl = document.getElementById('sc-path-indicator');
    const linkEl = document.getElementById('sc-link-callout');
    const promptEl = document.getElementById('sc-prompt-ar');
    const subEl = document.getElementById('sc-sub-ar');
    const gridEl = document.getElementById('sc-choices-grid');
    const skipBtn = document.getElementById('sc-skip-btn');
    const journalBtn = document.getElementById('sc-journal-btn');
    if (!cfg || !overlay || !gridEl) return;

    this.bridge.closeAllModals();
    this.bridge.enterChoiceCamera();
    this.bridge.playSound('choiceOpen');
    document.body.classList.add('story-choice-active');
    if (letterbox) letterbox.classList.add('active');
    if (badgeEl) badgeEl.textContent = cfg.badgeAr;
    if (pathEl) pathEl.textContent = `المسار الغالب: ${DIRECTOR_ENDINGS[this.computeEndingId()].shortAr}`;
    if (linkEl) linkEl.classList.add('panel-hidden');
    if (promptEl) promptEl.textContent = cfg.promptAr;
    if (subEl) subEl.textContent = cfg.subAr;
    if (journalBtn) journalBtn.classList.add('panel-hidden');
    if (skipBtn) skipBtn.classList.add('panel-hidden');

    gridEl.replaceChildren(...cfg.choices.map((ch, idx) => {
      const btn = createNode('button', 'sc-choice-card');
      btn.type = 'button';
      const top = createNode('div', 'sc-choice-top');
      top.append(createNode('span', 'sc-choice-icon', ch.icon), createNode('span', 'sc-choice-key', String(idx + 1)));
      btn.append(
        top,
        createNode('strong', 'sc-choice-title', ch.titleAr),
        createNode('span', 'sc-choice-desc', ch.descAr),
        createNode('span', 'sc-choice-tag', ch.tagAr)
      );
      btn.addEventListener('click', () => this.resolveChoiceBeat(choiceKey, ch));
      return btn;
    }));

    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    this.bridge.speakAr(cfg.promptAr);
  }

  resolveChoiceBeat(choiceKey, picked) {
    this.choices[choiceKey] = { id: picked.id, path: picked.path, titleAr: picked.titleAr };
    this.bridge.playSound('choiceConfirm');
    if (picked.sky) this.bridge.setTimeOfDay(picked.sky);

    const overlay = document.getElementById('story-choice-overlay');
    const letterbox = document.getElementById('cinema-letterbox');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
    document.body.classList.remove('story-choice-active');
    if (letterbox) letterbox.classList.remove('active');
    this.bridge.releaseCamera();
    this.bridge.showConsequencePill(`سيؤثر هذا الاختيار في نهاية رحلتكِ • ${picked.titleAr}`);

    if (choiceKey === 'ch2_choice1') this.goToStep('ch3_train');
    else if (choiceKey === 'ch5_choice2') this.goToStep('ch6_atelier');
    else if (choiceKey === 'ch7_choice3') this.goToStep('ch8_cake');
  }

  /* ==================== ENDING CERTIFICATE CARD ==================== */
  showEndingCard(endingId) {
    const end = DIRECTOR_ENDINGS[endingId] || DIRECTOR_ENDINGS.artist;
    this.lastEndingId = end.id;
    this.unlockedEndings.add(end.id);
    this.saveUnlockedEndings();

    this.endBadgeEl.textContent = `${end.badgeAr} • النهايات المكتشفة: ${this.unlockedEndings.size} / 3`;
    this.endTitleEl.textContent = end.titleAr;
    this.endSubEl.textContent = end.subtitleAr;
    this.endQuoteEl.textContent = end.epilogueAr;
    this.endStripEl.replaceChildren(...Object.values(DIRECTOR_ENDINGS).map((e) => {
      const has = this.unlockedEndings.has(e.id);
      return createNode('span', `seal-chip${has ? ' found' : ''}`, `${has ? '✓' : '○'} ${e.shortAr}`);
    }));
    this.endingCardOpen = true;
    this.endingOverlay.classList.add('open');
    this.endingOverlay.setAttribute('aria-hidden', 'false');
    this.bridge.playSound('sparkle');
  }

  /* ==================== ANTI-STUCK FAILSAFE («⚡ تخطي للمشهد التالي») ==================== */
  skipToNextBeat() {
    if (this.mode !== 'story') return;
    this.cleanupCinemaOverlay();
    this.bridge.closeAllModals();
    this.bridge.releaseCamera();
    document.body.classList.remove('sd-cutscene-active', 'story-choice-active');
    const overlay = document.getElementById('story-choice-overlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }

    const idx = ORDERED_STEPS.indexOf(this.step);
    const nextStep = ORDERED_STEPS[Math.min(ORDERED_STEPS.length - 1, idx + 1)];
    // Auto-record default choice if skipping a choice step
    if (STORY_CHOICES[this.step] && !this.choices[this.step]) {
      const def = STORY_CHOICES[this.step].choices[0];
      this.choices[this.step] = { id: def.id, path: def.path, titleAr: def.titleAr };
    }
    // Teleport player cleanly to the new beat's landmark so there is ZERO soft-lock!
    const warpMap = {
      ch1_enter_bmw: [-1.2, 382.5, 0.06, false],
      ch1_drive_house: [-11.5, 304, 0.25, false],
      ch2_balcony: [-18.5, 300, 1.45, false],
      ch2_telescope: [-24.2, 299.2, -1.2, true],
      ch3_train: [1.5, 298, -1.2, false],
      ch4_fountain: [3.2, 13.5, -0.7, false],
      ch4_locks: [-5.8, 19.8, 1.2, false],
      ch5_uv: [0, -16.5, 0.25, false],
      ch6_atelier: [1.2, -27, -1.45, false],
      ch7_vault: [-1.5, -75, 1.4, false],
      ch7_jar: [-1.5, -88.2, 0.65, false],
      ch7_scroll: [1.5, -88.2, -0.65, false],
      ch8_cake: [0, -87.4, 0, false],
    };
    const warp = warpMap[nextStep];
    if (warp) this.bridge.teleportTo(warp[0], warp[1], warp[2], warp[3]);
    this.goToStep(nextStep);
  }

  /* ==================== REAL-TIME PROXIMITY, DISTANCE & ZONE TICK (160ms, ZERO GC!) ==================== */
  tick() {
    if (this.mode !== 'story' || this.bridge.isPortalOrGateActive() || this.pauseOpen || this.endingCardOpen) return;

    // Complete pending modal-gated step cleanly once the user closes the modal!
    if (this.pendingModalCompletion && !this.bridge.isModalOpen()) {
      const doneStep = this.pendingModalCompletion;
      this.pendingModalCompletion = null;
      this.onPendingModalClosed(doneStep);
      return;
    }
    if (this.bridge.isModalOpen() || document.body.classList.contains('story-choice-active') || document.body.classList.contains('grand-finale-active') || document.body.classList.contains('sd-cutscene-active')) {
      this.hideInteractPill();
      return;
    }

    const p = this.bridge.getPlayerPosition();
    const d2d = (tx, tz) => Math.hypot(p.x - tx, p.z - tz);

    switch (this.step) {
      case 'ch1_enter_bmw': {
        if (this.bridge.isInBMW()) { this.goToStep('ch1_drive_house'); return; }
        const bp = this.bridge.getBmwPosition();
        this.bridge.setWaypoint(bp.x, 0, bp.z, 0xffd970);
        const dist = d2d(bp.x, bp.z);
        this.distBadgeEl.textContent = dist <= 4 ? 'بجانبك' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 14) this.showInteractPill('اركب سيارة الـ BMW', () => this.bridge.openFeature('bmw'));
        else this.hideInteractPill();
        break;
      }

      case 'ch1_drive_house': {
        const dist = d2d(-11.5, 300);
        this.distBadgeEl.textContent = `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        this.hideInteractPill();
        if (dist < 16.5) {
          this.bridge.playSound('chime');
          this.goToStep('ch2_balcony');
        }
        break;
      }

      case 'ch2_balcony': {
        if (this.bridge.isInHouseUpperFloor()) { this.goToStep('ch2_telescope'); return; }
        const dist = d2d(-22.5, 300);
        this.distBadgeEl.textContent = dist <= 4 ? 'أمام المنزل' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 22) {
          this.showInteractPill('اصعد إلى شرفة منزل باريس', () => {
            if (this.bridge.isInBMW()) this.bridge.openFeature('exitBmw');
            this.bridge.openFeature('house-stairs');
          });
        } else {
          this.hideInteractPill();
        }
        break;
      }

      case 'ch2_telescope': {
        const dist = d2d(-22.9, 298.4);
        this.distBadgeEl.textContent = dist <= 3 ? 'أمامك الآن' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 16) this.showInteractPill('استخدم تلسكوب النجمة يمنى', () => this.bridge.openFeature('star-telescope'));
        else this.hideInteractPill();
        break;
      }

      case 'ch3_train': {
        if (p.z < 36 && !this.bridge.isInTrain()) {
          if (this.bridge.isInBMW()) this.bridge.openFeature('exitBmw');
          this.bridge.playSound('chime');
          this.goToStep('ch4_fountain');
          return;
        }
        if (this.bridge.isInTrain()) {
          const distLouvre = Math.max(0, Math.round(p.z - 26));
          this.distBadgeEl.textContent = `${distLouvre} م للوفر`;
          this.hideInteractPill();
          return;
        }
        if (this.bridge.isInHouseUpperFloor()) {
          this.distBadgeEl.textContent = 'على الشرفة';
          this.showInteractPill('انزل إلى الشانزليزيه نحو القطار', () => this.bridge.openFeature('house-stairs'));
          return;
        }
        const dist = d2d(3.35, 298);
        this.distBadgeEl.textContent = `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 24 || d2d(3.35, this.bridge.getTrainPosition().z) < 22) {
          this.showInteractPill('اركب قطار اللوفر السريع نحو المتحف', () => {
            if (this.bridge.isInBMW()) this.bridge.openFeature('exitBmw');
            this.bridge.openFeature('train-ride');
          });
        } else {
          this.hideInteractPill();
        }
        break;
      }

      case 'ch4_fountain': {
        const dist = d2d(6.8, 11.2);
        this.distBadgeEl.textContent = dist <= 4 ? 'بجوار النافورة' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 14) this.showInteractPill('ألقِ عملة أمنية في نافورة اللوفر', () => this.bridge.openFeature('fountain'));
        else this.hideInteractPill();
        break;
      }

      case 'ch4_locks': {
        const dist = d2d(-8.6, 19.2);
        this.distBadgeEl.textContent = dist <= 4 ? 'عند الأقفال' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 15) this.showInteractPill('افتح سور أقفال العيلة الثمانية', () => this.bridge.openFeature('love-locks'));
        else this.hideInteractPill();
        break;
      }

      case 'ch5_uv': {
        const next = this.getNextUnscannedPainting();
        if (!next) { this.goToStep('ch5_choice2'); return; }
        // Allow scanning whichever unscanned painting the player is standing closest to!
        let closest = next, closestDist = d2d(next.x, next.z);
        for (const item of UV_PAINTINGS) {
          if (this.scannedPaintings.has(item.id)) continue;
          const d = d2d(item.x, item.z);
          if (d < closestDist) { closest = item; closestDist = d; }
        }
        this.distBadgeEl.textContent = closestDist <= 4 ? 'أمام اللوحة' : `${Math.round(closestDist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (closestDist < 11.5) this.showInteractPill(`افحص ${closest.labelAr} بعدسة UV`, () => this.bridge.openFeature(closest.id));
        else this.hideInteractPill();
        break;
      }

      case 'ch6_atelier': {
        const dist = d2d(4.8, -27);
        this.distBadgeEl.textContent = dist <= 4 ? 'عند المرسم' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 12) this.showInteractPill('افتح مرسم جدار اللوفر وعلّق لوحتكِ', () => this.bridge.openFeature('easel'));
        else this.hideInteractPill();
        break;
      }

      case 'ch7_vault': {
        const dist = d2d(-4.6, -75);
        this.distBadgeEl.textContent = dist <= 4 ? 'عند الصندوق' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 12) this.showInteractPill('افتح صندوق رسائل العائلة السحابي', () => this.bridge.openFeature('vault'));
        else this.hideInteractPill();
        break;
      }

      case 'ch7_jar': {
        const dist = d2d(-3.55, -90.4);
        this.distBadgeEl.textContent = dist <= 4 ? 'عند البرطمان' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 12) this.showInteractPill('افتح برطمان الطمأنينة واسحبي ورقة', () => this.bridge.openFeature('comfort-jar'));
        else this.hideInteractPill();
        break;
      }

      case 'ch7_scroll': {
        const dist = d2d(3.55, -90.4);
        this.distBadgeEl.textContent = dist <= 4 ? 'عند الورقة الذهبية' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 12) this.showInteractPill('اقرأ الورقة الذهبية بجانب التورتة', () => this.bridge.openFeature('cake-scroll'));
        else this.hideInteractPill();
        break;
      }

      case 'ch8_cake': {
        const dist = d2d(0, -93);
        this.distBadgeEl.textContent = dist <= 5 ? 'أمام التورتة' : `${Math.round(dist)} م`;
        this.distBadgeEl.classList.remove('panel-hidden');
        if (dist < 14) this.showInteractPill('احتفل بتورتة الـ 19 وأطفئ الشمعتين', () => this.bridge.openFeature('cake'));
        else this.hideInteractPill();
        break;
      }
    }
  }

  onPendingModalClosed(doneStep) {
    if (doneStep === 'ch2_telescope' && this.step === 'ch2_telescope') {
      this.goToStep('ch2_choice1');
    } else if (doneStep === 'ch4_locks' && this.step === 'ch4_locks') {
      // Dramatic Pyramid Door Opening -> seamlessly glides into Moment A (Grand Hall Entrance Reveal)
      this.bridge.playSound('sparkle');
      this.runCinemaShot({
        titleKicker: 'الفصل الرابع • بوابة الهرم الزجاجي',
        titleMain: 'انفتاح أبواب متحف اللوفر',
        subtitle: 'أضاءت دعوات العائلة الثمانية بوابة الهرم الزجاجي. تنفتح الأبواب الآن لدخول القاعة الكبرى.',
        subtitleDurMs: 4200,
        keyframes: [
          {
            dur: 2.3,
            fromPos: { x: -3.2, y: 3.1, z: 19.5 },
            toPos: { x: 0, y: 2.3, z: 6.2 },
            fromLook: { x: 0, y: 2.6, z: 7.0 },
            toLook: { x: 0, y: 2.6, z: -16.0 },
            fromFov: 52,
            toFov: 60,
            ease: 'inOutCubic',
            driftAmp: 0.025,
          },
        ],
        onDone: () => {
          if (this.step === 'ch4_locks') this.goToStep('ch5_uv');
        },
      });
    } else if (doneStep === 'ch5_painting_reveal' && this.step === 'ch5_uv') {
      const artId = this.pendingPaintingReveal;
      this.pendingPaintingReveal = null;
      const art = UV_PAINTINGS.find((p) => p.id === artId);
      const count = this.scannedPaintings.size;
      if (!art) {
        if (count >= UV_PAINTINGS.length) this.goToStep('ch5_choice2');
        else this.updateUvStepTarget();
        return;
      }
      // Moment B: Emotional Close-Up (46 deg) -> Hold -> Slow 15-20 deg Side-Angle Pull-Back (60 deg) + Progressive Awakening
      this.runCinemaShot({
        titleKicker: `كشف السر ${count} من 4 • عدسة UV`,
        titleMain: art.labelAr,
        subtitle: art.poeticAr,
        subtitleDurMs: 5600,
        onStart: () => {
          this.bridge.playSound('uvRevealShimmer');
          this.bridge.setMuseumAtmosphere('awakening', count);
        },
        keyframes: [
          {
            dur: 1.1,
            fromPos: art.closePos,
            toPos: art.closePos,
            fromLook: art.lookPos,
            toLook: art.lookPos,
            fromFov: 46,
            toFov: 46,
            ease: 'inOutCubic',
            driftAmp: 0.024,
          },
          {
            dur: 2.3,
            fromPos: art.closePos,
            toPos: art.pullPos,
            fromLook: art.lookPos,
            toLook: art.lookPos,
            fromFov: 46,
            toFov: 60,
            ease: 'outQuart',
            driftAmp: 0.032,
          },
        ],
        onDone: () => {
          if (this.step !== 'ch5_uv') return;
          if (count >= UV_PAINTINGS.length) {
            // 4/4 Complete: Slow Grand Hall Orbital Zoom-Out into Narrative Choice 2
            this.runCinemaShot({
              titleKicker: 'اكتملت اللوحات الأربع • صحوة القاعة الكبرى',
              titleMain: 'حكاية موهبتكِ في أربعة فصول',
              subtitle: 'أضاءت القاعة الكبرى كاملة بأسرار لوحاتكِ الأربع. حان وقت اختيار الحقيقة التي ستحملينها معكِ إلى مرسم اللوفر.',
              subtitleDurMs: 4800,
              onStart: () => { this.bridge.playSound('grandHallChord'); },
              keyframes: [
                {
                  dur: 2.4,
                  fromPos: { x: 1.8, y: 3.4, z: -56.0 },
                  toPos: { x: -1.4, y: 5.3, z: -45.5 },
                  fromLook: { x: 0, y: 3.4, z: -68.0 },
                  toLook: { x: 0, y: 3.6, z: -76.0 },
                  fromFov: 54,
                  toFov: 66,
                  ease: 'inOutCubic',
                  driftAmp: 0.03,
                },
              ],
              onDone: () => {
                if (this.step === 'ch5_uv') this.goToStep('ch5_choice2');
              },
            });
          } else {
            this.updateUvStepTarget();
          }
        },
      });
    } else if (doneStep === 'ch5_uv_all' && this.step === 'ch5_uv') {
      this.goToStep('ch5_choice2');
    } else if (doneStep === 'ch7_vault' && this.step === 'ch7_vault') {
      this.goToStep('ch7_jar');
    } else if (doneStep === 'ch7_jar' && this.step === 'ch7_jar') {
      this.goToStep('ch7_scroll');
    } else if (doneStep === 'ch7_scroll' && this.step === 'ch7_scroll') {
      // Moment D: Slow Circular Dome-Gaze Zoom-Out framing the glowing Royal Dome before Final Choice 3
      this.runCinemaShot({
        titleKicker: 'الفصل السابع • تحت القبة الملكية',
        titleMain: 'عهد العام التاسع عشر',
        subtitle: 'ثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف. بين رسائل العائلة وبرطمان الطمأنينة، حان وقت عهدكِ للعام التاسع عشر.',
        subtitleDurMs: 5600,
        onStart: () => {
          this.bridge.playSound('uvRevealShimmer');
          this.bridge.setMuseumAtmosphere('intimate', 0);
        },
        keyframes: [
          {
            dur: 1.75,
            fromPos: { x: 3.0, y: 2.25, z: -88.4 },
            toPos: { x: 0.7, y: 3.15, z: -84.6 },
            fromLook: { x: 2.2, y: 2.1, z: -90.4 },
            toLook: { x: 0, y: 6.2, z: -93.0 },
            fromFov: 50,
            toFov: 58,
            ease: 'inOutCubic',
            driftAmp: 0.028,
          },
          {
            dur: 1.75,
            fromPos: { x: 0.7, y: 3.15, z: -84.6 },
            toPos: { x: -3.2, y: 4.3, z: -83.2 },
            fromLook: { x: 0, y: 6.2, z: -93.0 },
            toLook: { x: 0, y: 9.8, z: -93.0 },
            fromFov: 58,
            toFov: 66,
            ease: 'outQuart',
            driftAmp: 0.032,
          },
        ],
        onDone: () => {
          this.hideSubtitle();
          if (this.step === 'ch7_scroll') this.goToStep('ch7_choice3');
        },
      });
    }
  }

  /* ==================== BRIDGE EVENT SUBSCRIPTIONS ==================== */
  bindBridgeEvents() {
    const b = this.bridge;

    b.on('onGameEntered', () => {
      this.loadRoleState();
      this.resetCampaign(false);
      this.setMode('story', true);
      this.introStartedForSession = true;
      this.enterCurrentStep();
    });

    b.on('onGateLocked', () => {
      this.cleanupCinemaOverlay();
      this.togglePause(false);
      this.closeEndingCard();
      this.hideInteractPill();
      this.hideSubtitle();
      this.bridge.clearWaypoint();
      this.bridge.setMuseumAtmosphere('default', 0);
      this.introStartedForSession = false;
      this.hallRevealPlayed = false;
      this.domeEntrancePlayed = false;
      this.mode = 'story';
      document.body.classList.add('story-mode-active');
      document.body.classList.remove('freeroam-mode-active', 'sd-cutscene-active');
    });

    b.on('onEnterBMW', () => {
      if (this.mode === 'story' && this.step === 'ch1_enter_bmw') this.goToStep('ch1_drive_house');
    });

    b.on('onEnterHouseBalcony', ({ upper }) => {
      if (this.mode === 'story' && upper && this.step === 'ch2_balcony') this.goToStep('ch2_telescope');
    });

    b.on('onTelescopeUsed', () => {
      if (this.mode === 'story' && this.step === 'ch2_telescope') this.pendingModalCompletion = 'ch2_telescope';
    });

    b.on('onExitTrain', ({ dest }) => {
      if (this.mode === 'story' && this.step === 'ch3_train' && dest === 'louvre') {
        this.goToStep('ch4_fountain');
      }
    });

    b.on('onFountainCoinTossed', () => {
      if (this.mode === 'story' && this.step === 'ch4_fountain') {
        this.goToStep('ch4_locks');
      }
    });

    b.on('onLocksInspected', () => {
      if (this.mode === 'story' && this.step === 'ch4_locks') {
        this.pendingModalCompletion = 'ch4_locks';
      }
    });

    b.on('onPaintingViewed', ({ id }) => {
      if (this.mode !== 'story' || this.step !== 'ch5_uv') return;
      if (UV_PAINTINGS.some((item) => item.id === id)) {
        const wasNew = !this.scannedPaintings.has(id);
        this.scannedPaintings.add(id);
        this.saveRoleState();
        if (wasNew || this.scannedPaintings.size >= UV_PAINTINGS.length) {
          this.pendingPaintingReveal = id;
          this.pendingModalCompletion = 'ch5_painting_reveal';
        }
      }
    });

    b.on('onAtelierHung', () => {
      if (this.mode === 'story' && this.step === 'ch6_atelier') {
        // Moment C: Artist's Masterpiece 3.8s Hero Reveal (Tight 45 deg Close-Up -> Dramatic 66 deg Pull-Back + Illuminated Royal Archway)
        this.bridge.teleportTo(1.8, -27.0, -Math.PI / 2, false);
        this.runCinemaShot({
          titleKicker: 'الفصل السادس • بصمة الفنانة',
          titleMain: 'لوحة يمنى على جدار اللوفر',
          subtitle: 'الآن صار للّوفر تحفة جديدة تحمل توقيعكِ الخاص، والممر الملكي ينفتح أمامكِ نحو قلب العائلة.',
          subtitleDurMs: 5800,
          onStart: () => {
            this.bridge.playSound('uvRevealShimmer');
            this.bridge.setMuseumAtmosphere('atelier', 4);
          },
          keyframes: [
            {
              dur: 1.2,
              fromPos: { x: 4.5, y: 3.75, z: -27.0 },
              toPos: { x: 4.1, y: 3.75, z: -27.0 },
              fromLook: { x: 8.24, y: 3.75, z: -27.0 },
              toLook: { x: 8.24, y: 3.75, z: -27.0 },
              fromFov: 45,
              toFov: 45,
              ease: 'inOutCubic',
              driftAmp: 0.022,
            },
            {
              dur: 2.6,
              fromPos: { x: 4.1, y: 3.75, z: -27.0 },
              toPos: { x: -2.4, y: 4.35, z: -20.5 },
              fromLook: { x: 8.24, y: 3.75, z: -27.0 },
              toLook: { x: 4.8, y: 3.75, z: -31.5 },
              fromFov: 45,
              toFov: 66,
              ease: 'outQuart',
              driftAmp: 0.032,
            },
          ],
          onDone: () => {
            if (this.step === 'ch6_atelier') this.goToStep('ch7_vault');
          },
        });
      }
    });

    b.on('onFamilyBoxOpened', () => {
      if (this.mode === 'story' && this.step === 'ch7_vault') {
        this.pendingModalCompletion = 'ch7_vault';
      }
    });

    b.on('onComfortJarDrawn', () => {
      if (this.mode === 'story' && this.step === 'ch7_jar') {
        this.pendingModalCompletion = 'ch7_jar';
      }
    });

    b.on('onCakeScrollRead', () => {
      if (this.mode === 'story' && this.step === 'ch7_scroll') {
        this.pendingModalCompletion = 'ch7_scroll';
      }
    });

    b.on('onCandlesBlown', () => {
      if (this.mode === 'story' && this.step === 'ch8_cake') {
        window.setTimeout(() => {
          if (this.mode === 'story' && this.step === 'ch8_cake') {
            this.bridge.closeAllModals();
            this.goToStep('ch8_finale');
          }
        }, 520);
      }
    });

    b.on('onFinaleFinished', ({ endingId }) => {
      if (this.mode === 'story' && this.step === 'ch8_finale') {
        this.lastEndingId = endingId || this.computeEndingId();
        this.goToStep('completed');
      }
    });
  }

  bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (this.mode !== 'story' || this.bridge.isPortalOrGateActive()) return;
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;

      if (e.code === 'Space' && (document.body.classList.contains('sd-cutscene-active') || document.body.classList.contains('grand-finale-active'))) {
        e.preventDefault();
        this.skipActiveCutscene();
        return;
      }

      if (e.code === 'KeyE' && this.activeInteract && !this.pauseOpen && !this.endingCardOpen && !this.bridge.isModalOpen()) {
        e.preventDefault();
        this.triggerContextualInteract();
        return;
      }

      if (e.key === 'Escape') {
        if (this.pauseOpen) { this.togglePause(false); return; }
        if (!this.bridge.isModalOpen() && !document.body.classList.contains('story-choice-active') && !document.body.classList.contains('grand-finale-active') && !this.endingCardOpen) {
          this.togglePause(true);
        }
        return;
      }

      // Keyboard 1 / 2 / 3 shortcuts for Narrative Choices 1, 2 & 3!
      if (document.body.classList.contains('story-choice-active') && STORY_CHOICES[this.step] && ['1', '2', '3'].includes(e.key)) {
        const picked = STORY_CHOICES[this.step].choices[Number(e.key) - 1];
        if (picked) {
          e.preventDefault();
          this.resolveChoiceBeat(this.step, picked);
        }
      }
    });
  }
}
