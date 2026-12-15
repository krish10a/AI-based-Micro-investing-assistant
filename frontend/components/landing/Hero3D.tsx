"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import * as THREE from "three";

export function Hero3D() {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const innerGlowRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const mousePosition = useRef(new Vector3(0, 0, 0));

  // Generate orbiting particle positions with seeded random
  const orbitParticles = useMemo(() => {
    const positions = new Float32Array(200 * 3);
    const colors = new Float32Array(200 * 3);

    // Use a simple seeded random for reproducibility
    const seededRandom = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    for (let i = 0; i < 200; i++) {
      const angle = (i / 200) * Math.PI * 2;
      const seed = i * 456.789;
      const radius = 4 + seededRandom(seed) * 2;
      const yVariation = (seededRandom(seed + 1) - 0.5) * 2;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = yVariation;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      const isAmber = seededRandom(seed + 2) > 0.5;
      if (isAmber) {
        colors[i * 3] = 0.96;
        colors[i * 3 + 1] = 0.62;
        colors[i * 3 + 2] = 0.04;
      } else {
        colors[i * 3] = 0.03;
        colors[i * 3 + 1] = 0.71;
        colors[i * 3 + 2] = 0.83;
      }
    }

    return { positions, colors };
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    const smoothFactor = 0.03;
    mousePosition.current.lerp(
      new Vector3((state.mouse.x) * 0.5, (state.mouse.y) * 0.5, 0),
      smoothFactor
    );

    if (groupRef.current) {
      groupRef.current.position.x +=
        (mousePosition.current.x * 0.3 - groupRef.current.position.x) *
        smoothFactor;
      groupRef.current.position.y +=
        (mousePosition.current.y * 0.3 - groupRef.current.position.y) *
        smoothFactor;
    }

    if (sphereRef.current) {
      sphereRef.current.rotation.y = time * 0.1;
      sphereRef.current.rotation.x = Math.sin(time * 0.05) * 0.1;
    }

    if (innerGlowRef.current) {
      const pulse = 0.1 + Math.sin(time * 1.5) * 0.03;
      (innerGlowRef.current.material as THREE.MeshBasicMaterial).opacity =
        pulse;
      innerGlowRef.current.scale.setScalar(1 + Math.sin(time * 2) * 0.02);
    }

    if (wireframeRef.current) {
      wireframeRef.current.rotation.y = -time * 0.05;
      wireframeRef.current.rotation.z = time * 0.02;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = time * 0.15;
      particlesRef.current.rotation.x = Math.sin(time * 0.1) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main amber sphere - wireframe structure */}
      <mesh ref={sphereRef} position={[0, 0, 0]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshStandardMaterial
          color="#1a1a1a"
          emissive="#f59e0b"
          emissiveIntensity={0.15}
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Inner glow */}
      <mesh ref={innerGlowRef} position={[0, 0, 0]}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial
          color="#f59e0b"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Wireframe overlay */}
      <mesh ref={wireframeRef} position={[0, 0, 0]}>
        <sphereGeometry args={[2.05, 32, 32]} />
        <meshBasicMaterial
          color="#f59e0b"
          wireframe
          transparent
          opacity={0.15}
        />
      </mesh>

      {/* Orbiting particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[orbitParticles.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[orbitParticles.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          vertexColors
          transparent
          opacity={0.6}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default Hero3D;
