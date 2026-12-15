"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import StepIndicator from "@/components/onboarding/StepIndicator";
import DemoProfileLoader from "@/components/onboarding/DemoProfileLoader";
import FinancialInput from "@/components/onboarding/FinancialInput";
import ProgressBar from "@/components/onboarding/ProgressBar";
import AIProcessingState from "@/components/onboarding/AIProcessingState";
import { userApi } from "@/lib/api/user";

interface OnboardingFormData {
  // Identity fields
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;

  // Financial fields
  monthlyIncome: number;
  dependents: number;
  rent: number;
  loans: number;
  insurance: number;
  utilities: number;
  groceries: number;
  transport: number;
  eatingOut: number;
  entertainment: number;
  healthcare: number;
  education: number;
  miscellaneous: number;

  // Risk profile
  riskTolerance: string;
  investmentExperience: string;
}

const initialFormData: OnboardingFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  address: "",
  monthlyIncome: 0,
  dependents: 1,
  rent: 0,
  loans: 0,
  insurance: 0,
  utilities: 0,
  groceries: 0,
  transport: 0,
  eatingOut: 0,
  entertainment: 0,
  healthcare: 0,
  education: 0,
  miscellaneous: 0,
  riskTolerance: "moderate",
  investmentExperience: "beginner",
};

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingFormData>(initialFormData);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalSteps = 4;

  const formRef = useRef<HTMLFormElement>(null);
  // Check if user has auth token
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  const updateFormData = (field: keyof OnboardingFormData, value: number | string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleProfileLoad = (profile: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...profile }));

    // Animate success feedback
    gsap.fromTo(
      ".form-card",
      { boxShadow: "0 0 30px rgba(245, 158, 11, 0.3)" },
      { boxShadow: "none", duration: 0.5 }
    );
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep < totalSteps) {
      handleNext();
      return;
    }

    setIsSubmitting(true);
    setIsProcessing(true);

    try {
      // Check if we have personal information
      const hasPersonalInfo = formData.firstName && formData.lastName && formData.email && formData.phone;

      if (hasPersonalInfo) {
        // Use full onboarding with personal info
        const onboardingPayload = {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          date_of_birth: formData.dateOfBirth,
          address: formData.address,
          income: formData.monthlyIncome,
          rent: formData.rent,
          loan_repayment: formData.loans,
          insurance: formData.insurance,
          groceries: formData.groceries,
          transport: formData.transport,
          eating_out: formData.eatingOut,
          entertainment: formData.entertainment,
          utilities: formData.utilities,
          healthcare: formData.healthcare,
          education: formData.education,
          miscellaneous: formData.miscellaneous,
          dependents: formData.dependents,
          risk_tolerance: formData.riskTolerance,
          investment_experience: formData.investmentExperience,
          emergency_fund_corpus: 0,
          goals: [],
          kyc_verified: true, // Auto-verify for demo/dev
        };

        // Call the authenticated onboarding API
        const response = await userApi.onboard(onboardingPayload);

        // Store analysis data in localStorage for dashboard speed (optional, backend is primary now)
        localStorage.setItem("user_analysis", JSON.stringify(response));
        localStorage.setItem("onboarding_completed", "true");

        // Success animation
        setIsProcessing(false);
        setIsSubmitting(false);

        // Redirect to dashboard
        router.push("/dashboard");
      } else {
        // Use financial-only onboarding
        const financialOnlyPayload = {
          income: formData.monthlyIncome,
          dependents: formData.dependents,
          rent: formData.rent,
          loan_repayment: formData.loans,
          insurance: formData.insurance,
          groceries: formData.groceries,
          transport: formData.transport,
          eating_out: formData.eatingOut,
          entertainment: formData.entertainment,
          utilities: formData.utilities,
          healthcare: formData.healthcare,
          education: formData.education,
          miscellaneous: formData.miscellaneous,
        };

        // Call the financial-only onboarding API
        const response = await userApi.onboardFinancialOnly(financialOnlyPayload);

        // Store analysis data in localStorage for dashboard speed (optional, backend is primary now)
        localStorage.setItem("user_analysis", JSON.stringify(response));
        localStorage.setItem("onboarding_completed", "true");

        // Success animation
        setIsProcessing(false);
        setIsSubmitting(false);

        // Redirect to dashboard
        router.push("/dashboard");
      }
    } catch (error: unknown) {
      console.error("Onboarding error:", error);
      setIsProcessing(false);
      setIsSubmitting(false);

      // Enhanced error handling
      const errObj = error as { message?: string; details?: { detail?: string } };
      const errorMsg = errObj?.details?.detail || errObj?.message || "Onboarding failed. Please check your data and try again.";
      alert(errorMsg);
    }
  };
  const handleSkip = () => {
    router.push("/dashboard");
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return "Income & Dependents";
      case 2:
        return "Core Obligations";
      case 3:
        return "Lifestyle";
      case 4:
        return "Wellbeing & Others";
      default:
        return "";
    }
  };

  const getStepIcon = () => {
    switch (currentStep) {
      case 1:
        return "payments";
      case 2:
        return "account_balance_wallet";
      case 3:
        return "shopping_cart";
      case 4:
        return "auto_awesome";
      default:
        return "help";
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary-container/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[150px]" />
      </div>

      {/* AI Processing Overlay */}
      <AIProcessingState isProcessing={isProcessing} />

      {/* Onboarding Form */}
      <div className="relative z-10 w-full max-w-4xl">
        <div className="glass-card rounded-xl p-md md:p-lg form-card shadow-2xl animate-blur-in">
          {/* Header */}
          <div className="mb-lg">
            <div className="flex items-center gap-2 mb-sm">
              <span className="material-symbols-outlined text-secondary text-[24px]">
                {getStepIcon()}
              </span>
              <h1 className="text-headline-lg font-headline-lg text-on-surface tracking-tight">
                {getStepTitle()}
              </h1>
            </div>
            <p className="text-zinc-400 text-body-md">
              {currentStep === 1 && "Tell us about your income and dependents."}
              {currentStep === 2 && "List your essential monthly expenses."}
              {currentStep === 3 && "Describe your lifestyle spending habits."}
              {currentStep === 4 && "Complete with additional expense categories."}
            </p>
          </div>

          {/* Progress Bar */}
          <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />

          {/* Step Indicator */}
          <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />

          {/* Demo Profile Loader (only on step 1) */}
          {currentStep === 1 && (
            <DemoProfileLoader onProfileLoad={handleProfileLoad} />
          )}

          {/* Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-lg">
            {/* Step 1: Income & Dependents */}
            {currentStep === 1 && (
            <fieldset className="step-section space-y-md border-t border-white/5 pt-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FinancialInput
                  id="monthly-income"
                  label="Monthly Income (₹)"
                  value={formData.monthlyIncome}
                  onChange={(val) => updateFormData("monthlyIncome", val)}
                  helperText="Include all regular sources of revenue."
                />
                <FinancialInput
                  id="dependents"
                  label="Number of Dependents"
                  value={formData.dependents}
                  onChange={(val) => updateFormData("dependents", val)}
                  icon="group"
                  helperText="People financially dependent on you."
                  prefix=""
                />
              </div>
            </fieldset>
            )}

            {/* Step 2: Core Obligations */}
            {currentStep === 2 && (
            <fieldset className="step-section space-y-md border-t border-white/5 pt-md">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FinancialInput
                  id="rent"
                  label="Rent (₹)"
                  value={formData.rent}
                  onChange={(val) => updateFormData("rent", val)}
                />
                <FinancialInput
                  id="loans"
                  label="Loan Repayments (₹)"
                  value={formData.loans}
                  onChange={(val) => updateFormData("loans", val)}
                />
                <FinancialInput
                  id="insurance"
                  label="Insurance (₹)"
                  value={formData.insurance}
                  onChange={(val) => updateFormData("insurance", val)}
                />
                <FinancialInput
                  id="utilities"
                  label="Utilities (₹)"
                  value={formData.utilities}
                  onChange={(val) => updateFormData("utilities", val)}
                />
              </div>
            </fieldset>
            )}

            {/* Step 3: Lifestyle */}
            {currentStep === 3 && (
            <fieldset className="step-section space-y-md border-t border-white/5 pt-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FinancialInput
                  id="groceries"
                  label="Groceries (₹)"
                  value={formData.groceries}
                  onChange={(val) => updateFormData("groceries", val)}
                />
                <FinancialInput
                  id="transport"
                  label="Transport (₹)"
                  value={formData.transport}
                  onChange={(val) => updateFormData("transport", val)}
                />
                <FinancialInput
                  id="eating-out"
                  label="Eating Out (₹)"
                  value={formData.eatingOut}
                  onChange={(val) => updateFormData("eatingOut", val)}
                />
                <FinancialInput
                  id="entertainment"
                  label="Entertainment (₹)"
                  value={formData.entertainment}
                  onChange={(val) => updateFormData("entertainment", val)}
                />
              </div>
            </fieldset>
            )}

            {/* Step 4: Wellbeing */}
            {currentStep === 4 && (
            <fieldset className="step-section space-y-md border-t border-white/5 pt-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FinancialInput
                  id="healthcare"
                  label="Healthcare (₹)"
                  value={formData.healthcare}
                  onChange={(val) => updateFormData("healthcare", val)}
                />
                <FinancialInput
                  id="education"
                  label="Education (₹)"
                  value={formData.education}
                  onChange={(val) => updateFormData("education", val)}
                />
                <FinancialInput
                  id="miscellaneous"
                  label="Miscellaneous (₹)"
                  value={formData.miscellaneous}
                  onChange={(val) => updateFormData("miscellaneous", val)}
                />
              </div>
            </fieldset>
            )}

            {/* Navigation Buttons */}
            <div className="pt-lg flex flex-col-reverse md:flex-row justify-between gap-md border-t border-white/5">
              <button
                type="button"
                onClick={handleSkip}
                className="text-zinc-400 hover:text-white transition-colors flex items-center justify-center gap-2 font-label-bold py-3 px-6"
              >
                <span className="material-symbols-outlined text-[20px]">skip_next</span>
                Skip for now
              </button>

              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="text-zinc-300 hover:text-white transition-colors flex items-center justify-center gap-2 font-label-bold py-3 px-6"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                  Back
                </button>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`bg-amber-500 text-black font-bold py-3 px-12 rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  isSubmitting ? "opacity-70 cursor-not-allowed" : "hover:bg-amber-400 amber-glow"
                }`}
              >
                <span id="btn-text">
                  {currentStep < totalSteps ? "Next" : "Generate Strategy"}
                </span>
                <span className="material-symbols-outlined" id="btn-icon">
                  {currentStep < totalSteps ? "arrow_forward" : "psychology"}
                </span>
              </button>
            </div>
          </form>

          {/* Info Cards */}
          <div className="mt-xl grid grid-cols-1 md:grid-cols-2 gap-md opacity-60">
            <div className="bg-white/5 rounded-lg p-md border border-white/5 flex gap-md items-start">
              <div className="w-16 h-16 rounded-lg bg-primary-container/20 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-primary-container text-[32px]">
                  trending_up
                </span>
              </div>
              <div>
                <h4 className="text-zinc-200 font-label-bold">Why this matters?</h4>
                <p className="text-label-sm text-zinc-400">
                  Micro-investing requires precise understanding of your surplus to avoid liquidity
                  risks while maximizing compound growth.
                </p>
              </div>
            </div>
            <div className="bg-white/5 rounded-lg p-md border border-white/5 flex gap-md items-start">
              <div className="w-16 h-16 rounded-lg bg-secondary/20 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-secondary text-[32px]">
                  psychology
                </span>
              </div>
              <div>
                <h4 className="text-zinc-200 font-label-bold">AI Assistant Active</h4>
                <p className="text-label-sm text-zinc-400">
                  Our engine calculates 142 risk vectors based on your inputs to optimize portfolio
                  allocation in real-time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .input-glow-wrapper {
          position: relative;
          overflow: hidden;
        }

        .input-glow-wrapper::after {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(6, 182, 212, 0.15) 0%, transparent 70%);
          opacity: 0;
          transition: opacity 0.4s ease;
          pointer-events: none;
        }

        .input-glow-wrapper:focus-within::after {
          opacity: 1;
        }

        .glow-border:focus-within {
          border-color: rgba(6, 182, 212, 0.5);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.1);
        }

        .amber-glow:hover {
          box-shadow: 0 0 20px rgba(245, 158, 11, 0.3);
        }

        .glass-card {
          background: rgba(20, 20, 20, 0.7);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .step-section {
          transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes ai-pulse {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; box-shadow: 0 0 30px rgba(245, 158, 11, 0.4); }
          100% { transform: scale(1); opacity: 0.8; }
        }

        .ai-pulse {
          animation: ai-pulse 1.5s infinite ease-in-out;
        }

        @keyframes ai-ring {
          0% { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }

        .ai-ring {
          animation: ai-ring 2s infinite ease-out;
        }

        @keyframes ai-dot {
          0%, 100% { transform: translateY(0); opacity: 0.5; }
          50% { transform: translateY(-8px); opacity: 1; }
        }

        .ai-dot {
          animation: ai-dot 1s infinite ease-in-out;
        }

        .demo-btn {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .demo-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(245, 158, 11, 0.5);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .demo-btn:active {
          transform: scale(0.96);
        }

        .animate-blur-in {
          animation: blur-in 0.6s ease-out;
        }

        @keyframes blur-in {
          0% { filter: blur(10px); opacity: 0; }
          100% { filter: blur(0); opacity: 1; }
        }

        .animate-float-drift {
          animation: float-drift 20s ease-in-out infinite;
        }

        @keyframes float-drift {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.02); }
        }
      `}</style>
    </main>
  );
}
