"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Store, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // OTP Verification Step for unverified Owners
  const [verifyEmail, setVerifyEmail] = useState("");
  const [otp, setOtp] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (data.requiresVerification && data.email) {
        setVerifyEmail(data.email);
        setError(data.error || "Please verify your email with the OTP sent.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      if (data.user.requirePasswordChange) {
        window.location.assign("/change-password");
        return;
      }

      if (data.user.role === "SUPER_ADMIN") {
        window.location.assign("/admin");
      } else if (
        data.user.role === "CASHIER" ||
        data.user.role === "Cashier"
      ) {
        window.location.assign("/dashboard/pos");
      } else {
        window.location.assign("/dashboard");
      }
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: verifyEmail, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid OTP");
        setLoading(false);
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setError("Network error.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 mb-8">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172554] text-white">
                <Store className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-[#172554]">
                Retail<span className="text-[#2563EB]">Pro</span>
              </span>
            </Link>

            <h1 className="text-2xl font-bold text-slate-900">
              {verifyEmail ? "Verify Your Email" : "Welcome back"}
            </h1>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              {verifyEmail
                ? `Enter the 6-digit OTP sent to ${verifyEmail}.`
                : "Sign in with your Owner email or Staff username."}
            </p>

            {verified === "1" && (
              <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-[#16A34A]">
                Email verified successfully! You can now sign in.
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#DC2626]">
                {error}
              </div>
            )}

            {verifyEmail ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    6-Digit OTP
                  </label>
                  <Input
                    key="login-otp"
                    id="login-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit OTP"
                    className="text-center tracking-widest font-mono text-lg"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Verify &amp; Sign in
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email or Username
                  </label>
                  <Input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. owner@shop.com or ram.delightstore"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    Remember me
                  </label>
                  <Link
                    href="/forgot-password"
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Sign in
                </Button>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Register
              </Link>
            </p>
          </div>

          <p className="mt-8 text-xs text-slate-400 text-center">
            &copy; 2026 RetailPro. All rights reserved.
          </p>
        </div>

        {/* Right Blue Showcase */}
        <div className="hidden lg:flex flex-col justify-between bg-[#2563EB] p-10 text-white">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              Multi-Tenant Retail SaaS
            </div>
            <h2 className="text-3xl font-bold leading-tight">
              Effortless Sales Tracking for Smarter Decisions
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Stay ahead with real-time POS billing, isolated business
              inventory, and automated eSewa subscription management.
            </p>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/20 p-5 backdrop-blur-xs space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white p-3 text-slate-900">
                <p className="text-[11px] text-slate-500">Monthly Revenue</p>
                <p className="text-lg font-bold text-[#172554]">NPR 4,85,200</p>
              </div>
              <div className="rounded-lg bg-white p-3 text-slate-900">
                <p className="text-[11px] text-slate-500">Active Products</p>
                <p className="text-lg font-bold text-[#172554]">860</p>
              </div>
            </div>
            <div className="rounded-lg bg-white p-3 text-slate-900 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">
                eSewa Subscription
              </span>
              <span className="text-xs font-semibold text-[#16A34A]">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <LoginForm />
    </Suspense>
  );
}
