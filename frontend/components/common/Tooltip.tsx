"use client";

import React, { useState } from "react";

interface TooltipProps {
  text: string;
  content: string;
  children: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

const Tooltip: React.FC<TooltipProps> = ({
  text,
  content,
  children,
  position = "top",
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  return (
    <div
      className="relative inline-flex items-center justify-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <span
        className="cursor-help border-b border-dashed border-zinc-500 hover:border-amber-500 transition-colors"
        title={content}
      >
        {children}
      </span>
      {isVisible && (
        <div
          className={`absolute ${positionClasses[position]} z-50 px-3 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg shadow-xl max-w-[200px] text-xs text-zinc-300 leading-relaxed animate-in fade-in zoom-in-95 duration-200`}
        >
          <p>{content}</p>
          <div
            className={`absolute ${
              position === "top"
                ? "top-full left-1/2 -translate-x-1/2 border-t border-l border-white/20 border-t-[#1a1a1a] -mt-[4px] w-2 h-2 rotate-45"
                : position === "bottom"
                ? "bottom-full left-1/2 -translate-x-1/2 border-b border-l border-white/20 border-b-[#1a1a1a] mt-[4px] w-2 h-2 rotate-45"
                : position === "left"
                ? "left-full top-1/2 -translate-y-1/2 border-r border-t border-white/20 border-r-[#1a1a1a] -ml-[4px] w-2 h-2 rotate-45"
                : "right-full top-1/2 -translate-y-1/2 border-l border-t border-white/20 border-l-[#1a1a1a] -mr-[4px] w-2 h-2 rotate-45"
            }`}
          />
        </div>
      )}
    </div>
  );
};

export default Tooltip;
export type { TooltipProps };
