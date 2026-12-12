/**
 * Modul Motion FX (motionFx.js)
 * Mengelola spotlight kursor, 3D tilt halus (<= 3 deg), tombol magnetik (<= 4 px),
 * serta touch ripple pada perangkat pointer coarse dengan cleanup penuh.
 */

export function createMotionFx(
  rootElement,
  {
    windowObj = typeof window !== 'undefined' ? window : null,
    documentObj = typeof document !== 'undefined' ? document : null
  } = {}
) {
  if (!rootElement || !windowObj || !documentObj) {
    return Object.freeze({
      refresh: () => {},
      destroy: () => {}
    });
  }

  const reducedMotionQuery =
    typeof windowObj.matchMedia === 'function'
      ? windowObj.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };
  const finePointerQuery =
    typeof windowObj.matchMedia === 'function'
      ? windowObj.matchMedia('(pointer: fine)')
      : { matches: false };
  const coarsePointerQuery =
    typeof windowObj.matchMedia === 'function'
      ? windowObj.matchMedia('(pointer: coarse)')
      : { matches: false };

  let rafId = null;
  let pendingSpotlight = null;
  let activeTiltTarget = null;
  let activeMagneticTarget = null;
  const activeRipples = new Set();

  function isReducedMotion() {
    return Boolean(reducedMotionQuery.matches);
  }

  function hasFinePointer() {
    return Boolean(finePointerQuery.matches) && !isReducedMotion();
  }

  function hasCoarsePointer() {
    return Boolean(coarsePointerQuery.matches) && !isReducedMotion();
  }

  function clearScheduledFrame() {
    if (rafId !== null && typeof windowObj.cancelAnimationFrame === 'function') {
      windowObj.cancelAnimationFrame(rafId);
      rafId = null;
    }
    pendingSpotlight = null;
  }

  function resetDynamicTargets() {
    if (activeTiltTarget) {
      activeTiltTarget.style.transform = '';
      activeTiltTarget = null;
    }
    if (activeMagneticTarget) {
      activeMagneticTarget.style.transform = '';
      activeMagneticTarget = null;
    }
  }

  function flushSpotlightFrame() {
    rafId = null;
    if (!pendingSpotlight || !hasFinePointer()) {
      return;
    }
    const { target, x, y } = pendingSpotlight;
    target.style.setProperty('--spot-x', `${x}px`);
    target.style.setProperty('--spot-y', `${y}px`);
    pendingSpotlight = null;
  }

  function onPointerMove(event) {
    if (!hasFinePointer()) {
      return;
    }

    const spotTarget =
      event.target && typeof event.target.closest === 'function'
        ? event.target.closest('.fx-spotlight')
        : null;

    if (spotTarget) {
      const rect = spotTarget.getBoundingClientRect();
      pendingSpotlight = {
        target: spotTarget,
        x: Math.round(event.clientX - rect.left),
        y: Math.round(event.clientY - rect.top)
      };
      if (rafId === null && typeof windowObj.requestAnimationFrame === 'function') {
        rafId = windowObj.requestAnimationFrame(flushSpotlightFrame);
      }
    }

    const tiltTarget =
      event.target && typeof event.target.closest === 'function'
        ? event.target.closest('.fx-tilt')
        : null;

    if (activeTiltTarget && activeTiltTarget !== tiltTarget) {
      activeTiltTarget.style.transform = '';
      activeTiltTarget = null;
    }

    if (tiltTarget) {
      const rect = tiltTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateY = Math.max(-3, Math.min(3, px * 6));
        const rotateX = Math.max(-3, Math.min(3, -py * 6));
        tiltTarget.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        activeTiltTarget = tiltTarget;
      }
    }

    const magTarget =
      event.target && typeof event.target.closest === 'function'
        ? event.target.closest('.fx-magnetic')
        : null;

    if (activeMagneticTarget && activeMagneticTarget !== magTarget) {
      activeMagneticTarget.style.transform = '';
      activeMagneticTarget = null;
    }

    if (magTarget) {
      const rect = magTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
        const clampedX = Math.max(-4, Math.min(4, dx));
        const clampedY = Math.max(-4, Math.min(4, dy));
        magTarget.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`;
        activeMagneticTarget = magTarget;
      }
    }
  }

  function onPointerLeave() {
    clearScheduledFrame();
    resetDynamicTargets();
  }

  function onPointerDown(event) {
    if (!hasCoarsePointer()) {
      return;
    }
    const rippleHost =
      event.target && typeof event.target.closest === 'function'
        ? event.target.closest('.fx-ripple, .primary-btn, .design-card-btn')
        : null;
    if (!rippleHost) {
      return;
    }
    const rect = rippleHost.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height, 40);
    const ripple = documentObj.createElement('span');
    ripple.className = 'touch-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
    rippleHost.appendChild(ripple);
    activeRipples.add(ripple);

    const removeRipple = () => {
      activeRipples.delete(ripple);
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    };
    ripple.addEventListener('animationend', removeRipple, { once: true });
    if (typeof windowObj.setTimeout === 'function') {
      windowObj.setTimeout(removeRipple, 460);
    }
  }

  function onMediaChange() {
    if (isReducedMotion()) {
      clearScheduledFrame();
      resetDynamicTargets();
    }
  }

  rootElement.addEventListener('pointermove', onPointerMove, { passive: true });
  rootElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
  rootElement.addEventListener('pointerdown', onPointerDown, { passive: true });

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', onMediaChange);
  }

  function destroy() {
    clearScheduledFrame();
    resetDynamicTargets();
    for (const ripple of Array.from(activeRipples)) {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }
    activeRipples.clear();
    rootElement.removeEventListener('pointermove', onPointerMove);
    rootElement.removeEventListener('pointerleave', onPointerLeave);
    rootElement.removeEventListener('pointerdown', onPointerDown);
    if (typeof reducedMotionQuery.removeEventListener === 'function') {
      reducedMotionQuery.removeEventListener('change', onMediaChange);
    }
  }

  return Object.freeze({
    refresh: onMediaChange,
    destroy
  });
}
