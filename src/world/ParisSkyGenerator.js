/**
 * =========================================================================
 *  PHOTOREALISTIC 360° PARIS SKY & HORIZON GENERATOR (src/world/ParisSkyGenerator.js v37)
 *  - Replaces raw street-level HDRI backgrounds (which had floating trees &
 *    modern buildings in the night sky) while preserving real .hdr maps for
 *    PBR metallic/glass reflections on scene.environment.
 *  - Renders crisp 2048x1024 equirectangular textures for:
 *      • 'night'   — Deep Parisian midnight sky, 700+ multi-magnitude stars,
 *                    subtle Milky Way, cratered glowing Moon, moonlit clouds,
 *                    and 360° Haussmann Parisian skyline w/ warm distant lights
 *      • 'sunset'  — Golden-hour twilight gradient, glowing setting sun,
 *                    backlit rose-gold clouds & hazy Parisian skyline
 *      • 'day'     — Clear Rayleigh Parisian blue sky, soft sunlit cumulus
 *                    clouds & misty distant Haussmann horizon
 *      • 'gallery' — Warm atmospheric golden dusk
 *  - Zero per-frame GPU cost (cached once per time-of-day mode)
 *  - Designed & Developed by ENG / Mohamed Tarek • HEY Edition
 * =========================================================================
 */

