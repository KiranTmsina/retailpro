"use client";

import React, { useEffect, useState } from "react";
import { Eye, Plus, Trash2, UserMinus, Users as UsersIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLanguage } from "@/components/language-provider";

interface GroupedUser {
  _id: string;
  name: string;
  email: string;
  username: string;
  role: string;
  isVerified: boolean;
  status: string;
  isActive: boolean;
}

interface GroupedBusiness {
  _id: string;
  name: string;
  businessName: string;
  ownerName: string;
  email: string;
  status: string;
  totalUsers: number;
  users: GroupedUser[];
}

export default function AdminUsersPage() {
  const { t } = useLanguage();
  const [businesses, setBusinesses] = useState<GroupedBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBusiness, setSelectedBusiness] =
    useState<GroupedBusiness | null>(null);

  // Add User Modal
  const [addOpen, setAddOpen] = useState(false);
  const [addErr, setAddErr] = useState("");
  const [addForm, setAddForm] = useState({
    businessId: "",
    name: "",
    email: "",
    password: "",
    role: "CASHIER",
  });

  // Remove User Modal (from page header or store row)
  const [removeOpen, setRemoveOpen] = useState(false);
  const [removeBusinessId, setRemoveBusinessId] = useState("");
  const [removeUserId, setRemoveUserId] = useState("");
  const [removeErr, setRemoveErr] = useState("");
  const [removing, setRemoving] = useState(false);
  const [actionErr, setActionErr] = useState("");

  // Confirm delete user / empty store modal
  const [deleteUserTarget, setDeleteUserTarget] = useState<{
    _id: string;
    name: string;
    role: string;
  } | null>(null);
  const [deleteStoreTarget, setDeleteStoreTarget] =
    useState<GroupedBusiness | null>(null);

  const loadBusinesses = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const d = await res.json();
      const list: GroupedBusiness[] = d.businesses || [];
      setBusinesses(list);
      setSelectedBusiness((prev) =>
        prev ? list.find((b) => b._id === prev._id) || null : null
      );
      if (!addForm.businessId && list.length > 0) {
        setAddForm((f) => ({
          ...f,
          businessId: list[0]._id,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddErr("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setAddErr(data.error || "Failed to add user");
      return;
    }
    setAddOpen(false);
    setAddForm({
      businessId: businesses[0]?._id || "",
      name: "",
      email: "",
      password: "",
      role: "CASHIER",
    });
    await loadBusinesses();
  };

  const openRemoveModal = (bizId?: string) => {
    const storesWithUsers = businesses.filter((b) => b.users.length > 0);
    const chosenBiz =
      (bizId && businesses.find((b) => b._id === bizId)) ||
      storesWithUsers[0] ||
      businesses[0] ||
      null;
    setRemoveBusinessId(chosenBiz?._id || "");
    setRemoveUserId(chosenBiz?.users[0]?._id || "");
    setRemoveErr("");
    setRemoveOpen(true);
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    setActionErr("");
    setRemoving(true);
    try {
      const res = await fetch(`/api/admin/users?id=${deleteUserTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionErr(data.error || "Failed to remove user");
        setRemoving(false);
        return;
      }
      setDeleteUserTarget(null);
      setRemoving(false);
      await loadBusinesses();
    } catch {
      setActionErr("Network error. Please try again.");
      setRemoving(false);
    }
  };

  const handleConfirmRemoveFromModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!removeUserId) {
      setRemoveErr("Please select a user to remove.");
      return;
    }
    setRemoveErr("");
    setRemoving(true);
    try {
      const res = await fetch(`/api/admin/users?id=${removeUserId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRemoveErr(data.error || "Failed to remove user");
        setRemoving(false);
        return;
      }
      setRemoveOpen(false);
      setRemoving(false);
      await loadBusinesses();
    } catch {
      setRemoveErr("Network error. Please try again.");
      setRemoving(false);
    }
  };

  const handleConfirmDeleteStore = async () => {
    if (!deleteStoreTarget) return;
    setActionErr("");
    setRemoving(true);
    try {
      const res = await fetch(
        `/api/admin/users?businessId=${deleteStoreTarget._id}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionErr(data.error || "Failed to delete store");
        setRemoving(false);
        return;
      }
      setDeleteStoreTarget(null);
      setRemoving(false);
      await loadBusinesses();
    } catch {
      setActionErr("Network error. Please try again.");
      setRemoving(false);
    }
  };

  const getGroupedRoles = (users: GroupedUser[]) => {
    const owners = users.filter(
      (u) => u.role === "SHOP_OWNER" || u.role === "Owner"
    );
    const cashiers = users.filter(
      (u) => u.role === "CASHIER" || u.role === "Cashier"
    );
    return { owners, cashiers };
  };

  const getStatusBadgeVariant = (status: string) => {
    const upper = status.toUpperCase();
    if (upper === "ACTIVE") return "success";
    if (upper === "PENDING") return "warning";
    if (upper === "CANCELLED" || upper === "SUSPENDED") return "danger";
    if (upper === "INACTIVE" || upper === "EMPTY") return "secondary";
    return "secondary";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("storeUsersStaff")}
          </h1>
          <p className="text-sm text-[#71717A]">
            {t("storeUsersStaffSub")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => openRemoveModal()}
            disabled={!businesses.some((b) => b.users.length > 0)}
            className="gap-2 text-[#DC2626] border-red-200 hover:bg-red-50 hover:text-[#DC2626]"
          >
            <UserMinus className="h-4 w-4" />
            {t("removeUser")}
          </Button>
          <Button onClick={() => setAddOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            {t("addUser")}
          </Button>
        </div>
      </div>

      {actionErr && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-[#DC2626]">
          {actionErr}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("storeName")}</TableHead>
                <TableHead>{t("ownerName")}</TableHead>
                <TableHead>{t("totalStaff")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead className="text-right">{t("action")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {businesses.map((b) => (
                <TableRow key={b._id}>
                  <TableCell className="font-semibold text-[#1A1A1A]">
                    {b.name}
                  </TableCell>
                  <TableCell>{b.ownerName}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                      <UsersIcon className="h-3.5 w-3.5 text-[#FF4B26]" />
                      {b.totalUsers}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(b.status)}>
                      {b.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedBusiness(b)}
                      className="gap-1.5"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t("viewStaff")}
                    </Button>
                    {b.totalUsers > 0 ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openRemoveModal(b._id)}
                        className="gap-1.5 text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                        title="Remove users from this store"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("remove")}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setActionErr("");
                          setDeleteStoreTarget(b);
                        }}
                        className="gap-1.5 text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                        title="Delete empty store record"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("deleteStore")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && businesses.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-10 text-gray-400"
                  >
                    No registered businesses found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Staff Modal */}
      <Modal
        open={!!selectedBusiness}
        onClose={() => setSelectedBusiness(null)}
        title={selectedBusiness ? `${selectedBusiness.name} — Staff` : "Staff"}
        className="max-w-xl"
      >
        {selectedBusiness &&
          (() => {
            const { owners, cashiers } = getGroupedRoles(
              selectedBusiness.users
            );
            return (
              <div className="space-y-5 text-sm">
                {/* Shop Owner */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-purple-50 border border-purple-200 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                      Shop Owner
                    </span>
                    <span className="text-xs text-gray-400">
                      ({owners.length})
                    </span>
                  </div>
                  {owners.length > 0 ? (
                    owners.map((u) => (
                      <div
                        key={u._id}
                        className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-gray-50/70 px-4 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-[#1A1A1A]">
                            {u.name}
                          </p>
                          <p className="text-xs text-[#71717A]">
                            {u.email || u.username}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={u.isVerified ? "success" : "warning"}
                          >
                            {u.isVerified ? "Verified" : "Pending"}
                          </Badge>
                          <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800">
                            SHOP_OWNER
                          </span>
                          <button
                            onClick={() => {
                              setActionErr("");
                              setDeleteUserTarget({
                                _id: u._id,
                                name: u.name,
                                role: u.role,
                              });
                            }}
                            className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400">No owner record.</p>
                  )}
                </div>

                {/* Cashiers */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-[#16A34A]">
                      Cashiers
                    </span>
                    <span className="text-xs text-gray-400">
                      ({cashiers.length})
                    </span>
                  </div>
                  {cashiers.length > 0 ? (
                    cashiers.map((u) => (
                      <div
                        key={u._id}
                        className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-[#1A1A1A]">
                            {u.name}
                          </p>
                          <p className="text-xs text-[#71717A] font-mono">
                            {u.username || u.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                            CASHIER
                          </span>
                          <button
                            onClick={() => {
                              setActionErr("");
                              setDeleteUserTarget({
                                _id: u._id,
                                name: u.name,
                                role: u.role,
                              });
                            }}
                            className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400">
                      No cashiers assigned.
                    </p>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedBusiness(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            );
          })()}
      </Modal>

      {/* Add User Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add User to Store"
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          {addErr && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
              {addErr}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Store (Business)
            </label>
            <select
              required
              value={addForm.businessId}
              onChange={(e) =>
                setAddForm({ ...addForm, businessId: e.target.value })
              }
              className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
            >
              {businesses.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Role
            </label>
            <select
              value={addForm.role}
              onChange={(e) =>
                setAddForm({ ...addForm, role: e.target.value })
              }
              className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
            >
              <option value="CASHIER">CASHIER</option>
              <option value="SHOP_OWNER">SHOP_OWNER</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Full Name
            </label>
            <Input
              required
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="e.g. Sita Rai"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Email{" "}
              {addForm.role === "SHOP_OWNER" ? "(Required)" : "(Optional)"}
            </label>
            <Input
              type="email"
              required={addForm.role === "SHOP_OWNER"}
              value={addForm.email}
              onChange={(e) =>
                setAddForm({ ...addForm, email: e.target.value })
              }
              placeholder="user@shop.com"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Password
            </label>
            <Input
              type="password"
              required
              minLength={6}
              value={addForm.password}
              onChange={(e) =>
                setAddForm({ ...addForm, password: e.target.value })
              }
              placeholder="Minimum 6 characters"
            />
          </div>
          <Button type="submit" className="w-full">
            Create User
          </Button>
        </form>
      </Modal>
      {/* Remove User Modal */}
      <Modal
        open={removeOpen}
        onClose={() => {
          if (!removing) setRemoveOpen(false);
        }}
        title="Remove User from Store"
      >
        {(() => {
          const activeBiz = businesses.find((b) => b._id === removeBusinessId);
          const bizUsers = activeBiz?.users || [];
          return (
            <form onSubmit={handleConfirmRemoveFromModal} className="space-y-4">
              {removeErr && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                  {removeErr}
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  Store (Business)
                </label>
                <select
                  value={removeBusinessId}
                  onChange={(e) => {
                    const nextBizId = e.target.value;
                    setRemoveBusinessId(nextBizId);
                    const nextBiz = businesses.find((b) => b._id === nextBizId);
                    setRemoveUserId(nextBiz?.users[0]?._id || "");
                  }}
                  className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  {businesses
                    .filter((b) => b.users.length > 0)
                    .map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} ({b.users.length})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  Select User to Permanently Delete
                </label>
                <select
                  required
                  value={removeUserId}
                  onChange={(e) => setRemoveUserId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  {bizUsers.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} — {u.role} ({u.email || u.username || "No email"})
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-[#71717A]">
                Removing a Shop Owner permanently deletes their account and
                marks the store status as <strong className="text-[#DC2626]">CANCELLED</strong>.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={removing}
                  onClick={() => setRemoveOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={removing || !removeUserId}
                  className="gap-1.5"
                >
                  <Trash2 className="h-4 w-4" />
                  {removing ? "Removing..." : "Remove User"}
                </Button>
              </div>
            </form>
          );
        })()}
      </Modal>

      {/* Confirm Delete Individual User Modal */}
      <Modal
        open={!!deleteUserTarget}
        onClose={() => {
          if (!removing) setDeleteUserTarget(null);
        }}
        title="Confirm User Removal"
      >
        {deleteUserTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[#71717A]">
              Permanently delete user{" "}
              <strong className="text-[#1A1A1A]">{deleteUserTarget.name}</strong>{" "}
              (<span className="font-mono text-xs">{deleteUserTarget.role}</span>
              )? This action cannot be undone.
            </p>
            {actionErr && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                {actionErr}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={removing}
                onClick={() => setDeleteUserTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={removing}
                onClick={handleConfirmDeleteUser}
                className="gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                {removing ? "Removing..." : "Delete Permanently"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Delete Empty Store Modal */}
      <Modal
        open={!!deleteStoreTarget}
        onClose={() => {
          if (!removing) setDeleteStoreTarget(null);
        }}
        title="Delete Empty Store"
      >
        {deleteStoreTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[#71717A]">
              Are you sure you want to permanently remove the empty store record{" "}
              <strong className="text-[#1A1A1A]">{deleteStoreTarget.name}</strong>?
              This cannot be undone.
            </p>
            {actionErr && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                {actionErr}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={removing}
                onClick={() => setDeleteStoreTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={removing}
                onClick={handleConfirmDeleteStore}
                className="gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                {removing ? "Deleting..." : "Delete Store"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
