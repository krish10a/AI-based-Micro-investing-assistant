"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/useAuth";
import { useFinancialState } from "@/components/FinancialStateProvider";
import { Settings, Bell, Lock, ShieldCheck, Globe, Moon, Sun, User, CreditCard, Key, X, Mail, Check, Save, Edit, LogOut, Palette } from "lucide-react";
import { motion } from "framer-motion";
import { Providers } from "@/components/providers";

function SettingsPageContent() {
  const router = useRouter();
  const logout = useLogout();
  const [loading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const defaultSettings = {
    notifications: {
      email: true,
      push: true,
      sms: false,
      marketing: false,
    },
    security: {
      twoFactorAuth: false,
      biometricLogin: false,
      loginAlerts: true,
    },
    privacy: {
      dataSharing: false,
      analytics: true,
      personalizedAds: false,
    },
    appearance: {
      theme: "dark",
      language: "en",
    },
  };

  const [settings, setSettings] = useState<typeof defaultSettings>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("user_settings");
        if (saved) return { ...defaultSettings, ...JSON.parse(saved) };
      } catch {
        // ignore parse errors
      }
    }
    return defaultSettings;
  });

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = settings.appearance.theme;
      document.documentElement.lang = settings.appearance.language;
    }
  }, [settings.appearance.theme, settings.appearance.language]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      localStorage.setItem("user_settings", JSON.stringify(settings));
      setSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving settings:", err);
      setError("Failed to save settings. Please try again.");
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

  const toggleSetting = (category: string, key: string) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof settings],
        [key]: !((prev[category as keyof typeof settings] as Record<string, boolean>)[key]),
      },
    }));
  };

  if (loading) {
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
            Settings
          </h1>
          <p className="text-zinc-500 text-lg">
            Manage your account settings and preferences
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
            <span className="text-emerald-400 font-medium">Settings saved successfully!</span>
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

        {/* Settings Form */}
        <form onSubmit={handleSave} className="space-y-8">
          {/* Notifications */}
          <div className="glass-card rounded-2xl p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                <Bell className="w-5 h-5 text-amber-500" />
                Notifications
              </h2>
              <span className="text-xs text-zinc-500 font-black uppercase tracking-widest">
                Manage how you receive updates
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Email Notifications</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("notifications", "email")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.email ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.notifications.email && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Push Notifications</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("notifications", "push")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.push ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.notifications.push && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">SMS Notifications</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("notifications", "sms")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.sms ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.notifications.sms && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Marketing Emails</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("notifications", "marketing")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.marketing ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.notifications.marketing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="glass-card rounded-2xl p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                <Lock className="w-5 h-5 text-amber-500" />
                Security
              </h2>
              <span className="text-xs text-zinc-500 font-black uppercase tracking-widest">
                Protect your account with enhanced security features
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Two-Factor Authentication</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("security", "twoFactorAuth")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.security.twoFactorAuth ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.security.twoFactorAuth && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Biometric Login</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("security", "biometricLogin")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.security.biometricLogin ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.security.biometricLogin && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Login Alerts</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("security", "loginAlerts")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.security.loginAlerts ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.security.loginAlerts && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Privacy */}
          <div className="glass-card rounded-2xl p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                <Globe className="w-5 h-5 text-amber-500" />
                Privacy
              </h2>
              <span className="text-xs text-zinc-500 font-black uppercase tracking-widest">
                Control how your data is used
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Data Sharing</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("privacy", "dataSharing")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.privacy.dataSharing ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.privacy.dataSharing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Analytics</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("privacy", "analytics")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.privacy.analytics ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.privacy.analytics && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Personalized Ads</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting("privacy", "personalizedAds")}
                  disabled={!isEditing}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.privacy.personalizedAds ? "bg-amber-500" : "bg-zinc-700"
                  } ${!isEditing ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {settings.privacy.personalizedAds && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="glass-card rounded-2xl p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                <Settings className="w-5 h-5 text-amber-500" />
                Appearance
              </h2>
              <span className="text-xs text-zinc-500 font-black uppercase tracking-widest">
                Customize your experience
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <Palette className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Theme</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings((prev) => ({
                    ...prev,
                    appearance: {
                      ...prev.appearance,
                      theme: prev.appearance.theme === "dark" ? "light" : "dark",
                    },
                  }))}
                  disabled={!isEditing}
                  className="relative w-12 h-6 rounded-full transition-colors bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50"
                >
                  {settings.appearance.theme === "dark" ? "🌙" : "☀️"}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 last:border-0">
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-zinc-400" />
                  <span className="text-white font-medium">Language</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings((prev) => ({
                    ...prev,
                    appearance: {
                      ...prev.appearance,
                      language: prev.appearance.language === "en" ? "hi" : "en",
                    },
                  }))}
                  disabled={!isEditing}
                  className="relative w-12 h-6 rounded-full transition-colors bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 text-xs font-bold text-white"
                >
                  {settings.appearance.language === "en" ? "EN" : "HI"}
                </button>
              </div>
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
                    try {
                      const saved = localStorage.getItem("user_settings");
                      setSettings(saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings);
                    } catch {
                      setSettings(defaultSettings);
                    }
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
                  Edit Settings
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logout.isPending}
                  className="flex items-center justify-center gap-2 px-8 py-3 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-black uppercase tracking-widest transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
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
        </form>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return <SettingsPageContent />;
}
