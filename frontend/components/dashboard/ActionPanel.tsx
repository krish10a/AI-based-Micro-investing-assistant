"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";


gsap.registerPlugin(useGSAP);

interface Insight {
  id: string;
  title: string;
  content: string;
  icon?: string;
}

interface ActionPanelProps {
  title: string;
  insights: Insight[];
  icon?: React.ReactNode;
  color?: "cyan" | "amber" | "gray" | "blue";
  delay?: number;
  /** ARIA label for accessibility */
  ariaLabel?: string;
}

const ActionPanel: React.FC<ActionPanelProps> = ({
  title,
  insights,
  icon = "psychology",
  color = "cyan",
  delay = 0,
  ariaLabel,
}) => {
  // i18n removed — next-i18next is Pages Router only
  const panelTitle = title || 'Wealth Insights';
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);

  const colorClasses = {
    cyan: {
      border: "border-secondary-container/20",
      bg: "bg-secondary-container/[0.02]",
      text: "text-secondary-container",
      iconBg: "bg-secondary-container/10",
      glow: "cyan-glow",
    },
    amber: {
      border: "border-amber-500/20",
      bg: "bg-amber-500/[0.02]",
      text: "text-amber-500",
      iconBg: "bg-amber-500/10",
      glow: "amber-glow",
    },
    gray: {
      border: "border-white/10",
      bg: "bg-[rgba(255,255,255,0.03)]",
      text: "text-slate-400",
      iconBg: "bg-slate-500/10",
      glow: "",
    },
    blue: {
      border: "border-blue-500/20",
      bg: "bg-blue-500/[0.02]",
      text: "text-blue-400",
      iconBg: "bg-blue-500/10",
      glow: "",
    },
  };

  const colors = colorClasses[color];

  // Handle icon rendering - can be string (material icon) or ReactNode
  const renderIcon = () => {
    if (typeof icon === "string") {
      return <span className={`material-symbols-outlined ${colors.text}`}>{icon}</span>;
    }
    return <span className={`${colors.text}`}>{icon}</span>;
  };

  useGSAP(
    () => {
      // Panel load animation
      gsap.from(panelRef.current, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        delay: delay,
        ease: "power3.out",
      });

      // Insights stagger animation
      contentRefs.current.forEach((content, index) => {
        if (content) {
          gsap.from(content, {
            opacity: 0,
            x: -20,
            duration: 0.4,
            delay: delay + 0.3 + index * 0.1,
            ease: "power2.out",
          });
        }
      });
    },
    { scope: panelRef }
  );

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={ariaLabel || title}
      className={`glass-panel rounded-xl p-6 ${colors.border} ${colors.bg}`}
      tabIndex={0}
    >
      <div className="flex items-center gap-3 mb-6">
        {renderIcon()}
        <h3 className="text-white font-medium text-lg">{panelTitle}</h3>
      </div>
      <div className="space-y-4">
        {insights.map((insight, index) => (
          <div
            key={insight.id}
            ref={(el) => { if (el) contentRefs.current[index] = el; }}
            className={`p-4 ${colors.iconBg} rounded-lg border-l-4 ${
              color === "cyan"
                ? "border-l-secondary-container"
                : color === "amber"
                ? "border-l-amber-500"
                : color === "blue"
                ? "border-l-blue-400"
                : "border-l-slate-500"
            } hover:bg-white/10 transition-colors cursor-default`}
          >
            <p className="text-sm text-slate-300">
              <span className="text-white font-bold">{insight.title}:</span>{" "}
              {insight.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActionPanel;
