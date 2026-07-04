// ============================================================
// Cybertrunk Investment – API: User Registration
// POST /api/auth/register
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { z } from "zod";
import type { ApiResponse } from "@/types";

const registerSchema = z.object({
  name: z.string().min(2).max(50).trim(),
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(6).max(100),
  referralCode: z.string().optional(),
});

export async function POST(req: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    await connectDB();

    const { name, email, password, referralCode } = parsed.data;

    // Check for existing user
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Handle referral
    let referrerId: string | undefined;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) {
        referrerId = referrer._id.toString();
        await User.findByIdAndUpdate(referrer._id, {
          $inc: { referralCount: 1 },
        });
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      referredBy: referrerId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully! Please log in.",
        data: { id: user._id.toString(), email: user.email },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
