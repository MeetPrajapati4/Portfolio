import { useEffect, useState } from 'react';

/**
 * Central, synchronous capability detection.
 *
 * The old implementation defaulted to `high` and corrected itself after mount,
 * which meant every heavy WebGL canvas mounted before the device was classified.
 * Detection now happens during the first render (before any effect runs), so a
 * low-power / mobile device never downloads or executes the 3D code at all.
 */
function detect() {
  if (typeof window === 'undefined') {
    return build('low', false, false, false, 60);
  }

  const mq = (q) => {
    try {
      return window.matchMedia(q).matches;
    } catch {
      return false;
    }
  };

  const prefersReducedMotion = mq('(prefers-reduced-motion: reduce)');
  const isTouch = mq('(pointer: coarse)');
  const isSmallScreen = window.innerWidth < 900;
  const isMobile = isTouch || isSmallScreen;

  const cores = navigator.hardwareConcurrency || 4;
  // @ts-ignore - deviceMemory is not in every TS lib but exists in Chromium
  const memory = 'deviceMemory' in navigator ? navigator.deviceMemory : 8;
  const saveData = mq('(prefers-reduced-data: reduce)') ||
    // @ts-ignore
    Boolean(navigator.connection?.saveData);

  let tier = 'high';
  if (prefersReducedMotion || saveData || cores <= 2 || memory <= 2 || (isMobile && cores <= 4)) {
    tier = 'low';
  } else if (cores <= 4 || memory <= 4 || isMobile) {
    tier = 'medium';
  }

  return build(tier, isMobile, prefersReducedMotion, saveData, 60);
}

function build(tier, isMobile, prefersReducedMotion, saveData, fps) {
  const isLowPower = tier === 'low';
  // WebGL scenes and the intro loader are reserved for genuinely capable,
  // motion-friendly desktop devices. This is the single biggest Lighthouse win.
  const allowHeavy3D = tier === 'high' && !isMobile && !prefersReducedMotion && !saveData;
  return {
    tier,
    isLowPower,
    isMobile,
    prefersReducedMotion,
    saveData,
    allowHeavy3D,
    allowLoader: allowHeavy3D,
    allowShaders: allowHeavy3D,
    allowParticles: !prefersReducedMotion && tier !== 'low',
    allowMagneticCursor: allowHeavy3D,
    allow3DTilt: allowHeavy3D,
    particleCount: prefersReducedMotion || isLowPower ? 0 : tier === 'medium' ? 60 : 140,
    fps,
  };
}

/** Shared cache so multiple consumers don't each run their own detection. */
let cached = null;
const subscribers = new Set();

function read() {
  if (!cached) cached = detect();
  return cached;
}

function refresh() {
  cached = detect();
  subscribers.forEach((fn) => fn(cached));
}

if (typeof window !== 'undefined') {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const attach = typeof motion.addEventListener === 'function'
    ? motion.addEventListener.bind(motion)
    : motion.addListener.bind(motion);
  const detach = typeof motion.removeEventListener === 'function'
    ? motion.removeEventListener.bind(motion)
    : motion.removeListener.bind(motion);
  // One listener per page, regardless of how many components use the hook.
  attach('change', refresh);
  void detach;
}

/**
 * @returns {{
 *  tier: 'high'|'medium'|'low', isLowPower: boolean, isMobile: boolean,
 *  prefersReducedMotion: boolean, saveData: boolean, allowHeavy3D: boolean,
 *  allowLoader: boolean, allowShaders: boolean, allowParticles: boolean,
 *  allowMagneticCursor: boolean, allow3DTilt: boolean,
 *  particleCount: number, fps: number
 * }}
 */
export function useDeviceTier() {
  const [deviceInfo, setDeviceInfo] = useState(read);

  useEffect(() => {
    subscribers.add(setDeviceInfo);
    setDeviceInfo(read());
    return () => subscribers.delete(setDeviceInfo);
  }, []);

  return deviceInfo;
}

export default useDeviceTier;
