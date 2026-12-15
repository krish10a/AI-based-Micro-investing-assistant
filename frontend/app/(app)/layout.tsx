"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuthStorage, useLogout, useCurrentUser } from "@/hooks/useAuth";
import { User, LogOut, Settings as SettingsIcon } from "lucide-react";
import { Providers } from "@/components/providers";
import { FinancialStateProvider, useFinancialState } from "@/components/FinancialStateProvider";

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();
  const { data: currentUser, isLoading: isLoadingUser } = useCurrentUser();
  const { financialState } = useFinancialState();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const isMounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const isLoggedIn = isMounted && !loggedOut && !!localStorage.getItem("auth_token");

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { name: "Goals", href: "/goals", icon: "track_changes" },
    { name: "Analysis", href: "/analysis", icon: "analytics" },
    { name: "AI Assistant", href: "/chat", icon: "psychology" },
  ];

  const handleLogout = () => {
    clearAuthStorage();
    setLoggedOut(true);
    setIsProfileOpen(false);
    router.replace("/login");

    logout.mutate(undefined, {
      onSettled: () => {},
    });
  };

  const userInitials = currentUser
    ? `${currentUser.first_name?.[0] || ""}${currentUser.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  const userDisplayName = currentUser
    ? `${currentUser.first_name || ""} ${currentUser.last_name || ""}`.trim() || currentUser.email
    : "User";

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      {/* Shared Header */}
      <header className="fixed top-0 w-full z-50 bg-black/40 backdrop-blur-xl border-b border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
        <div className="flex justify-between items-center px-6 py-3 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xl font-bold tracking-tight flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-black font-black">
                M
              </span>
              <span className="hidden sm:inline bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Micro-Invest
              </span>
            </Link>
            <nav className="hidden md:flex gap-8 ml-10">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-sm font-medium transition-all duration-300 interactive-press ${
                      isActive
                        ? "text-amber-500 font-bold border-b-2 border-amber-500"
                        : "text-slate-400 hover:text-amber-400"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsAlertsOpen((prev) => !prev);
                  setIsProfileOpen(false);
                }}
                className="relative p-2 text-slate-400 hover:text-amber-400 transition-all duration-300 cursor-pointer interactive-press"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined">notifications</span>
                {financialState?.alerts?.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
                )}
              </button>
              {isAlertsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-zinc-900/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Alerts</span>
                    <span className="text-xs text-amber-400 font-bold">{financialState?.alerts?.length || 0}</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                    {financialState?.alerts?.length ? (
                      financialState.alerts.map((a, idx) => (
                        <div key={idx} className="px-4 py-3 text-xs text-zinc-300">
                          {a.message}
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-4 text-xs text-zinc-500 text-center">No active alerts</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="h-8 w-8 rounded-full overflow-hidden border border-amber-500/30 cursor-pointer interactive-press flex items-center justify-center bg-slate-800"
                >
                  {isLoadingUser ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="text-white text-xs font-bold">{userInitials}</span>
                  )}
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-zinc-900/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-sm font-medium text-white">{userDisplayName}</p>
                      <p className="text-xs text-zinc-500 truncate">{currentUser?.email}</p>
                    </div>
                    <div className="py-2">
                      <Link
                        href="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        <SettingsIcon className="w-4 h-4" />
                        Settings
                      </Link>
                    </div>
                    <div className="border-t border-white/10 py-2">
                      <button
                        onClick={handleLogout}
                        disabled={logout.isPending}
                        className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50 rounded-lg hover:scale-[1.02] active:scale-[0.98]"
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
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-bold cursor-pointer interactive-press">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto pb-24 md:pb-8">
        {children}
      </div>

      {/* Shared Mobile Bottom Navigation */}
      <footer className="md:hidden fixed bottom-0 w-full z-50 bg-black/40 backdrop-blur-xl border-t border-white/10 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
        <div className="flex justify-around items-center py-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 interactive-press ${
                  isActive ? "text-amber-500 font-bold" : "text-slate-400"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span className="text-[10px]">{item.name.split(" ")[0]}</span>
              </Link>
            );
          })}
        </div>
      </footer>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <FinancialStateProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
      </FinancialStateProvider>
    </Providers>
  );
}
