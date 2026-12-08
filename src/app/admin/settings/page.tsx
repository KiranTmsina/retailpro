"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#172554]">Admin Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform Configuration</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Environment variables (MongoDB Atlas, Gmail SMTP, eSewa ePay) are
          managed securely via <code>.env.local</code> locally and Vercel
          Project Settings in production.
        </CardContent>
      </Card>
    </div>
  );
}
