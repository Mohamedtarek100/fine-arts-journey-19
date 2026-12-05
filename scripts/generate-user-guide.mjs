/**
 * =========================================================================
 *  AL-REHLA LUXURY ARABIC PDF USER GUIDE GENERATOR (scripts/generate-user-guide.mjs)
 *  - Captures crisp live Retina screenshots from the deployed v34.1 site
 *  - Read-only walkthrough (NEVER clicks #vm-send-btn / NEVER writes to Firebase)
 *  - Renders a 6-page A4 RTL luxury Arabic PDF via Playwright/Chromium
 *  - Verifies 0 exclamation marks and 0 family PIN leaks in extracted PDF text
 *  - Renders every PDF page to PNG for direct visual quality inspection
 * =========================================================================
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SITE_URL = process.env.GUIDE_SITE_URL || 'https://mohamedtarek100.github.io/fine-arts-journey-19/';
const OUTPUT_PDF = path.resolve(REPO_ROOT, 'docs', 'Al-Rehla-User-Guide-AR.pdf');
const SHOTS_DIR = path.resolve(process.env.GUIDE_SHOTS_DIR || path.join(REPO_ROOT, 'scripts', '.guide-shots'));
const PAGES_DIR = path.resolve(process.env.GUIDE_PAGES_DIR || path.join(SHOTS_DIR, 'pdf-pages'));
const WALKTHROUGH_PIN = process.env.GUIDE_PIN || '';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);

function findBrowserExecutable() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find local Chrome or Edge executable. Set CHROME_PATH env var.');
}

function loadExternalModule(modName) {
  const searchPaths = [
    path.join(REPO_ROOT, 'package.json'),
    ...(process.env.GUIDE_TOOLS_DIR ? [path.join(process.env.GUIDE_TOOLS_DIR, 'package.json')] : []),
  ];
  for (const pkgPath of searchPaths) {
    if (fs.existsSync(pkgPath)) {
      try {
        const req = createRequire(pkgPath);
        return req(modName);
      } catch { /* try next */ }
    }
  }
  const fallbackReq = createRequire(import.meta.url);
  return fallbackReq(modName);
}

async function waitFrames(page, count = 8) {
  await page.evaluate(
    (n) => new Promise((resolve) => {
      let left = n;
      const step = () => {
        if (--left <= 0) resolve();
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }),
    count
  );
}

async function captureJpeg(page, filename, quality = 88) {
  await waitFrames(page, 6);
  const outPath = path.join(SHOTS_DIR, filename);
  await page.screenshot({ path: outPath, type: 'jpeg', quality });
  const stat = fs.statSync(outPath);
  console.log(`Captured ${filename} (${Math.round(stat.size / 1024)} KB)`);
  return outPath;
}

async function launchBrowser() {
  const { chromium } = loadExternalModule('playwright-core');
  const executablePath = findBrowserExecutable();
  return chromium.launch({
    executablePath,
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=d3d11',
      '--disable-dev-shm-usage',
      '--no-sandbox',
    ],
  });
}

