"use client";

import React, { useRef } from "react";
import { gsap } from "gsap";

interface FinancialInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  icon?: string;
  helperText?: string;
  prefix?: string;
}

export default function FinancialInput({
  id,
  label,
  value,
  onChange,
  placeholder = "0.00",
  icon,
  helperText,
  prefix = "₹",
}: FinancialInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    if (inputRef.current) {
      gsap.to(inputRef.current.parentElement, {
        borderColor: "rgba(6, 182, 212, 0.5)",
        boxShadow: "0 0 15px rgba(6, 182, 212, 0.1)",
        duration: 0.2,
      });
    }
  };

  const handleBlur = () => {
    if (inputRef.current) {
      gsap.to(inputRef.current.parentElement, {
        borderColor: "rgba(255, 255, 255, 0.1)",
        boxShadow: "none",
        duration: 0.2,
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0;
    onChange(val);
  };

  return (
    <div className="space-y-xs">
      <label htmlFor={id} className="text-label-bold text-zinc-300 block">
        {label}
      </label>
      <div className="input-glow-wrapper">
        <div
          className="relative glow-border border border-white/10 rounded-lg bg-zinc-950/50 overflow-hidden transition-all"
        >
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
            {icon ? (
              <span className="material-symbols-outlined text-sm">{icon}</span>
            ) : (
              prefix
            )}
          </span>
          <input
            ref={inputRef}
            id={id}
            type="number"
            value={value || ""}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="w-full bg-transparent border-none text-on-surface py-3 pl-10 pr-4 focus:ring-0 text-body-md placeholder:text-zinc-600"
            placeholder={placeholder}
            min="0"
            step="0.01"
          />
        </div>
      </div>
      {helperText && <p className="text-label-sm text-zinc-500">{helperText}</p>}
    </div>
  );
}
