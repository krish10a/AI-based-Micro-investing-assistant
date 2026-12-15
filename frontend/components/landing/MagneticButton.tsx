'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import Link from 'next/link';

interface MagneticButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
}

export default function MagneticButton({
  href,
  onClick,
  children,
  variant = 'primary',
  className = '',
  size = 'md',
  icon,
}: MagneticButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const button = buttonRef.current;
    if (!container || !button) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;

      // Magnetic effect - button follows mouse (refined for stability)
      gsap.to(button, {
        x: deltaX * 0.3,
        y: deltaY * 0.3,
        duration: 0.3,
        ease: 'power2.out',
      });

      // Inner content moves opposite for parallax effect
      if (innerRef.current) {
        gsap.to(innerRef.current, {
          x: deltaX * 0.1,
          y: deltaY * 0.1,
          scale: 1.1,
          duration: 0.3,
          ease: 'power2.out',
        });
      }
    };

    const handleMouseLeave = () => {
      // Return to original position smoothly
      gsap.to(button, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.3)',
      });

      if (innerRef.current) {
        gsap.to(innerRef.current, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: 'elastic.out(1, 0.3)',
        });
      }
    };

    container.addEventListener('mousemove', handleMouseMove as EventListener);
    container.addEventListener('mouseleave', handleMouseLeave as EventListener);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove as EventListener);
      container.removeEventListener('mouseleave', handleMouseLeave as EventListener);
    };
  }, []);

  const buttonContent = (
    <span ref={innerRef} className="relative z-10 flex items-center gap-2 pointer-events-none">
      {children}
      {icon && (
        <svg
          className="w-5 h-5 inline-block"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={icon}
          />
        </svg>
      )}
    </span>
  );

  const commonClasses =
    'relative rounded-2xl font-bold overflow-hidden group select-none cursor-pointer flex items-center justify-center transition-shadow duration-300';

  const variantClasses = {
    primary: 'bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]',
    secondary: 'bg-white/5 border border-white/10 text-white hover:bg-white/10 backdrop-blur-md',
  };

  const sizeClasses = {
    sm: 'px-5 py-2.5 text-sm',
    md: 'px-8 py-4 text-base',
    lg: 'px-10 py-5 text-lg',
  };

  const renderButton = () => {
    if (href) {
      return (
        <Link
          ref={buttonRef as React.RefObject<HTMLAnchorElement>}
          href={href}
          onClick={onClick}
          className={`${commonClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className} w-full h-full`}
          style={{ willChange: 'transform' }}
        >
          {/* Background shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
          {buttonContent}
        </Link>
      );
    }

    return (
      <button
        ref={buttonRef as React.RefObject<HTMLButtonElement>}
        onClick={onClick}
        className={`${commonClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className} w-full h-full`}
        style={{ willChange: 'transform' }}
      >
        {/* Background shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
        {buttonContent}
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative p-2 flex items-center justify-center">
      {renderButton()}
    </div>
  );
};
