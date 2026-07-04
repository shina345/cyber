// ============================================================
// Cybertrunk Investment – Zustand Global Store
// ============================================================

import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";

interface UserState {
  balance: number;
  totalProfit: number;
  activeInvestments: number;
  nextProfitAt: number | null; // timestamp ms
}

interface AppStore {
  // User financial data
  user: UserState | null;
  setUser: (data: UserState) => void;
  clearUser: () => void;

  // UI state
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Loading states
  loading: {
    dashboard: boolean;
    investments: boolean;
    wallet: boolean;
  };
  setLoading: (key: keyof AppStore["loading"], value: boolean) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (n: Omit<Notification, "id">) => void;
  removeNotification: (id: string) => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (set) => ({
        // ─── User ────────────────────────────────────────────
        user: null,
        setUser: (data) => set({ user: data }),
        clearUser: () => set({ user: null }),

        // ─── Sidebar ─────────────────────────────────────────
        sidebarOpen: true,
        toggleSidebar: () =>
          set((state) => ({ sidebarOpen: !state.sidebarOpen })),
        setSidebarOpen: (open) => set({ sidebarOpen: open }),

        // ─── Loading ─────────────────────────────────────────
        loading: {
          dashboard: false,
          investments: false,
          wallet: false,
        },
        setLoading: (key, value) =>
          set((state) => ({
            loading: { ...state.loading, [key]: value },
          })),

        // ─── Notifications ───────────────────────────────────
        notifications: [],
        addNotification: (n) =>
          set((state) => ({
            notifications: [
              ...state.notifications,
              { ...n, id: Math.random().toString(36).substring(2) },
            ],
          })),
        removeNotification: (id) =>
          set((state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
          })),
      }),
      {
        name: "Cybertrunk Investment-store",
        partialize: (state) => ({ sidebarOpen: state.sidebarOpen }),
      }
    )
  )
);
