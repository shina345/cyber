// ============================================================
// Cybertrunk Investment – Seed Script (Initial Data)
// ============================================================

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Investment from "@/models/Investment";
import Transaction from "@/models/Transaction";
import { nanoid } from "nanoid";

export async function seedDatabase(): Promise<void> {
  await connectDB();

  // Ensure a dedicated admin account exists
  const adminExists = await User.findOne({ email: "admin@cybertrunk.com" });
  if (!adminExists) {
    console.log("🌱 Seeding admin@cybertrunk.com account...");
    await User.create({
      _id: "adminuser1",
      name: "Cybertrunk Admin",
      email: "admin@cybertrunk.com",
      password: "adminpassword2026", // Will be auto-hashed by local-db.ts
      role: "admin",
      balance: 100000,
      totalProfit: 0,
      totalDeposited: 100000,
      totalWithdrawn: 0,
      kycStatus: "verified",
      referralCode: "CYBERADMIN",
      firstDepositAt: new Date().toISOString(),
    });
    console.log("✅ Seeded admin@cybertrunk.com account");
  }

  // Ensure investor23@gmail.com user exists as a regular investor
  const investorExists = await User.findOne({ email: "investor23@gmail.com" });
  if (!investorExists) {
    console.log("🌱 Seeding investor23@gmail.com account...");
    await User.create({
      _id: "inv23user1",
      name: "Investor 23",
      email: "investor23@gmail.com",
      password: "investor2233", // Will be auto-hashed by local-db.ts
      role: "user",
      balance: 1500,
      totalProfit: 0,
      totalDeposited: 1500,
      totalWithdrawn: 0,
      kycStatus: "verified",
      referralCode: "GWINV2300",
      firstDepositAt: new Date().toISOString(),
    });

    const now = new Date();
    await Investment.create({
      _id: "inv23inv01",
      userId: "inv23user1",
      planId: "basic",
      planName: "Basic Plan",
      principal: 1500,
      currentValue: 1500,
      totalProfit: 0,
      rate: 1.2,
      status: "active",
      compounding: false,
      lastProfitAt: now.toISOString(),
      nextProfitAt: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(),
      startDate: now.toISOString(),
      profitCycles: 0,
    });

    await Transaction.create({
      userId: "inv23user1",
      type: "deposit",
      amount: 1500,
      status: "completed",
      description: "Investment in Basic Plan",
      reference: `INV-${nanoid(10).toUpperCase()}`,
      processedAt: now,
    });

    console.log("✅ Seeded investor23@gmail.com user and investment");
  } else {
    // If they were previously set to admin, downgrade them back to user
    if (investorExists.role === "admin") {
      await User.findByIdAndUpdate(investorExists._id, { role: "user" });
      console.log("🔄 investor23@gmail.com role corrected to user");
    }
  }
}
