// ============================================================
// Cybertrunk Investment – API: Investments
// GET  /api/investments   → list user's investments
// POST /api/investments   → create new investment
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Investment from "@/models/Investment";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { INVESTMENT_PLANS } from "@/types";
import { nanoid } from "nanoid";
import { z } from "zod";
import type { ApiResponse } from "@/types";

const CYCLE_DURATION_MS = 48 * 60 * 60 * 1000;

const createInvestmentSchema = z.object({
  planId: z.enum(["basic", "premium", "vip"]),
  amount: z.number().positive().min(100),
  compounding: z.boolean().default(false),
});

// ─── GET: List all investments for current user ──────────────
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as { id: string }).id;
    await connectDB();

    const investments = await Investment.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: investments });
  } catch (err) {
    console.error("GET /api/investments error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// ─── POST: Create a new investment ──────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as { id: string }).id;
    const body = await req.json();
    const parsed = createInvestmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { planId, amount, compounding } = parsed.data;

    // Validate plan
    const plan = INVESTMENT_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ success: false, error: "Invalid plan" }, { status: 400 });
    }

    // Validate amount against plan limits
    if (amount < plan.minAmount) {
      return NextResponse.json(
        { success: false, error: `Minimum investment for ${plan.name} is $${plan.minAmount.toLocaleString()}` },
        { status: 400 }
      );
    }
    if (amount > plan.maxAmount) {
      return NextResponse.json(
        { success: false, error: `Maximum investment for ${plan.name} is $${plan.maxAmount.toLocaleString()}` },
        { status: 400 }
      );
    }

    await connectDB();

    // Check user balance
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }
    if (user.balance < amount) {
      return NextResponse.json(
        { success: false, error: "Insufficient balance. Please deposit funds first." },
        { status: 400 }
      );
    }

    const now = new Date();
    const nextProfitAt = new Date(now.getTime() + CYCLE_DURATION_MS);

    // Deduct from balance and create investment
    await User.findByIdAndUpdate(userId, {
      $inc: { balance: -amount },
    });

    const investment = await Investment.create({
      userId,
      planId,
      planName: plan.label,
      principal: amount,
      currentValue: amount,
      totalProfit: 0,
      rate: plan.ratePerCycle,
      status: "active",
      compounding,
      lastProfitAt: now,
      nextProfitAt,
      startDate: now,
      profitCycles: 0,
    });

    // Record investment transaction
    await Transaction.create({
      userId,
      type: "deposit",
      amount,
      status: "completed",
      description: `Investment in ${plan.label}`,
      reference: `INV-${nanoid(10).toUpperCase()}`,
      processedAt: now,
      metadata: { investmentId: investment._id.toString(), planId },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Investment created successfully!",
        data: investment,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/investments error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
