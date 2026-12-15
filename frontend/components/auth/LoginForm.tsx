"use client";

import React, { useState } from "react";
import { ArrowRight, User, Mail, Lock, Eye, EyeOff, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { authApi } from "@/lib/api/auth";
import { clearAuthStorage } from "@/hooks/useAuth";

interface LoginData {
  email: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  is_onboarded?: boolean;
}

interface LoginFormProps {
  onSuccess: (data: LoginData) => void;
  onNavigateToRegister: () => void;
  onGuestLogin: () => void;
  onForgotPassword?: () => void;
}

export default function LoginForm({
  onSuccess,
  onGuestLogin,
  onForgotPassword,
}: LoginFormProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = isRegisterMode
        ? await authApi.register({
            email,
            password,
            first_name: firstName.trim() || email.split("@")[0],
            last_name: lastName.trim(),
          })
        : await authApi.login({ email, password });

      // Store auth token
      clearAuthStorage();
      localStorage.setItem("auth_token", response.access_token);
      localStorage.setItem("user", JSON.stringify(response.user));
      localStorage.setItem("user_id", response.user.id);
      localStorage.setItem("user_email", response.user.email);
      if (response.user.first_name) {
        localStorage.setItem("user_first_name", response.user.first_name);
      }
      if (response.user.last_name) {
        localStorage.setItem("user_last_name", response.user.last_name);
      }
      if (response.user.is_onboarded) {
        localStorage.setItem("onboarding_completed", "true");
      }

      if (rememberMe) {
        localStorage.setItem("remember_email", email);
      }

      // Show success animation
      setSuccess(true);

      // Call success callback after short delay
      setTimeout(() => {
        onSuccess({
          email: response.user.email,
          user_id: response.user.id,
          first_name: response.user.first_name,
          last_name: response.user.last_name,
          is_onboarded: response.user.is_onboarded,
        });
      }, 800);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full min-w-[320px]"
    >
      <div className="glass-surface relative w-full min-w-[320px] p-8 md:p-12 rounded-3xl shadow-2xl border border-white/10 bg-zinc-900/40 backdrop-blur-xl overflow-hidden">
        {/* Animated Glows - Further reduced intensity */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-amber-500/1 rounded-full blur-[100px] animate-pulse pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-orange-500/1 rounded-full blur-[100px] animate-pulse [animation-delay:2s] pointer-events-none" />

        {/* Header Section */}
        <div className="relative z-10 mb-12 text-center isolation: isolate">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/8 border border-amber-500/15 mb-10 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.2em]">Secure Access</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tighter">Welcome Back</h1>
          <p className="text-zinc-400 font-medium">Continue your wealth creation journey.</p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold text-center flex items-center justify-center gap-2"
            >
              <AlertCircle className="w-4 h-4" />
              {error}
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Login successful! Redirecting...
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10 isolation: isolate">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-1">
              Email Address
            </label>
            <div className="relative group">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600 group-focus-within:text-amber-500 transition-colors" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-5 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium"
                required
                disabled={isLoading || success}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">
                Password
              </label>
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-[10px] font-black text-amber-500 hover:text-amber-400 uppercase tracking-widest transition-colors"
              >
                Forgot?
              </button>
            </div>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600 group-focus-within:text-amber-500 transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-14 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium"
                required
                disabled={isLoading || success}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-white transition-colors p-1"
                disabled={isLoading || success}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-1">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-white/5 text-amber-500 focus:ring-amber-500 focus:ring-offset-0"
              disabled={isLoading || success}
            />
            <label htmlFor="remember" className="text-xs text-zinc-400 font-medium">
              Remember me
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || success}
            className="w-full relative flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-widest text-sm transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 group whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin flex-shrink-0" />
                <span>Signing in...</span>
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <span>Success!</span>
              </>
            ) : (
              <>
                <span>Continue to wealth</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform flex-shrink-0" />
              </>
            )}
          </button>

          <div className="relative py-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="px-4 bg-[#0a0a0a] text-zinc-600 font-black uppercase tracking-[0.3em] whitespace-nowrap">
                Or secure entry via
              </span>
            </div>
          </div>

            {isRegisterMode && (
              <div className="grid grid-cols-2 gap-3 mb-2">
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 text-sm"
                  disabled={isLoading || success}
                />
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 text-sm"
                  disabled={isLoading || success}
                />
              </div>
            )}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <JoinNowButton
              isRegisterMode={isRegisterMode}
              onClick={() => {
                setIsRegisterMode((prev) => !prev);
                setError(null);
              }}
              disabled={isLoading || success}
            />
            <GuestLoginButton onClick={onGuestLogin} disabled={isLoading || success} />
          </div>
        </form>

        <footer className="mt-12 text-center relative z-10 pt-10 border-t border-white/5 isolate">
          <p className="text-zinc-400 text-sm font-medium">
            <span>{isRegisterMode ? "Already have an account? " : "New to Micro Invest? "}</span>
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode((prev) => !prev);
                setError(null);
              }}
              disabled={isLoading || success}
              className="text-white font-black hover:text-amber-500 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {isRegisterMode ? "Sign in" : "Join now"}
            </button>
          </p>
        </footer>
      </div>
    </motion.div>
  );
}

function JoinNowButton({
  isRegisterMode,
  onClick,
  disabled,
}: {
  isRegisterMode: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-3 px-5 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest transition-all active:scale-[0.95] group disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
    >
      <Sparkles className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform flex-shrink-0" />
      <span>{isRegisterMode ? "Sign in" : "Join now"}</span>
    </button>
  );
}

function GuestLoginButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-3 px-5 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest transition-all active:scale-[0.95] group disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
    >
      <User className="w-5 h-5 text-zinc-500 group-hover:text-amber-500 transition-colors flex-shrink-0" />
      <span>Guest</span>
    </button>
  );
}
