"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { TrendingUp, Calendar, Zap, PieChart } from "lucide-react";

gsap.registerPlugin(useGSAP);

interface AllocationSummaryProps {
  monthlySurplus: number;
  monthlyAllocated: number;
  avgGrowth: number;
  nextMilestone: string;
  utilizationPercent: number;
}

const AllocationSummary: React.FC<AllocationSummaryProps> = ({
  monthlySurplus,
  monthlyAllocated,
  avgGrowth,
  nextMilestone,
  utilizationPercent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const surplusRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from(containerRef.current, {
        opacity: 0,
        y: 40,
        duration: 1,
        ease: "power4.out",
      });

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { width: "0%" },
          {
            width: `${utilizationPercent}%`,
            duration: 1.8,
            delay: 0.5,
            ease: "power2.inOut",
          }
        );
      }

      if (surplusRef.current) {
        gsap.fromTo(
          surplusRef.current,
          { textContent: 0 },
          {
            duration: 2.5,
            textContent: monthlySurplus,
            ease: "power3.out",
            snap: { textContent: 1 },
            onUpdate: function () {
              const current = Math.floor(
                parseFloat(this.targets()[0].textContent as string)
              );
              this.targets()[0].textContent = `₹${current.toLocaleString()}`;
            },
          }
        );
      }
    },
    { scope: containerRef, dependencies: [monthlySurplus, utilizationPercent] }
  );

  // Calculate unallocated amount correctly
  const unallocatedAmount = Math.max(0, monthlySurplus - monthlyAllocated);

  // Determine optimization status
  const getOptimizationStatus = () => {
    if (utilizationPercent >= 90) {
      return { text: "Highly Optimized", color: "emerald" };
    } else if (utilizationPercent >= 70) {
      return { text: "Well Optimized", color: "cyan" };
    } else if (utilizationPercent >= 50) {
      return { text: "Moderately Optimized", color: "amber" };
    } else {
      return { text: "Needs Optimization", color: "orange" };
    }
  };

  const optimizationStatus = getOptimizationStatus();

  const statusColorClasses = {
    emerald: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
    amber: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    orange: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  };

  const zapFillClasses = {
    emerald: "fill-emerald-400",
    cyan: "fill-cyan-400",
    amber: "fill-amber-400",
    orange: "fill-orange-400",
  };

  return (
    <div
      ref={containerRef}
      className="lg:col-span-8 bg-[#121212]/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 flex flex-col justify-between min-h-[320px] relative overflow-hidden shadow-2xl"
    >
      {/* Decorative Elements */}
      <div className="absolute -right-32 -top-32 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -left-32 -bottom-32 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
            <PieChart className="w-5 h-5 text-amber-500" />
          </div>
          <span className="text-zinc-500 font-black uppercase tracking-[0.2em] text-[11px]">
            Monthly Allocation Surplus
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-baseline gap-4 mb-4">
          <h2 className="text-4xl sm:text-5xl xl:text-6xl font-black text-white tracking-tighter break-words" ref={surplusRef}>
            ₹0
          </h2>
          <span className="text-zinc-500 text-xl sm:text-2xl font-bold">
            / ₹{(monthlyAllocated || 0).toLocaleString("en-IN")}
          </span>
        </div>

        <p className="text-zinc-400 text-base sm:text-lg font-medium max-w-xl leading-relaxed">
          You have <span className="text-white font-bold">₹{unallocatedAmount.toLocaleString("en-IN")}</span> unallocated in your monthly surplus. Let AI optimize this for your highest priority goals.
        </p>
      </div>

      <div className="mt-10 relative z-10">
        <div className="flex flex-wrap justify-between items-end gap-3 text-sm mb-4">
          <div className="space-y-1">
             <span className="text-zinc-500 font-bold uppercase tracking-widest text-[10px]">Budget Utilization</span>
             <p className="text-white font-black text-xl">{utilizationPercent}%</p>
          </div>
          <div className={`flex items-center gap-2 font-bold px-4 py-2 rounded-2xl border text-xs ${statusColorClasses[optimizationStatus.color as keyof typeof statusColorClasses]}`}>
            <Zap className={`w-3.5 h-3.5 ${zapFillClasses[optimizationStatus.color as keyof typeof zapFillClasses]}`} />
            {optimizationStatus.text}
          </div>
        </div>
        <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden p-1 border border-white/5">
          <div
            ref={progressRef}
            className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 bg-[length:200%_100%] animate-shimmer rounded-full shadow-[0_0_20px_rgba(245,158,11,0.4)]"
            style={{ width: "0%" }}
          />
        </div>
      </div>
    </div>
  );
};

interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "cyan" | "amber";
  delay?: number;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  icon,
  label,
  value,
  color,
  delay = 0,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const colors = {
    cyan: "from-cyan-500/20 to-transparent border-cyan-500/30 text-cyan-400",
    amber: "from-amber-500/20 to-transparent border-amber-500/30 text-amber-500",
  };

  useGSAP(
    () => {
      gsap.from(cardRef.current, {
        opacity: 0,
        x: 40,
        duration: 0.8,
        delay: delay,
        ease: "back.out(1.4)",
      });
    },
    { scope: cardRef }
  );

  return (
    <div
      ref={cardRef}
      className={`bg-[#121212]/40 backdrop-blur-2xl p-8 rounded-[2rem] flex flex-col justify-center border border-white/10 relative overflow-hidden group hover:bg-white/[0.05] transition-all duration-500`}
    >
      <div className={`absolute top-0 right-0 w-32 h-full bg-gradient-to-l opacity-20 ${colors[color].split(' ')[0]} pointer-events-none`} />
      
      <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 ${colors[color].split(' ')[3]}`}>
        {icon}
      </div>
      
      <div className="space-y-1 relative z-10">
        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">
          {label}
        </p>
        <p className={`text-3xl sm:text-4xl font-black tracking-tighter ${colors[color].split(' ')[3]} break-words`}>
          {value}
        </p>
      </div>
    </div>
  );
};

interface AllocationSummaryBentoProps {
  monthlySurplus: number;
  monthlyAllocated: number;
  avgGrowth: number;
  nextMilestone: string;
  utilizationPercent: number;
}

const AllocationSummaryBento: React.FC<AllocationSummaryBentoProps> = (props) => {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
      <AllocationSummary
        monthlySurplus={props.monthlySurplus}
        monthlyAllocated={props.monthlyAllocated}
        avgGrowth={props.avgGrowth}
        nextMilestone={props.nextMilestone}
        utilizationPercent={props.utilizationPercent}
      />
      <div className="lg:col-span-4 grid grid-rows-2 gap-8">
        <SummaryCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Avg. Portfolio Growth"
          value={`+${props.avgGrowth}%`}
          color="cyan"
          delay={0.2}
        />
        <SummaryCard
          icon={<Calendar className="w-6 h-6" />}
          label="Next Major Milestone"
          value={props.nextMilestone}
          color="amber"
          delay={0.3}
        />
      </div>
    </section>
  );
};

export default AllocationSummaryBento;
