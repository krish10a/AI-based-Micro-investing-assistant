"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import gsap from "gsap";
import { useEffect, useRef } from "react";

interface ChatMessage {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp?: Date;
  aiRole?: string;
}

interface ChatMessageProps {
  message: ChatMessage;
  delay?: number;
  userInitial?: string;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, delay = 0, userInitial = "Y" }) => {
  const messageRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay });

      tl.fromTo(
        containerRef.current,
        { opacity: 0, x: message.type === "user" ? 50 : -50 },
        { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }
      ).fromTo(
        messageRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.7)" },
        "<"
      );
    }, containerRef);

    return () => ctx.revert();
  }, [message.type, delay]);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col gap-3 max-w-3xl ${
        message.type === "user" ? "ml-auto items-end" : "items-start"
      }`}
    >
      <div className="flex items-center gap-3">
        {message.type === "ai" && (
          <>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <span
                className="material-symbols-outlined text-amber-500 text-lg"
                style={{ fontVariationSettings: "FILL 1" }}
              >
                smart_toy
              </span>
            </div>
            <span className="text-xs font-bold text-amber-500/70 tracking-widest uppercase">
              {message.aiRole || "Aura AI • Investment Strategist"}
            </span>
          </>
        )}
        {message.type === "user" && (
          <>
            <span className="text-xs font-bold text-zinc-500 tracking-widest uppercase">
              You
            </span>
            <div className="w-8 h-8 rounded-full border border-white/10 overflow-hidden">
              <div className="h-full w-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-sm font-bold">
                {userInitial}
              </div>
            </div>
          </>
        )}
      </div>

      <div
        ref={messageRef}
        className={`p-4 rounded-2xl shadow-lg ${
          message.type === "ai"
            ? "ai-message-gradient rounded-tl-none border-l-4 border-amber-500"
            : "user-message-glass rounded-tr-none"
        }`}
      >
        <div className="text-on-background font-body-md prose prose-invert prose-sm max-w-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>

      {message.timestamp && (
        <span className="text-xs text-zinc-600 font-label-sm">
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      )}
    </div>
  );
};

export default ChatMessage;
export type { ChatMessage };
