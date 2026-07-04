// ============================================================
// Cybertrunk Investment – User Profile & Referral Settings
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
  User,
  ShieldAlert,
  ShieldCheck,
  CheckCircle,
  Copy,
  Users,
  Coins,
  Globe,
  Clock,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

interface ReferralUser {
  name: string;
  email: string;
  createdAt: string;
  kycStatus: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = React.useState<any>(null);
  const [referrals, setReferrals] = React.useState<ReferralUser[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Forms
  const [name, setName] = React.useState("");
  const [kycType, setKycType] = React.useState("passport");
  const [kycNumber, setKycNumber] = React.useState("");

  const [formLoading, setFormLoading] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = React.useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/user");
      const data = await res.json();
      if (data.success) {
        setProfile(data.data.user);
        setReferrals(data.data.referrals);
        setName(data.data.user.name);
      }
    } catch (err) {
      console.error("Error loading user profile:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          name,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        fetchProfile();
      } else {
        setMessage({ type: "error", text: data.error || "Profile update failed." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setFormLoading(false);
    }
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_kyc",
          documentType: kycType,
          documentNumber: kycNumber,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setKycNumber("");
        fetchProfile();
      } else {
        setMessage({ type: "error", text: data.error || "KYC submission failed." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setFormLoading(false);
    }
  };

  const copyReferralLink = () => {
    if (!profile) return;
    const link = `${window.location.origin}/register?ref=${profile.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading profile data...</div>;
  }

  if (!profile) {
    return <div className="text-center py-12 text-slate-500">Failed to load profile.</div>;
  }

  return (
    <div className="space-y-8">
      {/* ─── Profile Header Info ──────────────────────────────── */}
      <div className="flex flex-col md:flex-row items-center justify-between p-6 rounded-xl border border-slate-800 bg-slate-950/40 backdrop-blur-md gap-4">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-full overflow-hidden border border-slate-700 shrink-0">
            <img
              src={profile.avatarUrl || "/default-avatar.png"}
              alt="Profile Picture"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">{profile.name}</h2>
            <span className="text-xs text-slate-500 block">{profile.email}</span>
            <span className="text-xs font-semibold text-slate-400 mt-1 block capitalize">
              Role: <span className="text-blue-400 font-bold">{profile.role}</span>
            </span>
          </div>
        </div>

        <div>
          {profile.kycStatus === "verified" ? (
            <div className="flex items-center space-x-1.5 text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 text-xs font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>KYC Verified</span>
            </div>
          ) : profile.kycStatus === "pending" ? (
            <div className="flex items-center space-x-1.5 text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20 text-xs font-bold">
              <Clock className="h-4 w-4 animate-pulse" />
              <span>KYC Review Pending</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/20 text-xs font-bold">
              <ShieldAlert className="h-4 w-4 animate-bounce" />
              <span>KYC Unverified</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings Form */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
              <CardDescription>Update your personal information settings.</CardDescription>
            </CardHeader>
            <CardContent>
              {message && message.text.includes("updated") && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg p-3 text-sm mb-4">
                  {message.text}
                </div>
              )}
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="profile-name">Full Name</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={formLoading}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-email">Email Address</Label>
                  <Input id="profile-email" value={profile.email} disabled className="opacity-60" />
                </div>
                <Button type="submit" className="w-full" disabled={formLoading}>
                  {formLoading ? "Saving..." : "Save Settings"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* KYC Form */}
          {profile.kycStatus !== "verified" && profile.kycStatus !== "pending" && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Verify KYC Documents</CardTitle>
                <CardDescription>Upload identification details to verify compliance status.</CardDescription>
              </CardHeader>
              <CardContent>
                {message && message.text.includes("compliance") && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg p-3 text-sm mb-4">
                    {message.text}
                  </div>
                )}
                <form onSubmit={handleSubmitKyc} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="kyc-type">Document Type</Label>
                    <select
                      id="kyc-type"
                      value={kycType}
                      onChange={(e) => setKycType(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-slate-800 bg-white px-3 py-2 text-sm text-slate-100 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="passport">Passport</option>
                      <option value="driver_license">Driver's License</option>
                      <option value="national_id">National ID Card</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="kyc-number">Document Number / ID</Label>
                    <Input
                      id="kyc-number"
                      placeholder="e.g. A12345678"
                      value={kycNumber}
                      onChange={(e) => setKycNumber(e.target.value)}
                      disabled={formLoading}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500" disabled={formLoading}>
                    {formLoading ? "Submitting..." : "Submit KYC Request"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Referrals Box */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Referral Program</CardTitle>
              <CardDescription>Share your unique link and earn bonus commissions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Copy Referral Code */}
              <div className="space-y-2">
                <Label>Your Referral Link</Label>
                <div className="flex gap-2">
                  <Input
                    value={typeof window !== "undefined" ? `${window.location.origin}/register?ref=${profile.referralCode}` : ""}
                    readOnly
                    className="bg-white border-slate-800 text-xs truncate text-slate-100"
                  />
                  <Button onClick={copyReferralLink} variant="outline" className="shrink-0 h-10 w-10 p-0">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                {copied && <span className="text-[10px] text-emerald-400 font-bold block">Copied link to clipboard!</span>}
              </div>

              {/* Referral Statistics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white border border-slate-800 rounded-xl">
                  <span className="text-slate-500 block text-xs uppercase tracking-wider font-semibold">
                    Referrals Invited
                  </span>
                  <div className="flex items-center space-x-2 mt-1">
                    <Users className="h-5 w-5 text-blue-500" />
                    <span className="text-xl font-extrabold text-slate-100">{profile.referralCount} users</span>
                  </div>
                </div>
 
                <div className="p-4 bg-white border border-slate-800 rounded-xl">
                  <span className="text-slate-500 block text-xs uppercase tracking-wider font-semibold">
                    Commissions Earned
                  </span>
                  <div className="flex items-center space-x-2 mt-1">
                    <Coins className="h-5 w-5 text-emerald-500" />
                    <span className="text-xl font-extrabold text-slate-100">
                      {formatCurrency(profile.referralEarnings)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Referral List */}
              <div className="space-y-2">
                <Label>Active Referrals</Label>
                {referrals.length > 0 ? (
                  <div className="border border-slate-800 rounded-lg divide-y divide-slate-800 bg-white overflow-hidden max-h-56 overflow-y-auto">
                    {referrals.map((ref, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 text-xs">
                        <div>
                          <p className="font-semibold text-slate-100">{ref.name}</p>
                          <span className="text-slate-500">Joined {formatDate(ref.createdAt)}</span>
                        </div>
                        <Badge variant={ref.kycStatus === "verified" ? "secondary" : "outline"}>
                          {ref.kycStatus === "verified" ? "Verified" : "Unverified"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 border border-dashed border-slate-800 rounded-lg text-xs text-slate-500">
                    No referrals yet. Invite friends to start earning bonuses.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
