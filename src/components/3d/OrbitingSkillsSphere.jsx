import React, { lazy, Suspense, useRef, useState, useEffect } from 'react';
import { useDeviceTier } from '@/hooks/useDeviceTier';
import { SKILLS } from './skillsData';

const OrbitingSkillsSphereCanvas = lazy(() => import('./OrbitingSkillsSphereCanvas'));

/**
 * Capability-aware wrapper. The 3D sphere is loaded only on capable desktops
 * while in view; all other devices get an accessible, interactive chip cloud.
 */
export function OrbitingSkillsSphere({ onSelectSkill, activeSkill }) {
  const { allowHeavy3D } = useDeviceTier();
  const wrapperRef = useRef(null);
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
    const onVisibility = () => setVisible(!document.hidden);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleTouch);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [allowHeavy3D]);

  const showCanvas = allowHeavy3D && near;

  return (
    <div
      ref={wrapperRef}
      className={`orbiting-skills-canvas-container ${showCanvas ? 'is-3d' : ''}`}
    >
      {showCanvas ? (
        <>
          <div className="orbiting-skills-hint">
            <span>✦ Drag sphere to spin • Click node for details</span>
          </div>
          <Suspense fallback={<StaticSkillGrid onSelectSkill={onSelectSkill} activeSkill={activeSkill} />}>
            <OrbitingSkillsSphereCanvas
              onSelectSkill={onSelectSkill}
              activeSkill={activeSkill}
              mousePosRef={mousePosRef}
              paused={!visible}
            />
          </Suspense>
        </>
      ) : (
        <StaticSkillGrid onSelectSkill={onSelectSkill} activeSkill={activeSkill} />
      )}
    </div>
  );
}

function StaticSkillGrid({ onSelectSkill, activeSkill }) {
  return (
    <div className="skills-static-grid" role="group" aria-label="Technology stack">
      {SKILLS.map((skill) => {
        const isActive = activeSkill?.name === skill.name;
        return (
          <button
            key={skill.name}
            type="button"
            onClick={() => onSelectSkill?.(skill)}
            className={`skill-chip ${isActive ? 'active' : ''}`}
            style={{ '--chip-color': skill.color }}
            aria-pressed={isActive}
          >
            <span className="skill-chip-dot" /> {skill.name}
          </button>
        );
      })}
    </div>
  );
}

export default OrbitingSkillsSphere;
