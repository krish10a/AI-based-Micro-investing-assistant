"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

interface GoalProgressRingProps {
  percentage: number;
  size?: "sm" | "md" | "lg";
  color?: "amber" | "cyan" | "purple" | "emerald" | "blue" | "orange";
  strokeWidth?: number;
  animated?: boolean;
  delay?: number;
  showPercentage?: boolean;
}

const GoalProgressRing: React.FC<GoalProgressRingProps> = ({
  percentage,
  size = "md",
  color = "amber",
  strokeWidth = 8,
  animated = true,
  delay = 0,
  showPercentage = true,
}) => {
  const ringRef = useRef<SVGSVGElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const sizeClasses = {
    sm: { width: 60, height: 60, fontSize: "12px" },
    md: { width: 100, height: 100, fontSize: "16px" },
    lg: { width: 140, height: 140, fontSize: "20px" },
  };

  const colorClasses = {
    amber: { stroke: "#f59e0b", shadow: "drop-shadow(0 0 8px rgba(245, 158, 11, 0.5))" },
    cyan: { stroke: "#06b6d4", shadow: "drop-shadow(0 0 8px rgba(6, 182, 212, 0.5))" },
    purple: { stroke: "#a855f7", shadow: "drop-shadow(0 0 8px rgba(168, 85, 247, 0.5))" },
    emerald: { stroke: "#10b981", shadow: "drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))" },
    blue: { stroke: "#3b82f6", shadow: "drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))" },
    orange: { stroke: "#f97316", shadow: "drop-shadow(0 0 8px rgba(249, 115, 22, 0.5))" },
  };

  const { width, height, fontSize } = sizeClasses[size];
  const center = width / 2;
  const radius = (width - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedPercentage = Math.min(Math.max(percentage, 0), 100);
  const offset = circumference - (normalizedPercentage / 100) * circumference;

  useGSAP(
    () => {
      if (animated) {
        // Animate the circle stroke
        if (circleRef.current) {
          gsap.fromTo(
            circleRef.current,
            { strokeDashoffset: circumference },
            {
              strokeDashoffset: offset,
              duration: 1.5,
              delay: delay,
              ease: "power2.out",
            }
          );
        }

        // Count-up animation for percentage
        if (counterRef.current) {
          gsap.fromTo(
            counterRef.current,
            { textContent: 0 },
            {
              textContent: normalizedPercentage,
              duration: 1.5,
              delay: delay + 0.3,
              ease: "power2.out",
              snap: { textContent: 1 },
              onUpdate: function () {
                const current = Math.floor(
                  parseFloat(this.targets()[0].textContent as string)
                );
                this.targets()[0].textContent = `${Number.isFinite(current) ? current : 0}%`;
              },
            }
          );
        }
      }
    },
    { scope: ringRef, dependencies: [normalizedPercentage, delay] }
  );

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        ref={ringRef}
        width={width}
        height={height}
        className={`transform -rotate-90`}
      >
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          ref={circleRef}
          cx={center}
          cy={center}
          r={radius}
          stroke={colorClasses[color].stroke}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            filter: colorClasses[color].shadow,
            transition: animated ? "none" : "stroke-dashoffset 0.6s ease-out",
          }}
        />
      </svg>
      {showPercentage && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ fontSize, top: "50%", transform: "translateY(-50%)" }}
        >
          <span
            ref={counterRef}
            className="font-bold text-on-surface"
            style={{ fontSize }}
          >
            {animated ? "0%" : `${Math.round(percentage)}%`}
          </span>
        </div>
      )}
    </div>
  );
};

export default GoalProgressRing;
