"use client";

import Link from "next/link";
import { usePathname } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Wallet, Settings, Users, Banknote, CreditCard, Crown, Lock, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useRouter } from 'next/navigation';
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProBanner } from "@/components/dashboard/pro-banner";
import { GoProButton } from "@/components/ui/go-pro-button";
import { ProDialog } from "@/components/ui/pro-dialog";
import RazorpayLoader from "@/components/RazorpayLoader";

export function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [showProBanner, setShowProBanner] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);

  const pageBg: Record<string, string> = {
    "/dashboard": "bg-gradient-to-r from-indigo-600 to-purple-600 text-white",
    "/dashboard/transaction": "bg-gradient-to-r from-emerald-600 to-teal-600 text-white",
    "/dashboard/investment": "bg-gradient-to-r from-blue-600 to-purple-600 text-white",
    "/dashboard/subscriptions": "bg-gradient-to-r from-violet-600 to-pink-600 text-white",
    "/dashboard/groups": "bg-gradient-to-r from-pink-600 to-rose-600 text-white",
    "/dashboard/settings": "bg-gray-500 text-white",
  };

  const bgClass = pageBg[pathname] || "";

  useEffect(() => {
    const checkUserRole = async () => {
      try {
        const response = await fetch('/api/auth/me');

        if (response.ok) {
          const data = await response.json();
          setUserEmail(data.user.email);

          if (data.user.role === "admin") {
            setIsAdmin(true);
          }

          if (Boolean(data.user.isPro) == true) {
            setShowProBanner(false);
          }
        }
      } catch (error) {
        console.error('Error checking user role:', error);
      }
    };

    checkUserRole();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push("/auth/login");
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/transaction", label: "Transactions", icon: Wallet },
    // 2. Added the Impulse Vault link here
    { href: "/dashboard/vault", label: "Impulse Vault", icon: Lock },
    { href: "/dashboard/investment", label: "Investments", icon: Banknote },
    { href: "/dashboard/subscriptions", label: "Subscriptions", icon: CreditCard },
    { href: "/dashboard/groups", label: "Split Bills", icon: Users },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ...(isAdmin ? [{ href: "/admin", label: "Admin Panel", icon: Users }] : []),
  ];

  const mobilePrimaryItems = [
    { href: "/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/dashboard/transaction", label: "Spend", icon: Wallet },
    { href: "/dashboard/vault", label: "Vault", icon: Lock },
    { href: "/dashboard/groups", label: "Splits", icon: Users },
  ];

  const mobileMoreItems = [
    { href: "/dashboard/investment", label: "Investments", icon: Banknote },
    { href: "/dashboard/subscriptions", label: "Subscriptions", icon: CreditCard },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ...(isAdmin ? [{ href: "/admin", label: "Admin Panel", icon: Users }] : []),
  ];

  const isMoreActive = mobileMoreItems.some((item) => pathname === item.href);

  const NavContent = ({ showProBanner }: { showProBanner: boolean }) => (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            FinTrack
          </h1>
          {/* Desktop only */}
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Personal Finance Tracker
        </p>
      </div>

      {/* Pro Banner */}
      <div className="p-4">
        {showProBanner ? (
          <ProDialog>
            <Button className={`w-full shadow-lg ${bgClass}`}>
              Go Pro <Crown className="h-4 w-4 ml-2 text-yellow-500" />
            </Button>
          </ProDialog>
        ) : (
          <Button className={`w-full shadow-lg ${bgClass} cursor-default relative ring-2 ring-yellow-400/60 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 shadow-[0_0_12px_rgba(234,179,8,0.35)]`}>
            Pro Active <Crown className="h-4 w-4 ml-2 text-yellow-500" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className="w-full justify-start"
              >
                <Icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{userEmail}</p>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full justify-start"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <RazorpayLoader />
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col">
        <NavContent showProBanner={showProBanner} />
      </div>

      {/* Mobile Top Header (No Sidebar Drawer) */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400 truncate">
            FinTrack
          </h1>
          {showProBanner ? (
            <ProDialog>
              <Button
                size="sm"
                className={`shadow-lg ${bgClass} ml-1 sm:ml-3 h-8 px-2.5 text-xs sm:text-sm`}
              >
                Go Pro
                <Crown className="h-3.5 w-3.5 ml-1.5 text-yellow-500" />
              </Button>
            </ProDialog>
          ) : (
            <Button
              size="sm"
              className={`
                shadow-lg
                ${bgClass}
                cursor-default
                relative
                ring-2
                ring-yellow-400/60
                ring-offset-2
                ring-offset-white
                dark:ring-offset-slate-900
                shadow-[0_0_10px_rgba(234,179,8,0.35)]
                ml-1 sm:ml-3 h-8 px-2.5 text-xs sm:text-sm
              `}
            >
              Pro Active
              <Crown className="h-3.5 w-3.5 ml-1.5 text-yellow-500" />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-1 rounded-lg transition-colors ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400 font-medium"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-none">{item.label}</span>
              </Link>
            );
          })}

          {/* More Bottom Sheet Trigger */}
          <Sheet open={isMobileMoreOpen} onOpenChange={setIsMobileMoreOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className={`flex flex-col items-center justify-center gap-1 py-1 rounded-lg transition-colors ${
                  isMoreActive
                    ? "text-blue-600 dark:text-blue-400 font-medium"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <MoreHorizontal className="w-5 h-5" />
                <span className="text-[11px] leading-none">More</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-6 pt-4">
              <SheetTitle className="text-base font-semibold mb-1">More</SheetTitle>
              <SheetDescription className="text-xs text-slate-500 dark:text-slate-400 mb-4 truncate">
                {userEmail || "FinTrack Account"}
              </SheetDescription>
              <div className="grid grid-cols-2 gap-2">
                {mobileMoreItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMoreOpen(false)}
                    >
                      <Button
                        variant={isActive ? "default" : "outline"}
                        className="w-full justify-start h-11"
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {item.label}
                      </Button>
                    </Link>
                  );
                })}
              </div>
              <Button
                onClick={() => {
                  setIsMobileMoreOpen(false);
                  handleLogout();
                }}
                variant="destructive"
                className="w-full mt-4 h-11"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </>
  );
}