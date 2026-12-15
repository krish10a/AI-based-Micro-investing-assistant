'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface FeatureCardProps {
  title: string;
  description: string;
  icon: string;
  index: number;
}

export default function FeatureCard({ title, description, icon, index }: FeatureCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const iconEl = iconRef.current;
    const titleEl = titleRef.current;
    const descEl = descriptionRef.current;

    if (!card || !iconEl || !titleEl || !descEl) return;

    const ctx = gsap.context(() => {
      // Initial state
      gsap.set(card, { opacity: 0, y: 30, scale: 0.95 });
      gsap.set(iconEl, { scale: 0, rotate: -45 });
      gsap.set([titleEl, descEl], { opacity: 0, y: 10 });

      // Scroll-triggered reveal animation
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top bottom-=50',
          toggleActions: 'play none none reverse',
        },
      });

      tl.to(card, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        delay: index * 0.1,
        ease: 'power3.out',
      })
      .to(iconEl, {
        scale: 1,
        rotate: 0,
        duration: 0.6,
        ease: 'back.out(1.7)',
      }, '-=0.4')
      .to([titleEl, descEl], {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
      }, '-=0.3');
    }, cardRef);

    return () => ctx.revert();
  }, [index]);

  return (
    <div
      ref={cardRef}
      className="group relative bg-[#121212]/50 backdrop-blur-xl border border-white/10 rounded-[2rem] p-10 hover:bg-white/[0.08] transition-all duration-500 cursor-default overflow-hidden shadow-2xl hover:shadow-amber-500/10"
      style={{ opacity: 0 }}
    >
      {/* Dynamic Background Glow */}
      <div className="absolute -right-16 -top-16 w-40 h-40 bg-amber-500/10 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      {/* Icon container */}
      <div
        ref={iconRef}
        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center mb-8 relative group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500"
      >
        <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
        </svg>
        {/* Glowing orb behind icon */}
        <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Content */}
      <h3 ref={titleRef} className="text-2xl font-black text-white mb-4 tracking-tight group-hover:text-amber-500 transition-colors">
        {title}
      </h3>
      <p ref={descriptionRef} className="text-zinc-400 font-medium leading-relaxed">
        {description}
      </p>

      {/* Interactive indicator */}
      <div className="mt-8 flex items-center gap-2 text-amber-500/0 group-hover:text-amber-500/100 transition-all duration-500 text-xs font-black uppercase tracking-widest">
        <span>Learn More</span>
        <svg className="w-4 h-4 translate-x-[-10px] group-hover:translate-x-0 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>
    </div>
  );
}
