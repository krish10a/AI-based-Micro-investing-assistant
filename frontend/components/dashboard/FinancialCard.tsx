"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

interface FinancialCardProps {
  title: string;
  value: number;
  isCurrency?: boolean;
  percentage?: string;
  percentageType?: "positive" | "negative";
  subtitle?: string;
  color?: "amber" | "cyan" | "red" | "gray" | "blue";
  delay?: number;
  /** ARIA label for accessibility */
  ariaLabel?: string;
}

// Helper function to format currency based on locale
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR', // Default to INR, could be made configurable
  }).format(amount);
};

const FinancialCard: React.FC<FinancialCardProps> = ({
  title,
  value,
  isCurrency = true,
  percentage,
  percentageType = "positive",
  subtitle,
  color = "gray",
  delay = 0,
  ariaLabel,
}) => {
  const valueRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const colorClasses = {
    amber: "text-amber-500",
    cyan: "text-cyan-400",
    red: "text-red-500",
    gray: "text-white",
    blue: "text-blue-400",
  };

  const progressColors = {
    amber: "bg-amber-500",
    cyan: "bg-cyan-400",
    red: "bg-red-500",
    gray: "bg-white/5",
    blue: "bg-blue-400",
  };

  useGSAP(
    () => {
      // Stagger load animation
      gsap.from(cardRef.current, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        delay: delay,
        ease: "power3.out",
      });

      // Count-up animation for value
      if (valueRef.current) {
        gsap.fromTo(
          valueRef.current,
          { textContent: 0 },
          {
            duration: 2,
            textContent: value,
            ease: "power2.out",
            snap: { textContent: 1 },
            onUpdate: function () {
              const current = Math.floor(parseFloat(this.targets()[0].textContent as string));
              this.targets()[0].textContent = isCurrency
                ? `₹${current.toLocaleString()}`
                : current.toString();
            },
          }
        );
      }

      // Progress bar animation
      if (progressRef.current && percentage && !percentage.trim().startsWith('-')) {
        // Handle strings like "+₹8,200" or "28%"
        const rawValue = percentage.replace(/[^\d.]/g, '');
        const percentValue = parseFloat(rawValue) || 0;
        const finalWidth = Math.min(percentValue, 100);

        gsap.fromTo(
          progressRef.current,
          { width: "0%" },
          {
            width: `${finalWidth}%`,
            duration: 1.5,
            delay: delay + 0.3,
            ease: "power2.out",
          }
        );
      }
    },
    { scope: cardRef, dependencies: [value, percentage] }
  );

  return (
    <div
      ref={cardRef}
      className={`glass-card rounded-2xl p-6 flex flex-col justify-between border ${
        color === "amber" ? "border-amber-500/20 bg-amber-500/[0.02]" : "border-white/10"
      } bg-[rgba(255,255,255,0.03)]`}
      role="region"
      aria-label={ariaLabel || `${title}, ${isCurrency ? formatCurrency(value) : value.toString()}`}
    >
      <div className="flex justify-between items-start mb-4">
        <span className="text-zinc-400 text-xs font-black uppercase tracking-widest">{title}</span>
        {percentage && (
          <span
            className={`text-xs font-bold ${
              percentageType === "positive" ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {percentage}
          </span>
        )}
      </div>
      <div>
        <div
          ref={valueRef}
          className={`text-3xl font-black mb-1 ${colorClasses[color]} tracking-tighter`}
          role="img"
          aria-label={`${ariaLabel || title}: ${isCurrency ? formatCurrency(value) : value.toString()}`}
        >
          {isCurrency ? formatCurrency(value) : value.toString()}
        </div>
        <div className="h-1 w-full bg-white/5 rounded-full mt-2 overflow-hidden">
          <div
            ref={progressRef}
            className={`${progressColors[color]} h-full opacity-60 shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
            style={{ width: "0%" }}
          />
        </div>
        {subtitle && <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-3 block">{subtitle}</span>}
      </div>
    </div>
  );
};

export default FinancialCard;
