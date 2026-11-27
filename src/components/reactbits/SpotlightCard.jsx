import React, { useRef } from 'react';
import './SpotlightCard.css';

/**
 * Spotlight card with zero React state on mousemove.
 * Pointer coordinates are written as CSS custom properties on the element,
 * so the browser composites the gradient without re-rendering React.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(0, 242, 255, 0.18)',
  borderColor = 'rgba(0, 242, 255, 0.45)',
  style,
  ...props
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  const setOpacity = (value) => cardRef.current?.style.setProperty('--spot-opacity', value);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity('1')}
      onMouseLeave={() => setOpacity('0')}
      className={`spotlight-card ${className}`}
      style={{
        '--spot-color': spotlightColor,
        '--spot-border': borderColor,
        '--spot-x': '50%',
        '--spot-y': '50%',
        '--spot-opacity': '0',
        ...style,
      }}
      {...props}
    >
      <div className="spotlight-overlay" aria-hidden="true" />
      <div className="spotlight-border" aria-hidden="true" />
      <div className="spotlight-content">{children}</div>
    </div>
  );
}

export default SpotlightCard;
