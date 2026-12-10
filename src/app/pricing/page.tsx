import React from "react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { PricingSection } from "@/components/pricing-section";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8]">
      <PublicNavbar />

      <main className="flex-1">
        <section className="bg-[#FF4B26] pt-16 pb-28 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm font-medium text-orange-100 uppercase tracking-wider mb-2">
              Pricing
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Choose your business plan
            </h1>
            <p className="mt-3 text-orange-100 max-w-xl mx-auto text-sm sm:text-base">
              Simple, transparent pricing in NPR that grows with your retail
              business. Pay securely with eSewa ePay.
            </p>
          </div>
        </section>

        <section className="-mt-20 pb-20 px-4 sm:px-6 lg:px-8">
          <PricingSection darkHeader />
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
