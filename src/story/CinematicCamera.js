/**
 * =========================================================================
 *  MODULAR AAA CINEMATIC CAMERA DIRECTOR (src/story/CinematicCamera.js v35)
 *  - Multi-keyframe dolly / crane zoom-out sequences with cubic/quartic easing
 *  - Dynamic Cinema Lens FOV breathing (tight 44° close-up -> 72° wide reveal)
 *  - Subtle handheld / crane sinusoidal micro-drift (zero per-frame GC)
 *  - Guaranteed clean restoration of player camera, FOV & controls on end/skip
 *  - Designed & Developed by ENG / Mohamed Tarek • HEY Edition
 * =========================================================================
 */

import * as THREE from '../../vendor/three.module.min.js';

const _vFromPos = new THREE.Vector3();
const _vToPos = new THREE.Vector3();
const _vFromLook = new THREE.Vector3();
const _vToLook = new THREE.Vector3();
const _vCurPos = new THREE.Vector3();
const _vCurLook = new THREE.Vector3();

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function easeInOutQuart(t) {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function sampleEase(name, t) {
  if (name === 'outQuart') return easeOutQuart(t);
  if (name === 'inOutQuart') return easeInOutQuart(t);
  return easeInOutCubic(t);
}

export class CinematicCamera {
  constructor(camera) {
    this.camera = camera;
    this.active = false;
    this.keyframes = [];
    this.segIdx = 0;
    this.segTime = 0;
    this.elapsed = 0;
    this.restoreFov = 52;
    this.driftAmp = 0.032;
    this.onComplete = null;
    this.onSegmentStart = null;
    this.restoreFn = null;
  }

  /**
   * Launch a multi-keyframe cinema shot.
   * Each keyframe: { dur, fromPos, toPos, fromLook, toLook, fromFov, toFov, ease, driftAmp, onEnter }
   */
  playSequence(keyframes, opts = {}) {
    if (!Array.isArray(keyframes) || keyframes.length === 0) return;
    this.active = true;
    this.keyframes = keyframes;
    this.segIdx = 0;
    this.segTime = 0;
    this.elapsed = 0;
    this.restoreFov = typeof opts.restoreFov === 'number' ? opts.restoreFov : this.camera.fov;
    this.driftAmp = typeof opts.driftAmp === 'number' ? opts.driftAmp : 0.032;
    this.onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;
    this.onSegmentStart = typeof opts.onSegmentStart === 'function' ? opts.onSegmentStart : null;
    this.restoreFn = typeof opts.restoreFn === 'function' ? opts.restoreFn : null;

    const first = this.keyframes[0];
    if (typeof first.fromFov === 'number') {
      this.camera.fov = first.fromFov;
      this.camera.updateProjectionMatrix();
    }
    if (typeof first.onEnter === 'function') first.onEnter(0);
    if (this.onSegmentStart) this.onSegmentStart(0, first);
  }

  update(dt) {
    if (!this.active || !this.keyframes.length) return false;
    const kf = this.keyframes[this.segIdx];
    if (!kf) {
      this.finish(false);
      return false;
    }

    this.segTime += dt;
    this.elapsed += dt;
    const dur = Math.max(0.15, kf.dur || 2.0);
    const rawT = Math.min(1, this.segTime / dur);
    const e = sampleEase(kf.ease || 'inOutCubic', rawT);

    _vFromPos.set(kf.fromPos.x, kf.fromPos.y, kf.fromPos.z);
    _vToPos.set(kf.toPos.x, kf.toPos.y, kf.toPos.z);
    _vFromLook.set(kf.fromLook.x, kf.fromLook.y, kf.fromLook.z);
    _vToLook.set(kf.toLook.x, kf.toLook.y, kf.toLook.z);

    _vCurPos.lerpVectors(_vFromPos, _vToPos, e);
    _vCurLook.lerpVectors(_vFromLook, _vToLook, e);

    // Subtle floating crane / handheld breathing micro-drift (zero allocations)
    const amp = typeof kf.driftAmp === 'number' ? kf.driftAmp : this.driftAmp;
    if (amp > 0) {
      const fadeEdges = Math.sin(rawT * Math.PI);
      _vCurPos.x += Math.sin(this.elapsed * 1.15) * amp * fadeEdges;
      _vCurPos.y += Math.cos(this.elapsed * 0.85) * amp * 1.1 * fadeEdges;
    }

    this.camera.position.copy(_vCurPos);
    this.camera.lookAt(_vCurLook);

    // Smooth cinema lens FOV breathing
    const f0 = typeof kf.fromFov === 'number' ? kf.fromFov : this.camera.fov;
    const f1 = typeof kf.toFov === 'number' ? kf.toFov : f0;
    const targetFov = f0 + (f1 - f0) * e;
    if (Math.abs(this.camera.fov - targetFov) > 0.03) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    if (rawT >= 1) {
      this.segIdx++;
      this.segTime = 0;
      if (this.segIdx >= this.keyframes.length) {
        this.finish(false);
        return false;
      }
      const next = this.keyframes[this.segIdx];
      if (typeof next.onEnter === 'function') next.onEnter(this.segIdx);
      if (this.onSegmentStart) this.onSegmentStart(this.segIdx, next);
    }
    return true;
  }

  skip() {
    if (!this.active) return;
    this.finish(true);
  }

  stop(triggerCallback = false) {
    if (!this.active) return;
    const cb = triggerCallback ? this.onComplete : null;
    const restore = this.restoreFn;
    this.active = false;
    this.keyframes = [];
    this.onComplete = null;
    this.onSegmentStart = null;
    this.restoreFn = null;
    this.camera.fov = this.restoreFov;
    this.camera.updateProjectionMatrix();
    if (restore) restore();
    if (cb) cb({ skipped: true });
  }

  finish(skipped) {
    const cb = this.onComplete;
    const restore = this.restoreFn;
    this.active = false;
    this.keyframes = [];
    this.onComplete = null;
    this.onSegmentStart = null;
    this.restoreFn = null;
    this.camera.fov = this.restoreFov;
    this.camera.updateProjectionMatrix();
    if (restore) restore();
    if (cb) cb({ skipped: Boolean(skipped) });
  }
}
