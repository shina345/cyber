// ============================================================
// Cybertrunk Investment – Wallet & Transactions
// ============================================================

"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Input,
  Label,
  Badge,
} from "@/components/ui/custom";
import {
  ArrowUpRight,
  Wallet,
  Clock,
  ShieldAlert,
  X,
  Lock,
  CalendarClock,
  TrendingUp,
} from "lucide-react";
import { formatCurrency, formatDate, getTransactionColor } from "@/lib/utils";
import type { ITransaction } from "@/types";

// ── Countdown helper ──────────────────────────────────────────
function formatCountdownFull(ms: number): string {
  if (ms <= 0) return "Unlocked";
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${days}d ${hours}h ${mins}m ${secs}s`;
}

// ── Withdrawal Lock Modal ─────────────────────────────────────
function WithdrawalLockModal({
  open,
  unlocksAt,
  onClose,
}: {
  open: boolean;
  unlocksAt: string;
  onClose: () => void;
}) {
  const [countdown, setCountdown] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    const tick = () => {
      const ms = new Date(unlocksAt).getTime() - Date.now();
      setCountdown(formatCountdownFull(ms));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [open, unlocksAt]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className="relative bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-300"
        style={{ boxShadow: "0 0 60px rgba(59,130,246,0.15)" }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="h-20 w-20 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <Lock className="h-10 w-10 text-amber-400" />
          </div>
        </div>

        {/* Heading */}
        <h2 className="text-xl font-bold text-slate-100 text-center mb-2">
          Withdrawal Not Yet Available
        </h2>
        <p className="text-slate-400 text-sm text-center mb-6 leading-relaxed">
          Your capital is locked for a <span className="text-amber-400 font-semibold">30-day maturity period</span>{" "}
          from your first deposit. This ensures optimal compound growth before you can withdraw.
        </p>

        {/* Countdown box */}
        <div className="bg-slate-950/60 border border-amber-500/20 rounded-xl p-4 text-center mb-6">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" /> Time Remaining Until Unlock
          </p>
          <p className="text-2xl font-black text-amber-400 font-mono tracking-wide">
            {countdown}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Unlocks on{" "}
            <span className="text-slate-300 font-semibold">
              {new Date(unlocksAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </p>
        </div>

        {/* Info note */}
        <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mb-6">
          <TrendingUp className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-300 leading-relaxed">
            While locked, your capital continues to compound every <strong>2 days</strong>. Your balance
            grows automatically — just wait for maturity.
          </p>
        </div>

        <Button
          onClick={onClose}
          className="w-full bg-slate-700 hover:bg-slate-600 text-slate-100"
        >
          Got It — Continue Growing
        </Button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function WalletPage() {
  const [balance, setBalance] = React.useState(0);
  const [deposited, setDeposited] = React.useState(0);
  const [withdrawn, setWithdrawn] = React.useState(0);
  const [transactions, setTransactions] = React.useState<ITransaction[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [withdrawAmount, setWithdrawAmount] = React.useState<string>("");
  const [withdrawMethod, setWithdrawMethod] = React.useState<string>("bank");
  const [withdrawDetails, setWithdrawDetails] = React.useState<string>("");

  const [formLoading, setFormLoading] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  // Withdrawal lock state
  const [lockInfo, setLockInfo] = React.useState<{
    locked: boolean;
    msUntilUnlock: number;
    unlocksAt: string;
  } | null>(null);
  const [showLockModal, setShowLockModal] = React.useState(false);

  // Live countdown for the lock banner
  const [lockCountdown, setLockCountdown] = React.useState("");

  const fetchWalletData = async () => {
    try {
      const res = await fetch("/api/user");
      const data = await res.json();
      if (data.success) {
        setBalance(data.data.user.balance);
        setDeposited(data.data.user.totalDeposited);
        setWithdrawn(data.data.user.totalWithdrawn);
      }

      const txnsRes = await fetch("/api/wallet");
      const txnsData = await txnsRes.json();
      if (txnsData.success) {
        setTransactions(txnsData.data.transactions);
        if (txnsData.data.withdrawalLock) {
          setLockInfo(txnsData.data.withdrawalLock);
        }
      }
    } catch (err) {
      console.error("Error fetching wallet data:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchWalletData();
  }, []);

  // Live countdown ticker for the lock banner
  React.useEffect(() => {
    if (!lockInfo?.locked || !lockInfo.unlocksAt) return;
    const tick = () => {
      const ms = new Date(lockInfo.unlocksAt).getTime() - Date.now();
      if (ms <= 0) {
        setLockInfo((prev) => prev ? { ...prev, locked: false, msUntilUnlock: 0 } : null);
        setLockCountdown("Unlocked");
      } else {
        setLockCountdown(formatCountdownFull(ms));
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lockInfo?.locked, lockInfo?.unlocksAt]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setMessage(null);

    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum < 50) {
      setMessage({ type: "error", text: "Minimum withdrawal is $50" });
      setFormLoading(false);
      return;
    }

    if (balance < amountNum) {
      setMessage({ type: "error", text: "Insufficient balance" });
      setFormLoading(false);
      return;
    }

    if (!withdrawDetails.trim()) {
      setMessage({ type: "error", text: "Please enter withdrawal account details" });
      setFormLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "withdraw",
          amount: amountNum,
          method: withdrawMethod,
          details: withdrawDetails,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setWithdrawAmount("");
        setWithdrawDetails("");
        fetchWalletData();
      } else if (data.error === "WITHDRAWAL_LOCKED") {
        // Show the lock modal instead of an inline error
        setLockInfo({
          locked: true,
          msUntilUnlock: data.msUntilUnlock,
          unlocksAt: data.unlocksAt,
        });
        setShowLockModal(true);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to withdraw funds." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      {/* ── Withdrawal Lock Modal ── */}
      <WithdrawalLockModal
        open={showLockModal}
        unlocksAt={lockInfo?.unlocksAt ?? ""}
        onClose={() => setShowLockModal(false)}
      />

      <div className="space-y-8">
        {/* ── Lock Banner (shown while lock is active) ── */}
        {lockInfo?.locked && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
            <Lock className="h-5 w-5 text-amber-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-300">
                Withdrawal Locked — 30-Day Maturity Period Active
              </p>
              <p className="text-xs text-amber-500/80 mt-0.5">
                Unlocks in{" "}
                <span className="font-mono font-bold text-amber-400">{lockCountdown}</span>{" "}
                &nbsp;·&nbsp; Your capital compounds every 2 days automatically.
              </p>
            </div>
            <button
              onClick={() => setShowLockModal(true)}
              className="text-xs text-amber-400 hover:underline shrink-0"
            >
              Details
            </button>
          </div>
        )}

        {/* ─── Financial Balance Indicators ────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Wallet Balance</span>
              <Wallet className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-100">{formatCurrency(balance)}</div>
              <p className="text-xs text-slate-500 mt-1">Available for new investments</p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Deposited</span>
              <ArrowUpRight className="h-5 w-5 text-emerald-500 rotate-180" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-100">{formatCurrency(deposited)}</div>
              <p className="text-xs text-slate-500 mt-1">Lifetime total funding</p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Withdrawn</span>
              <ArrowUpRight className="h-5 w-5 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-100">{formatCurrency(withdrawn)}</div>
              <p className="text-xs text-slate-500 mt-1">Pending and settled withdrawals</p>
            </CardContent>
          </Card>
        </div>

        {/* ─── Withdrawal Form ─────────────────────────────────── */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Withdraw Assets</CardTitle>
            <CardDescription>
              {lockInfo?.locked
                ? "Withdrawals unlock after your 30-day maturity period."
                : "Initiate withdrawal to bank, crypto, or PayPal accounts."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {message && (
              <div
                className={`p-3 rounded-lg border text-sm mb-4 ${
                  message.type === "success"
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : "bg-red-500/10 border-red-500/20 text-red-400"
                }`}
              >
                {message.text}
              </div>
            )}

            {/* Lock overlay hint inside the form if locked */}
            {lockInfo?.locked && (
              <div
                className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-xs text-amber-300 mb-4 cursor-pointer hover:bg-amber-500/15 transition"
                onClick={() => setShowLockModal(true)}
              >
                <Lock className="h-4 w-4 shrink-0" />
                <span>
                  Locked for <span className="font-mono font-bold">{lockCountdown}</span> — tap to see details.
                </span>
              </div>
            )}

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="withdraw-amount">Amount ($)</Label>
                  <Input
                    id="withdraw-amount"
                    type="number"
                    placeholder="Min $50"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    disabled={formLoading}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="withdraw-method">Method</Label>
                  <select
                    id="withdraw-method"
                    value={withdrawMethod}
                    onChange={(e) => setWithdrawMethod(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-slate-800 bg-white px-3 py-2 text-sm text-slate-100 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="bank">Bank Transfer</option>
                    <option value="crypto">USDT (TRC20)</option>
                    <option value="paypal">PayPal</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="withdraw-details">Account / Wallet Destination Details</Label>
                <Input
                  id="withdraw-details"
                  placeholder="e.g. Bank IBAN, Routing info, or Crypto wallet address"
                  value={withdrawDetails}
                  onChange={(e) => setWithdrawDetails(e.target.value)}
                  disabled={formLoading}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-500"
                disabled={formLoading}
              >
                {formLoading ? "Requesting..." : "Submit Withdrawal Request"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* ─── Complete Transactions History ─────────────────────── */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Complete Ledger History</CardTitle>
            <CardDescription>Comprehensive list of audits, compound adjustments, deposits and releases.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-6 text-slate-500">Loading ledger logs...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 pb-3 text-slate-500 font-semibold">
                      <th className="py-3 px-2">Reference</th>
                      <th className="py-3 px-2">Type</th>
                      <th className="py-3 px-2">Description</th>
                      <th className="py-3 px-2">Date</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {transactions.length > 0 ? (
                      transactions.map((txn) => (
                        <tr key={txn._id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="py-3 px-2 font-mono text-xs text-slate-400">{txn.reference}</td>
                          <td className="py-3 px-2 capitalize font-semibold">
                            <span className={getTransactionColor(txn.type)}>{txn.type}</span>
                          </td>
                          <td className="py-3 px-2 text-slate-300">{txn.description}</td>
                          <td className="py-3 px-2 text-slate-400">{formatDate(txn.createdAt)}</td>
                          <td className="py-3 px-2">
                            <Badge
                              variant={
                                txn.status === "completed" || txn.status === "approved"
                                  ? "secondary"
                                  : txn.status === "pending"
                                  ? "warning"
                                  : "destructive"
                              }
                              className="capitalize"
                            >
                              {txn.status}
                            </Badge>
                          </td>
                          <td className={`py-3 px-2 text-right font-extrabold ${getTransactionColor(txn.type)}`}>
                            {txn.type === "profit" || txn.type === "deposit" || txn.type === "referral" ? "+" : "-"}
                            {formatCurrency(txn.amount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-500">
                          No transactions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
