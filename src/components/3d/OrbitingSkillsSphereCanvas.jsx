import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Float, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { SKILLS } from './skillsData';

function SkillBadge({ position, skill, onSelect, isSelected }) {
  const [hovered, setHovered] = useState(false);
  const isLit = hovered || isSelected;

  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  return (
    <group position={position}>
      <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = '';
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(skill);
          }}
          scale={isLit ? 1.25 : 1}
        >
          <planeGeometry args={[1.5, 0.55]} />
          <meshStandardMaterial
            color={isLit ? '#1e293b' : '#0f172a'}
            roughness={0.2}
            metalness={0.7}
            transparent={true}
            opacity={0.85}
          />
        </mesh>

        {isLit && (
          <lineSegments scale={1.25}>
            <edgesGeometry args={[new THREE.PlaneGeometry(1.5, 0.55)]} />
            <lineBasicMaterial color={skill.color} linewidth={2} />
          </lineSegments>
        )}

        <Text
          position={[0, 0, 0.05]}
          fontSize={0.17}
          color={isLit ? skill.color : '#e2e8f0'}
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {skill.name}
        </Text>
      </Billboard>
    </group>
  );
}

function SphereCluster({ onSelectSkill, activeSkill, mousePosRef }) {
  const groupRef = useRef();
  const lightRef = useRef();
  const isDraggingRef = useRef(false);
  const previousPointerPosition = useRef({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0.002, y: 0.003 });

  const points = useMemo(() => {
    const radius = 2.4;
    const phi = Math.PI * (3 - Math.sqrt(5));
    return SKILLS.map((skill, i) => {
      const y = 1 - (i / (SKILLS.length - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phi * i;
      return {
        skill,
        position: [
          Math.cos(theta) * radiusAtY * radius,
          y * radius,
          Math.sin(theta) * radiusAtY * radius,
        ],
      };
    });
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (!isDraggingRef.current) {
      groupRef.current.rotation.y += velocityRef.current.x;
      groupRef.current.rotation.x += velocityRef.current.y;
      velocityRef.current.x = THREE.MathUtils.damp(velocityRef.current.x, 0.0025, 1.2, delta);
      velocityRef.current.y = THREE.MathUtils.damp(velocityRef.current.y, 0.001, 1.2, delta);
    }

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x, (mousePosRef.current.x - 0.5) * 1.2, 2, delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y, (mousePosRef.current.y - 0.5) * 1.2, 2, delta
    );
    state.camera.lookAt(0, 0, 0);

    if (lightRef.current) {
      lightRef.current.position.set(
        (mousePosRef.current.x - 0.5) * 8,
        (mousePosRef.current.y - 0.5) * 8,
        4
      );
    }
  });

  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    previousPointerPosition.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || !groupRef.current) return;
    const deltaX = e.clientX - previousPointerPosition.current.x;
    const deltaY = e.clientY - previousPointerPosition.current.y;
    const rotSpeed = 0.005;
    groupRef.current.rotation.y += deltaX * rotSpeed;
    groupRef.current.rotation.x += deltaY * rotSpeed;
    velocityRef.current = { x: deltaX * rotSpeed * 0.4, y: deltaY * rotSpeed * 0.4 };
    previousPointerPosition.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => { isDraggingRef.current = false; };

  useEffect(() => {
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, []);

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight ref={lightRef} color="#00f2ff" intensity={2.5} distance={10} />
      <directionalLight position={[0, 5, 5]} intensity={1} color="#ffffff" />

      <Float speed={0.6} rotationIntensity={0.12} floatIntensity={0.25}>
        <group ref={groupRef} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}>
          {points.map(({ skill, position }) => (
            <SkillBadge
              key={skill.name}
              position={position}
              skill={skill}
              onSelect={onSelectSkill}
              isSelected={activeSkill?.name === skill.name}
            />
          ))}
        </group>
      </Float>
    </>
  );
}

export default function OrbitingSkillsSphereCanvas({ onSelectSkill, activeSkill, mousePosRef, paused }) {
  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.2], fov: 48 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearAlpha(0)}
    >
      <SphereCluster
        onSelectSkill={onSelectSkill}
        activeSkill={activeSkill}
        mousePosRef={mousePosRef}
      />
    </Canvas>
  );
}
