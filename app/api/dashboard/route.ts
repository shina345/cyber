// ============================================================
// Cybertrunk Investment – API: Dashboard Stats
// GET /api/dashboard
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Investment from "@/models/Investment";
import Transaction from "@/models/Transaction";
import type { ApiResponse, DashboardStats, ProfitDataPoint } from "@/types";
import { subDays, format, startOfDay, endOfDay } from "date-fns";

export async function GET(req: NextRequest): Promise<NextResponse<ApiResponse<DashboardStats>>> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as { id: string }).id;
    await connectDB();

    const user = await User.findById(userId).lean();
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Active investments count + next profit time
    const activeInvestments = await Investment.find({
      userId,
      status: "active",
    }).lean();

    const nextProfitAt: number | null = activeInvestments.reduce((earliest: number | null, inv: any) => {
      const t = new Date(inv.nextProfitAt).getTime();
      return earliest === null ? t : Math.min(earliest, t);
    }, null as number | null);

    const nextProfitIn = nextProfitAt ? Math.max(0, nextProfitAt - Date.now()) : 0;

    // Build 30-day profit history from transactions
    const thirtyDaysAgo = subDays(new Date(), 30);
    const profitTxns = await Transaction.find({
      userId,
      type: "profit",
      status: "completed",
      createdAt: { $gte: thirtyDaysAgo },
    })
      .sort({ createdAt: 1 })
      .lean();

    // Group by day
    const dailyMap = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const day = format(subDays(new Date(), i), "MMM dd");
      dailyMap.set(day, 0);
    }
    for (const txn of profitTxns) {
      const day = format(new Date(txn.createdAt), "MMM dd");
      dailyMap.set(day, (dailyMap.get(day) ?? 0) + txn.amount);
    }

    // Build cumulative data
    let cumulative = 0;
    const profitHistory: ProfitDataPoint[] = Array.from(dailyMap.entries()).map(
      ([date, profit]) => {
        cumulative += profit;
        return { date, profit, cumulative };
      }
    );

    // Recent transactions
    const recentTransactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        balance: user.balance,
        totalProfit: user.totalProfit,
        totalDeposited: user.totalDeposited,
        totalWithdrawn: user.totalWithdrawn,
        activeInvestments: activeInvestments.length,
        nextProfitIn,
        profitHistory,
        recentTransactions: recentTransactions as never,
      },
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
