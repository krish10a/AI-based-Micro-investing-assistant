"use client";

import React from "react";
import gsap from "gsap";
import { useRef } from "react";

interface QuickActionChip {
  id: string;
  label: string;
  icon: string;
  onClick: () => void;
}

interface QuickActionChipsProps {
  onAction: (action: string) => void;
}

const QuickActionChips: React.FC<QuickActionChipsProps> = ({ onAction }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const chips: QuickActionChip[] = [
    {
      id: "calculate-sip",
      label: "Calculate SIP",
      icon: "calculate",
      onClick: () => onAction("calculate-sip"),
    },
    {
      id: "check-health",
      label: "Check Health Score",
      icon: "health_and_safety",
      onClick: () => onAction("check-health"),
    },
    {
      id: "growth-forecast",
      label: "Growth Forecast",
      icon: "trending_up",
      onClick: () => onAction("growth-forecast"),
    },
    {
      id: "topup-savings",
      label: "Top-up Savings",
      icon: "savings",
      onClick: () => onAction("topup-savings"),
    },
  ];

  const handleChipClick = (e: React.MouseEvent<HTMLButtonElement>, chip: QuickActionChip) => {
    const chipElement = e.currentTarget;
    if (chipElement) {
      gsap.to(chipElement, {
        scale: 0.95,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: "power1.inOut",
        onComplete: () => {
          chip.onClick();
        },
      });
    } else {
      chip.onClick();
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex gap-3 mb-6 overflow-x-auto pb-2 custom-scrollbar"
    >
      {chips.map((chip, index) => (
        <button
          key={chip.id}
          onClick={(e) => handleChipClick(e, chip)}
          className="whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-full glass-card border-white/10 hover:border-amber-500/40 text-xs font-label-bold text-zinc-400 hover:text-amber-500 transition-all duration-300 interactive-press"
          style={{
            animation: `fadeInUp 0.4s ease-out ${index * 0.1}s both`,
          }}
        >
          <span className="material-symbols-outlined text-sm">
            {chip.icon}
          </span>
          {chip.label}
        </button>
      ))}
    </div>
  );
};

export default QuickActionChips;