/* ==================== STEP 1: LIVE RETINA SCREENSHOT CAPTURE ==================== */
async function captureLiveScreenshots() {
  if (!/^\d{4}$/.test(WALKTHROUGH_PIN)) {
    throw new Error('Provide read-only 4-digit walkthrough code via GUIDE_PIN environment variable.');
  }
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 2,
      locale: 'ar-EG',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

    console.log('Opening live site for read-only screenshot walkthrough...');
    await page.goto(`${SITE_URL}?guide_capture=1`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForSelector('#access-gate:not(.hidden)', { timeout: 25000 });
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.waitForSelector('#preloader.done', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(900);

    // 1. Access Gate with EMPTY PIN dots (• • • •)
    await captureJpeg(page, '01_access_gate.jpg', 90);

    // Unlock using GUIDE_PIN (read-only walkthrough; NEVER clicks #vm-send-btn)
    for (const d of WALKTHROUGH_PIN) {
      await page.click(`.gate-keypad .kp-key[data-digit="${d}"]`);
      await page.waitForTimeout(140);
    }
    await page.waitForSelector('#louvre-portal:not(.hidden)', { timeout: 20000 });
    await page.waitForTimeout(800);
    await page.click('#lp-enter-btn');

    // Wait for WebGL scene, HDRI & GLB models to finish loading, then settle cleanly on ch1_enter_bmw
    await page.waitForFunction(
      () => Boolean(window.JourneyStoryDirector && window.JourneyWorldBridge),
      { timeout: 25000 }
    );
    await page.waitForTimeout(4500);

    // Ensure clean framing of Hero BMW + Bobs + Train + golden 3D beacon + forward chevrons + [E] pill + subtitle!
    await page.evaluate(() => {
      const d = window.JourneyStoryDirector;
      const b = window.JourneyWorldBridge;
      if (b) {
        b.releaseCamera();
        b.teleportTo(-1.8, 381.4, 0.08, false);
      }
      if (d) {
        document.body.classList.remove('sd-cutscene-active');
        const lb = document.getElementById('cinema-letterbox');
        if (lb) lb.classList.remove('active');
        d.goToStep('ch1_enter_bmw');
        d.tick();
        d.playSubtitle('تقدّم نحو سيارة الـ BMW المضيئة أمامك واضغط للركوب، وسأجلس بجانبكِ لنقود معاً في الشانزليزيه.', 12000);
      }
    });
    await page.waitForTimeout(1600);

    // 2. Clean 4-Element Story Mode HUD on Champs-Élysées
    await captureJpeg(page, '02_story_hud_start.jpg', 90);

    // 3. Actively Driving the BMW on Champs-Élysées (Steering Wheel + Pedals + Golden Road Arrows + Bobs)
    await page.evaluate(() => window.JourneyWorldBridge.openFeature('bmw'));
    await page.waitForSelector('body.bmw-driving', { timeout: 10000 });
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1300);
    await page.keyboard.up('KeyW');
    await page.evaluate(() => {
      if (window.JourneyStoryDirector) {
        window.JourneyStoryDirector.playSubtitle('انظري للسماء فوقنا.. طائرات باريس تحمل لافتة: الثانوية ليست آخر الطريق بل هي البداية.', 12000);
      }
    });
    await page.waitForTimeout(500);
    await captureJpeg(page, '03_bmw_driving.jpg', 88);

    // 4a. Paris Open House Balcony + Star Yomna Telescope («النجمة يمنى 19»)
    await page.evaluate(() => {
      const d = window.JourneyStoryDirector;
      const b = window.JourneyWorldBridge;
      if (b) {
        b.openFeature('exitBmw');
        b.teleportTo(-23.8, 298.8, -1.25, true);
      }
      if (d) d.goToStep('ch2_telescope');
    });
    await page.waitForTimeout(900);
    await page.evaluate(() => window.JourneyWorldBridge.openFeature('star-telescope'));
    await page.waitForSelector('#telescope-modal.open', { timeout: 10000 });
    await page.waitForTimeout(900);
    await captureJpeg(page, '04a_paris_telescope.jpg', 88);
    await page.click('[data-close-modal="telescope-modal"]');
    await page.waitForTimeout(500);

    // Dismiss Choice 1 cleanly by picking Option 1 so Chapter 3 (Train) becomes active
    await page.waitForSelector('#story-choice-overlay.open', { timeout: 10000 });
    await page.click('#sc-choices-grid .sc-choice-card');
    await page.waitForTimeout(600);

    // 4b. Riding the Paris Express Train on Steel Rails toward Musée du Louvre
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      if (b) {
        b.teleportTo(1.8, 360, 0, false);
        b.openFeature('train-ride');
      }
    });
    await page.waitForSelector('body.train-riding', { timeout: 10000 });
    await page.waitForTimeout(2200);
    await captureJpeg(page, '04b_louvre_train.jpg', 88);

    // 5a. Cour Napoléon Louvre Plaza w/ Glass Pyramid & Living Parisian Jet Fountains
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      const d = window.JourneyStoryDirector;
      if (b) {
        b.teleportTo(0, 23.2, 0, false);
        b.setTimeOfDay('sunset');
      }
      if (d) {
        d.goToStep('ch4_fountain');
        d.playSubtitle('وصلنا إلى ساحة نابليون أمام نافورات اللوفر الحية والهرم الزجاجي وسور أقفال العائلة الثمانية.', 12000);
      }
    });
    await page.waitForTimeout(1600);
    await captureJpeg(page, '05a_louvre_plaza.jpg', 88);

    // 5b. 8 Family Love Locks Modal (open 1 lock to show glowing unlocked state)
    await page.evaluate(() => window.JourneyWorldBridge.openFeature('love-locks'));
    await page.waitForSelector('#love-locks-modal.open', { timeout: 10000 });
    await page.click('#ll-locks-grid .ll-lock-btn');
    await page.waitForTimeout(450);
    await captureJpeg(page, '05b_love_locks.jpg', 88);
    await page.click('[data-close-modal="love-locks-modal"]');
    await page.waitForTimeout(400);

    // 6a. Inside Louvre Museum Hall with UV Secret Lens Active!
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      const d = window.JourneyStoryDirector;
      if (d) d.goToStep('ch5_uv');
      if (b) {
        b.releaseCamera();
        b.teleportTo(0.8, -19.5, 1.48, false);
        b.setUVMode(true);
      }
      if (d) {
        d.tick();
        d.playSubtitle('عدسة الأسرار UV تكشف الرسائل المضيئة الخفية فوق لوحات يمنى الأربع داخل القاعة الكبرى.', 12000);
      }
    });
    await page.waitForTimeout(1500);
    await captureJpeg(page, '06a_uv_hall.jpg', 88);

    // 6b. 3D Louvre Wall Atelier Studio (with decorative gold stamp preview — never hangs/overwrites)
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      if (b) { b.setUVMode(false); b.openFeature('easel'); }
    });
    await page.waitForSelector('#studio-wall-modal.open', { timeout: 10000 });
    await page.click('#lw-stamp-btn');
    await page.waitForTimeout(450);
    await captureJpeg(page, '06b_atelier_wall.jpg', 88);
    await page.click('[data-close-modal="studio-wall-modal"]');
    await page.waitForTimeout(350);

    // 7a. Read-Only Cloud Family Box (Yomna's inbox — ZERO send button, ZERO Firebase write!)
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      if (b) {
        b.teleportTo(-1.5, -75, 1.4, false);
        b.openFeature('vault');
      }
    });
    await page.waitForSelector('#vault-modal.open', { timeout: 10000 });
    await page.waitForTimeout(600);
    await captureJpeg(page, '07a_family_box.jpg', 88);
    await page.click('[data-close-modal="vault-modal"]');
    await page.waitForTimeout(300);

    // 7b. Comfort Jar («برطمان الطمأنينة»)
    await page.evaluate(() => window.JourneyWorldBridge.openFeature('comfort-jar'));
    await page.waitForSelector('#comfort-jar-modal.open', { timeout: 10000 });
    await page.waitForTimeout(450);
    await captureJpeg(page, '07b_comfort_jar.jpg', 88);
    await page.click('[data-close-modal="comfort-jar-modal"]');
    await page.waitForTimeout(350);

    // 8a. Royal Dome 19th Birthday Cake (lit 1 & 9 candles + Wisdom Scroll right beside it!)
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      const d = window.JourneyStoryDirector;
      if (b) b.teleportTo(0, -86.4, 0, false);
      if (d) {
        d.goToStep('ch8_cake');
        d.tick();
        d.playSubtitle('تحت القبة الملكية تتألق تورتة العام التاسع عشر بشمعتي 1 و 9، والورقة الذهبية وبرطمان الطمأنينة بجانبها.', 12000);
      }
    });
    await page.waitForTimeout(1600);
    await captureJpeg(page, '08a_cake_dome.jpg', 90);

    // 8b. Auto-Finale Sky Show (19 Wishing Lanterns + 3D Drone Show + Fireworks over Louvre!)
    await page.evaluate(() => {
      const b = window.JourneyWorldBridge;
      if (b) b.triggerFinaleShow('conqueror');
    });
    await page.waitForSelector('#grand-finale-overlay.open', { timeout: 10000 });
    await page.waitForTimeout(3400);
    await captureJpeg(page, '08b_auto_finale.jpg', 88);

    // Stop finale cleanly & capture 8c: Pause Menu (☰) showing Free Roam, Skip Scene, Audio/Perf, PWA & Switch Code
    await page.click('#gf-skip-btn');
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const d = window.JourneyStoryDirector;
      const b = window.JourneyWorldBridge;
      if (d) {
        d.closeEndingCard();
        d.setMode('story');
        d.step = 'ch4_fountain';
      }
      if (b) b.teleportTo(0, 22.5, 0, false);
      if (d) d.togglePause(true);
    });
    await page.waitForSelector('#sd-pause-overlay.open', { timeout: 10000 });
    await page.waitForTimeout(500);
    await captureJpeg(page, '08c_pause_menu.jpg', 90);

    if (errors.length) {
      console.warn('Warnings/errors during capture:', errors);
    } else {
      console.log('Zero console/page errors during entire read-only walkthrough capture.');
    }
  } finally {
    await browser.close();
  }
}

/* ==================== STEP 2: LUXURY 6-PAGE A4 RTL ARABIC PDF BUILDER ==================== */
function imgDataUri(filename) {
  const full = path.join(SHOTS_DIR, filename);
  if (!fs.existsSync(full)) throw new Error(`Missing screenshot: ${full}`);
  const b64 = fs.readFileSync(full).toString('base64');
  return `data:image/jpeg;base64,${b64}`;
}

