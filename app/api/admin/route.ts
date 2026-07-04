// ============================================================
// Cybertrunk Investment – API: Admin Endpoints
// GET    /api/admin  → Fetch users, investments, transactions
// POST   /api/admin  → Perform adjustments (balance, approval)
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Investment from "@/models/Investment";
import Transaction from "@/models/Transaction";
import { nanoid } from "nanoid";
import { z } from "zod";
import type { ApiResponse } from "@/types";
import { INVESTMENT_PLANS } from "@/types";

const adjustBalanceSchema = z.object({
  action: z.literal("adjust_balance"),
  userId: z.string(),
  amount: z.number(), // Positive or negative
});

const handleWithdrawalSchema = z.object({
  action: z.literal("handle_withdrawal"),
  transactionId: z.string(),
  status: z.enum(["approved", "rejected"]),
});

const manageInvestmentSchema = z.object({
  action: z.literal("manage_investment"),
  investmentId: z.string().optional(),
  userId: z.string().optional(),
  status: z.enum(["active", "completed", "cancelled"]).optional(),
  planId: z.enum(["basic", "premium", "vip"]).optional(),
  principal: z.number().positive().optional(),
  rate: z.number().nonnegative().optional(),
  compounding: z.boolean().optional(),
});

const createUserSchema = z.object({
  action: z.literal("create_user"),
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["user", "admin"]).default("user"),
  kycStatus: z.enum(["unverified", "pending", "verified", "rejected"]).default("unverified"),
  avatarUrl: z.string().optional(),
});

const adjustMonetarySchema = z.object({
  action: z.literal("adjust_monetary"),
  userId: z.string(),
  balance: z.number(),
  totalProfit: z.number(),
  totalDeposited: z.number(),
  totalWithdrawn: z.number(),
  avatarUrl: z.string().optional(),
});

const updateKycSchema = z.object({
  action: z.literal("update_kyc"),
  userId: z.string(),
  kycStatus: z.enum(["unverified", "pending", "verified", "rejected"]),
});

