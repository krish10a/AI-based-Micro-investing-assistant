"use client";

import React from "react";
import gsap from "gsap";
import { useEffect, useRef } from "react";

interface TypingIndicatorProps {
  message?: string;
  aiName?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  message = "is typing",
  aiName = "Aura",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dot1Ref = useRef<HTMLDivElement>(null);
  const dot2Ref = useRef<HTMLDivElement>(null);
  const dot3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(dot1Ref.current, {
        opacity: 0.3,
        y: -4,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });

      gsap.to(dot2Ref.current, {
        opacity: 0.3,
        y: -4,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
        delay: 0.15,
      });

      gsap.to(dot3Ref.current, {
        opacity: 0.3,
        y: -4,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
        delay: 0.3,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="flex items-center gap-3 opacity-70">
      <div className="w-8 h-8 rounded-lg bg-amber-500/5 border border-amber-500/10 flex items-center justify-center">
        <span
          className="material-symbols-outlined text-amber-500 text-sm"
          style={{ fontVariationSettings: "FILL 1" }}
        >
          smart_toy
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-label-sm text-zinc-400">
          {aiName} {message}
        </span>
        <div className="flex gap-1">
          <div
            ref={dot1Ref}
            className="w-1.5 h-1.5 bg-amber-500/60 rounded-full"
          />
          <div
            ref={dot2Ref}
            className="w-1.5 h-1.5 bg-amber-500/60 rounded-full"
          />
          <div
            ref={dot3Ref}
            className="w-1.5 h-1.5 bg-amber-500/60 rounded-full"
          />
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
