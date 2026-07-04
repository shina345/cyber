// ============================================================
// Cybertrunk Investment – Public Landing Page (Enhanced)
// ============================================================

"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { Button, Card, CardContent } from "@/components/ui/custom";
import {
  TrendingUp,
  ShieldCheck,
  Zap,
  Percent,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Globe,
  Clock,
  BarChart3,
  Wallet,
  Star,
  ChevronRight,
  BadgeCheck,
  Coins,
  LineChart,
  Lock,
  Users,
  Award,
  Activity,
} from "lucide-react";
import { INVESTMENT_PLANS } from "@/types";
import { calculateProjectedEarnings, formatCurrency } from "@/lib/utils";

// ── Live Ticker Component ─────────────────────────────────────
function LiveTicker() {
  const [count, setCount] = React.useState(48312);
  React.useEffect(() => {
    const id = setInterval(() => setCount((c) => c + Math.floor(Math.random() * 3)), 3000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-extrabold text-emerald-400 tabular-nums">
      {count.toLocaleString()}
    </span>
  );
}

// ── Animated Counter ──────────────────────────────────────────
function AnimatedCounter({ end, prefix = "", suffix = "" }: { end: number; prefix?: string; suffix?: string }) {
  const [val, setVal] = React.useState(0);
  React.useEffect(() => {
    let start = 0;
    const step = end / 60;
    const id = setInterval(() => {
      start += step;
      if (start >= end) { setVal(end); clearInterval(id); }
      else setVal(Math.floor(start));
    }, 20);
    return () => clearInterval(id);
  }, [end]);
  return <>{prefix}{val.toLocaleString()}{suffix}</>;
}

export default function LandingPage() {
  const { data: session } = useSession();

  const [calcAmount, setCalcAmount] = React.useState<number>(1000);
  const [calcPlan, setCalcPlan] = React.useState<string>("premium");
  const [calcCycles, setCalcCycles] = React.useState<number>(15);
  const [calcCompounding, setCalcCompounding] = React.useState<boolean>(true);

  const selectedPlan = INVESTMENT_PLANS.find((p) => p.id === calcPlan) || INVESTMENT_PLANS[0];
  const { profit, total, roi } = calculateProjectedEarnings(
    calcAmount,
    selectedPlan.ratePerCycle,
    calcCycles,
    calcCompounding
  );

  const testimonials = [
    {
      name: "Amara O.",
      role: "Entrepreneur, Lagos",
      avatar: "/testimonial-avatars.png",
      avatarPos: "0%",
      stars: 5,
      text: "Cybertrunk Investment changed my financial outlook. I started with $500 and watched it compound every 2 days. Three months later, I've tripled my capital without lifting a finger.",
    },
    {
      name: "David R.",
      role: "Software Engineer, London",
      avatar: "/testimonial-avatars.png",
      avatarPos: "33%",
      stars: 5,
      text: "The transparency and consistency here is unreal. Every 48 hours I see my balance grow. The dashboard is beautiful and the support team is always available.",
    },
    {
      name: "Sophie M.",
      role: "Freelancer, Toronto",
      avatar: "/testimonial-avatars.png",
      avatarPos: "66%",
      stars: 5,
      text: "I was skeptical at first, but the live profit updates and clean interface convinced me. Now I recommend Cybertrunk Investment to everyone in my network.",
    },
  ];

  const features = [
    {
      icon: <Zap className="h-7 w-7" />,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      title: "Automated Bi-Daily Yields",
      desc: "Profits are calculated, compiled, and distributed directly to your wallet every 48 hours — fully automated, zero manual work required.",
    },
    {
      icon: <ShieldCheck className="h-7 w-7" />,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      title: "Bank-Grade Security",
      desc: "Multi-factor authentication, AES-256 encryption, and high-performance smart ledger databases protect every transaction.",
    },
    {
      icon: <Percent className="h-7 w-7" />,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
      title: "Flexible Compounding",
      desc: "Choose classic payouts or enable compounding to reinvest profits back into your principal — accelerating growth exponentially.",
    },
    {
      icon: <Globe className="h-7 w-7" />,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      title: "Global Access",
      desc: "Available 24/7 from any device, anywhere in the world. Invest from Lagos, London, or Los Angeles with equal ease.",
    },
    {
      icon: <BarChart3 className="h-7 w-7" />,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/20",
      title: "Real-Time Analytics",
      desc: "Track your portfolio performance with beautiful live charts, profit history, and detailed investment breakdowns.",
    },
    {
      icon: <Clock className="h-7 w-7" />,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
      title: "Fast Withdrawals",
      desc: "Request a withdrawal and receive funds within 24–48 hours via bank transfer, crypto, or PayPal.",
    },
  ];

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-slate-950">
      {/* ─── Decorative background blobs ─────────────────────── */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/8 blur-[140px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-15%] w-[500px] h-[500px] rounded-full bg-emerald-500/8 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[20%] w-[400px] h-[400px] rounded-full bg-purple-500/6 blur-[120px] pointer-events-none" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/60 bg-slate-950/85 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center shadow-lg shadow-blue-600/30">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              Cybertrunk Investment
            </span>
          </Link>

          <nav className="hidden md:flex space-x-8 text-sm font-medium text-slate-400">
            {["features", "plans", "calculator", "testimonials"].map((id) => (
              <a key={id} href={`#${id}`} className="capitalize hover:text-blue-400 transition-colors duration-200">
                {id === "plans" ? "Investment Plans" : id.charAt(0).toUpperCase() + id.slice(1)}
              </a>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            {session ? (
              <Link href="/dashboard">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/25">
                  Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-slate-400 hover:text-slate-100 transition">
                  Sign In
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/25">
                    Get Started <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ─── Hero Section ─────────────────────────────────────── */}
      <section className="relative pt-20 pb-0 lg:pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/5 text-blue-400 text-xs font-semibold mb-6">
                <Activity className="h-3 w-3 animate-pulse" />
                <span>Bi-Daily Profit Engine Active &mdash;&nbsp;</span>
                <LiveTicker />&nbsp;investors growing
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-100 tracking-tight leading-tight">
                Your Capital,<br />
                <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-emerald-400 bg-clip-text text-transparent">
                  Working 24/7.
                </span>
              </h1>

              <p className="mt-6 text-lg text-slate-400 leading-relaxed max-w-xl">
                Cybertrunk Investment delivers automated, high-yield investments with institutional-grade bi-daily compounding. Put your capital to work &mdash; safely, securely, and profitably.
              </p>

              {/* Trust badges */}
              <div className="mt-6 flex flex-wrap gap-3">
                {[
                  { icon: <BadgeCheck className="h-3.5 w-3.5" />, label: "KYC Verified" },
                  { icon: <Lock className="h-3.5 w-3.5" />, label: "SSL Secured" },
                  { icon: <Award className="h-3.5 w-3.5" />, label: "Licensed Platform" },
                ].map((b) => (
                  <span key={b.label} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/60 border border-slate-700 text-xs text-slate-300">
                    <span className="text-emerald-400">{b.icon}</span>
                    {b.label}
                  </span>
                ))}
              </div>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 px-8">
                    Start Investing Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <a href="#calculator">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-700 hover:border-blue-500 hover:text-blue-400">
                    <LineChart className="mr-2 h-4 w-4" /> Project My Yield
                  </Button>
                </a>
              </div>

              {/* Stats row */}
              <div className="mt-10 grid grid-cols-3 gap-4 pt-8 border-t border-slate-800/60">
                <div>
                  <p className="text-2xl font-extrabold text-slate-100">
                    <AnimatedCounter end={142} prefix="$" suffix="M+" />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider">Assets Managed</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-emerald-400">
                    <AnimatedCounter end={48312} suffix="+" />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider">Active Investors</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-blue-400">100%</p>
                  <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider">Payout Rate</p>
                </div>
              </div>
            </div>

            {/* Right: Hero Image */}
            <div className="relative hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden border border-slate-700/40 shadow-2xl shadow-blue-900/20">
                <Image
                  src="/hero-dashboard.png"
                  alt="Cybertrunk Investment Dashboard Preview"
                  width={680}
                  height={480}
                  className="w-full object-cover"
                  priority
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
              </div>

              {/* Floating profit card */}
              <div className="absolute -bottom-4 -left-6 bg-slate-900/95 backdrop-blur border border-slate-700 rounded-xl p-4 shadow-xl flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-emerald-500/15 flex items-center justify-center">
                  <Coins className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Last Profit Cycle</p>
                  <p className="text-lg font-extrabold text-emerald-400">+$2,847.50</p>
                </div>
              </div>

              {/* Floating users card */}
              <div className="absolute -top-4 -right-4 bg-slate-900/95 backdrop-blur border border-slate-700 rounded-xl p-3 shadow-xl flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-7 w-7 rounded-full bg-gradient-to-tr from-blue-500 to-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[9px] font-bold text-white">
                      {["A","D","S","M"][i]}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-300 font-semibold">+48k investors</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Growth Visual Banner ────────────────────────────── */}
      <section className="py-16 mt-16 bg-gradient-to-r from-slate-950 via-blue-950/20 to-slate-950 border-y border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="rounded-2xl overflow-hidden border border-emerald-500/15 shadow-xl shadow-emerald-900/10">
              <Image
                src="/growth-chart.png"
                alt="Compound Growth Chart"
                width={580}
                height={360}
                className="w-full object-cover"
              />
            </div>
            {/* Glow underneath */}
            <div className="absolute inset-0 rounded-2xl bg-emerald-500/5 blur-xl -z-10" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-400 text-sm font-semibold mb-4">
              <Sparkles className="h-4 w-4" />
              Compound Effect Visualized
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100 mb-4">
              Every 48 Hours, Your<br />
              <span className="text-emerald-400">Capital Grows.</span>
            </h2>
            <p className="text-slate-400 leading-relaxed mb-6">
              Unlike traditional savings accounts that pay once a year, Cybertrunk Investment's proprietary Bi-Daily Engine computes and distributes profits every 48 hours. Enable compounding and watch your returns multiply exponentially over time.
            </p>
            <ul className="space-y-3">
              {[
                "Profits added to your balance every 2 days",
                "Enable compounding for exponential growth",
                "No lockups — withdraw anytime after maturity",
                "Full transparency with real-time dashboards",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── Features Section ────────────────────────────────── */}
      <section id="features" className="py-20 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-blue-400 text-sm font-semibold mb-3">
              <Zap className="h-4 w-4" />
              Platform Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100">Why Cybertrunk Investment?</h2>
            <p className="mt-4 text-slate-400">Our platform is designed for automated, predictable asset building with institutional-grade tools.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <Card key={f.title} className="glass-card group hover:translate-y-[-4px] hover:border-slate-700 transition-all duration-300">
                <CardContent className="pt-6">
                  <div className={`h-13 w-13 rounded-xl ${f.bg} border ${f.border} flex items-center justify-center ${f.color} mb-5 p-2.5`}>
                    {f.icon}
                  </div>
                  <h3 className="text-lg font-bold text-slate-100 mb-2">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Investment Plans Section ────────────────────────── */}
      <section id="plans" className="py-20 border-t border-slate-800/50 bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-purple-400 text-sm font-semibold mb-3">
              <Wallet className="h-4 w-4" />
              Investment Plans
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100">Choose Your Growth Tier</h2>
            <p className="mt-4 text-slate-400">Select the optimal plan for your financial targets and risk appetite.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {INVESTMENT_PLANS.map((plan, idx) => (
              <Card key={plan.id} className={`glass-card flex flex-col justify-between overflow-hidden relative group hover:translate-y-[-6px] transition-all duration-300 ${idx === 1 ? "ring-1 ring-blue-500/40" : ""}`}>
                {/* Top accent bar */}
                <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: plan.color }} />
                {idx === 1 && (
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-blue-600/20 border border-blue-500/30 text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <CardContent className="pt-8">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${plan.color}18`, border: `1px solid ${plan.color}30` }}>
                      <TrendingUp className="h-5 w-5" style={{ color: plan.color }} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider">{plan.name} Plan</p>
                      <span className="text-xs font-semibold rounded-full px-2 py-0.5" style={{ color: plan.color, backgroundColor: `${plan.color}15` }}>
                        {plan.badge}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-baseline mb-2">
                    <span className="text-5xl font-extrabold text-slate-100">{plan.ratePerCycle}%</span>
                    <span className="text-sm text-slate-500 ml-2">/ 2 days</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-5">
                    Min. ${plan.minAmount.toLocaleString()} — Max. ${plan.maxAmount === 10000000 ? "Unlimited" : plan.maxAmount.toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-400 mb-6 leading-relaxed">{plan.description}</p>

                  <ul className="space-y-2.5 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center text-sm text-slate-300 gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: plan.color }} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="p-6 pt-0">
                  <Link href="/register" className="w-full">
                    <Button
                      className="w-full font-semibold transition-all hover:opacity-90 hover:shadow-lg"
                      style={{ backgroundColor: plan.color, boxShadow: `0 4px 20px ${plan.color}30` }}
                    >
                      Get Started — {plan.name}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Security Section ────────────────────────────────── */}
      <section className="py-20 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-400 text-sm font-semibold mb-4">
              <ShieldCheck className="h-4 w-4" />
              Security & Trust
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100 mb-4">
              Your Assets Protected by<br />
              <span className="text-blue-400">Military-Grade Encryption</span>
            </h2>
            <p className="text-slate-400 leading-relaxed mb-8">
              Cybertrunk Investment's infrastructure is built on enterprise-grade security standards, ensuring your funds and personal data are protected at every layer.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <Lock className="h-4 w-4" />, label: "AES-256 Encryption" },
                { icon: <ShieldCheck className="h-4 w-4" />, label: "2FA Protection" },
                { icon: <Globe className="h-4 w-4" />, label: "SSL/TLS Secured" },
                { icon: <BadgeCheck className="h-4 w-4" />, label: "KYC Compliant" },
                { icon: <Activity className="h-4 w-4" />, label: "99.9% Uptime SLA" },
                { icon: <Users className="h-4 w-4" />, label: "24/7 Human Support" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                  <span className="text-emerald-400">{item.icon}</span>
                  <span className="text-sm text-slate-300 font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="rounded-2xl overflow-hidden border border-blue-500/10 shadow-2xl shadow-blue-900/10">
              <Image
                src="/security-shield.png"
                alt="Bank-Grade Security"
                width={580}
                height={460}
                className="w-full object-cover"
              />
            </div>
            <div className="absolute inset-0 rounded-2xl bg-blue-600/5 blur-2xl -z-10" />
          </div>
        </div>
      </section>

      {/* ─── Projected Earnings Calculator ───────────────────── */}
      <section id="calculator" className="py-20 border-t border-slate-800/50 bg-slate-900/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-amber-400 text-sm font-semibold mb-3">
              <BarChart3 className="h-4 w-4" />
              Earnings Calculator
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100">Project Your Returns</h2>
            <p className="mt-3 text-slate-400">Calculate your bi-daily profit and compound interest across any plan.</p>
          </div>

          <Card className="glass-card shadow-2xl relative overflow-hidden border-slate-700/50">
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[80px]" />
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Inputs */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Investment Amount ($)
                    </label>
                    <input
                      type="number"
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(Math.max(10, Number(e.target.value)))}
                      className="w-full h-11 bg-white border border-slate-700 rounded-xl px-4 text-slate-100 focus:outline-none focus:border-blue-500 text-lg transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Select Investment Plan
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {INVESTMENT_PLANS.map((plan) => (
                        <button
                          key={plan.id}
                          onClick={() => setCalcPlan(plan.id)}
                          className={`py-3 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                            calcPlan === plan.id
                              ? "bg-blue-600/15 border-blue-500 text-blue-400"
                              : "bg-white border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-100"
                          }`}
                        >
                          {plan.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                    <div>
                      <span className="block text-sm font-semibold text-slate-100">Enable Compounding</span>
                      <span className="text-xs text-slate-400">Reinvest returns every 2 days</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={calcCompounding}
                        onChange={(e) => setCalcCompounding(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white" />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                      Duration: <span className="text-blue-400">{calcCycles * 2} Days</span> ({calcCycles} cycles)
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="180"
                      step="5"
                      value={calcCycles}
                      onChange={(e) => setCalcCycles(Number(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>10 days</span>
                      <span>360 days</span>
                    </div>
                  </div>
                </div>

                {/* Results */}
                <div className="bg-slate-950/70 border border-slate-700/50 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <LineChart className="h-4 w-4 text-blue-400" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Projected Yields</span>
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: "Principal Investment", value: formatCurrency(calcAmount), color: "text-slate-100" },
                        { label: "Cycle Return Rate", value: `${selectedPlan.ratePerCycle}% / 2 days`, color: "text-blue-400" },
                        { label: "Total Cycles", value: `${calcCycles} cycles`, color: "text-slate-100" },
                        { label: "Mode", value: calcCompounding ? "Compound ∞" : "Simple", color: calcCompounding ? "text-purple-400" : "text-amber-400" },
                        { label: "Total Profit Generated", value: `+${formatCurrency(profit)}`, color: "text-emerald-400 font-extrabold" },
                        { label: "Return on Investment", value: `${roi}%`, color: "text-slate-100" },
                      ].map((row) => (
                        <div key={row.label} className="flex justify-between border-b border-slate-800/50 pb-2.5">
                          <span className="text-xs text-slate-400">{row.label}</span>
                          <span className={`text-xs font-semibold ${row.color}`}>{row.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 text-center pt-5 border-t border-slate-800/50">
                    <p className="text-xs text-slate-500 mb-1">Total Portfolio Value after {calcCycles * 2} days</p>
                    <p className="text-4xl font-black text-slate-100 mb-5">{formatCurrency(total)}</p>
                    <Link href="/register" className="w-full block">
                      <Button className="w-full bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25">
                        <Sparkles className="mr-2 h-4 w-4" /> Open Account & Invest
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ─── Testimonials Section ────────────────────────────── */}
      <section id="testimonials" className="py-20 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-rose-400 text-sm font-semibold mb-3">
              <Star className="h-4 w-4" />
              Investor Stories
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100">Trusted by Thousands</h2>
            <p className="mt-4 text-slate-400">Real results from real investors who let their money work for them.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <Card key={t.name} className="glass-card hover:translate-y-[-4px] transition-all duration-300 flex flex-col">
                <CardContent className="pt-6 flex flex-col flex-1">
                  {/* Stars */}
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(t.stars)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <p className="text-slate-300 text-sm leading-relaxed flex-1 mb-6">"{t.text}"</p>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                    {/* Avatar using the generated image as a sprite */}
                    <div className="h-11 w-11 rounded-full overflow-hidden border-2 border-slate-700 shrink-0 relative">
                      <div
                        className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center text-white font-bold text-lg"
                      >
                        {t.name[0]}
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-100 text-sm">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="mt-16 relative rounded-2xl overflow-hidden border border-blue-500/20 bg-gradient-to-r from-blue-950/40 via-slate-900 to-emerald-950/30 p-10 text-center">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-emerald-500/5" />
            <div className="relative">
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-100 mb-3">
                Ready to Grow Your Wealth?
              </h3>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                Join over 48,000 investors already compounding their way to financial freedom.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-500 px-10 shadow-lg shadow-blue-600/30">
                    Create Free Account <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="border-slate-700 hover:border-blue-500">
                    Sign In to Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────── */}
      <footer className="bg-slate-950 border-t border-slate-800/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-slate-500">
            <div className="flex items-center space-x-2.5">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center shadow-md">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="font-bold text-slate-200 block leading-none">Cybertrunk Investment</span>
                <span className="text-[10px] text-slate-500">Automated Investment Platform</span>
              </div>
            </div>

            <p>© {new Date().getFullYear()} Cybertrunk Investment Inc. All rights reserved.</p>

            <div className="flex space-x-6">
              <a href="#" className="hover:text-slate-100 transition">Privacy Policy</a>
              <a href="#" className="hover:text-slate-100 transition">Terms of Service</a>
              <a href="#" className="hover:text-slate-100 transition">Disclaimer</a>
            </div>
          </div>
          <p className="text-center text-xs text-slate-700 mt-6">
            Investment returns shown are projections and not guaranteed. Past performance does not indicate future results. Invest responsibly.
          </p>
        </div>
      </footer>
    </div>
  );
}
