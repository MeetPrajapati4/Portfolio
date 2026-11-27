import { useRef, useEffect } from 'react';
import gsap from 'gsap';

/**
 * Magnetic hover effect driven by GSAP quickTo.
 * Uses DOM refs instead of React state so mousemove never re-renders the tree.
 */
export function Magnetic({ children, strength = 0.2 }) {
  const ref = useRef(null);
  const move = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    move.current = {
      x: gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' }),
    };
    return () => gsap.killTweensOf(el);
  }, []);

  const handleMouse = (e) => {
    const el = ref.current;
    if (!el || !move.current) return;
    const { height, width, left, top } = el.getBoundingClientRect();
    move.current.x((e.clientX - (left + width / 2)) * strength);
    move.current.y((e.clientY - (top + height / 2)) * strength);
  };

  const reset = () => {
    move.current?.x(0);
    move.current?.y(0);
  };

  return (
    <div
      ref={ref}
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
    >
      {children}
    </div>
  );
}

export default Magnetic;
