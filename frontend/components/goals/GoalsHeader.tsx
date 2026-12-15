"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface GoalsHeaderProps {
  totalGoals: number;
  totalTarget: number;
  totalCurrent: number;
  overallCompletion: number;
}

const GoalsHeader: React.FC<GoalsHeaderProps> = ({
  totalGoals,
  totalTarget,
  totalCurrent,
  overallCompletion,
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Header entrance animation
      gsap.from(headerRef.current, {
        opacity: 0,
        y: -30,
        duration: 0.8,
        ease: "power3.out",
      });

      // Stats stagger animation
      if (statsRef.current) {
        gsap.from(statsRef.current.querySelectorAll(".stat-item"), {
          opacity: 0,
          y: 20,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out",
          delay: 0.3,
        });
      }
    },
    { scope: headerRef }
  );

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(0)}K`;
    }
    return `$${amount.toLocaleString()}`;
  };

  return (
    <div ref={headerRef} className="mb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display-xl text-display-xl text-on-surface mb-2">
            Financial Goals
          </h1>
          <p className="text-zinc-400 font-body-md max-w-xl">
            Strategize your future with precision. Track, adjust, and achieve your
            milestones through AI-guided micro-investments.
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <div className="stat-item glass-panel p-4 rounded-xl">
          <p className="text-zinc-500 text-xs font-label-bold uppercase mb-1">
            Total Goals
          </p>
          <p className="text-headline-md font-headline-md text-amber-500">
            {totalGoals}
          </p>
        </div>
        <div className="stat-item glass-panel p-4 rounded-xl">
          <p className="text-zinc-500 text-xs font-label-bold uppercase mb-1">
            Target Amount
          </p>
          <p className="text-headline-md font-headline-md text-cyan-400">
            {formatCurrency(totalTarget)}
          </p>
        </div>
        <div className="stat-item glass-panel p-4 rounded-xl">
          <p className="text-zinc-500 text-xs font-label-bold uppercase mb-1">
            Current Progress
          </p>
          <p className="text-headline-md font-headline-md text-emerald-400">
            {formatCurrency(totalCurrent)}
          </p>
        </div>
        <div className="stat-item glass-panel p-4 rounded-xl">
          <p className="text-zinc-500 text-xs font-label-bold uppercase mb-1">
            Overall Completion
          </p>
          <p className="text-headline-md font-headline-md text-purple-400">
            {overallCompletion.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
};

export default GoalsHeader;
