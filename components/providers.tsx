// ============================================================
// Cybertrunk Investment – Auth & Theme Providers
// ============================================================

"use client";

import * as React from "react";
import { SessionProvider } from "next-auth/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  );
}
