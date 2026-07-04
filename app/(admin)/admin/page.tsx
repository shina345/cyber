// ============================================================
// Cybertrunk Investment – Admin Console Home (Enhanced & Responsive)
// ============================================================

"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Input,
  Label,
  Badge,
} from "@/components/ui/custom";
import {
  Users,
  Coins,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
  Check,
  X,
  ShieldCheck,
  Search,
  PlusCircle,
  PiggyBank,
  Settings2,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ITransaction, IUser, IInvestment } from "@/types";
import { INVESTMENT_PLANS } from "@/types";
import { Preloader } from "@/components/ui/preloader";

interface AdminSummary {
  totalUsers: number;
  totalInvested: number;
  totalWithdrawn: number;
  pendingWithdrawals: ITransaction[];
  recentUsers: IUser[];
}

export default function AdminPage() {
  const [summary, setSummary] = React.useState<AdminSummary | null>(null);
  const [allUsers, setAllUsers] = React.useState<IUser[]>([]);
  const [allInvestments, setAllInvestments] = React.useState<IInvestment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  // Create User form states
  const [newUserName, setNewUserName] = React.useState("");
  const [newUserEmail, setNewUserEmail] = React.useState("");
  const [newUserPassword, setNewUserPassword] = React.useState("");
  const [newUserRole, setNewUserRole] = React.useState<"user" | "admin">("user");
  const [newUserKyc, setNewUserKyc] = React.useState<"unverified" | "pending" | "verified" | "rejected">("unverified");
  const [newUserAvatarUrl, setNewUserAvatarUrl] = React.useState("");
  const [newUserAvatarUploading, setNewUserAvatarUploading] = React.useState(false);

  // Adjust Monetary parameters states
  const [selectedUserId, setSelectedUserId] = React.useState<string>("");
  const [adjustBalance, setAdjustBalance] = React.useState<string>("");
  const [adjustProfit, setAdjustProfit] = React.useState<string>("");
  const [adjustDeposited, setAdjustDeposited] = React.useState<string>("");
  const [adjustWithdrawn, setAdjustWithdrawn] = React.useState<string>("");
  const [adjustAvatarUrl, setAdjustAvatarUrl] = React.useState<string>("");
  const [adjustAvatarUploading, setAdjustAvatarUploading] = React.useState(false);

  // Migrate Plan parameters states
  const [selectedMigrateUserId, setSelectedMigrateUserId] = React.useState<string>("");
  const [migratePlanId, setMigratePlanId] = React.useState<string>("");
  const [migratePrincipal, setMigratePrincipal] = React.useState<string>("");
  const [migrateRate, setMigrateRate] = React.useState<string>("");
  const [migrateCompounding, setMigrateCompounding] = React.useState<boolean>(false);
  const [migrateStatus, setMigrateStatus] = React.useState<string>("");

  // ── Shared upload helper ──────────────────────────────────
  const uploadAvatar = async (
    file: File,
    setUrl: (url: string) => void,
    setLoading: (v: boolean) => void
  ) => {
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success) {
        setUrl(data.url);
      } else {
        setMessage({ type: "error", text: data.error || "Upload failed" });
      }
    } catch {
      setMessage({ type: "error", text: "Upload failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const [formLoading, setFormLoading] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchAdminData = async () => {
    try {
      const summaryRes = await fetch("/api/admin?type=summary");
      const summaryData = await summaryRes.json();
      if (summaryData.success) {
        setSummary(summaryData.data);
      }

      const usersRes = await fetch("/api/admin?type=users");
      const usersData = await usersRes.json();
      if (usersData.success) {
        setAllUsers(usersData.data);
      }

      const investmentsRes = await fetch("/api/admin?type=investments");
      const investmentsData = await investmentsRes.json();
      if (investmentsData.success) {
        setAllInvestments(investmentsData.data);
      }
    } catch (err) {
      console.error("Error loading admin overview:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchAdminData();
  }, []);

  // Pre-fill monetary edit form when user selection changes
  React.useEffect(() => {
    if (!selectedUserId) {
      setAdjustBalance("");
      setAdjustProfit("");
      setAdjustDeposited("");
      setAdjustWithdrawn("");
      setAdjustAvatarUrl("");
      return;
    }
    const user = allUsers.find((u) => u._id === selectedUserId);
    if (user) {
      setAdjustBalance(user.balance.toString());
      setAdjustProfit(user.totalProfit.toString());
      setAdjustDeposited(user.totalDeposited.toString());
      setAdjustWithdrawn(user.totalWithdrawn.toString());
      setAdjustAvatarUrl(user.avatarUrl || "");
    }
  }, [selectedUserId, allUsers]);

  // Pre-fill plan migration form when user selection changes
  React.useEffect(() => {
    if (!selectedMigrateUserId) {
      setMigratePlanId("");
      setMigratePrincipal("");
      setMigrateRate("");
      setMigrateCompounding(false);
      setMigrateStatus("");
      return;
    }
    const inv = allInvestments.find((i) => i.userId === selectedMigrateUserId && i.status === "active");
    if (inv) {
      setMigratePlanId(inv.planId);
      setMigratePrincipal(inv.principal.toString());
      setMigrateRate(inv.rate.toString());
      setMigrateCompounding(inv.compounding);
      setMigrateStatus(inv.status);
    } else {
      // Default creation settings
      setMigratePlanId("basic");
      setMigratePrincipal("100");
      setMigrateRate("1.2");
      setMigrateCompounding(false);
      setMigrateStatus("active");
    }
  }, [selectedMigrateUserId, allInvestments]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword) return;

    setFormLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_user",
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole,
          kycStatus: newUserKyc,
          avatarUrl: newUserAvatarUrl,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPassword("");
        setNewUserRole("user");
        setNewUserKyc("unverified");
        setNewUserAvatarUrl("");
        fetchAdminData();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to create user." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred during account creation." });
    } finally {
      setFormLoading(false);
    }
  };

  const handleAdjustMonetary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;

    setFormLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "adjust_monetary",
          userId: selectedUserId,
          balance: parseFloat(adjustBalance) || 0,
          totalProfit: parseFloat(adjustProfit) || 0,
          totalDeposited: parseFloat(adjustDeposited) || 0,
          totalWithdrawn: parseFloat(adjustWithdrawn) || 0,
          avatarUrl: adjustAvatarUrl,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setSelectedUserId("");
        fetchAdminData();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update monetary parameters." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred during monetary adjustment." });
    } finally {
      setFormLoading(false);
    }
  };

  const handleMigrateInvestment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMigrateUserId) return;

    setFormLoading(true);
    setMessage(null);

    // Find if user has active investment to send its id, otherwise let backend create it using userId
    const activeInv = allInvestments.find((i) => i.userId === selectedMigrateUserId && i.status === "active");

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manage_investment",
          investmentId: activeInv?._id,
          userId: selectedMigrateUserId,
          planId: migratePlanId,
          principal: parseFloat(migratePrincipal) || 0,
          rate: parseFloat(migrateRate) || 0,
          compounding: migrateCompounding,
          status: migrateStatus,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setSelectedMigrateUserId("");
        fetchAdminData();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to migrate investment." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred during investment plan migration." });
    } finally {
      setFormLoading(false);
    }
  };

  const handleKycStatusToggle = async (userId: string, currentStatus: string) => {
    setFormLoading(true);
    const statuses: Array<"unverified" | "pending" | "verified" | "rejected"> = [
      "unverified",
      "pending",
      "verified",
      "rejected",
    ];
    const nextIndex = (statuses.indexOf(currentStatus as any) + 1) % statuses.length;
    const nextStatus = statuses[nextIndex];

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_kyc",
          userId,
          kycStatus: nextStatus,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
      } else {
        alert(data.error || "Failed to update KYC status.");
      }
    } catch (err) {
      console.error("KYC update error:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleWithdrawalAction = async (transactionId: string, status: "approved" | "rejected") => {
    setFormLoading(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "handle_withdrawal",
          transactionId,
          status,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
      } else {
        alert(data.error || "Failed to process withdrawal action.");
      }
    } catch (err) {
      console.error("Error processing withdrawal action:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const filteredUsers = allUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <Preloader fullscreen message="Establishing secure admin connection..." />;
  }

  return (
    <div className="space-y-8 max-w-full text-slate-300 font-mono">
      {/* ─── Admin Overview Cards ──────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="admin-card border-amber-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-500/70">Total Users</span>
            <Users className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">{summary?.totalUsers} members</div>
            <p className="text-[10px] text-slate-500 mt-1 uppercase">Active platform accounts</p>
          </CardContent>
        </Card>

        <Card className="admin-card border-emerald-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500/70">Total Assets Invested</span>
            <Coins className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-emerald-400">
              {formatCurrency(summary?.totalInvested || 0)}
            </div>
            <p className="text-[10px] text-slate-500 mt-1 uppercase">Currently yield generating</p>
          </CardContent>
        </Card>

        <Card className="admin-card border-red-500/20 sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold uppercase tracking-wider text-red-500/70">Total Settled Payouts</span>
            <ArrowUpRight className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-red-400">
              {formatCurrency(summary?.totalWithdrawn || 0)}
            </div>
            <p className="text-[10px] text-slate-500 mt-1 uppercase">Disbursed lifetime payout capital</p>
          </CardContent>
        </Card>
      </div>

      {/* ─── Global Message Banner ────────────────────────────── */}
      {message && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-3 ${
            message.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span className="font-bold uppercase tracking-wider">{message.text}</span>
        </div>
      )}

      {/* ─── Forms Section: Responsive Grid ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {/* Create / Register User Form */}
        <Card className="admin-card flex flex-col justify-between">
          <div>
            <CardHeader className="border-b border-slate-800/80 pb-4 mb-4">
              <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-amber-500">
                <PlusCircle className="h-4 w-4" />
                Register New User
              </CardTitle>
              <CardDescription className="text-[10px] text-slate-500">Create credentials and establish login capability directly.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-name" className="text-slate-400 uppercase text-[10px]">Full Name</Label>
                    <Input
                      id="new-name"
                      placeholder="John Doe"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-email" className="text-slate-400 uppercase text-[10px]">Email Address</Label>
                    <Input
                      id="new-email"
                      type="email"
                      placeholder="john@example.com"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password" className="text-slate-400 uppercase text-[10px]">Secure Password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-role" className="text-slate-400 uppercase text-[10px]">Account Role</Label>
                    <select
                      id="new-role"
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as any)}
                      className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="user">User / Investor</option>
                      <option value="admin">Platform Admin</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-kyc" className="text-slate-400 uppercase text-[10px]">KYC Verification State</Label>
                    <select
                      id="new-kyc"
                      value={newUserKyc}
                      onChange={(e) => setNewUserKyc(e.target.value as any)}
                      className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="unverified">Unverified</option>
                      <option value="pending">Pending Review</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-400 uppercase text-[10px]">Profile Picture</Label>
                  <div className="flex items-center gap-4">
                    {/* Preview circle */}
                    <div className="h-16 w-16 rounded-full border border-dashed border-slate-800 overflow-hidden shrink-0 flex items-center justify-center bg-slate-950">
                      {newUserAvatarUrl ? (
                        <img src={newUserAvatarUrl} alt="Preview" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-slate-600 text-[10px] text-center px-1">No image</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label
                        htmlFor="new-avatar-file"
                        className={`flex items-center justify-center gap-2 h-10 w-full rounded-lg border border-dashed border-slate-800 bg-slate-950 text-xs font-semibold cursor-pointer hover:border-amber-500 hover:text-amber-500 transition-colors ${
                          newUserAvatarUploading ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        {newUserAvatarUploading ? "Uploading..." : "📁 Choose file"}
                      </label>
                      <input
                        id="new-avatar-file"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={newUserAvatarUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadAvatar(f, setNewUserAvatarUrl, setNewUserAvatarUploading);
                        }}
                      />
                      {newUserAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => setNewUserAvatarUrl("")}
                          className="text-[10px] text-red-400 hover:text-red-300 transition-colors uppercase font-bold"
                        >
                          ✕ Remove picture
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase tracking-wider mt-4" disabled={formLoading}>
                  {formLoading ? "Creating..." : "Register Account"}
                </Button>
              </form>
            </CardContent>
          </div>
        </Card>

        {/* Adjust Monetary Values Form */}
        <Card className="admin-card flex flex-col justify-between">
          <div>
            <CardHeader className="border-b border-slate-800/80 pb-4 mb-4">
              <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-amber-500">
                <Settings2 className="h-4 w-4" />
                Manipulate Assets
              </CardTitle>
              <CardDescription className="text-[10px] text-slate-500">Directly modify balances, total profits, deposits, and withdrawals.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdjustMonetary} className="space-y-4 text-xs">
                <div className="space-y-2">
                  <Label htmlFor="adjust-user" className="text-slate-400 uppercase text-[10px]">Select User Account</Label>
                  <select
                    id="adjust-user"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    required
                  >
                    <option value="">-- Choose User --</option>
                    {allUsers.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="adjust-bal" className="text-slate-400 uppercase text-[10px]">Wallet Balance ($)</Label>
                    <Input
                      id="adjust-bal"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={adjustBalance}
                      onChange={(e) => setAdjustBalance(e.target.value)}
                      disabled={!selectedUserId}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adjust-prof" className="text-slate-400 uppercase text-[10px]">Total Profit ($)</Label>
                    <Input
                      id="adjust-prof"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={adjustProfit}
                      onChange={(e) => setAdjustProfit(e.target.value)}
                      disabled={!selectedUserId}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="adjust-dep" className="text-slate-400 uppercase text-[10px]">Total Deposited ($)</Label>
                    <Input
                      id="adjust-dep"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={adjustDeposited}
                      onChange={(e) => setAdjustDeposited(e.target.value)}
                      disabled={!selectedUserId}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adjust-with" className="text-slate-400 uppercase text-[10px]">Total Withdrawn ($)</Label>
                    <Input
                      id="adjust-with"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={adjustWithdrawn}
                      onChange={(e) => setAdjustWithdrawn(e.target.value)}
                      disabled={!selectedUserId}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-400 uppercase text-[10px]">Profile Picture</Label>
                  <div className="flex items-center gap-4">
                    {/* Preview circle */}
                    <div className="h-16 w-16 rounded-full border border-dashed border-slate-800 overflow-hidden shrink-0 flex items-center justify-center bg-slate-950">
                      {adjustAvatarUrl ? (
                        <img src={adjustAvatarUrl} alt="Preview" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-slate-600 text-[10px] text-center px-1">No image</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label
                        htmlFor="adjust-avatar-file"
                        className={`flex items-center justify-center gap-2 h-10 w-full rounded-lg border border-dashed border-slate-800 bg-slate-950 text-xs font-semibold cursor-pointer hover:border-amber-500 hover:text-amber-500 transition-colors ${
                          !selectedUserId || adjustAvatarUploading ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        {adjustAvatarUploading ? "Uploading..." : "📁 Choose file"}
                      </label>
                      <input
                        id="adjust-avatar-file"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={!selectedUserId || adjustAvatarUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadAvatar(f, setAdjustAvatarUrl, setAdjustAvatarUploading);
                        }}
                      />
                      {adjustAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => setAdjustAvatarUrl("")}
                          className="text-[10px] text-red-400 hover:text-red-300 transition-colors uppercase font-bold"
                        >
                          ✕ Remove picture
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase tracking-wider mt-4" disabled={formLoading || !selectedUserId}>
                  {formLoading ? "Saving Updates..." : "Save Monetary Parameters"}
                </Button>
              </form>
            </CardContent>
          </div>
        </Card>

        {/* Migrate Investment Plan Form */}
        <Card className="admin-card flex flex-col justify-between">
          <div>
            <CardHeader className="border-b border-slate-800/80 pb-4 mb-4">
              <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-amber-500">
                <TrendingUp className="h-4 w-4" />
                Migrate / Assign Investment
              </CardTitle>
              <CardDescription className="text-[10px] text-slate-500">
                Select any user to update their active plan — or create a new investment for users who don't have one yet.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMigrateInvestment} className="space-y-4 text-xs">
                <div className="space-y-2">
                  <Label htmlFor="migrate-user" className="text-slate-400 uppercase text-[10px]">Select User Account</Label>
                  <select
                    id="migrate-user"
                    value={selectedMigrateUserId}
                    onChange={(e) => setSelectedMigrateUserId(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    required
                  >
                    <option value="">-- Choose User --</option>
                    {allUsers.filter((u) => u.role === "user").map((u) => {
                      const hasInv = allInvestments.some((i) => i.userId === u._id && i.status === "active");
                      return (
                        <option key={u._id} value={u._id}>
                          {u.name} ({u.email}){hasInv ? " — has active plan" : " — no active plan"}
                        </option>
                      );
                    })}
                  </select>
                  {selectedMigrateUserId && (
                    <p className="text-[10px] font-mono mt-1 px-1">
                      {allInvestments.some((i) => i.userId === selectedMigrateUserId && i.status === "active")
                        ? <span className="text-amber-400">⟳ Will UPDATE existing active investment</span>
                        : <span className="text-emerald-400">＋ Will CREATE a new investment for this user</span>}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="migrate-plan" className="text-slate-400 uppercase text-[10px]">Target Plan</Label>
                    <select
                      id="migrate-plan"
                      value={migratePlanId}
                      onChange={(e) => {
                        const nextPlanId = e.target.value;
                        setMigratePlanId(nextPlanId);
                        const plan = INVESTMENT_PLANS.find((p) => p.id === nextPlanId);
                        if (plan) setMigrateRate(plan.ratePerCycle.toString());
                      }}
                      disabled={!selectedMigrateUserId}
                      className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-40"
                      required
                    >
                      <option value="basic">Basic Plan (1.2% / 2d)</option>
                      <option value="premium">Premium Plan (2.1% / 2d)</option>
                      <option value="vip">VIP Plan (3.0% / 2d)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="migrate-status" className="text-slate-400 uppercase text-[10px]">Status</Label>
                    <select
                      id="migrate-status"
                      value={migrateStatus}
                      onChange={(e) => setMigrateStatus(e.target.value)}
                      disabled={!selectedMigrateUserId}
                      className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-40"
                      required
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="migrate-principal" className="text-slate-400 uppercase text-[10px]">Principal ($)</Label>
                    <Input
                      id="migrate-principal"
                      type="number"
                      step="0.01"
                      min="1"
                      placeholder="0.00"
                      value={migratePrincipal}
                      onChange={(e) => setMigratePrincipal(e.target.value)}
                      disabled={!selectedMigrateUserId}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs disabled:opacity-40"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="migrate-rate" className="text-slate-400 uppercase text-[10px]">Yield Rate (%)</Label>
                    <Input
                      id="migrate-rate"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={migrateRate}
                      onChange={(e) => setMigrateRate(e.target.value)}
                      disabled={!selectedMigrateUserId}
                      className="bg-slate-950 border-slate-800 text-slate-100 focus:border-amber-500 text-xs disabled:opacity-40"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-slate-950">
                  <div className="space-y-0.5">
                    <Label htmlFor="migrate-comp" className="cursor-pointer font-bold text-slate-400 uppercase text-[10px]">Compounding</Label>
                    <p className="text-[9px] text-slate-500 lowercase">Reinvest returns automatically</p>
                  </div>
                  <input
                    id="migrate-comp"
                    type="checkbox"
                    checked={migrateCompounding}
                    onChange={(e) => setMigrateCompounding(e.target.checked)}
                    disabled={!selectedMigrateUserId}
                    className="h-5 w-5 rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-amber-500/30 focus:ring-offset-0 cursor-pointer disabled:opacity-40"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-black font-bold uppercase tracking-wider mt-4"
                  disabled={formLoading || !selectedMigrateUserId}
                >
                  {formLoading
                    ? "Processing..."
                    : allInvestments.some((i) => i.userId === selectedMigrateUserId && i.status === "active")
                    ? "Update Investment"
                    : "Create & Assign Investment"}
                </Button>
              </form>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* ─── Active Investments Index ──────────────────────────── */}
      <Card className="admin-card border-slate-800">
        <CardHeader className="border-b border-slate-800/80 pb-4 mb-4">
          <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-500">Active Investment Plans</CardTitle>
          <CardDescription className="text-[10px] text-slate-500">All active yield-bearing portfolios running on the ledger.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-left text-xs border-collapse min-w-[750px] font-mono">
              <thead>
                <tr className="border-b border-slate-800 pb-3 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-2">Investor</th>
                  <th className="py-3 px-2">Plan</th>
                  <th className="py-3 px-2 text-right">Principal</th>
                  <th className="py-3 px-2 text-right">Total Yield</th>
                  <th className="py-3 px-2 text-right">Rate</th>
                  <th className="py-3 px-2 text-center">Compounding</th>
                  <th className="py-3 px-2 text-center">Status</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {allInvestments.length > 0 ? (
                  allInvestments.map((inv) => {
                    const investor = allUsers.find((u) => u._id === inv.userId);
                    return (
                      <tr key={inv._id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-2">
                          <p className="font-bold text-slate-200">{investor?.name || "Unknown"}</p>
                          <span className="text-slate-500 text-[10px]">{investor?.email}</span>
                        </td>
                        <td className="py-3 px-2 font-bold text-slate-300">
                          {inv.planName}
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-slate-200">
                          {formatCurrency(inv.principal)}
                        </td>
                        <td className="py-3 px-2 text-right font-black text-emerald-400">
                          +{formatCurrency(inv.totalProfit)}
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-amber-500/95">
                          {inv.rate}%
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${inv.compounding ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-slate-950 text-slate-600 border border-slate-800"}`}>
                            {inv.compounding ? "ON" : "OFF"}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${inv.status === "active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-950 text-slate-500 border border-slate-800"}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-800 bg-slate-950 text-[10px] font-bold text-slate-400 hover:border-amber-500 hover:text-amber-500"
                            onClick={() => {
                              setSelectedMigrateUserId(inv.userId);
                              document.getElementById("migrate-user")?.scrollIntoView({ behavior: "smooth", block: "center" });
                            }}
                          >
                            Migrate Plan
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-slate-600">
                      No active investments.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ─── Pending Withdrawal Requests ───────────────────────── */}
      <Card className="admin-card border-slate-800">
        <CardHeader className="border-b border-slate-800/80 pb-4 mb-4">
          <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-500">Pending Withdrawals</CardTitle>
          <CardDescription className="text-[10px] text-slate-500">Review and settle pending payout request tickets.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-left text-xs border-collapse min-w-[600px] font-mono">
              <thead>
                <tr className="border-b border-slate-800 pb-3 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Account Details</th>
                  <th className="py-3 px-2 text-right">Amount</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {summary && summary.pendingWithdrawals.length > 0 ? (
                  summary.pendingWithdrawals.map((txn) => {
                    const meta = txn.metadata as any;
                    return (
                      <tr key={txn._id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-2 text-slate-550">{formatDate(txn.createdAt)}</td>
                        <td className="py-3 px-2 text-slate-400">
                          <span className="font-bold text-amber-500 block uppercase tracking-wider text-[9px]">
                            {meta?.method} Transfer
                          </span>
                          <span>{meta?.details}</span>
                        </td>
                        <td className="py-3 px-2 text-right font-black text-red-400">
                          {formatCurrency(txn.amount)}
                        </td>
                        <td className="py-3 px-2 text-right space-x-2">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-[10px] uppercase"
                            onClick={() => handleWithdrawalAction(txn._id, "approved")}
                            disabled={formLoading}
                          >
                            <Check className="h-3 w-3 mr-1" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="text-[10px] font-bold uppercase"
                            onClick={() => handleWithdrawalAction(txn._id, "rejected")}
                            disabled={formLoading}
                          >
                            <X className="h-3 w-3 mr-1" /> Reject
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-600">
                      No pending withdrawal requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ─── Search & Member Index ────────────────────────────── */}
      <Card className="admin-card border-slate-800">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-4">
          <div>
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-500">Member Directory</CardTitle>
            <CardDescription className="text-[10px] text-slate-500">Monitor balances, toggle KYC states, and configure user accounts.</CardDescription>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-600" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-950 border-slate-850 focus:border-amber-500 text-xs text-slate-100 font-mono"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-left text-xs border-collapse min-w-[900px] font-mono">
              <thead>
                <tr className="border-b border-slate-800 pb-3 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-2">Member</th>
                  <th className="py-3 px-2">Role</th>
                  <th className="py-3 px-2">KYC Status</th>
                  <th className="py-3 px-2">Wallet Balance</th>
                  <th className="py-3 px-2">Total Yields</th>
                  <th className="py-3 px-2">Total Deposited</th>
                  <th className="py-3 px-2">Total Withdrawn</th>
                  <th className="py-3 px-2 text-right">Quick Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-2">
                        <p className="font-bold text-slate-200">{user.name}</p>
                        <span className="text-slate-550 text-[10px]">{user.email}</span>
                      </td>
                      <td className="py-3 px-2 uppercase font-bold text-[10px] text-amber-500">
                        {user.role}
                      </td>
                      <td className="py-3 px-2">
                        <button
                          onClick={() => handleKycStatusToggle(user._id, user.kycStatus)}
                          disabled={formLoading}
                          title="Click to toggle status"
                          className="hover:scale-105 active:scale-95 transition-all duration-150 block"
                        >
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase cursor-pointer ${
                            user.kycStatus === "verified"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25"
                              : user.kycStatus === "pending"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/25"
                              : user.kycStatus === "rejected"
                              ? "bg-red-500/10 text-red-400 border border-red-500/25"
                              : "bg-slate-950 text-slate-500 border border-slate-850"
                          }`}>
                            {user.kycStatus}
                          </span>
                        </button>
                      </td>
                      <td className="py-3 px-2 font-bold text-slate-200">{formatCurrency(user.balance)}</td>
                      <td className="py-3 px-2 font-black text-emerald-400">+{formatCurrency(user.totalProfit)}</td>
                      <td className="py-3 px-2 text-slate-400">{formatCurrency(user.totalDeposited)}</td>
                      <td className="py-3 px-2 text-slate-500">{formatCurrency(user.totalWithdrawn)}</td>
                      <td className="py-3 px-2 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-slate-800 bg-slate-950 text-[10px] font-bold text-slate-400 hover:border-amber-500 hover:text-amber-500"
                          onClick={() => setSelectedUserId(user._id)}
                        >
                          Modify Assets
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-slate-600">
                      No members matched your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
