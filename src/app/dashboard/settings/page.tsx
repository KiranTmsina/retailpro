"use client";

import React, { useState, useEffect } from "react";
import { Image as ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";

export default function SettingsPage() {
  const { t } = useLanguage();
  const [business, setBusiness] = useState<any>(null);
  const [customName, setCustomName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [brandMsg, setBrandMsg] = useState("");

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSettings = async () => {
    const res = await fetch("/api/settings");
    if (res.ok) {
      const d = await res.json();
      setBusiness(d.business);
      setCustomName(d.business.customName || d.business.businessName || "");
      setLogoUrl(d.business.logoUrl || "");
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrandMsg("");
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "UPDATE_BRANDING",
        customName,
        logoUrl,
      }),
    });
    if (res.ok) {
      setBrandMsg("Branding updated! Refresh to update navigation bar.");
      loadSettings();
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to change password");
    } else {
      setMessage("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("settings")}</h1>
        <p className="text-sm text-[#71717A]">
          {t("settingsSub")}
        </p>
      </div>

      {business && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("businessInformation")}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#71717A]">Business Name</p>
              <p className="font-medium text-[#1A1A1A]">
                {business.businessName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#71717A]">Owner</p>
              <p className="font-medium text-[#1A1A1A]">{business.ownerName}</p>
            </div>
            <div>
              <p className="text-xs text-[#71717A]">Phone</p>
              <p className="font-medium text-[#1A1A1A]">{business.phone}</p>
            </div>
            <div>
              <p className="text-xs text-[#71717A]">Address</p>
              <p className="font-medium text-[#1A1A1A]">{business.address}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Branding Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("branding")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveBranding} className="space-y-4">
            {brandMsg && (
              <p className="text-sm text-[#16A34A] bg-emerald-50 p-2.5 rounded-lg">
                {brandMsg}
              </p>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="h-20 w-20 rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] flex items-center justify-center overflow-hidden shrink-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Logo preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-7 w-7 text-gray-400" />
                )}
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">
                    Custom Display Name
                  </label>
                  <Input
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Your Store Display Name"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">
                    Upload Logo Image
                  </label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileChange}
                  />
                </div>
              </div>
            </div>
            <Button type="submit">{t("saveBranding")}</Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("changePassword")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            {message && (
              <p className="text-sm text-[#16A34A] bg-emerald-50 p-2.5 rounded-lg">
                {message}
              </p>
            )}
            {error && (
              <p className="text-sm text-[#DC2626] bg-red-50 p-2.5 rounded-lg">
                {error}
              </p>
            )}
            <Input
              type="password"
              required
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              required
              minLength={6}
              placeholder="New Password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button type="submit">{t("updatePassword")}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