import * as THREE from '../../vendor/three.module.min.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintWrappedRadial(ctx, W, cx, cy, r0, r1, stops) {
  for (const offset of [-W, 0, W]) {
    const x = cx + offset;
    if (x + r1 < 0 || x - r1 > W) continue;
    const g = ctx.createRadialGradient(x, cy, r0, x, cy, r1);
    for (const [pos, col] of stops) g.addColorStop(pos, col);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, cy, r1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintSoftCloudLayer(ctx, W, H, rand, opts) {
  const { count, minY, maxY, minRx, maxRx, minRy, maxRy, topColor, bottomColor, alphaMin, alphaMax } = opts;
  for (let i = 0; i < count; i++) {
    const cx = rand() * W;
    const cy = H * (minY + rand() * (maxY - minY));
    const baseRx = minRx + rand() * (maxRx - minRx);
    const baseRy = minRy + rand() * (maxRy - minRy);
    const alpha = alphaMin + rand() * (alphaMax - alphaMin);
    const puffs = 5 + Math.floor(rand() * 5);

    for (let p = 0; p < puffs; p++) {
      const px = cx + (rand() - 0.5) * baseRx * 1.45;
      const py = cy + (rand() - 0.5) * baseRy * 0.72;
      const prx = baseRx * (0.35 + rand() * 0.55);
      const pry = baseRy * (0.45 + rand() * 0.58);

      for (const offset of [-W, 0, W]) {
        const wx = px + offset;
        if (wx + prx < 0 || wx - prx > W) continue;

        ctx.save();
        ctx.translate(wx, py);
        ctx.scale(1, pry / prx);

        // Subtle cool/shadowed cloud underside
        const gBot = ctx.createRadialGradient(0, prx * 0.14, prx * 0.05, 0, prx * 0.14, prx);
        gBot.addColorStop(0, bottomColor.replace('{A}', (alpha * 0.72).toFixed(3)));
        gBot.addColorStop(0.55, bottomColor.replace('{A}', (alpha * 0.28).toFixed(3)));
        gBot.addColorStop(1, bottomColor.replace('{A}', '0'));
        ctx.fillStyle = gBot;
        ctx.beginPath();
        ctx.arc(0, prx * 0.14, prx, 0, Math.PI * 2);
        ctx.fill();

        // Sunlit/moonlit cloud top
        const gTop = ctx.createRadialGradient(0, -prx * 0.12, prx * 0.04, 0, -prx * 0.05, prx * 0.92);
        gTop.addColorStop(0, topColor.replace('{A}', alpha.toFixed(3)));
        gTop.addColorStop(0.52, topColor.replace('{A}', (alpha * 0.42).toFixed(3)));
        gTop.addColorStop(1, topColor.replace('{A}', '0'));
        ctx.fillStyle = gTop;
        ctx.beginPath();
        ctx.arc(0, -prx * 0.05, prx * 0.92, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }
  }
}

function paintParisianDistantSkyline(ctx, W, H, rand, mode) {
  const horizonY = Math.round(H * 0.506);
  const isNight = mode === 'night';
  const isDay = mode === 'day';

  // 1. Far distant Parisian silhouette ridge (low subtle Haussmann & dome outlines right on the horizon)
  const farCol = isNight ? '#0a1224' : isDay ? '#9eb8d6' : '#634c61';
  const nearCol = isNight ? '#070d1a' : isDay ? '#89a7c9' : '#4a3748';
  const roofAccent = isNight ? '#111c33' : isDay ? '#7896ba' : '#584152';

  // Back ridge of Parisian rooftops (barely 1.2% - 2.6% above horizon so it reads as authentic distant city)
  ctx.fillStyle = farCol;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 18);
  let x = 0;
  while (x < W) {
    const bw = 18 + Math.floor(rand() * 34);
    const bh = 8 + Math.floor(rand() * 14);
    ctx.lineTo(x, horizonY - bh);
    // Subtle mansard trapezoid roof
    ctx.lineTo(x + 3, horizonY - bh - 3);
    ctx.lineTo(x + bw - 3, horizonY - bh - 3);
    ctx.lineTo(x + bw, horizonY - bh);
    x += bw;
  }
  ctx.lineTo(W, horizonY + 18);
  ctx.closePath();
  ctx.fill();

  // Iconic distant Parisian architectural landmarks along the far horizon (Panthéon dome, Invalides dome, twin spires)
  const landmarks = [
    { u: 0.14, type: 'dome', scale: 1.0 },
    { u: 0.37, type: 'towers', scale: 0.95 },
    { u: 0.61, type: 'dome', scale: 1.15 },
    { u: 0.84, type: 'spire', scale: 0.9 },
  ];
  ctx.fillStyle = nearCol;
  for (const lm of landmarks) {
    const lx = lm.u * W;
    const s = lm.scale;
    if (lm.type === 'dome') {
      ctx.fillRect(lx - 20 * s, horizonY - 22 * s, 40 * s, 26 * s);
      ctx.beginPath();
      ctx.arc(lx, horizonY - 22 * s, 14 * s, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(lx - 2 * s, horizonY - 41 * s, 4 * s, 7 * s);
    } else if (lm.type === 'towers') {
      ctx.fillRect(lx - 18 * s, horizonY - 30 * s, 10 * s, 32 * s);
      ctx.fillRect(lx + 8 * s, horizonY - 30 * s, 10 * s, 32 * s);
      ctx.fillRect(lx - 8 * s, horizonY - 21 * s, 16 * s, 23 * s);
      ctx.beginPath();
      ctx.moveTo(lx, horizonY - 38 * s);
      ctx.lineTo(lx - 2.5 * s, horizonY - 21 * s);
      ctx.lineTo(lx + 2.5 * s, horizonY - 21 * s);
      ctx.closePath();
      ctx.fill();
    } else if (lm.type === 'spire') {
      ctx.fillRect(lx - 16 * s, horizonY - 18 * s, 32 * s, 20 * s);
      ctx.beginPath();
      ctx.moveTo(lx, horizonY - 37 * s);
      ctx.lineTo(lx - 5 * s, horizonY - 18 * s);
      ctx.lineTo(lx + 5 * s, horizonY - 18 * s);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Front continuous Haussmann Parisian skyline band with mansard roofs & chimneys
  const windowPoints = [];
  x = 0;
  while (x < W) {
    const bw = 16 + Math.floor(rand() * 28);
    const bh = 6 + Math.floor(rand() * 11);
    ctx.fillStyle = nearCol;
    ctx.fillRect(x, horizonY - bh, bw + 1, bh + 20);

    // Classic Paris slate mansard cap + tiny chimneys
    ctx.fillStyle = roofAccent;
    ctx.beginPath();
    ctx.moveTo(x, horizonY - bh);
    ctx.lineTo(x + 2, horizonY - bh - 2.5);
    ctx.lineTo(x + bw - 2, horizonY - bh - 2.5);
    ctx.lineTo(x + bw, horizonY - bh);
    ctx.closePath();
    ctx.fill();

    if (rand() < 0.45) {
      ctx.fillRect(x + Math.floor(bw * 0.25), horizonY - bh - 5, 2, 3);
    }

    // Distant warm glowing Parisian apartment windows (vivid at night, delicate at sunset)
    if (isNight || !isDay) {
      const cols = Math.max(2, Math.floor(bw / 6));
      const rows = Math.max(1, Math.floor((bh - 2) / 4));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const prob = isNight ? 0.34 : 0.14;
          if (rand() < prob) {
            windowPoints.push({
              wx: x + 3 + c * 5.2,
              wy: horizonY - bh + 2.5 + r * 3.6,
              warm: rand(),
            });
          }
        }
      }
    }
    x += bw;
  }

  if (windowPoints.length) {
    for (const wp of windowPoints) {
      const alpha = isNight ? (0.48 + wp.warm * 0.44) : (0.22 + wp.warm * 0.22);
      ctx.fillStyle = wp.warm > 0.35
        ? `rgba(255, 214, 134, ${alpha.toFixed(2)})`
        : `rgba(255, 238, 195, ${alpha.toFixed(2)})`;
      ctx.fillRect(wp.wx, wp.wy, 2.0, 2.2);
    }
  }

  // Soft atmospheric horizon mist seam so the 3D buildings & distant skyline merge seamlessly
  const mistH = Math.round(H * 0.055);
  const mistGrad = ctx.createLinearGradient(0, horizonY - mistH, 0, horizonY + mistH * 0.75);
  if (isNight) {
    mistGrad.addColorStop(0, 'rgba(14, 24, 48, 0)');
    mistGrad.addColorStop(0.55, 'rgba(26, 30, 50, 0.42)');
    mistGrad.addColorStop(1, 'rgba(9, 15, 30, 0.94)');
  } else if (isDay) {
    mistGrad.addColorStop(0, 'rgba(181, 207, 232, 0)');
    mistGrad.addColorStop(0.58, 'rgba(181, 207, 232, 0.56)');
    mistGrad.addColorStop(1, 'rgba(165, 194, 222, 0.96)');
  } else {
    mistGrad.addColorStop(0, 'rgba(201, 138, 99, 0)');
    mistGrad.addColorStop(0.56, 'rgba(201, 138, 99, 0.46)');
    mistGrad.addColorStop(1, 'rgba(72, 48, 44, 0.94)');
  }
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, horizonY - mistH, W, mistH * 1.8);
}

export function createParisSkyTexture(mode = 'sunset') {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const seed = mode === 'night' ? 190512 : mode === 'day' ? 202605 : mode === 'gallery' ? 191905 : 5122026;
  const rand = mulberry32(seed);

  // 1. Photorealistic Rayleigh / Twilight / Midnight Sky Dome Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  if (mode === 'night') {
    skyGrad.addColorStop(0.00, '#020510');
    skyGrad.addColorStop(0.18, '#050b1c');
    skyGrad.addColorStop(0.34, '#0b1630');
    skyGrad.addColorStop(0.45, '#152445');
    skyGrad.addColorStop(0.495, '#2b273b'); // Authentic subtle Parisian urban warm night glow at horizon
    skyGrad.addColorStop(0.515, '#11192d');
    skyGrad.addColorStop(0.65, '#091020');
    skyGrad.addColorStop(1.00, '#050812');
  } else if (mode === 'day') {
    skyGrad.addColorStop(0.00, '#1e58a8');
    skyGrad.addColorStop(0.18, '#387bc9');
    skyGrad.addColorStop(0.35, '#6aa6e2');
    skyGrad.addColorStop(0.47, '#b5d2ee');
    skyGrad.addColorStop(0.505, '#d5e5f4');
    skyGrad.addColorStop(0.54, '#a6c2dd');
    skyGrad.addColorStop(1.00, '#7896b4');
  } else if (mode === 'gallery') {
    skyGrad.addColorStop(0.00, '#1a2442');
    skyGrad.addColorStop(0.22, '#3d395c');
    skyGrad.addColorStop(0.38, '#8a5d5f');
    skyGrad.addColorStop(0.48, '#d49566');
    skyGrad.addColorStop(0.51, '#7a5244');
    skyGrad.addColorStop(1.00, '#2b1e1b');
  } else {
    // Sunset / Golden Hour Paris
    skyGrad.addColorStop(0.00, '#1d325c');
    skyGrad.addColorStop(0.16, '#394872');
    skyGrad.addColorStop(0.30, '#755a79');
    skyGrad.addColorStop(0.41, '#c3785b');
    skyGrad.addColorStop(0.475, '#efa86a');
    skyGrad.addColorStop(0.502, '#f8cc8a');
    skyGrad.addColorStop(0.53, '#8f5f4e');
    skyGrad.addColorStop(1.00, '#2c1f1c');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Celestial Bodies, Stars & Clouds
  if (mode === 'night') {
    // Subtle Parisian zenith Milky Way dust band
    ctx.save();
    for (let i = 0; i < 42; i++) {
      const t = i / 41;
      const mx = W * (0.08 + t * 0.84) + (rand() - 0.5) * 90;
      const my = H * (0.06 + Math.sin(t * Math.PI) * 0.24) + (rand() - 0.5) * 48;
      const mr = 46 + rand() * 88;
      paintWrappedRadial(ctx, W, mx, my, 0, mr, [
        [0, 'rgba(150, 182, 240, 0.055)'],
        [0.55, 'rgba(110, 145, 215, 0.024)'],
        [1, 'rgba(90, 125, 200, 0)'],
      ]);
    }
    ctx.restore();

    // 720 realistic multi-magnitude stars (attenuated gently near horizon)
    const starColors = ['#ffffff', '#dceaff', '#fff3dc', '#ffe0b2', '#c4dbff'];
    for (let i = 0; i < 720; i++) {
      const sx = rand() * W;
      const sy = Math.pow(rand(), 0.78) * H * 0.465;
      const horizonFade = Math.max(0, Math.min(1, (H * 0.47 - sy) / (H * 0.14)));
      const mag = rand();
      const r = mag > 0.96 ? 1.35 + rand() * 0.55 : mag > 0.8 ? 0.85 + rand() * 0.45 : 0.45 + rand() * 0.45;
      const alpha = (0.34 + mag * 0.64) * horizonFade;
      const col = starColors[Math.floor(rand() * starColors.length)];

      if (mag > 0.95 && horizonFade > 0.4) {
        paintWrappedRadial(ctx, W, sx, sy, 0, r * 3.8, [
          [0, `rgba(255, 248, 232, ${(alpha * 0.48).toFixed(3)})`],
          [0.45, `rgba(186, 212, 255, ${(alpha * 0.14).toFixed(3)})`],
          [1, 'rgba(160, 195, 255, 0)'],
        ]);
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Luminous Realistic Moon with subtle lunar maria + atmospheric silver halo
    const moonX = W * 0.64;
    const moonY = H * 0.30;
    paintWrappedRadial(ctx, W, moonX, moonY, 6, 155, [
      [0, 'rgba(240, 246, 255, 0.36)'],
      [0.24, 'rgba(182, 206, 248, 0.16)'],
      [0.58, 'rgba(110, 148, 218, 0.055)'],
      [1, 'rgba(70, 108, 185, 0)'],
    ]);
    ctx.save();
    ctx.beginPath();
    ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#f8f6ee';
    ctx.fill();
    // Subtle lunar craters/maria texture
    ctx.clip();
    ctx.fillStyle = 'rgba(168, 174, 186, 0.28)';
    ctx.beginPath(); ctx.arc(moonX - 5, moonY - 3, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(moonX + 4, moonY + 4, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(moonX + 6, moonY - 5, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Soft translucent moonlit high-altitude night clouds
    paintSoftCloudLayer(ctx, W, H, rand, {
      count: 24,
      minY: 0.24,
      maxY: 0.43,
      minRx: 75,
      maxRx: 185,
      minRy: 14,
      maxRy: 32,
      topColor: 'rgba(115, 144, 198, {A})',
      bottomColor: 'rgba(14, 24, 48, {A})',
      alphaMin: 0.09,
      alphaMax: 0.22,
    });

    // Subtle warm horizon Parisian city-light glow dome
    const glowGrad = ctx.createLinearGradient(0, H * 0.41, 0, H * 0.51);
    glowGrad.addColorStop(0, 'rgba(255, 190, 115, 0)');
    glowGrad.addColorStop(0.78, 'rgba(255, 182, 108, 0.11)');
    glowGrad.addColorStop(1, 'rgba(255, 176, 98, 0.17)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, H * 0.41, W, H * 0.105);
  } else if (mode === 'day') {
    // High bright Paris sun glow
    paintWrappedRadial(ctx, W, W * 0.34, H * 0.22, 8, 220, [
      [0, 'rgba(255, 253, 244, 0.92)'],
      [0.14, 'rgba(255, 248, 228, 0.48)'],
      [0.45, 'rgba(235, 245, 255, 0.16)'],
      [1, 'rgba(210, 232, 252, 0)'],
    ]);

    // Natural bright Parisian fair-weather cumulus clouds
    paintSoftCloudLayer(ctx, W, H, rand, {
      count: 34,
      minY: 0.17,
      maxY: 0.42,
      minRx: 68,
      maxRx: 170,
      minRy: 16,
      maxRy: 38,
      topColor: 'rgba(255, 255, 255, {A})',
      bottomColor: 'rgba(164, 189, 218, {A})',
      alphaMin: 0.22,
      alphaMax: 0.52,
    });
  } else {
    // Golden-hour Sunset / Warm Gallery Paris sun near western horizon
    const sunX = W * 0.36;
    const sunY = H * 0.44;
    paintWrappedRadial(ctx, W, sunX, sunY, 6, 360, [
      [0, 'rgba(255, 248, 222, 0.96)'],
      [0.10, 'rgba(255, 214, 146, 0.72)'],
      [0.32, 'rgba(246, 154, 96, 0.34)'],
      [0.68, 'rgba(205, 108, 86, 0.12)'],
      [1, 'rgba(160, 88, 92, 0)'],
    ]);

    // Layered backlit golden-rose Paris sunset clouds
    paintSoftCloudLayer(ctx, W, H, rand, {
      count: 30,
      minY: 0.21,
      maxY: 0.44,
      minRx: 78,
      maxRx: 195,
      minRy: 14,
      maxRy: 34,
      topColor: 'rgba(255, 206, 148, {A})',
      bottomColor: 'rgba(108, 72, 98, {A})',
      alphaMin: 0.18,
      alphaMax: 0.44,
    });
  }

  // 3. Authentic 360° Distant Parisian Haussmann Skyline seated cleanly ON the horizon
  paintParisianDistantSkyline(ctx, W, H, rand, mode);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
