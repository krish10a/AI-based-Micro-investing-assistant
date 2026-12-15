"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (email: string) => Promise<boolean>;
}

export default function ForgotPasswordModal({
  isOpen,
  onClose,
  onSubmit,
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [isSuccess, setIsSuccess] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Modal entrance animation
  useEffect(() => {
    if (isOpen && modalRef.current) {
      gsap.fromTo(
        modalRef.current,
        {
          opacity: 0,
          y: 40,
          scale: 0.95,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          ease: "back.out(1.7)",
        }
      );

      // Focus email input after modal opens
      setTimeout(() => {
        emailInputRef.current?.focus();
      }, 300);
    }
  }, [isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setError(undefined);
      setIsSuccess(false);
    }
  }, [isOpen]);

  // Modal exit animation
  const handleClose = () => {
    if (modalRef.current) {
      gsap.to(modalRef.current, {
        opacity: 0,
        y: 20,
        scale: 0.95,
        duration: 0.2,
        onComplete: onClose,
      });
    } else {
      onClose();
    }
  };

  // Handle email change
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (value) {
      setError(undefined);
    }
  };

  // Validate email
  const validateEmail = (email: string): string | undefined => {
    if (!email) {
      return "Email is required";
    }
    const emailRegex = /^[\w\.-]+@[\w\.-]+\.\w+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    return undefined;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      // Shake animation for error
      if (emailInputRef.current) {
        gsap.to(emailInputRef.current.parentElement, {
          x: -10,
          duration: 0.05,
          yoyo: true,
          repeat: 5,
          onComplete: () => {
            gsap.set(emailInputRef.current!.parentElement, { x: 0 });
          },
        });
      }
      return;
    }

    setIsLoading(true);

    try {
      const success = await onSubmit(email);
      if (success) {
        setIsSuccess(true);
      } else {
        setError("Failed to send reset link. Please try again.");
      }
    } catch (error) {
      console.error("Password reset error:", error);
      setError("Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        className="relative w-full max-w-[440px] min-w-[320px] glass-surface rounded-xl p-lg shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-on-surface-variant/60 hover:text-on-surface transition-colors"
          aria-label="Close modal"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>

        {/* Header */}
        <div className="flex flex-col gap-sm items-center text-center mb-lg">
          <div className="w-12 h-12 bg-primary-container rounded-lg flex items-center justify-center mb-sm">
            <span className="material-symbols-outlined text-on-primary-container text-[28px]">
              key
            </span>
          </div>
          <h2
            id="modal-title"
            className="font-headline-lg text-on-surface tracking-tight"
          >
            Reset Password
          </h2>
          <p className="font-body-md text-on-surface-variant/80 text-center">
            {isSuccess
              ? "Check your email for reset instructions"
              : "Enter your email and we'll send you a reset link"}
          </p>
        </div>

        {/* Content */}
        {isSuccess ? (
          <div className="flex flex-col gap-md">
            <div className="bg-primary-container/10 border border-primary-container/30 rounded-lg p-4 text-center">
              <span className="material-symbols-outlined text-primary text-[48px] block mb-sm">
                check_circle
              </span>
              <p className="font-body-md text-on-surface">
                We&apos;ve sent a password reset link to{" "}
                <span className="font-label-bold text-primary">{email}</span>
              </p>
              <p className="font-label-sm text-on-surface-variant/60 mt-sm">
                Check your spam folder if you don&apos;t see it
              </p>
            </div>

            <button
              onClick={handleClose}
              className="w-full bg-primary-container h-[56px] rounded-lg font-label-bold text-on-primary-container flex items-center justify-center transition-all duration-300 transform active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[20px] mr-sm">
                check
              </span>
              Got it
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            {/* Email Field */}
            <div className="flex flex-col gap-xs">
              <label className="text-xs font-label-bold text-on-surface-variant/80 ml-1 mb-1">
                Email Address
              </label>
              <div
                className={`relative rounded-lg overflow-hidden border ${
                  error ? "border-error-container" : "border-white/5"
                } bg-surface-container-lowest`}
              >
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/40">
                  mail
                </span>
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  className="w-full bg-transparent border-none py-3 pl-12 pr-4 text-on-surface focus:ring-0 placeholder:text-on-surface-variant/30 font-body-md"
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </div>
              {error && (
                <span className="text-xs text-error mt-1 ml-4 font-label-sm">
                  {error}
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-sm pt-sm">
              <button
                type="submit"
                disabled={isLoading}
                className={`relative w-full bg-primary-container h-[56px] rounded-lg font-label-bold text-on-primary-container flex items-center justify-center gap-base transition-all duration-300 transform active:scale-[0.98] ${
                  isLoading ? "opacity-80 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? (
                  <span className="material-symbols-outlined animate-spin text-[24px]">
                    progress_activity
                  </span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">
                      send
                    </span>
                    Send Reset Link
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="w-full bg-white/5 border border-white/10 h-[56px] rounded-lg font-label-bold text-on-surface flex items-center justify-center transition-all duration-300 transform active:scale-[0.98] hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
