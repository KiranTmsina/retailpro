"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Store, Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultPlan =
    (searchParams.get("plan") as "BASIC" | "STANDARD" | "PREMIUM") || "BASIC";
  const defaultCycle =
    (searchParams.get("cycle")?.toUpperCase() as "MONTHLY" | "YEARLY") ||
    "MONTHLY";

  const [form, setForm] = useState({
    ownerName: "",
    email: "",
    password: "",
    businessName: "",
    phone: "",
    address: "",
    businessType: "General Retail",
    panVatNumber: "",
    planCode: defaultPlan,
    billingCycle: defaultCycle,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"register" | "otp">("register");
  const [otp, setOtp] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [plans, setPlans] = useState<
    Array<{ code: string; name: string; monthlyPrice: number }>
  >([
    { code: "BASIC", name: "Basic", monthlyPrice: 499 },
    { code: "STANDARD", name: "Standard", monthlyPrice: 999 },
    { code: "PREMIUM", name: "Premium", monthlyPrice: 1999 },
  ]);

  useEffect(() => {
    fetch("/api/plans")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans?.length) setPlans(data.plans);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      if (data.emailSent === false && data.message) {
        setError(data.message);
      }
      setStep("otp");
      setLoading(false);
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
        body: JSON.stringify({ email: form.email, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "OTP verification failed");
        setLoading(false);
        return;
      }
      window.location.assign("/dashboard/subscription?welcome=1");
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendMsg("");
    setError("");
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, resend: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setResendMsg(data.message || "OTP resent.");
      } else {
        setError(data.error || "Could not resend OTP.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172554] text-white">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-[#172554]">
              Retail<span className="text-[#2563EB]">Pro</span>
            </span>
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-[#2563EB] hover:underline"
          >
            Already have an account?
          </Link>
        </div>

        {step === "otp" ? (
          <div className="space-y-5 max-w-md mx-auto py-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <MailCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Verify Your Email
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                We sent a 6-digit OTP to <strong>{form.email}</strong>. Enter it
                below to activate your business account.
              </p>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#DC2626]">
                {error}
              </div>
            )}
            {resendMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-[#16A34A]">
                {resendMsg}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  6-Digit OTP
                </label>
                <Input
                  key="register-otp"
                  id="register-otp"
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
                Verify &amp; Continue
              </Button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResend}
                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                Didn&apos;t receive the OTP? Resend OTP
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-slate-900">
              Register Your Business
            </h1>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Create your isolated RetailPro workspace in minutes.
            </p>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#DC2626]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Owner Full Name
                  </label>
                  <Input
                    required
                    value={form.ownerName}
                    onChange={(e) =>
                      setForm({ ...form, ownerName: e.target.value })
                    }
                    placeholder="e.g. Ram Sharma"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Business Name
                  </label>
                  <Input
                    required
                    value={form.businessName}
                    onChange={(e) =>
                      setForm({ ...form, businessName: e.target.value })
                    }
                    placeholder="e.g. Everest Mart"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="owner@shop.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <Input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <Input
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="98XXXXXXXX"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Business Type
                  </label>
                  <select
                    value={form.businessType}
                    onChange={(e) =>
                      setForm({ ...form, businessType: e.target.value })
                    }
                    className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    <option value="General Retail">General Retail</option>
                    <option value="Grocery & Mart">Grocery &amp; Mart</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing & Apparel">
                      Clothing &amp; Apparel
                    </option>
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Hardware">Hardware</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Address
                  </label>
                  <Input
                    required
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="Kathmandu, Nepal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    PAN / VAT Number (Optional)
                  </label>
                  <Input
                    value={form.panVatNumber}
                    onChange={(e) =>
                      setForm({ ...form, panVatNumber: e.target.value })
                    }
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Subscription Plan
                  </label>
                  <select
                    value={form.planCode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        planCode: e.target.value as
                          | "BASIC"
                          | "STANDARD"
                          | "PREMIUM",
                      })
                    }
                    className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    {plans.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name} (NPR {p.monthlyPrice.toLocaleString()}/mo)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={form.billingCycle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        billingCycle: e.target.value as "MONTHLY" | "YEARLY",
                      })
                    }
                    className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    <option value="MONTHLY">Monthly</option>
                    <option value="YEARLY">Yearly (2 Months Free)</option>
                  </select>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Business Account
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <RegisterForm />
    </Suspense>
  );
}
