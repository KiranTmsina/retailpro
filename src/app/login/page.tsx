"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp,
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Moon,
  ShieldCheck,
  ShoppingCart,
  Store,
  Sun,
  TrendingUp,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/components/language-provider";
import type { Language } from "@/lib/i18n";

function LoginForm() {
  const searchParams = useSearchParams();
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const verified = searchParams.get("verified");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // OTP Verification Step for unverified Owners
  const [verifyEmail, setVerifyEmail] = useState("");
  const [otp, setOtp] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const isDark = mounted && theme === "dark";
  const currentLang: Language = mounted ? lang : "en";

  const promoFeatures = [
    {
      icon: ShoppingCart,
      title: "Smart POS Billing",
      desc: "Fast & easy checkout",
    },
    {
      icon: Box,
      title: "Real-Time Inventory",
      desc: "Track stock instantly",
    },
    {
      icon: TrendingUp,
      title: "Powerful Analytics",
      desc: "Grow with insights",
    },
    {
      icon: ShieldCheck,
      title: "Secure & Reliable",
      desc: "Your data, our priority",
    },
  ];

  const miniBars = [34, 46, 40, 62, 54, 78, 96];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* LEFT SIDE (Light & Dark Theme - Login Form) */}
      <div className="bg-white dark:bg-[#121212] text-gray-900 dark:text-white flex flex-col justify-between p-6 sm:p-10 lg:p-14 transition-colors">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF5722] text-white shadow-sm">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Retail<span className="text-[#FF5722]">Pro</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="relative inline-flex h-9 items-center rounded-lg border border-gray-200 dark:border-white/15 bg-gray-50 dark:bg-[#1A1A1A] px-2.5 text-xs font-medium text-gray-900 dark:text-white hover:border-gray-300 dark:hover:border-white/25 transition-colors">
              <Globe className="h-3.5 w-3.5 text-[#FF5722] mr-1.5 shrink-0" />
              <select
                aria-label="Select language"
                value={currentLang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="login-dark-select appearance-none bg-transparent text-xs font-medium text-gray-900 dark:text-white pr-5 focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="ne">नेपाली</option>
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400 pointer-events-none -ml-4 shrink-0" />
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              title={isDark ? "Light mode" : "Dark mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 dark:border-white/15 bg-gray-50 dark:bg-[#1A1A1A] text-gray-700 dark:text-[#FF5722] hover:bg-gray-100 dark:hover:bg-[#222222] hover:border-gray-300 dark:hover:border-white/25 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Form Area (Centered vertically) */}
        <div className="my-auto w-full max-w-md mx-auto py-10">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {verifyEmail ? t("auth.verifyYourEmail") : t("auth.welcomeBack")}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-8">
            {verifyEmail
              ? `Enter the 6-digit OTP sent to ${verifyEmail}.`
              : t("auth.signInSub")}
          </p>

          {verified === "1" && (
            <div className="mb-5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
              Email verified successfully! You can now sign in.
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {verifyEmail ? (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  6-Digit OTP
                </label>
                <input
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
                  className="flex h-12 w-full rounded-lg border-0 bg-gray-100 dark:bg-[#1E1E1E] px-4 text-center tracking-widest font-mono text-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF5722]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FF5722] hover:bg-[#E64A19] text-sm font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {t("auth.verifyAndSignIn")}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("auth.emailOrUsername")}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@retailpro.com"
                  className="flex h-12 w-full rounded-lg border-0 bg-gray-100 dark:bg-[#1E1E1E] px-4 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF5722]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("auth.password")}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="flex h-12 w-full rounded-lg border-0 bg-gray-100 dark:bg-[#1E1E1E] px-4 pr-11 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF5722]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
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
                <label className="inline-flex items-center gap-2.5 text-gray-600 dark:text-gray-300 cursor-pointer select-none">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={rememberMe}
                    onClick={() => setRememberMe(!rememberMe)}
                    className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      rememberMe
                        ? "bg-[#FF5722] border-[#FF5722] text-white"
                        : "bg-gray-100 dark:bg-[#1E1E1E] border-gray-300 dark:border-white/25 text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </button>
                  <span>{t("auth.rememberMe")}</span>
                </label>

                <Link
                  href="/forgot-password"
                  className="font-medium text-[#FF5722] hover:underline"
                >
                  {t("auth.forgotPassword")}
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FF5722] hover:bg-[#E64A19] text-sm font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {t("auth.signIn")}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            {t("auth.noAccount")}{" "}
            <Link
              href="/register"
              className="font-semibold text-[#FF5722] hover:underline"
            >
              {t("auth.register")}
            </Link>
          </p>
        </div>

        {/* Bottom Copyright */}
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          &copy; 2026 RetailPro. All rights reserved.
        </p>
      </div>

      {/* RIGHT SIDE (Orange Promo Theme) */}
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between bg-gradient-to-br from-[#FF6B2B] to-[#FF4500] p-10 xl:p-14 text-white">
        {/* Subtle faded abstract shapes */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute top-28 right-8 h-72 w-56 rounded-t-full border border-white/15 bg-white/5" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-black/10 blur-2xl" />

        {/* Top Promo Content */}
        <div className="relative z-10 space-y-5 pt-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
            <span>✦ Multi-Tenant Retail SaaS</span>
          </div>

          <h2 className="text-4xl xl:text-5xl font-extrabold leading-[1.12] tracking-tight">
            <span className="text-white">Run Your Business.</span>
            <span className="block text-[#1A1A1A] mt-1">
              Smarter Than Ever.
            </span>
          </h2>

          <p className="text-black/80 text-base xl:text-lg max-w-lg leading-relaxed">
            Manage sales, inventory, billing, and multiple stores with one
            powerful platform.
          </p>

          {/* 4-Column Features Grid */}
          <div className="grid grid-cols-4 divide-x divide-white/25 pt-3">
            {promoFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className={`flex flex-col ${
                    idx === 0 ? "pr-3" : idx === 3 ? "pl-3" : "px-3"
                  }`}
                >
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-white/15 text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-xs xl:text-sm font-bold text-white leading-snug">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-white/80 leading-snug">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Floating Stats Card */}
        <div className="relative z-10 mt-8 rounded-2xl !bg-white p-5 shadow-2xl space-y-4 !text-[#1A1A1A]">
          <div className="grid grid-cols-2 gap-4">
            {/* Today's Sales */}
            <div className="rounded-xl !bg-[#F7F7F8] p-4 flex items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium !text-[#71717A]">
                  Today&apos;s Sales
                </p>
                <p className="mt-1 text-xl font-extrabold !text-[#1A1A1A]">
                  NPR 4,85,200
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                  <ArrowUp className="h-3 w-3" />
                  <span>12.5%</span>
                </p>
              </div>
              <svg
                viewBox="0 0 64 28"
                className="h-8 w-16 shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 24 L14 19 L24 21 L35 12 L46 14 L62 3"
                  stroke="#FF5722"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Total Orders */}
            <div className="rounded-xl !bg-[#F7F7F8] p-4 flex items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium !text-[#71717A]">
                  Total Orders
                </p>
                <p className="mt-1 text-xl font-extrabold !text-[#1A1A1A]">
                  860
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                  <ArrowUp className="h-3 w-3" />
                  <span>8.2%</span>
                </p>
              </div>
              <div
                className="flex items-end gap-1 h-9 shrink-0"
                aria-hidden="true"
              >
                {miniBars.map((h, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 rounded-t-sm ${
                      idx >= 5 ? "bg-[#FF5722]" : "bg-[#FF5722]/45"
                    }`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Black Subscription Strip */}
          <div className="rounded-xl !bg-[#121212] px-4 py-3 flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5 text-xs">
              <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0" />
              <span className="font-medium text-white">eSewa Subscription</span>
              <span className="font-semibold text-[#22C55E]">Active</span>
            </div>
            <Link
              href="/pricing"
              className="text-xs font-medium text-white hover:text-[#FF5722] transition-colors"
            >
              View Details &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#121212]" />}>
      <LoginForm />
    </Suspense>
  );
}
