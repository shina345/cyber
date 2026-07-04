// ============================================================
// Cybertrunk Investment – Profit Engine (Cron Job Logic)
// ============================================================

import { connectDB } from "@/lib/db";
import Investment from "@/models/Investment";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { nanoid } from "nanoid";

const CYCLE_DURATION_MS = 48 * 60 * 60 * 1000; // 48 hours

/**
 * Calculate profit for a single investment cycle.
 * Formula: profit = principal * (rate / 100)
 * If compounding, profit is added back to principal before next cycle.
 */
export function calculateProfit(principal: number, rate: number): number {
  return parseFloat((principal * (rate / 100)).toFixed(2));
}

/**
 * Run the profit engine – processes all due investments.
 * Called by the cron job every hour and by the /api/cron endpoint.
 */
export async function runProfitEngine(): Promise<{
  processed: number;
  totalProfit: number;
  errors: string[];
}> {
  await connectDB();

  const now = new Date();
  const errors: string[] = [];
  let processed = 0;
  let totalProfit = 0;

  // Find all active investments whose nextProfitAt has passed
  const dueInvestments = await Investment.find({
    status: "active",
    nextProfitAt: { $lte: now },
  }).lean();

  console.log(`🔄 Profit engine: found ${dueInvestments.length} due investments`);

  for (const investment of dueInvestments) {
    try {
      const profit = calculateProfit(investment.principal, investment.rate);
      const newCurrentValue = parseFloat(
        (investment.currentValue + profit).toFixed(2)
      );
      const newPrincipal = investment.compounding
        ? parseFloat((investment.principal + profit).toFixed(2))
        : investment.principal;

      // Update the investment
      await Investment.findByIdAndUpdate(investment._id, {
        currentValue: newCurrentValue,
        principal: newPrincipal,
        totalProfit: parseFloat((investment.totalProfit + profit).toFixed(2)),
        lastProfitAt: now.toISOString(),
        nextProfitAt: new Date(now.getTime() + CYCLE_DURATION_MS).toISOString(),
        profitCycles: (investment.profitCycles || 0) + 1,
      });

      // Update user balance and totalProfit
      await User.findByIdAndUpdate(investment.userId, {
        $inc: {
          balance: profit,
          totalProfit: profit,
        },
      });

      // Record profit transaction
      await Transaction.create({
        userId: investment.userId,
        type: "profit",
        amount: profit,
        status: "completed",
        description: `Profit from ${investment.planName} investment`,
        reference: `PROFIT-${nanoid(10).toUpperCase()}`,
        processedAt: now,
        metadata: {
          investmentId: investment._id.toString(),
          planId: investment.planId,
          rate: investment.rate,
          principal: investment.principal,
        },
      });

      processed++;
      totalProfit += profit;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`Investment ${investment._id}: ${msg}`);
      console.error(`❌ Error processing investment ${investment._id}:`, err);
    }
  }

  console.log(
    `✅ Profit engine done: ${processed} processed, $${totalProfit.toFixed(2)} total profit`
  );

  return { processed, totalProfit, errors };
}
