'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface StatItem {
  value: string;
  rawValue: number;
  suffix?: string;
  label: string;
  color?: 'amber' | 'cyan' | 'white';
}

interface StatsSectionProps {
  stats: StatItem[];
}

export default function StatsSection({ stats }: StatsSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const items = section.querySelectorAll('.stat-item');
      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
        }
      );

      const counters = section.querySelectorAll('.stat-counter');
      counters.forEach((el, idx) => {
        const stat = stats[idx];
        if (!stat || !Number.isFinite(stat.rawValue)) return;
        const obj = { val: 0 };
        const decimals = stat.rawValue % 1 !== 0 ? 1 : 0;
        const prefix = stat.value.startsWith('₹') ? '₹' : '';
        gsap.to(obj, {
          val: stat.rawValue,
          duration: 1.4,
          delay: 0.2 + idx * 0.1,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${obj.val.toFixed(decimals)}${stat.suffix || ''}`;
          },
          onComplete: () => {
            el.textContent = stat.value;
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [stats]);

  const getColorClass = (color?: 'amber' | 'cyan' | 'white') => {
    switch (color) {
      case 'amber':
        return 'from-amber-400 via-orange-500 to-amber-600';
      case 'cyan':
        return 'from-cyan-400 via-blue-500 to-cyan-600';
      default:
        return 'from-white via-zinc-400 to-zinc-600';
    }
  };

  return (
    <div ref={sectionRef} className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-12 max-w-5xl mx-auto">
      {stats.map((stat, index) => (
        <div key={index} className="stat-item text-center group relative p-4 sm:p-6 rounded-3xl hover:bg-white/[0.02] transition-colors duration-500">
          <div
            className={`stat-counter text-3xl sm:text-4xl md:text-5xl font-black bg-gradient-to-br ${getColorClass(
              stat.color
            )} bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-500 tracking-tighter`}
          >
            {stat.value}
          </div>
          <div className="text-zinc-500 mt-2 text-[10px] font-black uppercase tracking-[0.3em] group-hover:text-zinc-300 transition-colors duration-500">
            {stat.label}
          </div>
          
          {/* Subtle accent line */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-amber-500/50 group-hover:w-1/2 transition-all duration-700" />
        </div>
      ))}
    </div>
  );
}
