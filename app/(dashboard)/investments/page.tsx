// ============================================================
// Cybertrunk Investment – Investments Management Page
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
  Switch,
  Badge,
} from "@/components/ui/custom";
import {
  Coins,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowRight,
  Info,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { INVESTMENT_PLANS, IInvestment } from "@/types";
import {
  formatCurrency,
  formatDate,
  formatCountdown,
  calculateProjectedEarnings,
} from "@/lib/utils";

export default function InvestmentsPage() {
  const [investments, setInvestments] = React.useState<IInvestment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [balance, setBalance] = React.useState<number>(0);

  // Form states
  const [selectedPlanId, setSelectedPlanId] = React.useState("basic");
  const [amount, setAmount] = React.useState<number>(100);
  const [compounding, setCompounding] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const activePlan = INVESTMENT_PLANS.find((p) => p.id === selectedPlanId) || INVESTMENT_PLANS[0];

  const fetchInvestments = async () => {
    try {
      const res = await fetch("/api/investments");
      const data = await res.json();
      if (data.success) {
        setInvestments(data.data);
      }

      // Fetch latest user balance as well
      const userRes = await fetch("/api/user");
      const userData = await userRes.json();
      if (userData.success) {
        setBalance(userData.data.user.balance);
      }
    } catch (err) {
      console.error("Error fetching investments:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchInvestments();
  }, []);

  const handleInvest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    if (amount < activePlan.minAmount || amount > activePlan.maxAmount) {
      setMessage({
        type: "error",
        text: `Amount must be between $${activePlan.minAmount.toLocaleString()} and $${activePlan.maxAmount.toLocaleString()}`,
      });
      setSubmitting(false);
      return;
    }

    if (balance < amount) {
      setMessage({
        type: "error",
        text: "Insufficient wallet balance. Please add funds to your wallet first.",
      });
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlanId,
          amount,
          compounding,
        }),
      });
      const result = await res.json();

      if (result.success) {
        setMessage({ type: "success", text: result.message || "Investment created successfully!" });
        setAmount(activePlan.minAmount);
        fetchInvestments();
      } else {
        setMessage({ type: "error", text: result.error || "Failed to create investment." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setSubmitting(false);
    }
  };

  // Projected returns calculations
  const estimationCycles = 15; // 30 days
  const projection = calculateProjectedEarnings(
    amount || 0,
    activePlan.ratePerCycle,
    estimationCycles,
    compounding
  );

  return (
    <div className="space-y-8">
      {/* ─── Balance Summary Bar ───────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-xl border border-slate-800 bg-slate-950/40 backdrop-blur-md">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Available Wallet Balance</span>
          <h2 className="text-2xl font-black text-slate-100 mt-1">{formatCurrency(balance)}</h2>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <Badge variant="secondary" className="px-3 py-1 font-bold">
            Compounding Engine Active
          </Badge>
        </div>
      </div>

      {/* ─── Main Form / Calculator Grid ──────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Investment Setup Form */}
        <Card className="glass-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Launch New Investment</CardTitle>
            <CardDescription>Allocate assets to a high-yield compounding smart contract.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInvest} className="space-y-6">
              {message && (
                <div
                  className={`p-4 rounded-lg border text-sm ${
                    message.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-red-500/10 border-red-500/20 text-red-400"
                  }`}
                >
                  {message.text}
                </div>
              )}

              {/* Plan Cards Select */}
              <div className="space-y-2">
                <Label>Choose Plan Tier</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {INVESTMENT_PLANS.map((plan) => (
                    <div
                      key={plan.id}
                      onClick={() => {
                        setSelectedPlanId(plan.id);
                        setAmount(plan.minAmount);
                      }}
                      className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 relative overflow-hidden ${
                        selectedPlanId === plan.id
                          ? "bg-white border-blue-600 shadow-lg shadow-blue-500/5"
                          : "bg-white border-slate-800 hover:border-slate-650"
                      }`}
                    >
                      <div
                        className="absolute top-0 left-0 w-full h-[3px]"
                        style={{ backgroundColor: plan.color }}
                      />
                      <span className="text-xs font-semibold text-slate-500 block uppercase tracking-wider mb-2">
                        {plan.name}
                      </span>
                      <span className="text-2xl font-black text-slate-100">{plan.ratePerCycle}%</span>
                      <span className="text-xs text-slate-400 block mt-1">yield per 2 days</span>
                      <span className="text-[10px] text-slate-500 block mt-3">
                        Min: ${plan.minAmount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="amount">Capital Allocation ($)</Label>
                  <span className="text-xs text-slate-500">
                    Limits: ${activePlan.minAmount.toLocaleString()} - ${activePlan.maxAmount.toLocaleString()}
                  </span>
                </div>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                  className="text-lg h-12 bg-white border-slate-800"
                  required
                />
              </div>

              {/* Compounding Interest Toggle */}
              <div className="flex items-center justify-between p-4 bg-white border border-slate-800 rounded-xl">
                <div className="space-y-0.5">
                  <span className="text-sm font-semibold text-slate-100 block">Auto-Compounding Yields</span>
                  <span className="text-xs text-slate-400">
                    Reinvest profit cycles back into the principal automatically.
                  </span>
                </div>
                <Switch checked={compounding} onCheckedChange={setCompounding} />
              </div>

              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={submitting}>
                {submitting ? "Initiating Contract..." : `Invest ${formatCurrency(amount)} in ${activePlan.name}`}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Projected Yield Analytics Calculator */}
        <Card className="glass-card bg-slate-900/10">
          <CardHeader>
            <CardTitle>Forecast Matrix</CardTitle>
            <CardDescription>30-Day Estimated compounding output analysis.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Principal Deposit</span>
                <span className="font-semibold text-slate-100">{formatCurrency(amount || 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Plan Rate Tier</span>
                <span className="font-semibold text-blue-400">{activePlan.ratePerCycle}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Yield Engine Cycles</span>
                <span className="font-semibold text-slate-100">{estimationCycles} (30 days)</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Compounding Engine</span>
                <span className={`font-semibold ${compounding ? "text-emerald-400" : "text-amber-500"}`}>
                  {compounding ? "Enabled (Exponential)" : "Disabled (Linear)"}
                </span>
              </div>
              <div className="border-t border-slate-800 pt-3 flex justify-between text-sm">
                <span className="text-slate-400 font-bold">Total Estimated Profit</span>
                <span className="font-extrabold text-emerald-400">+{formatCurrency(projection.profit)}</span>
              </div>
            </div>

            <div className="text-center bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 uppercase tracking-widest">Expected Maturity Balance</p>
              <h3 className="text-3xl font-black text-slate-100 mt-2">{formatCurrency(projection.total)}</h3>
              <p className="text-xs text-slate-400 mt-2">
                Yield projections are computed based on mathematical formula models.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ─── Active Contracts List ──────────────────────────────── */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Active Investment Contracts</CardTitle>
          <CardDescription>Your current assets under automated yield distribution.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-6 text-slate-500">Loading active contracts...</div>
          ) : investments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {investments.map((inv) => (
                <div
                  key={inv._id}
                  className="rounded-xl border border-slate-800 bg-white p-5 space-y-4 hover:border-slate-700 transition duration-200"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h4 className="font-bold text-slate-100 text-base">{inv.planName}</h4>
                      <span className="text-xs text-slate-500">Started {formatDate(inv.startDate)}</span>
                    </div>
                    <Badge variant={inv.status === "active" ? "secondary" : "outline"} className="capitalize">
                      {inv.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500 block text-xs">Principal Deposit</span>
                      <span className="font-semibold text-slate-100">{formatCurrency(inv.principal)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-xs">Total Profit Generated</span>
                      <span className="font-semibold text-emerald-400">+{formatCurrency(inv.totalProfit)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-xs">Yield Frequency</span>
                      <span className="font-semibold text-slate-300">Every 48 Hours</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-xs">Profit Cycles Run</span>
                      <span className="font-semibold text-slate-300">{inv.profitCycles} cycles</span>
                    </div>
                  </div>

                  {inv.status === "active" && (
                    <div className="pt-2 border-t border-slate-800 flex items-center space-x-2 text-xs text-slate-400">
                      <Clock className="h-4 w-4 text-blue-500 animate-pulse" />
                      <span>Next profit distributions cycle: </span>
                      <span className="font-semibold text-emerald-400">{formatDate(inv.nextProfitAt)}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
              <Coins className="h-10 w-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No active investments found.</p>
              <p className="text-xs text-slate-600 mt-1">Fund your wallet and start earning returns.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
