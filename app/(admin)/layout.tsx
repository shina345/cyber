// ============================================================
// Cybertrunk Investment – Admin Command Center Layout
// ============================================================

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Shield,
  LayoutDashboard,
  LogOut,
  Users,
  ArrowLeft,
  Activity,
  AlertTriangle,
  Terminal,
  Database,
  Lock,
  Radio,
  ChevronRight,
  Cpu,
  Eye,
} from "lucide-react";

// ── Live clock ─────────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = React.useState(new Date());
  React.useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono tabular-nums text-amber-400 font-bold">
      {time.toUTCString().slice(17, 25)} UTC
    </span>
  );
}

// ── Uptime counter ─────────────────────────────────────────────
function UptimeCounter() {
  const [secs, setSecs] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const h = String(Math.floor(secs / 3600)).padStart(2, "0");
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return <span className="font-mono tabular-nums text-emerald-400">{h}:{m}:{s}</span>;
}

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutDashboard,
    accent: "text-amber-400",
    activeBg: "bg-amber-500/10 border border-amber-500/20",
  },
  {
    href: "/dashboard",
    label: "← User Dashboard",
    icon: ArrowLeft,
    accent: "text-blue-400",
    activeBg: "bg-blue-500/10 border border-blue-500/20",
    external: true,
  },
];

