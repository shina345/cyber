// ============================================================
// Cybertrunk Investment – Shared TypeScript Types
// ============================================================

export type UserRole = "user" | "admin";
export type InvestmentStatus = "active" | "completed" | "cancelled";
export type TransactionType = "deposit" | "withdrawal" | "profit" | "referral";
export type TransactionStatus = "pending" | "approved" | "rejected" | "completed";
export type KYCStatus = "unverified" | "pending" | "verified" | "rejected";

// ─── Investment Plans ─────────────────────────────────────────
export interface InvestmentPlan {
  id: string;
  name: string;
  label: string;
  ratePerCycle: number; // % per 2-day cycle
  minAmount: number;
  maxAmount: number;
  color: string;
  badge: string;
  description: string;
  features: string[];
}

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: "basic",
    name: "Basic",
    label: "Basic Plan",
    ratePerCycle: 1.2,
    minAmount: 100,
    maxAmount: 199,
    color: "#3B82F6",
    badge: "Starter",
    description: "Perfect for beginners starting their investment journey.",
    features: [
      "1.2% profit every 2 days",
      "$100 per 2-day cycle",
      "Withdraw anytime",
      "Email notifications",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    label: "Premium Plan",
    ratePerCycle: 2.1,
    minAmount: 200,
    maxAmount: 499,
    color: "#8B5CF6",
    badge: "Popular",
    description: "Our most popular plan for serious investors.",
    features: [
      "2.1% profit every 2 days",
      "$200 per 2-day cycle",
      "Priority withdrawals",
      "Dedicated support",
    ],
  },
  {
    id: "vip",
    name: "VIP",
    label: "VIP Plan",
    ratePerCycle: 3.0,
    minAmount: 500,
    maxAmount: 10000000,
    color: "#F59E0B",
    badge: "Elite",
    description: "Maximum returns for high-net-worth investors.",
    features: [
      "3.0% profit every 2 days",
      "$500 per 2-day cycle",
      "Instant withdrawals",
      "Personal account manager",
    ],
  },
];

// ─── Database Document Interfaces ────────────────────────────
export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  balance: number;
  totalProfit: number;
  totalDeposited: number;
  totalWithdrawn: number;
  referralCode: string;
  referredBy?: string;
  referralCount: number;
  referralEarnings: number;
  kycStatus: KYCStatus;
  avatarUrl?: string;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInvestment {
  _id: string;
  userId: string;
  planId: string;
  planName: string;
  principal: number;
  currentValue: number;
  totalProfit: number;
  rate: number; // % per 2-day cycle
  status: InvestmentStatus;
  compounding: boolean;
  lastProfitAt: Date;
  nextProfitAt: Date;
  startDate: Date;
  endDate?: Date;
  profitCycles: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITransaction {
  _id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  description: string;
  reference: string;
  metadata?: Record<string, unknown>;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ─── API Response Types ────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// ─── Dashboard Stats ───────────────────────────────────────────
export interface DashboardStats {
  balance: number;
  totalProfit: number;
  totalDeposited: number;
  totalWithdrawn: number;
  activeInvestments: number;
  nextProfitIn: number; // milliseconds until next profit
  profitHistory: ProfitDataPoint[];
  recentTransactions: ITransaction[];
}

export interface ProfitDataPoint {
  date: string;
  profit: number;
  cumulative: number;
}

// ─── Session / Auth Types ──────────────────────────────────────
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
