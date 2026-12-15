'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function FloatingParticles() {
  const particlesRef = useRef<THREE.Points>(null);

  const particleCount = 100;

  // Generate random positions and scales using useMemo with seeded random
  const { positions, scales } = useMemo(() => {
    const p = new Float32Array(particleCount * 3);
    const s = new Float32Array(particleCount);

    // Use a simple seeded random for reproducibility
    const seededRandom = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    for (let i = 0; i < particleCount; i++) {
      const seed = i * 123.456;
      p[i * 3] = (seededRandom(seed) - 0.5) * 15;
      p[i * 3 + 1] = (seededRandom(seed + 1) - 0.5) * 15;
      p[i * 3 + 2] = (seededRandom(seed + 2) - 0.5) * 10;
      s[i] = seededRandom(seed + 3);
    }
    return { positions: p, scales: s };
  }, [particleCount]);

  useFrame((state) => {
    if (particlesRef.current) {
      const time = state.clock.getElapsedTime();
      const positionsArray = particlesRef.current.geometry.attributes.position.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positionsArray[i3 + 1] += Math.sin(time * 0.5 + positionsArray[i3]) * 0.002;

        if (positionsArray[i3 + 1] > 8) {
          positionsArray[i3 + 1] = -8;
        }
      }

      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      particlesRef.current.rotation.y = time * 0.02;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-scale"
          args={[scales, 1]}
          count={particleCount}
          array={scales}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#f59e0b"
        transparent
        opacity={0.4}
        sizeAttenuation
      />
    </points>
  );
}
