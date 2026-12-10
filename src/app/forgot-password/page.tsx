"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store, Loader2, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"request" | "owner_otp" | "staff_sent">(
    "request"
  );
  const [ownerEmail, setOwnerEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to process request.");
      } else if (data.type === "OWNER") {
        setOwnerEmail(data.email);
        setOtp("");
        setStatusMessage(data.message);
        setMode("owner_otp");
      } else {
        setStatusMessage(data.message);
        setMode("staff_sent");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetWithOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: ownerEmail, otp, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid or expired OTP.");
        setLoading(false);
        return;
      }
      router.push("/login");
    } catch {
      setError("Network error.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-lg">
        <Link href="/" className="inline-flex items-center gap-2 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF4B26] text-white">
            <Store className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-[#1A1A1A]">
            Retail<span className="text-[#FF4B26]">Pro</span>
          </span>
        </Link>

        <h1 className="text-2xl font-bold text-[#1A1A1A]">Forgot Password</h1>
        <p className="text-sm text-[#71717A] mt-1 mb-6">
          Owners receive an email OTP. Staff members can ask their Shop Owner to
          reset their password directly in Team &amp; Staff.
        </p>

        {mode === "staff_sent" && (
          <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 text-center space-y-2">
            <ShieldAlert className="h-8 w-8 text-[#FF4B26] mx-auto" />
            <p className="text-sm font-semibold text-[#1A1A1A]">
              Contact Your Shop Owner
            </p>
            <p className="text-xs text-[#71717A]">{statusMessage}</p>
          </div>
        )}

        {mode === "owner_otp" && (
          <form onSubmit={handleResetWithOtp} className="space-y-4">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-[#16A34A] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-[#DC2626]">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                6-Digit OTP
              </label>
              <Input
                key="otp-code"
                id="otp-code"
                name="otp-code"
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
                className="text-center tracking-widest font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <Input
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <Input
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Verify OTP &amp; Reset Password
            </Button>
          </form>
        )}

        {mode === "request" && (
          <form onSubmit={handleRequest} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-[#DC2626]">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email or Username
              </label>
              <Input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="owner@shop.com or ram.delightstore"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Continue
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#71717A]">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-medium text-[#FF4B26] hover:underline"
          >
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
