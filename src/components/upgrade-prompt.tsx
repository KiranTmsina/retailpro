"use client";

import React from "react";
import Link from "next/link";
import { Lock, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function UpgradePrompt({
  title = "Feature Locked",
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <Card className="border-orange-200 bg-orange-50/40">
      <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF4B26]/10 text-[#FF4B26]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1A1A1A]">{title}</h3>
            <p className="text-sm text-[#71717A] mt-0.5">{description}</p>
          </div>
        </div>
        <Link href="/dashboard/subscription" className="shrink-0">
          <Button className="gap-1.5">
            Upgrade Plan
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
