'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import * as THREE from 'three';

// Module-level ref for mouse position (needed for export)
const mousePosition = new Vector3(0, 0, 0);

export function GrowthSphere() {
  const sphereRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  useFrame(() => {
    if (sphereRef.current) {
      // Gentle rotation
      sphereRef.current.rotation.y += 0.002;
      sphereRef.current.rotation.x += 0.001;

      // Parallax effect based on mouse
      const targetX = mousePosition.x * 0.5;
      const targetY = mousePosition.y * 0.5;
      sphereRef.current.position.x += (targetX - sphereRef.current.position.x) * 0.05;
      sphereRef.current.position.y += (targetY - sphereRef.current.position.y) * 0.05;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y -= 0.001;
      particlesRef.current.rotation.z += 0.0005;
    }
  });

  const particlePositions = useMemo(() => {
    const positions = new Float32Array(500 * 3);

    // Use seeded random for reproducibility
    const seededRandom = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    for (let i = 0; i < 500; i++) {
      const seed = i * 789.012;
      const theta = seededRandom(seed) * Math.PI * 2;
      const phi = Math.acos(2 * seededRandom(seed + 1) - 1);
      const radius = 4 + seededRandom(seed + 2) * 2;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, []);

  return (
    <group>
      {/* Main sphere with gradient-like appearance */}
      <mesh ref={sphereRef} position={[0, 0, 0]}>
        <sphereGeometry args={[2.5, 64, 64]} />
        <meshStandardMaterial
          color="#1a1a1a"
          emissive="#f59e0b"
          emissiveIntensity={0.2}
          roughness={0.3}
          metalness={0.7}
          wireframe
        />
      </mesh>

      {/* Inner glow sphere */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={0.3}
          transparent
          opacity={0.1}
        />
      </mesh>

      {/* Orbiting particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.02}
          color="#06b6d4"
          transparent
          opacity={0.8}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export const onMouseMoveLanding = (e: MouseEvent) => {
  mousePosition.set(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1,
    0
  );
};
