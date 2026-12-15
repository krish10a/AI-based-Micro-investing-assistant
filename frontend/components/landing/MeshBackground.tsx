'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';

export function MeshBackground() {
  const mesh1Ref = useRef<Mesh>(null);
  const mesh2Ref = useRef<Mesh>(null);
  const mesh3Ref = useRef<Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    if (mesh1Ref.current) {
      mesh1Ref.current.position.x = Math.sin(time * 0.3) * 3;
      mesh1Ref.current.position.y = Math.cos(time * 0.5) * 2;
      mesh1Ref.current.rotation.z = time * 0.1;
    }

    if (mesh2Ref.current) {
      mesh2Ref.current.position.x = Math.cos(time * 0.4) * 4;
      mesh2Ref.current.position.y = Math.sin(time * 0.3) * 2;
      mesh2Ref.current.rotation.z = -time * 0.15;
    }

    if (mesh3Ref.current) {
      mesh3Ref.current.position.x = Math.sin(time * 0.2 + Math.PI) * 2;
      mesh3Ref.current.position.y = Math.cos(time * 0.4) * 3;
      mesh3Ref.current.rotation.z = time * 0.08;
    }
  });

  return (
    <group>
      {/* Amber gradient blob */}
      <mesh ref={mesh1Ref} position={[0, 0, -10]}>
        <sphereGeometry args={[3, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          transparent
          opacity={0.08}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Cyan gradient blob */}
      <mesh ref={mesh2Ref} position={[0, 0, -10]}>
        <sphereGeometry args={[3.5, 32, 32]} />
        <meshStandardMaterial
          color="#06b6d4"
          transparent
          opacity={0.06}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Secondary amber blob */}
      <mesh ref={mesh3Ref} position={[0, 0, -10]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          transparent
          opacity={0.05}
          roughness={1}
          metalness={0}
        />
      </mesh>
    </group>
  );
}
