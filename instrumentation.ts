// ============================================================
// Cybertrunk Investment – Next.js Instrumentation (Server Startup Hook)
// Initializes the cron job once when the server starts.
// ============================================================

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startCronJobs } = await import("./lib/cron");
    const { seedDatabase } = await import("./lib/seed");

    // Seed database on first run
    try {
      await seedDatabase();
    } catch (err) {
      console.error("❌ Database seeding failed:", err);
    }

    // Start cron job scheduler
    startCronJobs();
  }
}
