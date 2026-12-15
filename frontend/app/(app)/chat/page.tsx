"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import ChatMessage, { ChatMessage as ChatMessageType } from "@/components/chat/ChatMessage";
import TypingIndicator from "@/components/chat/TypingIndicator";
import QuickActionChips from "@/components/chat/QuickActionChips";
import ChatInput from "@/components/chat/ChatInput";
import PortfolioHealthWidget from "@/components/chat/PortfolioHealthWidget";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { chatApi } from "@/lib/api/chat";
import { useFinancialState } from "@/components/FinancialStateProvider";

gsap.registerPlugin(useGSAP);

const ChatPage: React.FC = () => {
  const { financialState } = useFinancialState();
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: "welcome",
      type: "ai",
      content:
        "Hello! I'm Aura AI, your investment strategist. I have access to your complete financial profile and analysis. How can I help you today?",
      aiRole: "Aura AI • Investment Strategist",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Use financial state as user profile for chat
  useEffect(() => {
    // We could update something here if needed when financial state changes
    // For now, we'll just use the financialState directly in handleSendMessage
  }, [financialState]);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Animation on mount
  useGSAP(
    () => {
      const tl = gsap.timeline();

      tl.fromTo(
        ".chat-header",
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
      tl.fromTo(
        ".chat-messages",
        { opacity: 0 },
        { opacity: 1, duration: 0.5 },
        "-=0.3"
      );
      tl.fromTo(
        ".chat-input-area",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
        "-=0.3"
      );
    },
    { scope: containerRef }
  );

  const handleSendMessage = async (message: string) => {
    const userMessage: ChatMessageType = {
      id: Date.now().toString(),
      type: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const financialStateAsRecord: Record<string, unknown> = { ...financialState };
      const response = await chatApi.sendMessageSimple(message, financialStateAsRecord);

      const aiMessage: ChatMessageType = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: response.content || "I received your message. How can I assist you with your investments today?",
        aiRole: "Aura AI • Analysis Mode",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: unknown) {
      console.error("Error sending message:", error);

      const errorMessage: ChatMessageType = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: "I'm having trouble connecting to my knowledge base right now. Please check your connection and try again.",
        aiRole: "Aura AI",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    const monthlyCapacity = Math.max(
      1000,
      Math.round(financialState?.portfolio?.total_monthly_investment || financialState?.monthly_savings || 2000)
    );
    const actionMessages: Record<string, string> = {
      "calculate-sip": `Can you help me calculate SIP returns for investing ₹${monthlyCapacity.toLocaleString("en-IN")} monthly for 10 years?`,
      "check-health": "What is my current portfolio health score and how can I improve it?",
      "growth-forecast": "What is my growth forecast for the next 5 years based on my current strategy?",
      "topup-savings": "How much should I allocate this month to build or maintain my emergency fund?",
    };

    if (actionMessages[action]) {
      handleSendMessage(actionMessages[action]);
    }
  };

  const userInitial = financialState?.first_name?.trim()?.charAt(0)?.toUpperCase() || "Y";

  return (
    <div ref={containerRef} className="relative flex h-screen pt-16 pb-16 md:pb-0 bg-[#0D0D0D] overflow-hidden">
      {/* Subtle Radial Light Source */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[800px] h-[400px] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden lg:mr-80 min-w-0">
        {/* Chat Header */}
        <div className="chat-header px-4 sm:px-6 py-4 border-b border-white/5 backdrop-blur-md bg-zinc-950/30 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-white">smart_toy</span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-none">Aura AI</h2>
              <span className="text-[10px] text-emerald-500 font-medium">Online • Investment Intelligence</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/settings" className="p-2 hover:bg-white/5 rounded-lg transition-colors text-zinc-400" title="Settings">
              <span className="material-symbols-outlined text-sm">settings</span>
            </Link>
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="chat-messages flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-6 py-6 md:px-10 space-y-6 relative">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              delay={0}
              userInitial={userInitial}
            />
          ))}

          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions and Input */}
        <div className="chat-input-area relative z-10">
          <QuickActionChips onAction={handleQuickAction} />
          <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
        </div>
      </main>

      {/* Sidebar Widget - Portfolio Health */}
      <aside className="hidden lg:block fixed right-0 top-16 h-[calc(100%-4rem)] w-80 bg-zinc-950/50 backdrop-blur-[20px] border-l border-white/10 p-6 z-40 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col gap-6">
          <div>
            <h3 className="text-lg font-headline-md text-amber-500 mb-1">
              AI Assistant
            </h3>
            <p className="text-xs text-zinc-500 font-label-sm">
              Precision Portfolio Growth
            </p>
          </div>

          <PortfolioHealthWidget
            healthScore={financialState?.financial_health_score || 0}
            portfolioValue={
              (financialState?.portfolio?.total_monthly_investment || 0) * 12
            }
            showDetails={true}
          />

          <div className="glass-card p-6 rounded-2xl">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-4">
              Quick Stats
            </p>
            <div className="space-y-4">
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-zinc-400 font-medium">Risk Level</span>
                <span className="text-xs font-black text-cyan-500 uppercase tracking-wider">
                  {financialState?.risk_tolerance || "Not Set"}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-zinc-400 font-medium">Segment</span>
                <span className="text-xs font-black text-amber-500 uppercase tracking-wider truncate max-w-[140px]" title={financialState?.user_segment || "Pending"}>
                  {financialState?.has_real_data ? financialState.user_segment : "Profile Pending"}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-zinc-400 font-medium">Plan</span>
                <span className="text-xs font-black text-white uppercase tracking-wider truncate max-w-[140px]" title={financialState?.recommended_plan || "Complete Onboarding"}>
                  {financialState?.has_real_data && financialState?.recommended_plan
                    ? financialState.recommended_plan.split(" ").slice(0, 3).join(" ")
                    : "Pending"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-auto">
            <div className="glass-card p-6 rounded-2xl border-amber-500/20">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-amber-500 text-base font-bold">
                  lightbulb
                </span>
                <p className="text-xs font-black text-amber-500 uppercase tracking-widest">
                  Pro Tip
                </p>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Consistent monthly investments with compound growth can significantly boost your long-term wealth.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default ChatPage;
