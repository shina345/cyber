// ============================================================
// Cybertrunk Investment – node-cron Scheduler (Server Singleton)
// ============================================================

// This module is imported by the custom instrumentation hook
// (instrumentation.ts) to ensure it runs once on server start.

import cron from "node-cron";
import { runProfitEngine } from "@/lib/profit-engine";

let isScheduled = false;

/**
 * Start the profit cron job.
 * Runs every hour and processes any due investments.
 * The check is safe to run frequently – only investments whose
 * nextProfitAt <= now will be processed.
 */
export function startCronJobs(): void {
  if (isScheduled) {
    console.log("⏰ Cron jobs already scheduled, skipping.");
    return;
  }

  // Run every hour at minute 0
  cron.schedule("0 * * * *", async () => {
    console.log(`⏰ [CRON] Running profit engine at ${new Date().toISOString()}`);
    try {
      const result = await runProfitEngine();
      console.log(`⏰ [CRON] Profit engine result:`, result);
    } catch (err) {
      console.error("❌ [CRON] Profit engine failed:", err);
    }
  });

  // Also run once on startup to catch any missed cycles after restart
  setTimeout(async () => {
    console.log("🚀 Running startup profit check...");
    try {
      await runProfitEngine();
    } catch (err) {
      console.error("❌ Startup profit check failed:", err);
    }
  }, 5000);

  isScheduled = true;
  console.log("✅ Cron jobs scheduled (profit engine: every hour)");
}