const SYSTEM_STATUS = [
  { label: "DB Cluster", status: "ONLINE", color: "bg-emerald-400" },
  { label: "Profit Engine", status: "RUNNING", color: "bg-emerald-400" },
  { label: "Auth Service", status: "SECURE", color: "bg-emerald-400" },
  { label: "KYC Gateway", status: "ACTIVE", color: "bg-amber-400" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;
  const isAdmin = user?.role === "admin";

  if (status === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen"
        style={{ background: "radial-gradient(ellipse at center, #1a0a00 0%, #0f0a00 40%, #000000 100%)" }}>
        <div className="text-center space-y-6">
          {/* Scanning animation */}
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-full border-2 border-amber-500/30 animate-ping" />
            <div className="absolute inset-2 rounded-full border border-amber-500/50 animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="h-8 w-8 text-amber-500" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-amber-400 font-mono font-bold tracking-widest text-sm uppercase">
              AUTHENTICATING ADMIN SESSION
            </p>
            <div className="flex items-center justify-center gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-1 w-8 bg-amber-500/30 rounded-full overflow-hidden"
                >
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{
                      animation: `pulse 1.5s ease-in-out ${i * 0.3}s infinite`,
                      width: "100%",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    router.replace("/dashboard");
    return null;
  }

  return (
    <div
      className="flex-1 flex min-h-screen"
      style={{ background: "#090c10" }}
    >
      {/* ─── Scanline overlay ──────────────────────────────────── */}
      <div
        className="pointer-events-none fixed inset-0 z-[9999] opacity-[0.025]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.04) 2px, rgba(255,255,255,0.04) 4px)",
        }}
      />

      {/* ─── Admin Sidebar ─────────────────────────────────────── */}
      <aside
        className="w-72 flex flex-col shrink-0 relative"
        style={{
          background: "linear-gradient(180deg, #0d1117 0%, #0a0d12 100%)",
          borderRight: "1px solid rgba(245,158,11,0.15)",
        }}
      >
        {/* Amber glow top-left */}
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-amber-500/3 blur-[80px] pointer-events-none" />

        {/* ── Sidebar Header ──────────────────────────── */}
        <div
          className="px-5 py-4 flex items-center gap-3"
          style={{ borderBottom: "1px solid rgba(245,158,11,0.12)" }}
        >
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg"
            style={{
              background: "linear-gradient(135deg, #b45309 0%, #f59e0b 100%)",
              boxShadow: "0 4px 20px rgba(245,158,11,0.35)",
            }}
          >
            <Shield className="h-5 w-5 text-black" />
          </div>
          <div className="min-w-0">
            <p className="font-black text-amber-400 text-sm tracking-widest uppercase leading-none">
              ADMIN CONSOLE
            </p>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 tracking-wider">
              CYBERTRUNK COMMAND CENTER
            </p>
          </div>
        </div>

        {/* ── Session Info ─────────────────────────── */}
        <div
          className="mx-4 mt-4 rounded-xl px-4 py-3 space-y-1"
          style={{
            background: "rgba(245,158,11,0.05)",
            border: "1px solid rgba(245,158,11,0.15)",
          }}
        >
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#10B981] animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase font-bold">
              SECURE SESSION ACTIVE
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div
              className="h-8 w-8 rounded-lg flex items-center justify-center font-black text-black text-sm shrink-0"
              style={{ background: "linear-gradient(135deg, #b45309, #f59e0b)" }}
            >
              {(user?.name?.[0] || "A").toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 truncate font-mono">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* ── Navigation ──────────────────────────── */}
        <nav className="flex-1 px-4 pt-5 space-y-1.5">
          <p className="text-[9px] font-bold tracking-[0.2em] text-slate-600 uppercase px-2 mb-3">
            Navigation
          </p>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group
                ${item.external
                  ? "text-slate-400 hover:text-blue-400 hover:bg-blue-500/8"
                  : "text-slate-300 hover:text-amber-400 hover:bg-amber-500/8"
                }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`h-4 w-4 ${item.accent} opacity-70 group-hover:opacity-100 transition-opacity`} />
                {item.label}
              </div>
              <ChevronRight className="h-3 w-3 opacity-30 group-hover:opacity-60 transition-opacity" />
            </Link>
          ))}

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent my-3" />

          {/* System modules — decorative */}
          <p className="text-[9px] font-bold tracking-[0.2em] text-slate-600 uppercase px-2 mb-3">
            System Modules
          </p>
          {[
            { icon: Database, label: "Data Store", tag: "LIVE" },
            { icon: Terminal, label: "Audit Log", tag: "READ" },
            { icon: Eye, label: "Surveillance", tag: "ON" },
            { icon: Cpu, label: "Risk Engine", tag: "AUTO" },
          ].map((m) => (
            <div
              key={m.label}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-600 cursor-default select-none"
            >
              <div className="flex items-center gap-2.5">
                <m.icon className="h-3.5 w-3.5" />
                <span>{m.label}</span>
              </div>
              <span
                className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
                style={{ background: "rgba(245,158,11,0.08)", color: "#b45309" }}
              >
                {m.tag}
              </span>
            </div>
          ))}
        </nav>

        {/* ── System Status ─────────────────────────── */}
        <div
          className="mx-4 mb-4 rounded-xl px-4 py-3 space-y-2"
          style={{
            background: "rgba(0,0,0,0.4)",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Radio className="h-3 w-3 text-amber-500" />
            <span className="text-[9px] font-mono font-bold tracking-[0.15em] text-slate-500 uppercase">
              System Status
            </span>
          </div>
          {SYSTEM_STATUS.map((s) => (
            <div key={s.label} className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-mono">{s.label}</span>
              <div className="flex items-center gap-1.5">
                <div className={`h-1.5 w-1.5 rounded-full ${s.color} shadow-[0_0_4px_currentColor]`} />
                <span className={`text-[9px] font-mono font-bold ${s.color === "bg-emerald-400" ? "text-emerald-500" : "text-amber-500"}`}>
                  {s.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Sign Out ──────────────────────────────── */}
        <div style={{ borderTop: "1px solid rgba(245,158,11,0.10)" }} className="p-4">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm font-bold text-red-500/70 rounded-xl hover:bg-red-500/8 hover:text-red-400 transition duration-200 cursor-pointer group"
          >
            <div className="h-7 w-7 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center group-hover:bg-red-500/15 transition">
              <LogOut className="h-3.5 w-3.5" />
            </div>
            <span className="font-mono tracking-wider uppercase text-xs">Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* ─── Main Content Area ───────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* ── Top Command Bar ─────────────────────── */}
        <header
          className="h-14 flex items-center justify-between px-6 shrink-0"
          style={{
            background: "linear-gradient(90deg, #0d1117 0%, #0a0c10 100%)",
            borderBottom: "1px solid rgba(245,158,11,0.12)",
          }}
        >
          {/* Left: breadcrumb */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-mono font-bold text-amber-400 tracking-widest uppercase">
                ADMIN
              </span>
            </div>
            <span className="text-slate-700 font-mono">/</span>
            <span className="text-xs font-mono text-slate-400 tracking-wider">
              Command Console
            </span>
          </div>

          {/* Right: live metrics */}
          <div className="flex items-center gap-5">
            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_#EF4444] animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-red-400 tracking-widest uppercase">
                LIVE
              </span>
            </div>

            {/* Uptime */}
            <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
              <Activity className="h-3 w-3" />
              <span className="uppercase tracking-wider">Session:</span>
              <UptimeCounter />
            </div>

            {/* Clock */}
            <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
              <span className="uppercase tracking-wider">Time:</span>
              <LiveClock />
            </div>

            {/* Security badge */}
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase"
              style={{
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.2)",
                color: "#f59e0b",
              }}
            >
              <Lock className="h-3 w-3" />
              ENCRYPTED
            </div>

            {/* Warning badge */}
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase"
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                color: "#ef4444",
              }}
            >
              <AlertTriangle className="h-3 w-3" />
              ADMIN ONLY
            </div>
          </div>
        </header>

        {/* ── Sub-header: Page title ──────────────── */}
        <div
          className="px-6 py-3 flex items-center gap-3"
          style={{
            background: "rgba(245,158,11,0.03)",
            borderBottom: "1px solid rgba(245,158,11,0.06)",
          }}
        >
          <Terminal className="h-3.5 w-3.5 text-amber-600" />
          <span className="text-[11px] font-mono text-amber-700 tracking-wider">
            root@cybertrunk:~$ access_admin_panel --secure --level=superuser
          </span>
          <span className="font-mono text-amber-500 animate-pulse text-sm leading-none">▋</span>
        </div>

        {/* ── Main Scrollable Panel ───────────────── */}
        <main
          className="flex-1 overflow-y-auto"
          style={{
            background: "radial-gradient(ellipse at 20% 10%, rgba(245,158,11,0.04) 0%, transparent 60%), #090c10",
          }}
        >
          <div className="max-w-[1600px] mx-auto p-6 md:p-8 space-y-8">
            {/* Admin section label */}
            <div className="flex items-center gap-3">
              <div
                className="h-px flex-1"
                style={{ background: "linear-gradient(90deg, rgba(245,158,11,0.3), transparent)" }}
              />
              <span className="text-[10px] font-mono font-bold tracking-[0.3em] text-amber-700 uppercase">
                ADMINISTRATIVE CONTROL PANEL
              </span>
              <div
                className="h-px flex-1"
                style={{ background: "linear-gradient(90deg, transparent, rgba(245,158,11,0.3))" }}
              />
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