// ─── GET: Fetch admin reports ────────────────────────────────
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user || (session.user as { role?: string }).role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") ?? "summary";

    await connectDB();

    if (type === "summary") {
      const [totalUsers, totalInvested, totalWithdrawn, pendingWithdrawals] = await Promise.all([
        User.countDocuments({ role: "user" }),
        Investment.aggregate([
          { $match: { status: "active" } },
          { $group: { _id: null, total: { $sum: "$principal" } } },
        ]),
        Transaction.aggregate([
          { $match: { type: "withdrawal", status: "completed" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
        Transaction.find({ type: "withdrawal", status: "pending" })
          .sort({ createdAt: -1 })
          .lean(),
      ]);

      const usersList = await User.find({ role: "user" }).sort({ createdAt: -1 }).limit(10).lean();

      return NextResponse.json({
        success: true,
        data: {
          totalUsers,
          totalInvested: totalInvested[0]?.total ?? 0,
          totalWithdrawn: totalWithdrawn[0]?.total ?? 0,
          pendingWithdrawals,
          recentUsers: usersList,
        },
      });
    }

    if (type === "users") {
      const users = await User.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ success: true, data: users });
    }

    if (type === "investments") {
      const investments = await Investment.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ success: true, data: investments });
    }

    if (type === "transactions") {
      const transactions = await Transaction.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ success: true, data: transactions });
    }

    return NextResponse.json({ success: false, error: "Invalid type parameter" }, { status: 400 });
  } catch (err) {
    console.error("GET /api/admin error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// ─── POST: Administrative adjustments ───────────────────────
export async function POST(req: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const session = await auth();
    if (!session?.user || (session.user as { role?: string }).role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    await connectDB();

    // 1. Adjust Balance/Profits
    if (action === "adjust_balance") {
      const parsed = adjustBalanceSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { userId, amount } = parsed.data;
      const user = await User.findById(userId);
      if (!user) {
        return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
      }

      // Allow adding/subtracting (make sure balance doesn't drop below 0)
      const newBalance = Math.max(0, user.balance + amount);
      const adjustment = newBalance - user.balance;

      await User.findByIdAndUpdate(userId, { balance: newBalance });

      // Record transaction log
      await Transaction.create({
        userId,
        type: adjustment > 0 ? "deposit" : "withdrawal",
        amount: Math.abs(adjustment),
        status: "completed",
        description: `Admin manual balance adjustment: ${adjustment > 0 ? "+" : "-"}$${Math.abs(adjustment)}`,
        reference: `ADJ-${nanoid(10).toUpperCase()}`,
        processedAt: new Date(),
      });

      return NextResponse.json({
        success: true,
        message: `Successfully adjusted balance by $${adjustment.toFixed(2)}. New balance: $${newBalance.toFixed(2)}`,
      });
    }

    // 2. Approve/Reject Withdrawal Requests
    if (action === "handle_withdrawal") {
      const parsed = handleWithdrawalSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { transactionId, status } = parsed.data;
      const txn = await Transaction.findById(transactionId);
      if (!txn || txn.type !== "withdrawal" || txn.status !== "pending") {
        return NextResponse.json({ success: false, error: "Invalid transaction" }, { status: 400 });
      }

      if (status === "approved") {
        await Transaction.findByIdAndUpdate(transactionId, {
          status: "approved",
          processedAt: new Date(),
        });
      } else {
        // Refund withdrawal amount back to user balance
        await User.findByIdAndUpdate(txn.userId, {
          $inc: { balance: txn.amount, totalWithdrawn: -txn.amount },
        });

        await Transaction.findByIdAndUpdate(transactionId, {
          status: "rejected",
          processedAt: new Date(),
        });
      }

      return NextResponse.json({
        success: true,
        message: `Withdrawal request successfully ${status}!`,
      });
    }

    // 3. Edit/Create Investment (Plan Migration & Assignment)
    if (action === "manage_investment") {
      const parsed = manageInvestmentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { investmentId, userId, status, planId, principal, rate, compounding } = parsed.data;
      
      let investment = null;
      if (investmentId) {
        investment = await Investment.findById(investmentId);
      } else if (userId) {
        // Find active investment for the user
        investment = await Investment.findOne({ userId, status: "active" });
      }

      const now = new Date();

      if (!investment) {
        // If no active investment exists, and we have a userId, we create one!
        if (!userId) {
          return NextResponse.json({ success: false, error: "Investment ID or User ID required" }, { status: 400 });
        }
        if (!planId || !principal) {
          return NextResponse.json({ success: false, error: "Plan ID and Principal are required to create a new investment" }, { status: 400 });
        }

        const plan = INVESTMENT_PLANS.find((p) => p.id === planId);
        const finalRate = rate !== undefined ? rate : (plan?.ratePerCycle ?? 0);

        const newInvestment = await Investment.create({
          userId,
          planId,
          planName: plan?.label ?? `${planId.toUpperCase()} Plan`,
          principal,
          currentValue: principal,
          totalProfit: 0,
          rate: finalRate,
          status: status || "active",
          compounding: compounding || false,
          lastProfitAt: now,
          nextProfitAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
          startDate: now,
          profitCycles: 0,
        });

        // Record deposit transaction
        await Transaction.create({
          userId,
          type: "deposit",
          amount: principal,
          status: "completed",
          description: `Investment in ${plan?.label || planId} (Admin created)`,
          reference: `INV-${nanoid(10).toUpperCase()}`,
          processedAt: now,
          metadata: { investmentId: newInvestment._id.toString(), planId },
        });

        return NextResponse.json({
          success: true,
          message: `New investment successfully created and assigned to user.`,
        });
      }

      const updates: Record<string, any> = {};

      if (status && status !== investment.status) {
        updates.status = status;
        // If completing investment, return principal back to user balance (if not compounding)
        if (status === "completed" && investment.status === "active") {
          await User.findByIdAndUpdate(investment.userId, {
            $inc: { balance: investment.principal },
          });
          
          await Transaction.create({
            userId: investment.userId,
            type: "deposit",
            amount: investment.principal,
            status: "completed",
            description: `Principal release from completed investment: ${investment.planName}`,
            reference: `REL-${nanoid(10).toUpperCase()}`,
            processedAt: new Date(),
          });
        }
      }

      if (planId && planId !== investment.planId) {
        const plan = INVESTMENT_PLANS.find((p) => p.id === planId);
        if (plan) {
          updates.planId = planId;
          updates.planName = plan.label;
          // Only update rate if custom rate not provided
          if (rate === undefined) {
            updates.rate = plan.ratePerCycle;
          }
        }
      }

      if (principal !== undefined && principal !== investment.principal) {
        updates.principal = principal;
        // sync currentValue with new principal plus existing profit
        updates.currentValue = principal + (investment.totalProfit || 0);
      }

      if (rate !== undefined) {
        updates.rate = rate;
      }

      if (compounding !== undefined) {
        updates.compounding = compounding;
      }

      if (Object.keys(updates).length > 0) {
        await Investment.findByIdAndUpdate(investment._id, updates);
      }

      return NextResponse.json({
        success: true,
        message: `Investment successfully migrated / updated.`,
      });
    }

    // 4. Create Login / Register User (Admin-created account)
    if (action === "create_user") {
      const parsed = createUserSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { name, email, password, role, kycStatus, avatarUrl } = parsed.data;

      // Check if user already exists
      const existing = await User.findOne({ email });
      if (existing) {
        return NextResponse.json({ success: false, error: "An account with this email already exists." }, { status: 409 });
      }

      const user = await User.create({
        name,
        email,
        password,
        role,
        kycStatus,
        avatarUrl: avatarUrl || "",
        balance: 0,
        totalProfit: 0,
        totalDeposited: 0,
        totalWithdrawn: 0,
      });

      return NextResponse.json({
        success: true,
        message: `Account for ${name} (${email}) created successfully!`,
        data: { id: user._id.toString(), email: user.email },
      });
    }

    // 5. Adjust Monetary Details Directly
    if (action === "adjust_monetary") {
      const parsed = adjustMonetarySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { userId, balance, totalProfit, totalDeposited, totalWithdrawn, avatarUrl } = parsed.data;
      const user = await User.findById(userId);
      if (!user) {
        return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
      }

      // Record a transaction log of the adjustments
      await Transaction.create({
        userId,
        type: "deposit",
        amount: Math.abs(balance - user.balance),
        status: "completed",
        description: `Admin manual monetary adjust. Bal: $${balance}, Profit: $${totalProfit}, Deposited: $${totalDeposited}, Withdrawn: $${totalWithdrawn}`,
        reference: `ADJ-${nanoid(10).toUpperCase()}`,
        processedAt: new Date(),
      });

      await User.findByIdAndUpdate(userId, {
        balance,
        totalProfit,
        totalDeposited,
        totalWithdrawn,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : user.avatarUrl,
      });

      return NextResponse.json({
        success: true,
        message: "User monetary values successfully updated!",
      });
    }

    // 6. Update KYC Status
    if (action === "update_kyc") {
      const parsed = updateKycSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { userId, kycStatus } = parsed.data;
      const user = await User.findById(userId);
      if (!user) {
        return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
      }

      await User.findByIdAndUpdate(userId, { kycStatus });

      return NextResponse.json({
        success: true,
        message: `User KYC status updated to ${kycStatus}!`,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
