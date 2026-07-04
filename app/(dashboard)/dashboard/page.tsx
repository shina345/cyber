// ============================================================
// Cybertrunk Investment – Dashboard Home
// ============================================================

"use client";

import * as React from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Badge,
} from "@/components/ui/custom";
import {
  TrendingUp,
  Wallet,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  ChevronRight,
  TrendingDown,
  Users,
  Sparkles,
  X,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { formatCurrency, formatCountdown, formatDate, getTransactionColor } from "@/lib/utils";
import type { DashboardStats, ITransaction } from "@/types";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const { data: session } = useSession();
  const sessionUser = session?.user as { name?: string } | undefined;

  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [countdown, setCountdown] = React.useState<number>(0);
  const [showWelcome, setShowWelcome] = React.useState(false);

  // Show welcome toast once per session (reset on new login)
  React.useEffect(() => {
    if (!sessionUser?.name) return;
    const key = `welcome_shown_${sessionUser.name}`;
    const alreadyShown = sessionStorage.getItem(key);
    if (!alreadyShown) {
      setShowWelcome(true);
      sessionStorage.setItem(key, "true");
    }
  }, [sessionUser?.name]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
        setCountdown(data.data.nextProfitIn);
      }
    } catch (err) {
      console.error("Error fetching dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchStats();
    // Poll stats every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  // Live countdown timer
  React.useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1000) {
          clearInterval(timer);
          fetchStats(); // Refresh stats on countdown completion
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="h-32 bg-slate-900/40 border border-slate-800/80 rounded-xl" />
        <div className="h-32 bg-slate-900/40 border border-slate-800/80 rounded-xl" />
        <div className="h-32 bg-slate-900/40 border border-slate-800/80 rounded-xl" />
        <div className="md:col-span-3 h-80 bg-slate-900/40 border border-slate-800/80 rounded-xl" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Failed to load dashboard statistics.</p>
        <Button onClick={fetchStats} className="mt-4">Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── Welcome Toast Notification ────────────────────────── */}
      {showWelcome && (
        <div
          className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-slate-900 border border-blue-500/20 rounded-2xl p-5 shadow-2xl"
          style={{ boxShadow: "0 10px 50px rgba(59,130,246,0.18)" }}
        >
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-100">
                Welcome back, {sessionUser?.name?.split(" ")[0]}! 👋
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Your portfolio is active and compounding automatically every 48 hours. Glad to have you back!
              </p>
              <div className="flex items-center gap-2 mt-3">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-semibold text-emerald-400">Profit engine is running</span>
              </div>
            </div>
            <button
              onClick={() => setShowWelcome(false)}
              className="text-slate-500 hover:text-slate-200 transition shrink-0 mt-0.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {/* ─── Top Stats Grid ────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Balance */}
        <Card className="glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Balance</span>
            <Wallet className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-100">{formatCurrency(stats.balance)}</div>
            <p className="text-xs text-slate-500 mt-1">Available for invest or withdraw</p>
          </CardContent>
        </Card>

        {/* Total Profits */}
        <Card className="glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-emerald-500/5 rounded-full blur-[40px] pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Profit</span>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-emerald-400">+{formatCurrency(stats.totalProfit)}</div>
            <p className="text-xs text-slate-500 mt-1">Directly added to your balance</p>
          </CardContent>
        </Card>

        {/* Active Investments & Timer */}
        <Card className="glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-purple-500/5 rounded-full blur-[40px] pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Active Yields</span>
            <Coins className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-100">{stats.activeInvestments} Plans</div>
            {stats.activeInvestments > 0 ? (
              <div className="flex items-center text-xs text-slate-400 mt-1.5 space-x-1">
                <Clock className="h-3.5 w-3.5 text-blue-400 animate-spin" />
                <span>Next Profit: </span>
                <span className="font-mono text-emerald-400 font-bold">{formatCountdown(countdown)}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 mt-1">No active plans currently running</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ─── CTA Quick Actions ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-6 rounded-xl border border-slate-800 bg-slate-950/40 backdrop-blur-md">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Unlock high yield compounding returns</h2>
          <p className="text-sm text-slate-400">Choose from basic, premium, or VIP plans compounding every 48 hours.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Link href="/wallet" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              <ArrowDownLeft className="mr-2 h-4 w-4 text-blue-500" /> Deposit
            </Button>
          </Link>
          <Link href="/investments" className="w-full sm:w-auto">
            <Button className="w-full bg-blue-600 hover:bg-blue-500">
              Invest Now <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Yield Growth Chart ────────────────────────────────── */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Profit Growth History</CardTitle>
          <CardDescription>Visualizing your compounding profit analytics over the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent className="h-72">
          {stats.profitHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.profitHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#4A5D78", fontWeight: "bold" }}
                  itemStyle={{ color: "#10B981" }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#profitGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center border border-dashed border-slate-800 rounded-lg">
              <span className="text-sm text-slate-500">No profit history available yet.</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─── Recent Transactions ───────────────────────────────── */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest deposits, withdrawals, and compounding profit iterations.</CardDescription>
          </div>
          <Link href="/wallet" className="text-xs font-semibold text-blue-500 hover:text-blue-400 flex items-center">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 pb-3 text-slate-500 font-semibold">
                  <th className="py-3 px-2">Type</th>
                  <th className="py-3 px-2">Reference</th>
                  <th className="py-3 px-2">Description</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats.recentTransactions.length > 0 ? (
                  stats.recentTransactions.map((txn: ITransaction) => (
                    <tr key={txn._id} className="hover:bg-slate-900/30 transition-colors">
                      <td className="py-3 px-2 capitalize font-semibold">
                        <span className={getTransactionColor(txn.type)}>
                          {txn.type}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono text-xs text-slate-400">{txn.reference}</td>
                      <td className="py-3 px-2 text-slate-300">{txn.description}</td>
                      <td className="py-3 px-2 text-slate-400">{formatDate(txn.createdAt)}</td>
                      <td className={classNames("py-3 px-2 text-right font-extrabold", getTransactionColor(txn.type))}>
                        {txn.type === "profit" || txn.type === "deposit" || txn.type === "referral" ? "+" : "-"}
                        {formatCurrency(txn.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No transaction history found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}
