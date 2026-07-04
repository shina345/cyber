// ============================================================
// Cybertrunk Investment – NextAuth Configuration
// ============================================================

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { z } from "zod";
import { authConfig } from "./auth.config";

export { authConfig };

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Validate input
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          await connectDB();

          // Look up user by email
          const user = await User.findOne({ email: parsed.data.email });
          if (!user || user.isActive === false) return null;

          const isValid = await user.comparePassword(parsed.data.password);
          if (!isValid) return null;

          // Update last login
          await User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });

          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
          };
        } catch (err) {
          console.error("❌ Database login auth error:", err);
          return null;
        }
      },
    }),
  ],
});