function buildGuideHtml() {
  const imgGate = imgDataUri('01_access_gate.jpg');
  const imgHud = imgDataUri('02_story_hud_start.jpg');
  const imgBmw = imgDataUri('03_bmw_driving.jpg');
  const imgTele = imgDataUri('04a_paris_telescope.jpg');
  const imgTrain = imgDataUri('04b_louvre_train.jpg');
  const imgPlaza = imgDataUri('05a_louvre_plaza.jpg');
  const imgLocks = imgDataUri('05b_love_locks.jpg');
  const imgUv = imgDataUri('06a_uv_hall.jpg');
  const imgAtelier = imgDataUri('06b_atelier_wall.jpg');
  const imgVault = imgDataUri('07a_family_box.jpg');
  const imgJar = imgDataUri('07b_comfort_jar.jpg');
  const imgCake = imgDataUri('08a_cake_dome.jpg');
  const imgFinale = imgDataUri('08b_auto_finale.jpg');
  const imgPause = imgDataUri('08c_pause_menu.jpg');

  const heyCrestSvg = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" width="76" height="76">
    <defs>
      <linearGradient id="gHey" x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fff6d6" />
        <stop offset="50%" stop-color="#dfb25b" />
        <stop offset="100%" stop-color="#a87624" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="46" stroke="url(#gHey)" stroke-width="2.2" />
    <circle cx="50" cy="50" r="39" stroke="url(#gHey)" stroke-width="1" stroke-dasharray="2.5 3.5" stroke-opacity="0.7" />
    <path d="M50 13 L52.6 19.4 L59 22 L52.6 24.6 L50 31 L47.4 24.6 L41 22 L47.4 19.4 Z" fill="url(#gHey)" />
    <text x="50" y="61" text-anchor="middle" fill="url(#gHey)" font-family="Cinzel, Georgia, serif" font-size="25" font-weight="700" letter-spacing="3">HEY</text>
  </svg>`;

  const pageFooter = (num) => `
    <footer class="page-footer">
      <span>دليل استخدام «الرحلة» — باريس ومتحف اللوفر ثلاثي الأبعاد</span>
      <span class="pf-gold">التصميم والتطوير بواسطة ENG / Mohamed Tarek • HEY Edition</span>
      <span class="pf-num">صفحة ${num} من 6</span>
    </footer>`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700;800&family=Cinzel:wght@600;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 210mm;
    font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif;
    background: #fbf8f2;
    color: #111827;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    position: relative;
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    display: flex;
    flex-direction: column;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }

  /* ==================== PAGE 1: LUXURY ROYAL NAVY & GOLD COVER ==================== */
  .cover-page {
    background: radial-gradient(circle at 50% 18%, #211a44 0%, #10142c 52%, #090c1d 100%);
    color: #fbf4e2;
    padding: 15mm 16mm 12mm;
    justify-content: space-between;
    text-align: center;
  }
  .cover-border {
    position: absolute;
    inset: 8mm;
    border: 1.5px solid rgba(223, 178, 91, 0.52);
    border-radius: 16px;
    pointer-events: none;
  }
  .cover-border-inner {
    position: absolute;
    inset: 10.5mm;
    border: 0.7px solid rgba(250, 227, 162, 0.24);
    border-radius: 12px;
    pointer-events: none;
  }
  .cover-top { position: relative; z-index: 2; padding-top: 4mm; }
  .cover-kicker {
    display: inline-block;
    margin: 5mm 0 3mm;
    padding: 4px 16px;
    border-radius: 999px;
    background: rgba(223, 178, 91, 0.14);
    border: 1px solid rgba(250, 227, 162, 0.45);
    color: #fae3a2;
    font-size: 9.5pt;
    font-weight: 700;
  }
  .cover-title {
    font-family: 'Amiri', Georgia, serif;
    font-size: 35pt;
    font-weight: 700;
    line-height: 1.25;
    color: #fff6dc;
    margin-bottom: 3mm;
  }
  .cover-title span { color: #dfb25b; }
  .cover-subtitle {
    font-size: 12.5pt;
    font-weight: 600;
    color: rgba(250, 238, 210, 0.88);
    max-width: 152mm;
    margin: 0 auto 4mm;
    line-height: 1.6;
  }
  .cover-url-pill {
    display: inline-block;
    direction: ltr;
    font-family: 'Cinzel', 'Cairo', serif;
    font-size: 9pt;
    letter-spacing: 0.03em;
    color: #fae3a2;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(223, 178, 91, 0.35);
    padding: 4px 16px;
    border-radius: 999px;
  }
  .cover-hero-wrap {
    position: relative;
    z-index: 2;
    margin: 6mm auto 5mm;
    padding: 3.5mm;
    border-radius: 18px;
    background: linear-gradient(145deg, rgba(223, 178, 91, 0.55), rgba(250, 227, 162, 0.18), rgba(223, 178, 91, 0.48));
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.55);
  }
  .cover-hero-wrap img {
    display: block;
    width: 100%;
    height: 98mm;
    object-fit: cover;
    border-radius: 13px;
  }
  .cover-hero-cap {
    margin-top: 2.6mm;
    font-size: 9pt;
    color: #fae3a2;
    font-weight: 600;
  }
  .cover-highlights {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4mm;
    margin: 2mm 0 4mm;
  }
  .ch-card {
    background: rgba(255, 248, 230, 0.06);
    border: 1px solid rgba(223, 178, 91, 0.32);
    border-radius: 12px;
    padding: 3.5mm 3mm;
  }
  .ch-card strong {
    display: block;
    font-size: 10pt;
    color: #fae3a2;
    margin-bottom: 1.5mm;
  }
  .ch-card p {
    font-size: 8.3pt;
    color: rgba(247, 238, 218, 0.84);
    line-height: 1.5;
  }
  .cover-footer {
    position: relative;
    z-index: 2;
    border-top: 1px solid rgba(223, 178, 91, 0.3);
    padding-top: 3.5mm;
    font-size: 9pt;
    color: #fae3a2;
    font-weight: 600;
  }
  .cover-footer small {
    display: block;
    margin-top: 1mm;
    font-size: 8pt;
    color: rgba(250, 238, 210, 0.7);
    font-weight: 400;
  }

  /* ==================== CONTENT PAGES (PAGES 2 - 6): WARM IVORY & NAVY ==================== */
  .content-page {
    background: #fbf8f2;
    padding: 12mm 14mm 11mm;
    justify-content: space-between;
  }
  .page-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    border-bottom: 1.5px solid rgba(199, 146, 46, 0.45);
    padding-bottom: 3mm;
    margin-bottom: 4.5mm;
  }
  .ph-kicker {
    display: block;
    font-size: 8.2pt;
    font-weight: 700;
    color: #9e6c18;
    margin-bottom: 0.8mm;
  }
  .ph-title {
    font-family: 'Amiri', Georgia, serif;
    font-size: 20pt;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.18;
  }
  .ph-badge {
    padding: 3px 12px;
    border-radius: 999px;
    background: #0e142c;
    color: #fae3a2;
    font-size: 8pt;
    font-weight: 700;
    border: 1px solid #dfb25b;
    white-space: nowrap;
  }

  .body-stack {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 3.4mm;
  }

  .card {
    background: #ffffff;
    border: 1px solid rgba(199, 146, 46, 0.34);
    border-radius: 13px;
    padding: 3.8mm 4.5mm;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
  }
  .card-dark {
    background: linear-gradient(155deg, #0f1631, #191534);
    color: #fbf4e2;
    border: 1px solid rgba(223, 178, 91, 0.55);
  }
  .card-dark h3 { color: #fae3a2; }
  .card-dark p, .card-dark li { color: rgba(250, 240, 216, 0.9); }

  .sec-title {
    display: flex;
    align-items: center;
    gap: 2.5mm;
    font-size: 11.2pt;
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 2mm;
  }
  .num-dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: linear-gradient(135deg, #dfb25b, #a87624);
    color: #0b0f24;
    font-size: 9pt;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .body-p {
    font-size: 9pt;
    line-height: 1.62;
    color: #334155;
  }

  .shot-frame {
    border-radius: 11px;
    overflow: hidden;
    border: 1.2px solid rgba(199, 146, 46, 0.48);
    background: #0b0f24;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
  }
  .shot-frame img {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    height: auto;
    object-fit: cover;
  }
  .shot-cap {
    background: #0e142c;
    color: #fae3a2;
    font-size: 7.8pt;
    font-weight: 600;
    padding: 1.6mm 3mm;
    text-align: center;
  }

  .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3.8mm; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3.2mm; }
  .split-60-40 { display: grid; grid-template-columns: 1.15fr 1fr; gap: 4mm; align-items: center; }
  .split-45-55 { display: grid; grid-template-columns: 1fr 1.22fr; gap: 4mm; align-items: center; }

  .callout-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 3mm;
  }
  .callout-item {
    display: flex;
    gap: 2.5mm;
    align-items: flex-start;
    background: #fffdf8;
    border: 1px solid rgba(199, 146, 46, 0.35);
    border-right: 3px solid #c7922e;
    border-radius: 10px;
    padding: 2.6mm 3mm;
  }
  .callout-item strong {
    display: block;
    font-size: 9pt;
    color: #0f172a;
    margin-bottom: 0.8mm;
  }
  .callout-item p {
    font-size: 8pt;
    line-height: 1.48;
    color: #334155;
  }

  .ctrl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.4pt;
    border-radius: 10px;
    overflow: hidden;
  }
  .ctrl-table th {
    background: #0f1631;
    color: #fae3a2;
    padding: 2.3mm 3.5mm;
    text-align: right;
    font-weight: 700;
    border-bottom: 1.5px solid #dfb25b;
  }
  .ctrl-table td {
    padding: 2.1mm 3.5mm;
    border-bottom: 1px solid rgba(199, 146, 46, 0.22);
    color: #1e293b;
    background: #ffffff;
    vertical-align: top;
    line-height: 1.48;
  }
  .ctrl-table tr:nth-child(even) td { background: #fdfaf2; }
  .key-pill {
    display: inline-block;
    padding: 0.5px 6px;
    border-radius: 5px;
    background: #eef2ff;
    border: 1px solid #cbd5e1;
    font-family: 'Cinzel', 'Cairo', sans-serif;
    font-size: 7.6pt;
    font-weight: 700;
    color: #0f172a;
  }

  .chapter-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3.4mm;
  }
  .ch-box {
    background: #ffffff;
    border: 1px solid rgba(199, 146, 46, 0.34);
    border-top: 3px solid #c7922e;
    border-radius: 11px;
    padding: 3mm 3.6mm;
  }
  .ch-tag {
    display: inline-block;
    font-size: 7.6pt;
    font-weight: 800;
    color: #9e6c18;
    background: rgba(223, 178, 91, 0.16);
    padding: 1px 8px;
    border-radius: 999px;
    margin-bottom: 1.2mm;
  }
  .ch-box h3 {
    font-size: 10pt;
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 1.2mm;
  }
  .ch-box p {
    font-size: 8.2pt;
    line-height: 1.54;
    color: #334155;
  }

  .step-list { list-style: none; display: flex; flex-direction: column; gap: 2mm; }
  .step-list li {
    font-size: 8.4pt;
    line-height: 1.55;
    color: #334155;
    padding-right: 4.2mm;
    position: relative;
  }
  .step-list li::before {
    content: '✦';
    position: absolute;
    right: 0;
    color: #c7922e;
    font-weight: 700;
  }

  .tip-banner {
    background: linear-gradient(90deg, rgba(223, 178, 91, 0.16), rgba(14, 20, 44, 0.05));
    border: 1px solid rgba(199, 146, 46, 0.45);
    border-right: 4px solid #0f1631;
    border-radius: 11px;
    padding: 3mm 4mm;
    font-size: 8.4pt;
    line-height: 1.56;
    color: #1e293b;
  }
  .tip-banner strong { color: #0f1631; }

  .page-footer {
    margin-top: 3.5mm;
    padding-top: 2.2mm;
    border-top: 1px solid rgba(199, 146, 46, 0.35);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 7.4pt;
    color: #64748b;
  }
  .pf-gold { color: #9e6c18; font-weight: 700; }
  .pf-num {
    background: #0f1631;
    color: #fae3a2;
    padding: 1.5px 9px;
    border-radius: 999px;
    font-weight: 700;
  }
</style>
</head>
<body>

<!-- ==================== PAGE 1: LUXURY VIP COVER PAGE ==================== -->
<section class="page cover-page">
  <div class="cover-border"></div>
  <div class="cover-border-inner"></div>

  <div class="cover-top">
    <div>${heyCrestSvg}</div>
    <span class="cover-kicker">دليل العائلة المصوّر • هدية العام التاسع عشر ليمنى • 5 ديسمبر</span>
    <h1 class="cover-title">دليل استخدام — <span>الرحلة</span></h1>
    <p class="cover-subtitle">باريس ومتحف اللوفر ثلاثي الأبعاد • شرح مصوّر باللقطات الحية</p>
    <div class="cover-url-pill">mohamedtarek100.github.io/fine-arts-journey-19</div>
  </div>

  <div class="cover-hero-wrap">
    <img src="${imgHud}" alt="لقطة حية لشارع الشانزليزيه وسيارة BMW وقطار اللوفر في وضع القصة" />
    <div class="cover-hero-cap">لقطة حية من داخل التجربة في شارع الشانزليزيه مع المسار الذهبي وواجهة القصة التفاعلية</div>
  </div>

  <div class="cover-highlights">
    <div class="ch-card">
      <strong>قصة سينمائية من 8 فصول</strong>
      <p>رحلة مترابطة تبدأ من الشانزليزيه وتنتهي تحت القبة الملكية مع 3 نهايات مختلفة.</p>
    </div>
    <div class="ch-card">
      <strong>تحكم سلس على كل الأجهزة</strong>
      <p>يعمل بسلاسة على الكمبيوتر والهواتف المحمولة مع إمكانية التثبيت كتطبيق مستقل.</p>
    </div>
    <div class="ch-card">
      <strong>تجربة عائلية خاصة ومحمية</strong>
      <p>بوابة دخول خاصة بكود سري لكل فرد مع رسالة ترحيب شخصية وصندوق رسائل سحابي.</p>
    </div>
  </div>

  <div class="cover-footer">
    التصميم والتطوير بواسطة ENG / Mohamed Tarek • HEY Edition
    <small>إصدار العائلة المعتمد — باريس ومتحف اللوفر ثلاثي الأبعاد</small>
  </div>
</section>

<!-- ==================== PAGE 2: GETTING STARTED & PWA INSTALL ==================== -->
<section class="page content-page">
  <header class="page-head">
    <div>
      <span class="ph-kicker">القسم الأول • قبل بدء الرحلة</span>
      <h2 class="ph-title">البداية السريعة وتثبيت التطبيق على الهاتف</h2>
    </div>
    <span class="ph-badge">الخطوات 1 — 3</span>
  </header>

  <div class="body-stack">
    <div class="card split-45-55">
      <div>
        <div class="sec-title"><span class="num-dot">1</span><span>فتح البوابة وإدخال الكود السري</span></div>
        <p class="body-p" style="margin-bottom:2.5mm;">
          امسح رمز الاستجابة السريعة (QR) الموجود على تذكرتك أو افتح رابط الموقع مباشرة من المتصفح، وستظهر لك بوابة الدخول الخاصة بعنوان «الرحلة».
        </p>
        <ul class="step-list">
          <li>أدخل <strong>الكود السري المطبوع على تذكرتك الخاصة</strong> (المكوّن من 4 أرقام) باستخدام لوحة الأرقام المضيئة على الشاشة أو لوحة المفاتيح.</li>
          <li>فور إدخال الرقم الرابع، يتعرف الموقع عليك تلقائياً ويفتح رسالتك الترحيبية الخاصة باسمك.</li>
          <li>اضغط على زر «افتح بوابة باريس ومتحف اللوفر 3D» لتبدأ القصة فوراً.</li>
        </ul>
      </div>
      <div class="shot-frame">
        <img src="${imgGate}" style="height:59mm;" alt="بوابة الدخول الخاصة الرحلة مع نقاط الكود الفارغة" />
        <div class="shot-cap">بوابة الدخول الخاصة «الرحلة» — أدخل الكود السري المطبوع على تذكرتك الخاصة</div>
      </div>
    </div>

    <div class="card card-dark">
      <div class="sec-title" style="color:#fae3a2;"><span class="num-dot">2</span><span>تدوير الهاتف بالعرض (الوضع الأفقي مطلوب للموبايل)</span></div>
      <p class="body-p">
        إذا كنت تستخدم الهاتف المحمول، فسيطلب منك الموقع بلطف تدوير الهاتف بالعرض (الوضع الأفقي) فور الدخول إلى العالم ثلاثي الأبعاد. يمنحك الوضع الأفقي رؤية بانورامية واسعة لشوارع باريس ويجعل قيادة سيارة الـ BMW بالدريكسيون ودواستَي البنزين والفرامل مريحة وواضحة تماماً بدون أي ضيق في الشاشة.
      </p>
    </div>

    <div class="card">
      <div class="sec-title"><span class="num-dot">3</span><span>تثبيت «الرحلة» كتطبيق على الموبايل (PWA) لتحميل فوري</span></div>
      <p class="body-p" style="margin-bottom:3mm;">
        يمكنك إضافة الموقع إلى الشاشة الرئيسية لهاتفك ليفتح بملء الشاشة مثل التطبيقات تماماً وبسرعة تحميل فائقة في كل زيارة لاحقة.
      </p>
      <div class="grid-2">
        <div class="ch-box" style="border-top-color:#0f1631;">
          <span class="ch-tag">هواتف iPhone و iPad • متصفح Safari</span>
          <h3>التثبيت في خطوتين بسيطتين</h3>
          <ul class="step-list">
            <li>افتح رابط الموقع في متصفح <strong>Safari</strong> ثم اضغط على زر <strong>المشاركة (Share)</strong> أسفل الشاشة (أيقونة المربع الذي يخرج منه سهم للأعلى).</li>
            <li>مرّر قليلاً واختر <strong>«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)</strong> ثم اضغط <strong>«إضافة»</strong> أعلى الشاشة.</li>
          </ul>
        </div>
        <div class="ch-box" style="border-top-color:#15803d;">
          <span class="ch-tag">هواتف Android • متصفح Chrome</span>
          <h3>التثبيت بضغطة واحدة</h3>
          <ul class="step-list">
            <li>افتح قائمة الإيقاف المؤقت <strong>(☰)</strong> أعلى يسار الشاشة داخل اللعبة واضغط على زر <strong>«تثبيت التطبيق PWA»</strong>.</li>
            <li>أو اضغط على النقاط الثلاث أعلى متصفح Chrome واختر <strong>«تثبيت التطبيق»</strong> لتظهر أيقونة «رحلة يمنى» بين تطبيقاتك.</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="tip-banner">
      <strong>ملاحظة خصوصية لطيفة:</strong> لكل فرد من العائلة كوده الخاص ورسالته المميزة، ومع كل دخول جديد للموقع تبدأ القصة تلقائياً من الفصل الأول لتستمتع بها كاملة من البداية. ويمكن في أي وقت تبديل الكود من قائمة (☰) لتسليم الهاتف لفرد آخر من العائلة ليقرأ رسالته الخاصة ويخوض رحلته.
    </div>
  </div>

  ${pageFooter(2)}
</section>

<!-- ==================== PAGE 3: STORY HUD & CONTROLS ==================== -->
<section class="page content-page">
  <header class="page-head">
    <div>
      <span class="ph-kicker">القسم الثاني • واجهة اللعب النظيفة</span>
      <h2 class="ph-title">فهم الشاشة وطريقة التحكم على الكمبيوتر والموبايل</h2>
    </div>
    <span class="ph-badge">وضع القصة الافتراضي</span>
  </header>

  <div class="body-stack">
    <div class="shot-frame" style="width:166mm; margin:0 auto;">
      <img src="${imgHud}" alt="واجهة وضع القصة النظيفة في الشانزليزيه" />
      <div class="shot-cap">واجهة وضع القصة النظيفة — 90% من الشاشة لباريس ثلاثية الأبعاد مع 4 عناصر إرشادية فقط</div>
    </div>

    <div class="callout-grid">
      <div class="callout-item">
        <span class="num-dot">1</span>
        <div>
          <strong>بطاقة المهمة (أعلى اليمين)</strong>
          <p>تعرض رقم الفصل الحالي وهدفك المباشر في سطر واحد واضح مع عداد المسافة بالأمتار وشريط التقدم.</p>
        </div>
      </div>
      <div class="callout-item">
        <span class="num-dot">2</span>
        <div>
          <strong>الشعاع الذهبي الـ 3D والأسهم المضيئة</strong>
          <p>عمود نور ذهبي وماسة دوّارة فوق هدفك مع أسهم مضيئة على الأرضية ترشدك دائماً في كل خطوة حتى لا تتوه.</p>
        </div>
      </div>
      <div class="callout-item">
        <span class="num-dot">3</span>
        <div>
          <strong>زر التفاعل الذكي ([E] أو باللمس)</strong>
          <p>يبقى مخفياً حتى تقترب من هدف المهمة، ثم يظهر أسفل المنتصف لتنفيذ الخطوة بضغطة واحدة.</p>
        </div>
      </div>
      <div class="callout-item">
        <span class="num-dot">4</span>
        <div>
          <strong>شريط الحوار الهادئ وزر القائمة (☰)</strong>
          <p>تتحدث القطة بوبس (أو أنس حبيب) في ترجمة سفلية هادئة أثناء حركتك، وزر (☰) أعلى اليسار يفتح قائمة الإعدادات والتجوال الحر.</p>
        </div>
      </div>
    </div>

    <div class="card" style="padding:3mm 4mm;">
      <div class="sec-title" style="margin-bottom:2mm;"><span class="num-dot">✦</span><span>مقارنة سريعة لطريقة التحكم</span></div>
      <table class="ctrl-table">
        <thead>
          <tr>
            <th style="width:20%;">الإجراء</th>
            <th style="width:40%;">التحكم على الكمبيوتر (Desktop)</th>
            <th style="width:40%;">التحكم على الموبايل (الوضع الأفقي)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المشي والتنقل</strong></td>
            <td>مفاتيح <span dir="ltr" style="display:inline-flex;gap:3px;vertical-align:middle;"><span class="key-pill">W</span><span class="key-pill">A</span><span class="key-pill">S</span><span class="key-pill">D</span></span> أو أسهم لوحة المفاتيح.</td>
            <td>سحب عصا المشي الدائرية الموجودة أسفل يسار الشاشة في أي اتجاه.</td>
          </tr>
          <tr>
            <td><strong>النظر حولك</strong></td>
            <td>الضغط والسحب بالفأرة في أي مكان على الشاشة.</td>
            <td>السحب بإصبعك على الجهة اليمنى أو وسط الشاشة للدوران بسلاسة.</td>
          </tr>
          <tr>
            <td><strong>التفاعل وفتح المعالم</strong></td>
            <td>الضغط على مفتاح <span class="key-pill">E</span> أو النقر على الزر الذهبي أسفل الشاشة.</td>
            <td>الضغط المباشر على الزر الذهبي السياقي أو لمس المعلم مباشرة.</td>
          </tr>
          <tr>
            <td><strong>قيادة سيارة الـ BMW</strong></td>
            <td>مفاتيح <span class="key-pill">W A S D</span> + <span class="key-pill">Space</span> للفرامل + <span class="key-pill">F</span> للنزول.</td>
            <td>الدريكسيون الدوّار يساراً ودواستا البنزين والفرامل يميناً (تعمل معاً بلمس متعدد).</td>
          </tr>
          <tr>
            <td><strong>قائمة الإيقاف المؤقت</strong></td>
            <td>الضغط على مفتاح <span class="key-pill">Esc</span> أو النقر على أيقونة <span class="key-pill">☰</span>.</td>
            <td>الضغط على أيقونة <span class="key-pill">☰</span> أعلى يسار الشاشة في أي وقت.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  ${pageFooter(3)}
</section>

<!-- ==================== PAGE 4: CHAPTERS 1 TO 4 (CHAMPS-ÉLYSÉES TO LOUVRE) ==================== -->
<section class="page content-page">
  <header class="page-head">
    <div>
      <span class="ph-kicker">القسم الثالث • النصف الأول من القصة</span>
      <h2 class="ph-title">خط سير القصة: من الشانزليزيه إلى بوابة اللوفر</h2>
    </div>
    <span class="ph-badge">الفصول 1 — 4</span>
  </header>

  <div class="body-stack">
    <div class="grid-2">
      <div class="shot-frame">
        <img src="${imgBmw}" alt="قيادة سيارة BMW في شارع الشانزليزيه" />
        <div class="shot-cap">الفصل 1 — قيادة سيارة الـ BMW بالدريكسيون والبنزين على المسار الذهبي</div>
      </div>
      <div class="shot-frame">
        <img src="${imgTele}" alt="تلسكوب النجمة يمنى على شرفة منزل باريس" />
        <div class="shot-cap">الفصل 2 — عدسة تلسكوب «النجمة يمنى 19» من شرفة منزل باريس</div>
      </div>
    </div>

    <div class="chapter-row">
      <article class="ch-box">
        <span class="ch-tag">الفصل 1 من 8</span>
        <h3>مفاتيح باريس (قيادة سيارة الـ BMW)</h3>
        <p>
          بعد اللقطة الافتتاحية السينمائية من برج إيفل نحو الشانزليزيه، اقترب من سيارة الـ BMW واضغط للركوب لتجلس القطة بوبس (أو أنس) بجانبك. استخدم الدريكسيون ودواستَي البنزين والفرامل (أو WASD) واتبع الأسهم الذهبية نحو منزل باريس المفتوح، ويمكنك تجربة أزرار تغيير لون الطلاء، زاوية الكاميرا الداخلية أو الخلفية، ووضع سبورت.
        </p>
      </article>
      <article class="ch-box">
        <span class="ch-tag">الفصل 2 من 8</span>
        <h3>شرفة النجوم (منزل باريس والتلسكوب)</h3>
        <p>
          عند الوصول لمنزل باريس المفتوح، انزل من السيارة واصعد الدرج إلى شرفة الطابق الثاني المطلة على برج إيفل وجاليري باريس. اقترب من التلسكوب النحاسي لتظهر لك كوكبة النجوم «النجمة يمنى 19»، وبعد إغلاق العدسة يظهر <strong>القرار السردي الأول</strong> الذي يغيّر إضاءة سماء باريس بين الغروب والنهار والليل.
        </p>
      </article>
    </div>

    <div class="grid-3">
      <div class="shot-frame">
        <img src="${imgTrain}" alt="قطار اللوفر السريع على القضبان" />
        <div class="shot-cap">الفصل 3 — قطار اللوفر السريع</div>
      </div>
      <div class="shot-frame">
        <img src="${imgPlaza}" alt="ساحة نابليون ونافورات اللوفر والهرم الزجاجي" />
        <div class="shot-cap">الفصل 4 — نافورات اللوفر والهرم</div>
      </div>
      <div class="shot-frame">
        <img src="${imgLocks}" alt="سور أقفال العائلة الثمانية" />
        <div class="shot-cap">الفصل 4 — سور أقفال العائلة</div>
      </div>
    </div>

    <div class="chapter-row">
      <article class="ch-box">
        <span class="ch-tag">الفصل 3 من 8</span>
        <h3>قطار اللوفر السريع نحو المتحف</h3>
        <p>
          بعد النزول من الشرفة، اتجه نحو المسار المضيء لركوب <strong>قطار اللوفر السريع</strong> الذي يتحرك على القضبان المعدنية في رحلة بانورامية مباشرة حتى ساحة متحف اللوفر. وإذا فضلت استكمال الطريق بقيادة سيارة الـ BMW حتى الساحة، فسيحتسب التقدم بسلاسة أيضاً.
        </p>
      </article>
      <article class="ch-box">
        <span class="ch-tag">الفصل 4 من 8</span>
        <h3>سور الأقفال الحية وبوابة الهرم الزجاجي</h3>
        <p>
          في ساحة نابليون أمام الهرم الزجاجي والنافورات الباريسية الحية، ألقِ عملة أمنية في النافورة أولاً، ثم افتح <strong>سور أقفال العائلة الثمانية</strong>؛ يكتب كل فرد من العائلة رسالته الحقيقية على قفله فتظهر ليمنى فوراً بعلامة خضراء <strong>«رسالة حقيقية»</strong>، ثم تنفتح أبواب الهرم الزجاجي للدخول إلى القاعات.
        </p>
      </article>
    </div>

    <div class="tip-banner">
      <strong>تلميح أثناء التجول:</strong> في أي فصل، يكفي أن تنظر إلى اتجاه الشعاع الذهبي الـ 3D أو تتبع الأسهم المضيئة على الأرضية للوصول مباشرة إلى هدفك بدون أي حيرة في الخريطة.
    </div>
  </div>

  ${pageFooter(4)}
</section>

<!-- ==================== PAGE 5: CHAPTERS 5 TO 8 (INSIDE LOUVRE & FINALE) ==================== -->
<section class="page content-page">
  <header class="page-head">
    <div>
      <span class="ph-kicker">القسم الرابع • داخل متحف اللوفر والختام</span>
      <h2 class="ph-title">أسرار اللوحات، المرسم، صندوق العائلة والتورتة</h2>
    </div>
    <span class="ph-badge">الفصول 5 — 8</span>
  </header>

  <div class="body-stack">
    <div class="grid-2">
      <div class="shot-frame">
        <img src="${imgUv}" alt="عدسة الأسرار UV داخل قاعة اللوفر" />
        <div class="shot-cap">الفصل 5 — تفعيل عدسة الأسرار UV تلقائياً لفحص اللوحات الأربع</div>
      </div>
      <div class="shot-frame">
        <img src="${imgAtelier}" alt="مرسم جدار اللوفر التفاعلي" />
        <div class="shot-cap">الفصل 6 — الرسم أو إضافة ختم التهنئة وتعليق اللوحة على جدار اللوفر</div>
      </div>
    </div>

    <div class="chapter-row">
      <article class="ch-box">
        <span class="ch-tag">الفصل 5 من 8</span>
        <h3>أسرار اللوحات الأربع (عدسة UV)</h3>
        <p>
          فور دخولك القاعة الكبرى لمتحف اللوفر، تضيء الكشافات بالتتابع في مشهد سينمائي مع غبار ذهبي سابح، وتعمل <strong>عدسة الأسرار (UV)</strong> تلقائياً لكشف الرسائل الخفية فوق لوحات يمنى الأربع مع لقطة تقريب وسحب سينمائي لكل لوحة، حتى يظهر لك <strong>القرار السردي الثاني</strong>.
        </p>
      </article>
      <article class="ch-box">
        <span class="ch-tag">الفصل 6 من 8</span>
        <h3>بصمة الفنانة (مرسم جدار اللوفر)</h3>
        <p>
          اقترب من المرسم الخشبي المضيء في القاعة الكبرى وافتحه لتختار لون الفرشاة أو الزخرفة التماثلية أو تضغط «ختم تهنئة ليمنى 19»، ثم اضغط <strong>«علّق اللوحة على جدار متحف اللوفر الآن»</strong> لتظهر لوحتك فوراً داخل الإطار الذهبي مع لقطة كشف سينمائية تضيء الممر الملكي.
        </p>
      </article>
    </div>

    <div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:2.6mm;">
      <div class="shot-frame">
        <img src="${imgVault}" alt="صندوق رسائل العائلة السحابي" />
        <div class="shot-cap">صندوق العائلة</div>
      </div>
      <div class="shot-frame">
        <img src="${imgJar}" alt="برطمان الطمأنينة" />
        <div class="shot-cap">برطمان الطمأنينة</div>
      </div>
      <div class="shot-frame">
        <img src="${imgCake}" alt="تورتة العام التاسع عشر تحت القبة الملكية" />
        <div class="shot-cap">تورتة الـ 19</div>
      </div>
      <div class="shot-frame">
        <img src="${imgFinale}" alt="العرض الختامي السماوي بالفوانيس والدرونز" />
        <div class="shot-cap">العرض الختامي</div>
      </div>
    </div>

    <div class="chapter-row">
      <article class="ch-box">
        <span class="ch-tag">الفصل 7 من 8</span>
        <h3>صندوق العائلة الحقيقي وبرطمان الطمأنينة</h3>
        <p>
          افتح <strong>صندوق رسائل العائلة السحابي</strong>؛ حيث يكتب كل فرد من هاتفه رسالته الحقيقية ليمنى فتظهر لها لحظياً بعلامة خضراء <strong>«رسالة حقيقية»</strong> بدون أي نصوص جاهزة. بعدها اسحب ورقة دافئة من <strong>برطمان الطمأنينة</strong> واقرأ الورقة الذهبية بجانب التورتة، ثم اختر <strong>القرار الحاسم الثالث</strong>.
        </p>
      </article>
      <article class="ch-box">
        <span class="ch-tag">الفصل 8 من 8</span>
        <h3>القبة الملكية وتورتة الـ 19 والختام السماوي</h3>
        <p>
          تحت القبة الملكية أمام تورتة العام التاسع عشر، أطفئ شمعتي «1» و «9» بالنفخ في المايكروفون أو بالضغط المباشر على الشاشة كبديل سهل. فور إطفاء الشمعتين ترتفع الكاميرا بسلاسة عبر القبة الذهبية نحو سماء باريس ليبدأ <strong>العرض الختامي تلقائياً</strong> (19 فانوساً + الدرونز المضيئة + الألعاب النارية + إيفل) ثم شهادة النهاية للحفظ كصورة PNG.
        </p>
      </article>
    </div>

    <div class="tip-banner">
      <strong>3 نهايات قابلة للاكتشاف:</strong> اختياراتك في الفصول 2 و 5 و 7 تحدد نهايتك الخاصة (الفنانة الأسطورية، أو البطلة الواثقة، أو دفء العائلة الأبدي)، ويمكنك إعادة القصة في أي وقت لاكتشاف النهايات الثلاث كلها.
    </div>
  </div>

  ${pageFooter(5)}
</section>

<!-- ==================== PAGE 6: PAUSE MENU, FREE ROAM & TROUBLESHOOTING ==================== -->
<section class="page content-page">
  <header class="page-head">
    <div>
      <span class="ph-kicker">القسم الخامس • حرية كاملة وحلول سريعة</span>
      <h2 class="ph-title">قائمة الإيقاف المؤقت (☰)، التجوال الحر ونصائح سريعة</h2>
    </div>
    <span class="ph-badge">دليل المساعدة</span>
  </header>

  <div class="body-stack">
    <div class="card split-45-55">
      <div>
        <div class="sec-title"><span class="num-dot">☰</span><span>ماذا تجد داخل قائمة الإيقاف المؤقت</span></div>
        <p class="body-p" style="margin-bottom:2.4mm;">
          بضغطة واحدة على أيقونة <strong>(☰)</strong> أعلى يسار الشاشة (أو مفتاح Esc على الكمبيوتر) تفتح قائمة مرتبة تضع كل ما تحتاجه أمامك بدون أي ازدحام أثناء اللعب:
        </p>
        <ul class="step-list">
          <li><strong>متابعة القصة الآن:</strong> العودة الفورية إلى مكانك ومهمتك الحالية.</li>
          <li><strong>وضع التجوال الحر:</strong> يفتح باريس والمتحف بكل الأدوات (خريطة الـ 12 محطة، جولة بوبس، تغيير الطقس والمطر، إطلاق الفوانيس والصواريخ، استوديو التصوير). يفتح تلقائياً بعد النهاية أو في أي وقت تختاره.</li>
          <li><strong>تخطي المشهد السينمائي أو التقدم السريع:</strong> أثناء أي مشهد سينمائي يظهر زر <strong>«تخطي المشهد • Space»</strong> أسفل اليسار، كما يوجد داخل قائمة (☰) زر <strong>«تخطي للمشهد التالي»</strong> للانتقال الفوري لأي خطوة.</li>
          <li><strong>الصوت والأداء وتثبيت PWA وتبديل الكود:</strong> للتحكم في الموسيقى وجودة الرسوم وتبديل المستخدم.</li>
        </ul>
      </div>
      <div class="shot-frame">
        <img src="${imgPause}" style="height:64mm;" alt="قائمة الإيقاف المؤقت وخيار وضع التجوال الحر وتثبيت التطبيق" />
        <div class="shot-cap">قائمة الإيقاف المؤقت الموحدة (☰) — واضحة ومرتبة على الكمبيوتر والموبايل</div>
      </div>
    </div>

    <div class="card">
      <div class="sec-title"><span class="num-dot">✓</span><span>حلول سريعة لأشهر المواقف</span></div>
      <div class="grid-3">
        <div class="ch-box" style="border-top-color:#c7922e;">
          <span class="ch-tag">شمعتا التورتة</span>
          <h3>إطفاء الشموع بدون مايكروفون</h3>
          <p>
            يمكنك إطفاء شمعتي «1» و «9» بالنفخ الحقيقي في المايكروفون بعد السماح للمتصفح بالوصول للصوت، أو بكل بساطة الضغط المباشر على زر «تمنّي أمنية وأطفئي شمعتي 1 و 9» ليبدأ الاحتفال فوراً.
          </p>
        </div>
        <div class="ch-box" style="border-top-color:#0f1631;">
          <span class="ch-tag">سرعة وسلاسة العرض</span>
          <h3>تحسين الأداء على الهواتف الأقدم</h3>
          <p>
            يعمل الموقع تلقائياً على أخف وضع أداء سريع لضمان سلاسة الحركة. وإذا رغبت في تعديل الجودة بين الخفيف والمتوسط والسينمائي، اضغط على زر «الأداء والجودة» داخل قائمة (☰).
          </p>
        </div>
        <div class="ch-box" style="border-top-color:#15803d;">
          <span class="ch-tag">الرسائل السحابية والقصة</span>
          <h3>صندوق العائلة وبداية جديدة دائماً</h3>
          <p>
            تأكد من وجود اتصال بالإنترنت لتتزامن رسائل العائلة لحظياً داخل صندوق اللوفر السحابي. وفي كل مرة تدخل فيها للموقع تبدأ القصة تلقائياً من الفصل الأول لتعيش التجربة كاملة من بدايتها مع الاحتفاظ بقائمة النهايات المكتشفة.
          </p>
        </div>
      </div>
    </div>

    <div class="card card-dark" style="text-align:center; padding:5.5mm 6mm;">
      <p style="font-family:'Amiri', Georgia, serif; font-size:15pt; color:#fae3a2; margin-bottom:2mm; line-height:1.5;">
        «الثانوية ليست آخر الطريق بل هي البداية، وثانوية عامة ما هي إلا وسيلة من ضمن 1000 وسيلة لتحقيق الهدف»
      </p>
      <p class="body-p" style="max-width:155mm; margin:0 auto;">
        نتمنى لكِ يا يمنى ولكل أفراد العائلة رحلة مليئة بالبهجة والسكينة والفخر في باريس ومتحف اللوفر ثلاثي الأبعاد. كل عامٍ وأنتِ بخير وإبداع دائم نحو كلية الفنون الجميلة.
      </p>
    </div>
  </div>

  ${pageFooter(6)}
</section>

</body>
</html>`;
}

