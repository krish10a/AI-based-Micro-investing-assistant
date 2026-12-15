"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import LoginForm from "@/components/auth/LoginForm";
import ForgotPasswordModal from "@/components/auth/ForgotPasswordModal";
import ParticleBackground from "@/components/landing/ParticleBackground";
import { authApi } from "@/lib/api/auth";
import { clearAuthStorage } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [bgGradient, setBgGradient] = useState('rgba(10, 10, 10, 1)');
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let rafId: number;
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };

    const updateGradient = () => {
      const { x, y } = mouseRef.current;
      setBgGradient(
        `radial-gradient(circle at ${50 + x * 20}% ${50 + y * 10}%, rgba(245, 158, 11, 0.03) 0%, rgba(10, 10, 10, 1) 80%)`
      );
      rafId = requestAnimationFrame(updateGradient);
    };

    window.addEventListener('mousemove', handleMouseMove);
    rafId = requestAnimationFrame(updateGradient);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Check if already logged in and has completed onboarding
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    const hasCompletedOnboarding = localStorage.getItem("onboarding_completed");

    // Only auto-redirect if user has completed onboarding in a previous session
    if (token && hasCompletedOnboarding === "true") {
      const userId = localStorage.getItem("user_id");
      if (userId && !userId.startsWith("guest_")) {
        router.push("/dashboard");
      }
    }
  }, [router]);

  const handleLoginSuccess = (data: { email: string; user_id?: string; first_name?: string; last_name?: string; is_onboarded?: boolean }) => {
    localStorage.setItem("user_id", data.user_id || data.email || "demo_user");
    localStorage.setItem("user_email", data.email);

    // Store user name for greeting
    if (data.first_name) {
      localStorage.setItem("user_first_name", data.first_name);
    }
    if (data.last_name) {
      localStorage.setItem("user_last_name", data.last_name);
    }

    // Check if user has completed onboarding
    const hasCompletedOnboarding = localStorage.getItem("onboarding_completed");

    // Navigate to appropriate page
    if (hasCompletedOnboarding === "true" || data.is_onboarded) {
      router.push("/dashboard");
    } else {
      router.push("/onboarding");
    }
  };

  const handleGuestLogin = async () => {
    try {
      // Call guest login API to get a proper token
      const response = await authApi.guestLogin();

      // Store auth tokens
      clearAuthStorage();
      localStorage.setItem("guest_session", "true");
      localStorage.setItem("auth_token", response.access_token);
      localStorage.setItem("user", JSON.stringify(response.user));
      localStorage.setItem("user_id", response.user?.id || response.user_id || `guest_${Date.now()}`);
      localStorage.setItem("user_email", response.user?.email || "guest@guest.local");

      // Navigate to onboarding
      router.push("/onboarding");
    } catch (error) {
      console.error("Guest login failed:", error);
    }
  };

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-between p-6 bg-[#0a0a0a] relative overflow-hidden"
      style={{ background: bgGradient }}
    >
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
        <ParticleBackground />
        <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-amber-500/2 rounded-full blur-[100px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] bg-orange-500/1 rounded-full blur-[100px] animate-pulse [animation-delay:2s] pointer-events-none" />
      </div>

      {/* Brand Watermark - Top section */}
      <div className="relative z-20 pt-16 pb-8 flex flex-col items-center gap-3 opacity-60">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-2xl">
          <span className="text-white font-black text-2xl">M</span>
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.6em] text-white">Micro Invest</span>
      </div>

      {/* Login Form Container - Centered */}
      <div className="relative z-10 w-full max-w-md min-w-[320px] flex-1 flex items-center justify-center">
        <LoginForm
          onSuccess={handleLoginSuccess}
          onNavigateToRegister={() => router.push("/onboarding")}
          onGuestLogin={handleGuestLogin}
          onForgotPassword={() => setShowForgotPassword(true)}
        />
      </div>

      {/* Support Footer - Bottom section */}
      <div className="relative z-20 pb-8 pt-8 text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-8">
        <Link href="/#features" className="hover:text-zinc-400 transition-colors">Support</Link>
        <Link href="/#how-it-works" className="hover:text-zinc-400 transition-colors">Terms</Link>
        <Link href="/#security" className="hover:text-zinc-400 transition-colors">Privacy</Link>
      </div>

      {/* Forgot Password Modal (Demo Placeholder) */}
      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onSubmit={async () => true}
      />
    </main>
  );
}
