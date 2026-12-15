"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";


gsap.registerPlugin(useGSAP);

interface Alert {
  id: string;
  title: string;
  content: string;
  type: "warning" | "info" | "action" | "emergency_fund_partial" | "emergency_fund_incomplete" | "emergency_fund_missing" | "emergency_fund_adequate";
}

interface AlertPanelProps {
  title: string;
  alerts: Alert[];
  delay?: number;
  /** ARIA label for accessibility */
  ariaLabel?: string;
}

const AlertPanel: React.FC<AlertPanelProps> = ({
  title,
  alerts,
  delay = 0,
  ariaLabel,
}) => {
  // i18n removed — next-i18next is Pages Router only
  const panelTitle = title || 'Critical Alerts';
  const panelRef = useRef<HTMLDivElement>(null);
  const alertRefs = useRef<(HTMLDivElement | null)[]>([]);

  const getAlertStyles = (type: Alert["type"]) => {
    switch (type) {
      case "warning":
      case "emergency_fund_partial":
        return {
          bg: "bg-error/10",
          border: "border-error/20",
          text: "text-error",
          glow: "red-glow",
          iconColor: "text-error",
        };
      case "info":
        return {
          bg: "bg-secondary-container/10",
          border: "border-secondary-container/20",
          text: "text-secondary-container",
          glow: "cyan-glow",
          iconColor: "text-secondary-container",
        };
      case "action":
        return {
          bg: "bg-amber-500/10",
          border: "border-amber-500/20",
          text: "text-amber-500",
          glow: "amber-glow",
          iconColor: "text-amber-500",
        };
      case "emergency_fund_incomplete":
        return {
          bg: "bg-amber-500/10",
          border: "border-amber-500/20",
          text: "text-amber-500",
          glow: "amber-glow",
          iconColor: "text-amber-500",
        };
      case "emergency_fund_missing":
        return {
          bg: "bg-error/10",
          border: "border-error/20",
          text: "text-error",
          glow: "red-glow",
          iconColor: "text-error",
        };
      case "emergency_fund_adequate":
        return {
          bg: "bg-success/10",
          border: "border-success/20",
          text: "text-success",
          glow: "cyan-glow",
          iconColor: "text-success",
        };
      default:
        return {
          bg: "bg-white/5",
          border: "border-white/10",
          text: "text-slate-400",
          glow: "",
          iconColor: "text-slate-400",
        };
    }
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

      // Alerts stagger animation
      alertRefs.current.forEach((alert, index) => {
        if (alert) {
          gsap.from(alert, {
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

  const getAlertIcon = (type: Alert["type"]) => {
    switch (type) {
      case "warning":
      case "emergency_fund_incomplete":
      case "emergency_fund_partial":
      case "emergency_fund_missing":
        return "warning";
      case "info":
      case "emergency_fund_adequate":
        return "info";
      case "action":
        return "task_alt";
      default:
        return "error";
    }
  };

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={ariaLabel || title}
      className={`glass-panel rounded-xl p-6 ${alerts.length > 0 ? getAlertStyles(alerts[0]?.type ?? 'info').border : 'border-secondary-container/20'} ${alerts.length > 0 ? getAlertStyles(alerts[0]?.type ?? 'info').bg : 'bg-secondary-container/[0.02]'}`}
      tabIndex={0}
    >
      <div className="flex items-center gap-3 mb-6">
        <span className={`material-symbols-outlined ${alerts[0] ? getAlertStyles(alerts[0].type).iconColor : 'text-amber-500'}`}>
          {alerts[0] ? getAlertIcon(alerts[0].type) : 'info'}
        </span>
        <h3 className="text-white font-medium text-lg">{panelTitle}</h3>
      </div>
      <div className="space-y-4">
        {alerts.map((alert, index) => {
          const styles = getAlertStyles(alert.type);
          const icon = getAlertIcon(alert.type);
          return (
            <div
              key={alert.id}
              ref={(el) => { if (el) alertRefs.current[index] = el; }}
              className={`flex gap-4 p-4 rounded-lg ${styles.bg} ${styles.border} ${styles.glow} border hover:brightness-110 transition-all`}
            >
              <span className={`${styles.iconColor} shrink-0`}>
                <span className="material-symbols-outlined">{icon}</span>
              </span>
              <div>
                <h4 className="text-white font-bold text-sm">{alert.title}</h4>
                <p className="text-xs text-slate-400 mt-1">{alert.content}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertPanel;
