// ============================================================
// Cybertrunk Investment – Register Page
// ============================================================

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Card, CardContent, Input, Label } from "@/components/ui/custom";
import { TrendingUp, AlertCircle, CheckCircle, Loader2, AlertTriangle, X } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  referralCode: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [showErrorModal, setShowErrorModal] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      referralCode: "",
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    // Intercept registration and show the error modal pop up as requested
    setShowErrorModal(true);
  };

  return (
    <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-950 relative">
      <div className="absolute top-[20%] right-[30%] w-[300px] h-[300px] rounded-full bg-emerald-500/5 blur-[80px]" />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <Link href="/" className="inline-flex items-center space-x-2">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
            Cybertrunk Investment
          </span>
        </Link>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-100">
          Create your account
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Or{" "}
          <Link href="/login" className="font-semibold text-blue-500 hover:text-blue-400 transition">
            sign in to your existing account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <Card className="glass-card">
          <CardContent className="pt-6 space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 flex items-start space-x-2 text-sm">
                <AlertCircle className="h-5 w-5 mr-1 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg p-3 flex items-start space-x-2 text-sm">
                <CheckCircle className="h-5 w-5 mr-1 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-1">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  disabled={isLoading}
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs font-medium text-red-400 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  disabled={isLoading}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs font-medium text-red-400 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  disabled={isLoading}
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs font-medium text-red-400 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="referralCode">Referral Code (Optional)</Label>
                  <span className="text-xs text-slate-500">e.g. GW123456</span>
                </div>
                <Input
                  id="referralCode"
                  type="text"
                  placeholder="GWXXXXXX"
                  disabled={isLoading}
                  {...register("referralCode")}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      {showErrorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div
            className="relative bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-300"
            style={{ boxShadow: "0 0 60px rgba(239,68,68,0.15)" }}
          >
            <button
              onClick={() => setShowErrorModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex justify-center mb-5">
              <div className="h-16 w-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-100 text-center mb-2">
              Registration System Error
            </h2>
            <p className="text-slate-400 text-sm text-center mb-6 leading-relaxed">
              We encountered a temporary restriction with online self-registration. To register or activate your investment portfolio, please contact your designated account manager immediately.
            </p>

            <div className="bg-slate-950/60 border border-red-500/10 rounded-xl p-4 text-center mb-6">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                Security Reference Code
              </p>
              <p className="text-lg font-mono font-bold text-red-400">
                REG-ERR-902
              </p>
            </div>

            <Button
              onClick={() => setShowErrorModal(false)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700"
            >
              Acknowledge & Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
