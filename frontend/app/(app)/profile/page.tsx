"use client";

import React, { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { userApi, UserProfile, UserProfileUpdate } from "@/lib/api/user";
import { useLogout } from "@/hooks/useAuth";
import { useFinancialState } from "@/components/FinancialStateProvider";
import { User, Mail, Phone, MapPin, Calendar, ShieldCheck, Edit, Save, X, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { Providers } from "@/components/providers";

function ProfilePageContent() {
  const router = useRouter();
  const logout = useLogout();
  const queryClient = useQueryClient();
  const { financialState, loading: fsLoading, error: fsError, refreshFinancialState } = useFinancialState();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const isLoading = fsLoading && !financialState;
  const userEmail = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem("user_email") || "",
    () => ""
  );

  const [draftEdits, setDraftEdits] = useState<UserProfileUpdate | null>(null);
  const baseFormData: UserProfileUpdate = {
    first_name: financialState?.first_name || "",
    last_name: financialState?.last_name || "",
    phone: financialState?.phone || "",
    date_of_birth: financialState?.date_of_birth || "",
    address: financialState?.address || "",
    risk_tolerance: financialState?.risk_tolerance || "",
  };
  const formData = draftEdits ?? baseFormData;
  const setFormData = (updater: React.SetStateAction<UserProfileUpdate>) => {
    setDraftEdits((prev) =>
      typeof updater === "function" ? updater(prev ?? baseFormData) : updater
    );
  };

  const [isEditing, setIsEditing] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await userApi.updateProfile(formData);
      await refreshFinancialState();
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      setDraftEdits(null);
      setSuccess(true);
      setIsEditing(false);

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      console.error("Error saving profile:", err);
      const errObj = err as { status?: number; details?: { detail?: string } };
      // Handle 404 - user not found in profile database
      if (errObj?.status === 404 || errObj?.details?.detail === "User not found") {
        setError("Profile not found. Please complete onboarding first.");
      } else {
        setError("Failed to save profile. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        router.push("/login");
      },
    });
  };

  const handleDeleteAccount = async () => {
    if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      try {
        const userId = localStorage.getItem("user_id");
        if (!userId) {
          setError("User ID not found. Please log in again.");
          return;
        }
        await userApi.deleteAccount(userId);
        logout.mutate(undefined, {
          onSuccess: () => {
            router.push("/login");
          },
        });
      } catch (err: unknown) {
        console.error("Error deleting account:", err);
        const errObj = err as { status?: number; details?: { detail?: string } };
        // Handle 404 - user not found in profile database
        if (errObj?.status === 404 || errObj?.details?.detail === "User not found") {
          setError("Account not found. Please contact support.");
        } else {
          setError("Failed to delete account. Please try again.");
        }
      }
    }
  };

  if (isLoading && !financialState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D]">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 px-8 pb-12 bg-[#0D0D0D]">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-white mb-2 bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            Profile Settings
          </h1>
          <p className="text-zinc-500 text-lg">
            Manage your personal information and preferences
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-emerald-500/10 border border border-emerald-500/20 rounded-xl flex items-center gap-3"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <span className="text-emerald-400 font-medium">Profile updated successfully!</span>
          </motion.div>
        )}

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3"
          >
            <X className="w-5 h-5 text-red-500" />
            <span className="text-red-400 font-medium">{error}</span>
          </motion.div>
        )}

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-8">
          {/* Personal Information */}
          <div className="glass-card rounded-2xl p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                <User className="w-5 h-5 text-amber-500" />
                Personal Information
              </h2>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors text-zinc-400"
                >
                  <Edit className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.first_name || ""}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  disabled={!isEditing}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50"
                  placeholder="John"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.last_name || ""}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  disabled={!isEditing}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50"
                  placeholder="Doe"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={userEmail}
                  disabled
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-zinc-500 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50"
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={!isEditing}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.date_of_birth || ""}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  disabled={!isEditing}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Risk Tolerance
                </label>
                <select
                  value={formData.risk_tolerance || ""}
                  onChange={(e) => setFormData({ ...formData, risk_tolerance: e.target.value })}
                  disabled={!isEditing}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50"
                >
                  <option value="">Select risk tolerance</option>
                  <option value="low">Low</option>
                  <option value="moderate">Moderate</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="glass-card rounded-2xl p-8 border border-white/10">
            <h2 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-amber-500" />
              Address Information
            </h2>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                Full Address
              </label>
              <textarea
                value={formData.address || ""}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                disabled={!isEditing}
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium disabled:opacity-50 resize-none"
                placeholder="123 Main Street, Mumbai, Maharashtra 400001, India"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            {isEditing ? (
              <>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 px-8 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-xl uppercase tracking-widest transition-all disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-black/30 border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Save Changes
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftEdits(null);
                    setIsEditing(false);
                  }}
                  disabled={saving}
                  className="px-8 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black rounded-xl uppercase tracking-widest transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex flex-1 items-center justify-center gap-2 px-8 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black rounded-xl uppercase tracking-widest transition-all"
                >
                  <Edit className="w-5 h-5" />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logout.isPending}
                  className="flex items-center justify-center gap-2 px-8 py-3 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-black uppercase tracking-widest rounded-xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {logout.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                      Logging out...
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      Logout
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          {/* Danger Zone */}
          <div className="mt-8 pt-8 border-t border-white/10">
            <h3 className="text-lg font-black text-red-500 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              Danger Zone
            </h3>
            <p className="text-zinc-500 text-sm mb-4">
              These actions are irreversible. Please proceed with caution.
            </p>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="px-6 py-3 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-black uppercase tracking-widest rounded-xl transition-all"
            >
              Delete Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return <ProfilePageContent />;
}
