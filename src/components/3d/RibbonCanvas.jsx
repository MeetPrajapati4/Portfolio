import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BASE_PHOTOS } from './ribbonData';

gsap.registerPlugin(ScrollTrigger);

const PHOTO_DATA = [...BASE_PHOTOS, ...BASE_PHOTOS];

function createCurvedPlaneGeometry(width, height, radius, segmentsX = 48, segmentsY = 2) {
  const geo = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const theta = x / radius;
    pos.setZ(i, -radius * (1 - Math.cos(theta)));
  }
  geo.computeVertexNormals();
  return geo;
}

function CurvedCard({ index, totalCards, radius, item, onFocus, isFocused, scrollProgressRef }) {
  const groupRef = useRef();
  const photoMatRef = useRef();
  const [hovered, setHovered] = useState(false);

  const texture = useTexture(item.url);
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
  }, [texture]);

  const cardWidth = 2.1;
  const cardHeight = 2.85;
  const photoGeo = useMemo(
    () => createCurvedPlaneGeometry(cardWidth, cardHeight, radius, 48, 2),
    [cardWidth, cardHeight, radius]
  );

  const baseAngle = (index / totalCards) * Math.PI * 2;
  const finalX = Math.sin(baseAngle) * radius;
  const finalZ = Math.cos(baseAngle) * radius;
  const finalY = 0;

  const dirSpread = 1.45;
  const startX = Math.sin(baseAngle) * (radius * dirSpread);
  const startZ = Math.cos(baseAngle) * (radius * dirSpread);
  const startY = 3.6 + Math.sin(index * 1.5) * 0.4;
  const startRotX = 0.35 * Math.cos(baseAngle);
  const startRotZ = -0.28 * Math.sin(baseAngle);
  const startScale = 0.9;

  useEffect(() => () => {
    document.body.style.cursor = '';
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    let targetScale = isFocused ? 1.05 : hovered ? 1.02 : 1.0;

    if (scrollProgressRef) {
      const p = scrollProgressRef.current ?? 1.0;
      const assembleEnd = 0.20;
      const staggerDelay = (index % 5) * 0.015;
      const cardP = Math.min(1.0, Math.max(0.0, (p - staggerDelay) / (assembleEnd - staggerDelay)));
      const ease = 1 - Math.pow(1 - cardP, 3);

      const targetX = THREE.MathUtils.lerp(startX, finalX, ease);
      const targetY = THREE.MathUtils.lerp(startY, finalY, ease);
      const targetZ = THREE.MathUtils.lerp(startZ, finalZ, ease);
      const targetRotX = THREE.MathUtils.lerp(startRotX, 0.0, ease);
      const targetRotZ = THREE.MathUtils.lerp(startRotZ, 0.0, ease);
      const entranceScale = THREE.MathUtils.lerp(startScale, 1.0, ease);
      const fadeProgress = Math.min(1.0, Math.max(0.0, cardP * 3.5));
      const targetOpacity = THREE.MathUtils.lerp(0.0, 1.0, fadeProgress);

      if (photoMatRef.current) {
        photoMatRef.current.opacity = THREE.MathUtils.damp(photoMatRef.current.opacity, targetOpacity, 18, delta);
      }

      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX, 14, delta);
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 14, delta);
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 14, delta);
      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetRotX, 14, delta);
      groupRef.current.rotation.z = THREE.MathUtils.damp(groupRef.current.rotation.z, targetRotZ, 14, delta);

      targetScale *= entranceScale;
    }

    // Avoid allocating a Vector3 on every frame.
    groupRef.current.scale.x = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, delta);
    groupRef.current.scale.y = groupRef.current.scale.x;
    groupRef.current.scale.z = groupRef.current.scale.x;
  });

  return (
    <group
      ref={groupRef}
      position={[startX, startY, startZ]}
      rotation={[startRotX, baseAngle, startRotZ]}
    >
      <mesh
        geometry={photoGeo}
        position={[0, 0, 0]}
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
          onFocus(index);
        }}
      >
        <meshBasicMaterial
          ref={photoMatRef}
          map={texture}
          side={THREE.DoubleSide}
          transparent={true}
          opacity={0}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function CylinderScene({ onActiveChange, activeIndex, mousePosRef, targetIndex }) {
  const cylinderGroupRef = useRef();
  const radius = 4.2;
  const totalCards = PHOTO_DATA.length;

  const targetRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const isDraggingRef = useRef(false);
  const previousPointerXRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: '#cylinder-ribbon-section',
      start: 'top top',
      // Shorter pin on small screens keeps the page scannable.
      end: () => `+=${window.innerWidth < 768 ? 180 : 350}%`,
      pin: true,
      scrub: 1.0,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        if (!isDraggingRef.current) {
          if (self.progress > 0.20) {
            const rotProgress = (self.progress - 0.20) / 0.80;
            targetRotationRef.current = rotProgress * Math.PI * -2.5;
          } else {
            targetRotationRef.current = 0;
          }
        }
      },
    });
    return () => trigger.kill();
  }, []);

  useEffect(() => {
    if (typeof targetIndex === 'number' && targetIndex >= 0) {
      const anglePerCard = (Math.PI * 2) / totalCards;
      targetRotationRef.current = -targetIndex * anglePerCard;
      dragVelocityRef.current = 0;
    }
  }, [targetIndex, totalCards]);

  useFrame((state, delta) => {
    if (!cylinderGroupRef.current) return;

    if (isDraggingRef.current) {
      currentRotationRef.current += dragVelocityRef.current;
      targetRotationRef.current = currentRotationRef.current;
    } else {
      dragVelocityRef.current *= Math.pow(0.93, delta * 60);
      currentRotationRef.current = THREE.MathUtils.damp(
        currentRotationRef.current,
        targetRotationRef.current + dragVelocityRef.current * 12,
        4.5,
        delta
      );
    }

    cylinderGroupRef.current.rotation.y = currentRotationRef.current;

    const anglePerCard = (Math.PI * 2) / totalCards;
    let normalized = (-currentRotationRef.current) % (Math.PI * 2);
    if (normalized < 0) normalized += Math.PI * 2;
    const rawIdx = Math.round(normalized / anglePerCard) % totalCards;
    const personaIdx = rawIdx % BASE_PHOTOS.length;

    if (personaIdx !== activeIndex && onActiveChange) {
      onActiveChange(personaIdx);
    }

    const targetCamX = (mousePosRef.current.x - 0.5) * 0.8;
    const targetCamY = (mousePosRef.current.y - 0.5) * 0.3;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetCamX, 2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetCamY, 2, delta);
    state.camera.lookAt(0, 0, 0);
  });

  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    previousPointerXRef.current = e.clientX;
    dragVelocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - previousPointerXRef.current;
    const rotSpeed = 0.0055;
    dragVelocityRef.current = deltaX * rotSpeed;
    currentRotationRef.current += deltaX * rotSpeed;
    targetRotationRef.current = currentRotationRef.current;
    previousPointerXRef.current = e.clientX;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  useEffect(() => {
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, []);

  const handleFocusCard = (index) => {
    const anglePerCard = (Math.PI * 2) / totalCards;
    targetRotationRef.current = -index * anglePerCard;
    dragVelocityRef.current = 0;
  };

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[0, 8, 8]} intensity={1.0} color="#ffffff" />
      <directionalLight position={[-6, 4, 4]} intensity={0.5} color="#94a3b8" />

      <group
        ref={cylinderGroupRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        {PHOTO_DATA.map((item, idx) => (
          <CurvedCard
            key={`${item.title}-${idx}`}
            index={idx}
            totalCards={totalCards}
            radius={radius}
            item={item}
            onFocus={handleFocusCard}
            isFocused={activeIndex === (idx % BASE_PHOTOS.length)}
            scrollProgressRef={scrollProgressRef}
          />
        ))}
      </group>
    </>
  );
}

/**
 * Lazily imported WebGL layer. `paused` suspends the render loop whenever the
 * section is offscreen or the tab is hidden.
 */
export default function RibbonCanvas({ onActiveChange, activeIndex, mousePosRef, targetIndex, paused }) {
  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.8], fov: 42 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearAlpha(0)}
    >
      <CylinderScene
        onActiveChange={onActiveChange}
        activeIndex={activeIndex}
        mousePosRef={mousePosRef}
        targetIndex={targetIndex}
      />
    </Canvas>
  );
}
