// ============================================================
// Cybertrunk Investment – Dashboard Layout
// ============================================================

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useAppStore } from "@/store/useStore";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  LayoutDashboard,
  Wallet,
  Coins,
  User,
  Shield,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const [avatarUrl, setAvatarUrl] = React.useState<string>("");

  const user = session?.user as { name?: string; email?: string; role?: string; id?: string } | undefined;
  const isAdmin = user?.role === "admin";

  React.useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/user")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data?.user?.avatarUrl) {
            setAvatarUrl(data.data.user.avatarUrl);
          }
        })
        .catch(console.error);
    }
  }, [status]);

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Investments", href: "/investments", icon: Coins },
    { name: "Wallet & History", href: "/wallet", icon: Wallet },
    { name: "My Profile", href: "/profile", icon: User },
  ];

  if (status === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg animate-pulse">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <span className="text-sm font-semibold text-slate-400">Loading your profile...</span>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.replace("/login");
    return null;
  }

  return (
    <div className="flex-1 flex bg-slate-950 min-h-screen overflow-hidden">
      {/* ─── Mobile Sidebar Backdrop ───────────────────────────── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
        />
      )}

      {/* ─── Sidebar ───────────────────────────────────────────── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
          {
            "translate-x-0": sidebarOpen,
            "-translate-x-full": !sidebarOpen,
          }
        )}
      >
        {/* Header Logo */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-100">
              Cybertrunk Investment
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-900 hover:text-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col px-4 py-6 overflow-y-auto">
          {/* ── User Navigation ───────────────────────────── */}
          <div className="space-y-1.5">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200",
                    {
                      "bg-blue-600 text-white shadow-lg shadow-blue-500/10": isActive,
                      "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100": !isActive,
                    }
                  )}
                >
                  <item.icon
                    className={cn("mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200", {
                      "text-white": isActive,
                      "text-slate-400 group-hover:text-slate-100": !isActive,
                    })}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>

        </nav>

        {/* Footer User Profile & Logout */}
        <div className="border-t border-slate-800 p-4 space-y-4">
          <div className="flex items-center space-x-3 px-2">
            <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-700 shrink-0">
              <img
                src={avatarUrl || "/default-avatar.png"}
                alt="User Profile Picture"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-100 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex w-full items-center px-4 py-2.5 text-sm font-semibold text-red-400 rounded-xl hover:bg-red-500/5 hover:text-red-300 transition duration-200 cursor-pointer"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ─── Main Content Area ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header bar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-800 px-6 bg-slate-950/50 backdrop-blur-md">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="mr-4 rounded-md p-1.5 text-slate-400 hover:bg-slate-900 hover:text-slate-100 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-bold text-slate-100 capitalize hidden sm:block">
              {pathname.split("/").filter(Boolean)[0] || "Overview"}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <button className="relative rounded-full p-1.5 text-slate-400 hover:bg-slate-900 hover:text-slate-100">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-500" />
            </button>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
