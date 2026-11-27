import React, { lazy, Suspense, useRef, useState, useEffect, useCallback } from 'react';
import { useDeviceTier } from '@/hooks/useDeviceTier';
import { BASE_PHOTOS } from './ribbonData';
import './CurvedImageRibbon.css';

// Three.js / R3F stay out of the initial bundle and are only fetched on
// capable desktop devices when the gallery is actually near the viewport.
const RibbonCanvas = lazy(() => import('./RibbonCanvas'));

function useVisibility(ref, margin = '300px') {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: margin, threshold: 0 }
    );
    io.observe(node);

    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [ref, margin]);

  return { near, visible };
}

export function CurvedImageRibbon() {
  const { allowHeavy3D } = useDeviceTier();
  const [activeIndex, setActiveIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState(null);
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);
  const mousePosRef = useRef({ x: 0.5, y: 0.5 });
  const { near, visible } = useVisibility(sectionRef);
  const useCanvas = allowHeavy3D && near;
  const activeItem = BASE_PHOTOS[activeIndex] || BASE_PHOTOS[0];

  useEffect(() => {
    if (!useCanvas) return;
    const handleMove = (e) => {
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
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleTouch);
    };
  }, [useCanvas]);

  const handleSelectPersona = useCallback((idx) => {
    setActiveIndex(idx);
    if (useCanvas) {
      setTargetIndex(idx);
    } else {
      cardRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [useCanvas]);

  return (
    <section ref={sectionRef} id="cylinder-ribbon-section" className="curved-ribbon-section">
      <div className="curved-ribbon-viewport">
        <div className="ribbon-caption-bar">
          <span className="ribbon-caption-tag">Perspectives</span>
          <span className="ribbon-caption-instruction">
            {useCanvas ? 'Scroll down or drag horizontally' : 'Swipe or select a perspective'}
          </span>
        </div>

        {useCanvas ? (
          <div className="curved-ribbon-canvas-expanded">
            <Suspense fallback={<div className="ribbon-canvas-placeholder" aria-hidden="true" />}>
              <RibbonCanvas
                onActiveChange={setActiveIndex}
                activeIndex={activeIndex}
                mousePosRef={mousePosRef}
                targetIndex={targetIndex}
                paused={!visible}
              />
            </Suspense>
          </div>
        ) : (
          <div className="ribbon-static-gallery" aria-label="Perspective gallery">
            {BASE_PHOTOS.map((item, idx) => (
              <figure
                key={item.title}
                ref={(el) => { cardRefs.current[idx] = el; }}
                className={`ribbon-static-card ${activeIndex === idx ? 'active' : ''}`}
                onClick={() => handleSelectPersona(idx)}
              >
                <img
                  src={item.url}
                  alt={`${item.title} — ${item.role}`}
                  width="448"
                  height="591"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
                <figcaption>
                  <strong>{item.title}</strong>
                  <span>{item.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="curved-ribbon-control-strip">
          <div className="control-strip-info">
            <h2 className="control-strip-title">{activeItem.title}</h2>
            <span className="control-strip-role">{activeItem.role}</span>
          </div>
          <div className="control-strip-dots" role="group" aria-label="Choose a perspective">
            {BASE_PHOTOS.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => handleSelectPersona(idx)}
                className={`control-dot-btn ${activeIndex === idx ? 'active' : ''}`}
                aria-label={`Select ${item.title}`}
                aria-pressed={activeIndex === idx}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CurvedImageRibbon;