async function generatePdf() {
  fs.mkdirSync(path.dirname(OUTPUT_PDF), { recursive: true });
  const html = buildGuideHtml();
  const htmlTmp = path.join(SHOTS_DIR, 'guide-layout.html');
  fs.writeFileSync(htmlTmp, html, 'utf8');

  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 1240, height: 1754 } });
    await page.setContent(html, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });
    await page.waitForTimeout(800);
    await page.pdf({
      path: OUTPUT_PDF,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });
    const sz = fs.statSync(OUTPUT_PDF).size;
    console.log(`Generated PDF: ${OUTPUT_PDF} (${(sz / (1024 * 1024)).toFixed(2)} MB)`);
  } finally {
    await browser.close();
  }
}

/* ==================== STEP 3: STRICT TEXT AUDIT + RENDER ALL 6 PDF PAGES TO PNG ==================== */
async function verifyAndRenderPdfPages() {
  const pdfjsLib = loadExternalModule('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(fs.readFileSync(OUTPUT_PDF));
  const doc = await pdfjsLib.getDocument({ data, useSystemFonts: true }).promise;
  const numPages = doc.numPages;
  console.log(`PDF page count: ${numPages}`);

  let fullText = '';
  for (let p = 1; p <= numPages; p++) {
    const pg = await doc.getPage(p);
    const tc = await pg.getTextContent();
    fullText += `\n--- PAGE ${p} ---\n` + tc.items.map((it) => it.str).join(' ');
  }

  const exclCount = (fullText.match(/!/g) || []).length;
  console.log(`Exclamation mark count in PDF text: ${exclCount}`);
  if (exclCount > 0) throw new Error(`PDF contains ${exclCount} exclamation mark(s).`);

  const forbiddenPins = (process.env.VERIFY_FORBIDDEN_PINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const pin of forbiddenPins) {
    if (fullText.includes(pin)) {
      throw new Error(`PRIVACY VIOLATION: forbidden 4-digit code found in PDF text.`);
    }
  }
  console.log(`Privacy check passed (0 leaked codes across ${forbiddenPins.length} checked codes).`);

  // Render every page of the PDF to PNG using pdf.js over an ephemeral localhost server for visual inspection!
  fs.mkdirSync(PAGES_DIR, { recursive: true });
  const toolsDir = process.env.GUIDE_TOOLS_DIR || path.join(REPO_ROOT, 'node_modules');
  const pdfJsBundlePath = path.join(toolsDir, 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.min.mjs');
  const pdfWorkerPath = path.join(toolsDir, 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.min.mjs');
  const pdfBytes = fs.readFileSync(OUTPUT_PDF);

  const server = http.createServer((req, res) => {
    if (req.url === '/viewer.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!DOCTYPE html><html><body style="margin:0;background:#111;"><canvas id="c"></canvas></body></html>');
    } else if (req.url === '/pdf.min.mjs') {
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(fs.readFileSync(pdfJsBundlePath));
    } else if (req.url === '/pdf.worker.min.mjs') {
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(fs.readFileSync(pdfWorkerPath));
    } else if (req.url === '/guide.pdf') {
      res.writeHead(200, { 'Content-Type': 'application/pdf' });
      res.end(pdfBytes);
    } else {
      res.writeHead(404); res.end();
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 1190, height: 1684 } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/viewer.html`, { waitUntil: 'load' });
    await page.evaluate(async (u) => {
      const pdfjs = await import(`${u}/pdf.min.mjs`);
      pdfjs.GlobalWorkerOptions.workerSrc = `${u}/pdf.worker.min.mjs`;
      window.__VERIF_PDF__ = await pdfjs.getDocument({ url: `${u}/guide.pdf` }).promise;
    }, baseUrl);
    for (let p = 1; p <= numPages; p++) {
      await page.evaluate(async (pageNum) => {
        const pg = await window.__VERIF_PDF__.getPage(pageNum);
        const vp = pg.getViewport({ scale: 1.75 });
        const canvas = document.getElementById('c');
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        await pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      }, p);
      const dims = await page.evaluate(() => ({
        w: document.getElementById('c').width,
        h: document.getElementById('c').height,
      }));
      await page.setViewportSize({ width: dims.w, height: dims.h });
      const outPng = path.join(PAGES_DIR, `page_${p}.png`);
      await page.locator('#c').screenshot({ path: outPng });
      console.log(`Rendered PDF verification image: ${outPng}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const captureOnly = args.has('--capture-only');
  const pdfOnly = args.has('--pdf-only');
  const verifyOnly = args.has('--verify-only');

  if (captureOnly) {
    await captureLiveScreenshots();
  } else if (pdfOnly) {
    await generatePdf();
  } else if (verifyOnly) {
    await verifyAndRenderPdfPages();
  } else {
    await captureLiveScreenshots();
    await generatePdf();
    await verifyAndRenderPdfPages();
  }
}

main().catch((err) => {
  console.error('Guide generator failed:', err);
  process.exit(1);
});
