// ============================================================================
// Panda Cursor Tracking & Interactive Animation
// Original Scowlby-Inspired Organic Vector Character Engine
// ============================================================================

(function initPandaTracking() {
  'use strict';

  const win = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  const doc = typeof document !== 'undefined' ? document : (win ? win.document : null);

  if (!doc) return;

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', setupPanda);
  } else {
    setupPanda();
  }

  function setupPanda() {
    const container = doc.getElementById('pandaCharacterContainer');
    const head = doc.getElementById('panda-head-group');
    const leftPupil = doc.getElementById('panda-left-pupil');
    const rightPupil = doc.getElementById('panda-right-pupil');
    const leftEar = doc.getElementById('panda-left-ear');
    const rightEar = doc.getElementById('panda-right-ear');
    const leftEye = doc.getElementById('panda-left-eye');
    const rightEye = doc.getElementById('panda-right-eye');

    if (!container || !head || !leftPupil || !rightPupil) {
      return;
    }

    // Ensure ears are firmly fastened to the head with zero offset or detached transforms
    if (leftEar) {
      if (leftEar.removeAttribute) leftEar.removeAttribute('transform');
      leftEar.style.transform = '';
    }
    if (rightEar) {
      if (rightEar.removeAttribute) rightEar.removeAttribute('transform');
      rightEar.style.transform = '';
    }

    // Motion preference detection
    const prefersReducedMotion = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: () => {} };
    let reducedMotion = prefersReducedMotion ? prefersReducedMotion.matches : false;
    if (prefersReducedMotion && prefersReducedMotion.addEventListener) {
      prefersReducedMotion.addEventListener('change', e => {
        reducedMotion = e.matches;
        if (reducedMotion) resetToNeutral();
      });
    }

    // Tracking state
    let targetPupilLX = 0, targetPupilLY = 0;
    let targetPupilRX = 0, targetPupilRY = 0;
    let currentPupilLX = 0, currentPupilLY = 0;
    let currentPupilRX = 0, currentPupilRY = 0;

    let targetHeadRot = 0, targetHeadX = 0, targetHeadY = 0;
    let currentHeadRot = 0, currentHeadX = 0, currentHeadY = 0;

    let isPointerActive = false;
    let animFrameId = null;

    // Blinking state
    let lastBlink = performance.now();
    let blinkInterval = 3500 + Math.random() * 3500;
    let blinkProgress = 0;
    let isBlinking = false;

    // Movement limits
    const MAX_PUPIL_X = 4.0;
    const MAX_PUPIL_Y = 4.3;
    const MAX_HEAD_ROT = 4.2; // degrees tilt toward cursor
    const MAX_HEAD_X = 3.6; // px translation
    const MAX_HEAD_Y = 2.5; // px translation

    function updateTracking(clientX, clientY) {
      if (reducedMotion) return;

      const rect = container.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      // SVG viewBox: 320 x 300
      const scale = rect.width / 320;

      // Anchor points in screen coordinates
      const headScreenX = rect.left + 160 * scale;
      const headScreenY = rect.top + 145 * scale;

      const leftEyeScreenX = rect.left + 120 * scale;
      const leftEyeScreenY = rect.top + 132 * scale;

      const rightEyeScreenX = rect.left + 200 * scale;
      const rightEyeScreenY = rect.top + 132 * scale;

      // 1. Left Pupil Vector
      const dxL = clientX - leftEyeScreenX;
      const dyL = clientY - leftEyeScreenY;
      const distL = Math.hypot(dxL, dyL);
      const angleL = Math.atan2(dyL, dxL);
      const intensityL = Math.min(distL / 300, 1.0);

      targetPupilLX = Math.cos(angleL) * (MAX_PUPIL_X * intensityL);
      targetPupilLY = Math.sin(angleL) * (MAX_PUPIL_Y * intensityL);

      // 2. Right Pupil Vector
      const dxR = clientX - rightEyeScreenX;
      const dyR = clientY - rightEyeScreenY;
      const distR = Math.hypot(dxR, dyR);
      const angleR = Math.atan2(dyR, dxR);
      const intensityR = Math.min(distR / 300, 1.0);

      targetPupilRX = Math.cos(angleR) * (MAX_PUPIL_X * intensityR);
      targetPupilRY = Math.sin(angleR) * (MAX_PUPIL_Y * intensityR);

      // 3. Head Rotation & Translation
      const winW = win.innerWidth || 1200;
      const winH = win.innerHeight || 800;
      const normX = Math.max(-1, Math.min(1, (clientX - headScreenX) / (winW * 0.55)));
      const normY = Math.max(-1, Math.min(1, (clientY - headScreenY) / (winH * 0.55)));

      targetHeadRot = normX * MAX_HEAD_ROT;
      targetHeadX = normX * MAX_HEAD_X;
      targetHeadY = normY * MAX_HEAD_Y;

      isPointerActive = true;
    }

    function resetToNeutral() {
      targetPupilLX = 0;
      targetPupilLY = 0;
      targetPupilRX = 0;
      targetPupilRY = 0;
      targetHeadRot = 0;
      targetHeadX = 0;
      targetHeadY = 0;
      isPointerActive = false;
    }

    // Input listeners
    if (win.addEventListener) {
      win.addEventListener('pointermove', ev => {
        updateTracking(ev.clientX, ev.clientY);
      }, { passive: true });

      win.addEventListener('blur', () => {
        resetToNeutral();
      });

      win.addEventListener('touchstart', ev => {
        if (ev.touches && ev.touches[0]) {
          updateTracking(ev.touches[0].clientX, ev.touches[0].clientY);
        }
      }, { passive: true });

      win.addEventListener('touchend', () => {
        resetToNeutral();
      }, { passive: true });
    }

    if (doc.addEventListener) {
      doc.addEventListener('mouseleave', () => {
        resetToNeutral();
      });
    }

    // Animation frame loop with lerp smoothing, idle breathing, and blinking
    function tick(time) {
      if (doc.hidden) {
        animFrameId = (win.requestAnimationFrame || requestAnimationFrame)(tick);
        return;
      }

      if (reducedMotion) {
        animFrameId = (win.requestAnimationFrame || requestAnimationFrame)(tick);
        return;
      }

      // 1. Idle breathing simulation
      const breathing = Math.sin(time * 0.0018) * 1.5;
      const idleHeadTilt = Math.sin(time * 0.0009) * 0.6;

      // 2. Lerp calculations
      const pupilLerp = isPointerActive ? 0.14 : 0.07;
      const headLerp = isPointerActive ? 0.08 : 0.05;

      currentPupilLX += (targetPupilLX - currentPupilLX) * pupilLerp;
      currentPupilLY += (targetPupilLY - currentPupilLY) * pupilLerp;

      currentPupilRX += (targetPupilRX - currentPupilRX) * pupilLerp;
      currentPupilRY += (targetPupilRY - currentPupilRY) * pupilLerp;

      const effectiveTargetHeadX = targetHeadX;
      const effectiveTargetHeadY = targetHeadY + (isPointerActive ? 0 : breathing);
      const effectiveTargetHeadRot = targetHeadRot + (isPointerActive ? 0 : idleHeadTilt);

      currentHeadX += (effectiveTargetHeadX - currentHeadX) * headLerp;
      currentHeadY += (effectiveTargetHeadY - currentHeadY) * headLerp;
      currentHeadRot += (effectiveTargetHeadRot - currentHeadRot) * headLerp;

      // 3. Apply Transforms to SVG Elements
      // Pupils follow gaze
      leftPupil.setAttribute('transform', `translate(${currentPupilLX.toFixed(2)}, ${currentPupilLY.toFixed(2)})`);
      rightPupil.setAttribute('transform', `translate(${currentPupilRX.toFixed(2)}, ${currentPupilRY.toFixed(2)})`);

      // Head tilts naturally with both ears solidly anchored to the head unit
      head.setAttribute('transform', `translate(${currentHeadX.toFixed(2)}, ${currentHeadY.toFixed(2)}) rotate(${currentHeadRot.toFixed(2)}, 160, 180)`);

      // Container idle breathing
      container.style.transform = `translateY(${breathing.toFixed(2)}px)`;

      // 4. Natural Blinking
      if (!isBlinking && time - lastBlink > blinkInterval) {
        isBlinking = true;
        blinkProgress = 0;
      }

      if (isBlinking) {
        blinkProgress += 0.12;
        const scaleY = Math.max(0.1, 1 - Math.sin(blinkProgress * Math.PI));
        if (leftEye && rightEye) {
          leftEye.style.transform = `scaleY(${scaleY.toFixed(2)})`;
          rightEye.style.transform = `scaleY(${scaleY.toFixed(2)})`;
        }

        if (blinkProgress >= 1.0) {
          isBlinking = false;
          lastBlink = time;
          blinkInterval = 3200 + Math.random() * 3800;
          if (leftEye && rightEye) {
            leftEye.style.transform = 'scaleY(1)';
            rightEye.style.transform = 'scaleY(1)';
          }
        }
      }

      animFrameId = (win.requestAnimationFrame || requestAnimationFrame)(tick);
    }

    // Start render loop
    animFrameId = (win.requestAnimationFrame || requestAnimationFrame)(tick);
  }
})();
