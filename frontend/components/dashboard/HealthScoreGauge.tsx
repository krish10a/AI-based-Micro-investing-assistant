"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

interface HealthScoreGaugeProps {
  score: number;
  rating: string;
  delay?: number;
}

const HealthScoreGauge: React.FC<HealthScoreGaugeProps> = ({
  score,
  rating,
  delay = 0,
}) => {
  const gaugeRef = useRef<SVGCircleElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Calculate dash array for circle (r=64, circumference = 2 * pi * r ≈ 402)
  const circumference = 402;
  const offset = circumference - (score / 100) * circumference;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-secondary-container";
    if (score >= 60) return "text-amber-500";
    return "text-error";
  };

  const getScoreGlow = (score: number) => {
    if (score >= 80) return "cyan-glow";
    if (score >= 60) return "amber-glow";
    return "red-glow";
  };

  // Entrance animation (runs once)
  useGSAP(
    () => {
      if (!cardRef.current) return;

      gsap.from(cardRef.current, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        delay: delay,
        ease: "power3.out",
      });
    },
    { scope: cardRef, dependencies: [delay] }
  );

  // Gauge & score animation (updates smoothly when score changes)
  useGSAP(
    () => {
      if (gaugeRef.current) {
        gaugeRef.current.style.strokeDasharray = circumference.toString();
        gaugeRef.current.style.strokeDashoffset = circumference.toString();

        gsap.to(gaugeRef.current, {
          strokeDashoffset: offset,
          duration: 1.5,
          delay: delay + 0.2,
          ease: "elastic.out(1, 0.75)",
        });
      }

      if (scoreRef.current) {
        gsap.fromTo(
          scoreRef.current,
          { textContent: 0 },
          {
            duration: 1.5,
            textContent: score,
            ease: "power2.out",
            snap: { textContent: 1 },
            onUpdate: function () {
              if (scoreRef.current) {
                const current = Math.floor(parseFloat(this.targets()[0].textContent as string));
                scoreRef.current.textContent = current.toString();
              }
            },
          }
        );
      }
    },
    { scope: cardRef, dependencies: [score, offset] }
  );

  return (
    <div
      ref={cardRef}
      className="glass-card rounded-[2rem] p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group"
      role="region"
      aria-label={`Financial health gauge, score ${score} out of 100, rating ${rating}`}
    >
      <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      <h3 className="text-zinc-500 font-black text-[10px] mb-6 uppercase tracking-[0.2em] relative z-10">Health Score</h3>
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 144 144">
          <circle
            className="text-white/5"
            cx="72"
            cy="72"
            fill="transparent"
            r="64"
            stroke="currentColor"
            strokeWidth="8"
          />
          <circle
            ref={gaugeRef}
            className={`${getScoreColor(score)} ${getScoreGlow(score)} transition-all duration-300`}
            cx="72"
            cy="72"
            fill="transparent"
            r="64"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="10"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3">
          <span ref={scoreRef} className="text-white text-3xl font-black interactive-press">
            0
          </span>
          <span className="text-slate-400 text-[9px] font-bold uppercase text-center leading-tight max-w-[92px]">{rating}</span>
        </div>
      </div>
      <p className="mt-4 text-secondary-container font-bold text-sm">Financial Health</p>
    </div>
  );
};

export default HealthScoreGauge;
