"use client";

import React from "react";

interface GuestLoginButtonProps {
  onClick?: () => void;
  className?: string;
  label?: string;
}

export default function GuestLoginButton({
  onClick,
  className = "",
  label = "Continue as Guest",
}: GuestLoginButtonProps) {
  const handleClick = () => {
    onClick?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full border border-secondary/20 py-3.5 rounded-lg font-label-bold text-secondary flex items-center justify-center gap-base hover:bg-secondary/5 transition-all duration-300 transform active:scale-[0.98] ${className}`}
      aria-label="Continue as guest"
    >
      <span className="material-symbols-outlined text-[20px]">person_outline</span>
      {label}
    </button>
  );
}
