import React from "react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { ShieldCheck, Store, Zap } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8]">
      <PublicNavbar />
      <main className="flex-1 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
              About RetailPro
            </h1>
            <p className="text-[#71717A] max-w-2xl mx-auto">
              Empowering retail businesses in Nepal with a modern, affordable,
              and secure multi-tenant SaaS management platform.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 space-y-4 shadow-xs">
            <h2 className="text-xl font-semibold text-[#1A1A1A]">
              Our Mission
            </h2>
            <p className="text-sm sm:text-base text-[#71717A] leading-relaxed">
              RetailPro was designed to bridge the gap between complex enterprise
              ERP systems and manual paper-based shopkeeping. Built as a TU BCA
              6th Semester final-year project, it demonstrates production-grade
              multi-tenant SaaS architecture, eSewa ePay integration, and
              real-time retail analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Store,
                title: "Multi-Tenant SaaS",
                desc: "Each business gets a completely isolated workspace.",
              },
              {
                icon: Zap,
                title: "Built for Speed",
                desc: "Powered by Next.js App Router and MongoDB Atlas.",
              },
              {
                icon: ShieldCheck,
                title: "Secure by Design",
                desc: "Server-side authorization and verified eSewa payments.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-6"
                >
                  <Icon className="h-6 w-6 text-[#FF4B26] mb-3" />
                  <h3 className="font-semibold text-[#1A1A1A]">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#71717A]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
