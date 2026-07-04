// ============================================================
// Cybertrunk Investment – Local File Database Initialization
// ============================================================

import fs from "fs";
import path from "path";

export async function connectDB(): Promise<any> {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Initialize JSON files with empty arrays if they don't exist
  const files = ["users.json", "investments.json", "transactions.json"];
  for (const file of files) {
    const filePath = path.join(dataDir, file);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  console.log("✅ Local JSON Database connected successfully");
  return {} as any;
}
