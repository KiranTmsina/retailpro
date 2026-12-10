"use client";

import React, { useEffect, useState } from "react";
import { Copy, KeyRound, Plus, Trash2, UserCheck, UserX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslation } from "@/components/language-provider";

export default function TeamPage() {
  const { t, td } = useTranslation();
  const [staff, setStaff] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    username: string;
    tempPassword: string;
  } | null>(null);
  const [form, setForm] = useState({
    name: "",
    tempPassword: "",
    role: "CASHIER",
  });

  // Direct Reset Password Modal
  const [resetTarget, setResetTarget] = useState<any | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  // Permanent Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadTeam = async () => {
    const res = await fetch("/api/staff", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setStaff(data.staff || []);
      if (data.currentUserId) {
        setCurrentUserId(data.currentUserId);
      }
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add staff member");
      return;
    }
    setCreatedCredentials({
      name: data.member.name,
      username: data.member.username,
      tempPassword: form.tempPassword,
    });
    setOpen(false);
    setForm({
      name: "",
      tempPassword: "",
      role: "CASHIER",
    });
    loadTeam();
  };

  const toggleActive = async (member: any) => {
    await fetch("/api/staff", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: member._id,
        isActive: !member.isActive,
      }),
    });
    loadTeam();
  };

  const handleDirectPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError("");
    setResetSuccess("");
    const res = await fetch("/api/staff", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: resetTarget._id,
        newPassword: resetPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setResetError(data.error || "Failed to reset password");
      return;
    }
    setResetSuccess(`Password updated for ${resetTarget.name}.`);
    setResetPassword("");
    setTimeout(() => {
      setResetTarget(null);
      setResetSuccess("");
    }, 1000);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError("");
    setDeleting(true);
    try {
      const res = await fetch(`/api/staff/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(data.error || "Failed to delete staff member");
        setDeleting(false);
        return;
      }
      setDeleteTarget(null);
      setDeleting(false);
      loadTeam();
    } catch {
      setDeleteError("Network error. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("teamStaff")}</h1>
          <p className="text-sm text-[#71717A]">
            {t("teamSub")}
          </p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          {t("addStaffMember")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("team.colName")}</TableHead>
                <TableHead>{t("team.colUsernameEmail")}</TableHead>
                <TableHead>{t("team.colRole")}</TableHead>
                <TableHead>{t("team.colStatus")}</TableHead>
                <TableHead className="text-right">{t("team.colAction")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((m) => {
                const normalizedRole =
                  m.role === "Owner"
                    ? "SHOP_OWNER"
                    : m.role === "Cashier"
                    ? "CASHIER"
                    : m.role;
                return (
                <TableRow key={m._id}>
                  <TableCell className="font-medium text-[#1A1A1A]">
                    {m.name}
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-[#1A1A1A]">
                      {m.username || m.email || "-"}
                    </span>
                    {m.email && m.username && (
                      <span className="block text-[11px] text-gray-400">
                        {m.email}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="default">{td(normalizedRole)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={m.isActive ? "success" : "danger"}>
                      {td(m.isActive ? "Active" : "Disabled")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {m.role !== "SHOP_OWNER" && m.role !== "Owner" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setResetError("");
                            setResetSuccess("");
                            setResetPassword("");
                            setResetTarget(m);
                          }}
                          className="gap-1.5"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-[#FF4B26]" />
                          {t("team.resetPassword")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleActive(m)}
                          className="gap-1.5"
                        >
                          {m.isActive ? (
                            <>
                              <UserX className="h-3.5 w-3.5 text-[#DC2626]" />
                              {t("team.disable")}
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                              {t("team.activate")}
                            </>
                          )}
                        </Button>
                      </>
                    )}
                    {m._id !== currentUserId ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDeleteError("");
                          setDeleteTarget(m);
                        }}
                        className="gap-1.5 text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                        title={t("team.delete")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("team.delete")}
                      </Button>
                    ) : (
                      <span className="text-xs text-gray-400 italic px-2">
                        {t("team.you")}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              );
              })}
              {staff.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-gray-400"
                  >
                    {t("team.empty")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Staff Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Staff Member"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-[#DC2626]">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-700">
              Full Name
            </label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ram Thapa (username auto-generated)"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Temporary Password
            </label>
            <Input
              type="text"
              required
              minLength={6}
              value={form.tempPassword}
              onChange={(e) =>
                setForm({ ...form, tempPassword: e.target.value })
              }
              placeholder="Min 6 characters"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="mt-1 flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
            >
              <option value="CASHIER">CASHIER</option>
              <option value="SHOP_OWNER">SHOP_OWNER</option>
            </select>
          </div>
          <Button type="submit" className="w-full">
            Create Staff Account
          </Button>
        </form>
      </Modal>

      {/* Direct Reset Password Modal */}
      <Modal
        open={!!resetTarget}
        onClose={() => setResetTarget(null)}
        title={`Reset Password — ${resetTarget?.name || ""}`}
      >
        {resetTarget && (
          <form onSubmit={handleDirectPasswordReset} className="space-y-4">
            <p className="text-xs text-[#71717A]">
              Set a new password directly for{" "}
              <span className="font-mono font-semibold text-[#1A1A1A]">
                {resetTarget.username || resetTarget.name}
              </span>
              . It will be hashed and saved immediately.
            </p>
            {resetError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                {resetError}
              </div>
            )}
            {resetSuccess && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-[#16A34A]">
                {resetSuccess}
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">
                New Password
              </label>
              <Input
                type="text"
                required
                minLength={6}
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="Enter new password (min 6 chars)"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save New Password</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Created Staff Credentials Modal */}
      <Modal
        open={!!createdCredentials}
        onClose={() => setCreatedCredentials(null)}
        title="Staff Account Created"
      >
        {createdCredentials && (
          <div className="space-y-4 text-sm">
            <p className="text-[#71717A]">
              Share these login credentials with{" "}
              <strong>{createdCredentials.name}</strong>.
            </p>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[#71717A]">Username</span>
                <span className="font-mono font-bold text-[#1A1A1A]">
                  {createdCredentials.username}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#71717A]">Password</span>
                <span className="font-mono font-bold text-[#FF4B26]">
                  {createdCredentials.tempPassword}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() =>
                  navigator.clipboard.writeText(
                    `Username: ${createdCredentials.username}\nPassword: ${createdCredentials.tempPassword}`
                  )
                }
              >
                <Copy className="h-4 w-4" />
                Copy Credentials
              </Button>
              <Button
                className="flex-1"
                onClick={() => setCreatedCredentials(null)}
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>
      {/* Delete Staff Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete Staff Member"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[#71717A]">
              Are you sure you want to permanently delete{" "}
              <strong className="text-[#1A1A1A]">{deleteTarget.name}</strong> (
              <span className="font-mono text-xs">
                {deleteTarget.username || deleteTarget.email || deleteTarget.role}
              </span>
              )? This cannot be undone.
            </p>
            {deleteError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? "Deleting..." : "Delete Permanently"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
