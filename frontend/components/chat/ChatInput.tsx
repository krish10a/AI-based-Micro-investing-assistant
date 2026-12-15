"use client";

import React from "react";
import gsap from "gsap";
import { useRef, useEffect } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading = false }) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const focusContainerRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = inputRef.current;
    if (input && input.value.trim() && !isLoading) {
      const message = input.value.trim();
      input.value = "";
      onSend(message);
    }
  };

  const handleFocus = () => {
    gsap.to(focusContainerRef.current, {
      borderColor: "rgba(245, 158, 11, 0.5)",
      boxShadow: "0 0 20px rgba(245, 158, 11, 0.2)",
      duration: 0.3,
    });
  };

  const handleBlur = () => {
    gsap.to(focusContainerRef.current, {
      borderColor: "rgba(255, 255, 255, 0.1)",
      boxShadow: "none",
      duration: 0.3,
    });
  };

  return (
    <div ref={containerRef} className="w-full max-w-4xl mx-auto px-4 sm:px-6 pb-6 sm:pb-8">
      <div
        ref={focusContainerRef}
        className="relative glass-card rounded-2xl border border-white/10 p-2 shadow-2xl transition-all duration-300"
      >
        <form onSubmit={handleSubmit}>
          <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5">
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask Aura about your wealth strategy..."
              className="flex-1 bg-transparent border-none text-on-background focus:ring-0 focus:outline-none placeholder:text-zinc-600 font-body-md py-3 sm:py-4"
              disabled={isLoading}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-600 disabled:cursor-not-allowed text-on-primary p-3 rounded-xl shadow-lg glow-amber transition-all duration-300 interactive-press"
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "FILL 1" }}
                >
                  send
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <p className="text-center mt-4 text-[10px] text-zinc-600 font-label-sm uppercase tracking-tighter">
        AI models can make mistakes. Verify critical financial decisions with a
        certified advisor.
      </p>
    </div>
  );
};

export default ChatInput;
