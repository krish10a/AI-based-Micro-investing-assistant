"use client";

import React from "react";

interface DemoProfile {
  name: string;
  icon: string;
  profile: Partial<OnboardingFormData>;
}

interface OnboardingFormData {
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
}

interface DemoProfileLoaderProps {
  onProfileLoad: (profile: Partial<OnboardingFormData>) => void;
}

const demoProfiles: DemoProfile[] = [
  {
    name: "Student",
    icon: "school",
    profile: {
      monthlyIncome: 15000,
      dependents: 0,
      rent: 4500,
      loans: 0,
      insurance: 500,
      utilities: 1000,
      groceries: 2500,
      transport: 800,
      eatingOut: 800,
      entertainment: 400,
      healthcare: 300,
      education: 500,
      miscellaneous: 200,
    },
  },
  {
    name: "Working Professional",
    icon: "work",
    profile: {
      monthlyIncome: 50000,
      dependents: 1,
      rent: 12000,
      loans: 3000,
      insurance: 1500,
      utilities: 2000,
      groceries: 6000,
      transport: 2500,
      eatingOut: 2500,
      entertainment: 1500,
      healthcare: 1000,
      education: 1000,
      miscellaneous: 2000,
    },
  },
  {
    name: "Good Earner",
    icon: "trending_up",
    profile: {
      monthlyIncome: 150000,
      dependents: 2,
      rent: 30000,
      loans: 12000,
      insurance: 5000,
      utilities: 4000,
      groceries: 12000,
      transport: 6000,
      eatingOut: 6000,
      entertainment: 4000,
      healthcare: 3000,
      education: 8000,
      miscellaneous: 5000,
    },
  },
];

export default function DemoProfileLoader({ onProfileLoad }: DemoProfileLoaderProps) {
  const handleProfileLoad = (profile: DemoProfile) => {
    onProfileLoad(profile.profile);
  };

  return (
    <div className="mb-lg">
      <p className="font-bold text-zinc-400 mb-sm uppercase tracking-wider text-xs">
        Load a Demo Profile
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-sm">
        {demoProfiles.map((profile) => (
          <button
            key={profile.name}
            onClick={() => handleProfileLoad(profile)}
            className="demo-btn flex items-center justify-center gap-2 py-3 px-6 bg-white/5 border border-white/10 rounded-lg group hover:bg-white/10 transition-all duration-200 active:scale-95"
            type="button"
          >
            <span className="material-symbols-outlined text-zinc-500 group-hover:text-amber-500 transition-colors duration-200 text-[20px]">
              {profile.icon}
            </span>
            <span className="font-label-bold text-zinc-300">{profile.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
