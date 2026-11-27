import React, { lazy, Suspense, useRef, useState, useEffect } from 'react';
import { useDeviceTier } from '@/hooks/useDeviceTier';

const ScrollLinked3DCanvas = lazy(() => import('./ScrollLinked3DCanvas'));

/**
 * Capability-aware wrapper around the scroll-driven 3D mesh.
 * The WebGL module is only requested on capable desktop devices and only while
 * this section is near the viewport. Everyone else gets a crisp CSS equivalent.
 */
export function ScrollLinked3DObject({ containerSelector = '#about' }) {
  const { allowHeavy3D } = useDeviceTier();
  const wrapperRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const mousePosRef = useRef({ x: 0.5, y: 0.5 });
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || !allowHeavy3D) return;

    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: '200px',
    });
    io.observe(node);

    const handlePointerMove = (e) => {
      mousePosRef.current = {
        x: e.clientX / window.innerWidth,
        y: 1.0 - e.clientY / window.innerHeight,
      };
    };
    const handleTouch = (e) => {
      if (e.touches.length > 0) {
        mousePosRef.current = {
          x: e.touches[0].clientX / window.innerWidth,
          y: 1.0 - e.touches[0].clientY / window.innerHeight,
        };
      }
    };
    const handleOrientation = (e) => {
      if (e.gamma !== null && e.beta !== null) {
        mousePosRef.current = {
          x: Math.min(1, Math.max(0, (e.gamma + 45) / 90)),
          y: Math.min(1, Math.max(0, (e.beta + 45) / 90)),
        };
      }
    };
    const onVisibility = () => setVisible(!document.hidden);

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('deviceorientation', handleOrientation);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [allowHeavy3D]);

  const showCanvas = allowHeavy3D && near;

  return (
    <div ref={wrapperRef} className="scroll-linked-3d-wrapper">
      {showCanvas ? (
        <Suspense fallback={<GeometryFallback />}>
          <ScrollLinked3DCanvas
            containerSelector={containerSelector}
            scrollProgressRef={scrollProgressRef}
            mousePosRef={mousePosRef}
            paused={!visible}
          />
        </Suspense>
      ) : (
        <GeometryFallback />
      )}
    </div>
  );
}

function GeometryFallback() {
  return (
    <div className="geometry-fallback" aria-hidden="true">
      <div className="geometry-fallback-core" />
      <div className="geometry-fallback-ring" />
      <div className="geometry-fallback-orbit" />
    </div>
  );
}

export default ScrollLinked3DObject;
