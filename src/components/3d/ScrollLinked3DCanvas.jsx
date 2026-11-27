import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function BrandGeometry({ scrollProgressRef, mousePosRef }) {
  const groupRef = useRef(null);
  const innerMeshRef = useRef(null);
  const lightRef = useRef(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const scrollAngle = scrollProgressRef.current * Math.PI * 4;
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, scrollAngle, 4, delta);
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, scrollAngle * 0.6, 4, delta);

    const targetCamX = (mousePosRef.current.x - 0.5) * 1.5;
    const targetCamY = (mousePosRef.current.y - 0.5) * 1.5;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetCamX, 3, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetCamY, 3, delta);
    state.camera.lookAt(0, 0, 0);

    if (lightRef.current) {
      lightRef.current.position.set(
        (mousePosRef.current.x - 0.5) * 6,
        (mousePosRef.current.y - 0.5) * 6,
        3.5
      );
    }

    if (innerMeshRef.current) {
      innerMeshRef.current.rotation.y -= delta * 0.8;
      innerMeshRef.current.rotation.z += delta * 0.5;
    }
  });

  return (
    <>
      <pointLight ref={lightRef} intensity={3.5} distance={12} color="#00f2ff" />
      <ambientLight intensity={0.4} />
      <directionalLight position={[-4, 4, 2]} intensity={1.5} color="#ba9eff" />

      <group ref={groupRef}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
          <mesh>
            <icosahedronGeometry args={[1.6, 0]} />
            <meshPhysicalMaterial
              color="#131c33"
              roughness={0.15}
              metalness={0.85}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
              flatShading={true}
            />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[1.62, 0]} />
            <meshBasicMaterial color="#ba9eff" wireframe={true} transparent={true} opacity={0.45} />
          </mesh>
          <mesh ref={innerMeshRef}>
            <octahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial
              color="#00f2ff"
              emissive="#00f2ff"
              emissiveIntensity={2.5}
              wireframe={true}
            />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export default function ScrollLinked3DCanvas({ containerSelector, scrollProgressRef, mousePosRef, paused }) {
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: containerSelector,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.2,
      onUpdate: (self) => { scrollProgressRef.current = self.progress; },
    });
    return () => trigger.kill();
  }, [containerSelector, scrollProgressRef]);

  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.5], fov: 45 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearAlpha(0)}
    >
      <BrandGeometry scrollProgressRef={scrollProgressRef} mousePosRef={mousePosRef} />
    </Canvas>
  );
}
