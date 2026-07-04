// ============================================================
// Cybertrunk Investment – API: Manual / Webhook Cron Trigger
// GET /api/cron
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { runProfitEngine } from "@/lib/profit-engine";

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");
    const secret = process.env.CRON_SECRET;

    // Optional authentication check for security
    if (secret && token !== secret) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    console.log("⏰ [HTTP CRON] Triggering profit engine...");
    const result = await runProfitEngine();

    return NextResponse.json({
      success: true,
      message: "Profit engine executed",
      data: result,
    });
  } catch (err) {
    console.error("Cron route error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
