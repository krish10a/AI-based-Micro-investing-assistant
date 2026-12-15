"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const progressPercentage = (currentStep / totalSteps) * 100;

  useEffect(() => {
    if (progressRef.current) {
      gsap.to(progressRef.current, {
        width: `${progressPercentage}%`,
        duration: 0.5,
        ease: "power3.out",
      });
    }
  }, [currentStep, progressPercentage]);

  return (
    <div className="w-full mb-lg">
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-amber-500 to-secondary rounded-full transition-all"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}
