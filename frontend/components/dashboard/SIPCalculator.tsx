"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";


gsap.registerPlugin(useGSAP);

interface SIPCalculatorProps {
  onCalculationUpdate?: (result: SIPResult) => void;
  delay?: number;
  initialMonthlyInvestment?: number;
  /** ARIA label for accessibility */
  ariaLabel?: string;
}

interface SIPResult {
  monthlyInvestment: number;
  timePeriod: number;
  expectedReturn: number;
  futureValue: number;
  totalInvested: number;
  totalGrowth: number;
}

// Helper function to format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

const SIPCalculator: React.FC<SIPCalculatorProps> = ({
  onCalculationUpdate,
  delay = 0,
  initialMonthlyInvestment = 12000,
  ariaLabel,
}) => {
  // i18n removed — next-i18next is Pages Router only
  const [prevInitial, setPrevInitial] = useState(initialMonthlyInvestment);
  const [monthlyInvestment, setMonthlyInvestment] = useState(initialMonthlyInvestment);

  // Sync state if prop changes (e.g. after API load)
  if (initialMonthlyInvestment !== prevInitial) {
    setPrevInitial(initialMonthlyInvestment);
    if (initialMonthlyInvestment > 0) {
      setMonthlyInvestment(initialMonthlyInvestment);
    }
  }

  const [timePeriod, setTimePeriod] = useState(15);
  const [expectedReturn, setExpectedReturn] = useState(14);

  const wealthRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Calculate SIP future value
  const calculateSIP = (): SIPResult => {
    const monthlyRate = expectedReturn / 100 / 12;
    const months = timePeriod * 12;
    const totalInvested = monthlyInvestment * months;

    // FV = P * ((1 + r)^n - 1) / r * (1 + r)
    const futureValue =
      monthlyInvestment *
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
      (1 + monthlyRate);

    const totalGrowth = futureValue - totalInvested;

    return {
      monthlyInvestment,
      timePeriod,
      expectedReturn,
      futureValue,
      totalInvested,
      totalGrowth,
    };
  };

  const result = calculateSIP();

  useEffect(() => {
    if (onCalculationUpdate) {
      onCalculationUpdate({
        monthlyInvestment,
        timePeriod,
        expectedReturn,
        futureValue: result.futureValue,
        totalInvested: result.totalInvested,
        totalGrowth: result.totalGrowth,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlyInvestment, timePeriod, expectedReturn]);

  // Card load animation - runs once on mount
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
    { scope: cardRef, dependencies: [] }
  );

  // Wealth value animation - runs when futureValue changes
  useGSAP(
    () => {
      if (wealthRef.current) {
        gsap.to(wealthRef.current, {
          textContent: Math.round(result.futureValue),
          duration: 1,
          ease: "power2.out",
          snap: { textContent: 1 },
          onUpdate: function () {
            if (wealthRef.current) {
              const current = Math.round(
                parseFloat(this.targets()[0].textContent as string)
              );
              wealthRef.current.textContent = `₹${current.toLocaleString()}`;
            }
          },
        });
      }
    },
    { scope: cardRef, dependencies: [result.futureValue] }
  );

  // Handle slider changes with GSAP animations
  const handleMonthlyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setMonthlyInvestment(value);
  };

  const handlePeriodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setTimePeriod(value);
  };

  const handleReturnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setExpectedReturn(value);
  };

  return (
    <div
      ref={cardRef}
      className="rounded-2xl p-6 sm:p-8 border border-white/10 bg-[rgba(255,255,255,0.03)] backdrop-blur-xl w-full min-w-0"
      role="region"
      aria-label={ariaLabel || "SIP Calculator"}
    >
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        <div className="w-full lg:w-2/3 min-w-0">
          <div className="flex items-center gap-3 mb-8">
            <span className="material-symbols-outlined text-secondary-container">
              calculate
            </span>
            <h3 className="text-white font-medium text-lg">SIP Calculator</h3>
          </div>

          <div className="space-y-10">
            {/* Monthly Investment Slider */}
            <div className="min-w-0">
              <div className="flex justify-between mb-4">
                <label className="text-slate-400 text-sm uppercase tracking-widest whitespace-nowrap">
                  Monthly Investment
                </label>
                <span className="text-amber-500 font-black text-xl whitespace-nowrap">
                  ₹{monthlyInvestment.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="500"
                value={monthlyInvestment}
                onChange={handleMonthlyChange}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500"
                aria-label="Monthly investment amount"
              />
            </div>

            {/* Time Period Slider */}
            <div className="min-w-[280px]">
              <div className="flex justify-between mb-4">
                <label className="text-slate-400 text-sm uppercase tracking-widest whitespace-nowrap">
                  Time Period (Years)
                </label>
                <span className="text-amber-500 font-black text-xl whitespace-nowrap">
                  {timePeriod} Years
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={timePeriod}
                onChange={handlePeriodChange}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500"
                aria-label="Time period for investment in years"
              />
            </div>

            {/* Expected Return Slider */}
            <div className="min-w-[280px]">
              <div className="flex justify-between mb-4">
                <label className="text-slate-400 text-sm uppercase tracking-widest whitespace-nowrap">
                  Expected Return (%)
                </label>
                <span className="text-amber-500 font-black text-xl whitespace-nowrap">
                  {expectedReturn}%
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                step="1"
                value={expectedReturn}
                onChange={handleReturnChange}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500"
                aria-label="Expected annual return percentage"
              />
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div className="w-full lg:w-1/3 min-w-0 rounded-2xl p-6 sm:p-8 flex flex-col justify-center items-center text-center border border-amber-500/20 bg-gradient-to-b from-amber-500/[0.05] to-transparent backdrop-blur-xl">
          <span className="text-slate-400 text-sm mb-2 uppercase tracking-widest whitespace-nowrap">
            Projected Future Wealth
          </span>
          <div
            ref={wealthRef}
            className="text-amber-500 text-3xl sm:text-4xl xl:text-5xl font-black mb-4 leading-tight tracking-tighter drop-shadow-[0_0_15px_rgba(245,158,11,0.3)] break-words"
          >
            ₹{Math.round(result.futureValue).toLocaleString()}
          </div>
          <p className="text-slate-500 text-sm mb-8 italic">
            Estimated total wealth including interest.
          </p>
          <div className="text-slate-400 text-xs mb-6 space-y-1">
            <p className="whitespace-nowrap">Total Invested: ₹{result.totalInvested.toLocaleString()}</p>
            <p className="text-secondary-container whitespace-nowrap">
              Total Growth: ₹{Math.round(result.totalGrowth).toLocaleString()}
            </p>
          </div>
          <Link
            href="/goals"
            className="block text-center w-full py-4 bg-secondary-container text-black rounded-xl font-black uppercase tracking-wider hover:brightness-110 transition-all active:scale-95 whitespace-nowrap"
            aria-label="Commit to monthly SIP investment"
          >
            Commit Monthly SIP
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SIPCalculator;
