'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface Particle {
  element: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
}

const colors = [
  'rgba(245, 158, 11, ',   // Amber
  'rgba(252, 211, 77, ',   // Amber light
  'rgba(6, 182, 212, ',    // Cyan
  'rgba(103, 232, 249, ',  // Cyan light
];

export default function ParticleBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    let width = rect.width || window.innerWidth;
    let height = rect.height || window.innerHeight;

    const handleResize = () => {
      const updated = container.getBoundingClientRect();
      width = updated.width || window.innerWidth;
      height = updated.height || window.innerHeight;
    };

    // Create particles
    const particleCount = 50;
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const size = Math.random() * 4 + 2;
      const particle = document.createElement('div');

      particle.style.position = 'absolute';
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.borderRadius = '50%';
      particle.style.backgroundColor = `${colors[Math.floor(Math.random() * colors.length)]}${Math.random() * 0.3 + 0.1})`;
      particle.style.filter = 'blur(1px)';
      particle.style.pointerEvents = 'none';
      particle.style.zIndex = '1';

      const x = Math.random() * width;
      const y = Math.random() * height;

      container.appendChild(particle);

      particles.push({
        element: particle,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size,
        opacity: Math.random() * 0.3 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    particlesRef.current = particles;

    // Animation loop
    const animate = () => {
      particles.forEach((particle) => {
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Bounce off edges
        if (particle.x < 0 || particle.x > width) {
          particle.vx *= -1;
        }
        if (particle.y < 0 || particle.y > height) {
          particle.vy *= -1;
        }

        // Subtle pulse effect
        const pulse = Math.sin(Date.now() * 0.001 + particle.x * 0.1) * 0.02 + 0.1;

        // Update element
        particle.element.style.left = `${particle.x}px`;
        particle.element.style.top = `${particle.y}px`;
        particle.element.style.opacity = `${particle.opacity + pulse}`;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Mouse interaction (listen on window since background container is pointer-events-none)
    const handleMouseMove = (e: MouseEvent) => {
      const currentRect = container.getBoundingClientRect();
      const mouseX = e.clientX - currentRect.left;
      const mouseY = e.clientY - currentRect.top;

      particles.forEach((particle) => {
        const dx = mouseX - particle.x;
        const dy = mouseY - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          const force = (150 - distance) / 150;
          const angle = Math.atan2(dy, dx);

          gsap.to(particle, {
            x: particle.x - Math.cos(angle) * force * 30,
            y: particle.y - Math.sin(angle) * force * 30,
            duration: 0.5,
            ease: 'power2.out',
          });
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      particles.forEach((p) => p.element.remove());
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
}
