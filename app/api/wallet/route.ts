// ============================================================
// Cybertrunk Investment – API: Wallet (Deposit & Withdraw)
// GET  /api/wallet  → transaction history
// POST /api/wallet/deposit   → add funds
// POST /api/wallet/withdraw  → request withdrawal
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { nanoid } from "nanoid";
import { z } from "zod";

const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;

const depositSchema = z.object({
  amount: z.number().positive().min(10).max(1000000),
});

const withdrawSchema = z.object({
  amount: z.number().positive().min(50).max(500000),
  method: z.enum(["bank", "crypto", "paypal"]).default("bank"),
  details: z.string().min(1).max(200),
});

// ─── GET: Transaction history ────────────────────────────────
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as { id: string }).id;
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Number(searchParams.get("limit") ?? 20));
    const type = searchParams.get("type");

    await connectDB();

    const query: Record<string, unknown> = { userId };
    if (type && type !== "all") query.type = type;

    const [transactions, total, user] = await Promise.all([
      Transaction.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Transaction.countDocuments(query),
      User.findById(userId),
    ]);

    // Compute how many ms remain until the 1-month lock expires
    const firstDepositAt = user?.firstDepositAt
      ? new Date(user.firstDepositAt).getTime()
      : user?.createdAt
      ? new Date(user.createdAt).getTime()
      : Date.now();
    const lockExpiresAt = firstDepositAt + ONE_MONTH_MS;
    const msUntilUnlock = Math.max(0, lockExpiresAt - Date.now());

    return NextResponse.json({
      success: true,
      data: {
        transactions,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        withdrawalLock: {
          locked: msUntilUnlock > 0,
          msUntilUnlock,
          unlocksAt: new Date(lockExpiresAt).toISOString(),
        },
      },
    });
  } catch (err) {
    console.error("GET /api/wallet error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// ─── POST: Deposit (simulated) ───────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as { id: string }).id;
    const body = await req.json();
    const { action } = body;

    await connectDB();

    if (action === "deposit") {
      const parsed = depositSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { amount } = parsed.data;

      // Update user balance and set firstDepositAt if not already set
      const user = await User.findById(userId);
      const updatePayload: Record<string, unknown> = { $inc: { balance: amount, totalDeposited: amount } };
      if (!user?.firstDepositAt) {
        (updatePayload as any).$set = { firstDepositAt: new Date() };
      }
      await User.findByIdAndUpdate(userId, updatePayload);

      // Record transaction
      const txn = await Transaction.create({
        userId,
        type: "deposit",
        amount,
        status: "completed",
        description: "Wallet deposit",
        reference: `DEP-${nanoid(10).toUpperCase()}`,
        processedAt: new Date(),
      });

      return NextResponse.json({
        success: true,
        message: `$${amount.toFixed(2)} added to your wallet!`,
        data: txn,
      });
    }

    if (action === "withdraw") {
      const parsed = withdrawSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { amount, method, details } = parsed.data;

      // Check balance
      const user = await User.findById(userId);
      if (!user || user.balance < amount) {
        return NextResponse.json(
          { success: false, error: "Insufficient balance." },
          { status: 400 }
        );
      }

      // ── 1-Month Withdrawal Lock ──────────────────────────────
      const firstDepositAt = user.firstDepositAt
        ? new Date(user.firstDepositAt).getTime()
        : new Date(user.createdAt).getTime();
      const lockExpiresAt = firstDepositAt + ONE_MONTH_MS;
      if (Date.now() < lockExpiresAt) {
        return NextResponse.json(
          {
            success: false,
            error: "WITHDRAWAL_LOCKED",
            unlocksAt: new Date(lockExpiresAt).toISOString(),
            msUntilUnlock: lockExpiresAt - Date.now(),
          },
          { status: 403 }
        );
      }

      // Deduct balance immediately (pending approval)
      await User.findByIdAndUpdate(userId, {
        $inc: { balance: -amount, totalWithdrawn: amount },
      });

      const txn = await Transaction.create({
        userId,
        type: "withdrawal",
        amount,
        status: "pending",
        description: `Withdrawal via ${method}`,
        reference: `WIT-${nanoid(10).toUpperCase()}`,
        metadata: { method, details },
      });

      return NextResponse.json({
        success: true,
        message: "Withdrawal request submitted! Processing within 24-48 hours.",
        data: txn,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/wallet error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
