// ============================================================
// Cybertrunk Investment – API: User Settings & Profile
// GET    /api/user  → Get user details, referral list, KYC status
// PUT    /api/user  → Update profile or submit KYC
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { z } from "zod";
import type { ApiResponse } from "@/types";

const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).optional(),
});

const submitKycSchema = z.object({
  documentType: z.enum(["passport", "driver_license", "national_id"]),
  documentNumber: z.string().min(5).max(50),
});

export async function GET(): Promise<NextResponse> {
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

    // Find referrals
    const referrals = await User.find({ referredBy: userId })
      .select("name email createdAt kycStatus")
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        user,
        referrals,
      },
    });
  } catch (err) {
    console.error("GET /api/user error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as { id: string }).id;
    const body = await req.json();
    const { action } = body;

    await connectDB();

    if (action === "update_profile") {
      const parsed = updateProfileSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      const { name } = parsed.data;
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: { ...(name ? { name } : {}) } },
        { new: true }
      );

      return NextResponse.json({
        success: true,
        message: "Profile updated successfully!",
        data: user,
      });
    }

    if (action === "submit_kyc") {
      const parsed = submitKycSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }

      // Transition user to pending verification
      const user = await User.findByIdAndUpdate(
        userId,
        {
          $set: { kycStatus: "pending" },
        },
        { new: true }
      );

      return NextResponse.json({
        success: true,
        message: "KYC documents submitted successfully! Our compliance team will review it.",
        data: user,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("PUT /api/user error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
