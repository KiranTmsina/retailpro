"use client";

import React, { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatNPR } from "@/lib/utils";

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({
    name: "",
    monthlyPrice: 0,
    yearlyPrice: 0,
    maxStores: 1,
    maxUsers: 1,
    maxProducts: 100,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadPlans = async () => {
    const res = await fetch("/api/admin/overview");
    const d = await res.json();
    setPlans(d.plans || []);
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openEdit = (p: any) => {
    setError("");
    setEditing(p);
    setForm({
      name: p.name,
      monthlyPrice: p.monthlyPrice,
      yearlyPrice: p.yearlyPrice,
      maxStores: p.maxStores,
      maxUsers: p.maxUsers,
      maxProducts: p.maxProducts,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/plans", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: editing._id,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update plan");
      } else {
        setEditing(null);
        await loadPlans();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Subscription Plans
        </h1>
        <p className="text-sm text-slate-500">
          Edit monthly and yearly pricing or plan limits across the platform
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <Card key={p._id} className="flex flex-col justify-between">
            <div>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle>{p.name}</CardTitle>
                  <p className="text-xl font-bold text-[#2563EB] mt-1">
                    {formatNPR(p.monthlyPrice)}/mo
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(p)}
                  className="gap-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 space-y-1">
                <p>Yearly: {formatNPR(p.yearlyPrice)}</p>
                <p>Max Stores: {p.maxStores}</p>
                <p>Max Users: {p.maxUsers}</p>
                <p>
                  Max Products:{" "}
                  {p.maxProducts === -1 ? "Unlimited" : p.maxProducts}
                </p>
              </CardContent>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.code || ""} Plan`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">
              Plan Name
            </label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1">
                Monthly Price (NPR)
              </label>
              <Input
                type="number"
                min={0}
                required
                value={form.monthlyPrice}
                onChange={(e) =>
                  setForm({ ...form, monthlyPrice: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1">
                Yearly Price (NPR)
              </label>
              <Input
                type="number"
                min={0}
                required
                value={form.yearlyPrice}
                onChange={(e) =>
                  setForm({ ...form, yearlyPrice: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1">
                Max Stores
              </label>
              <Input
                type="number"
                min={1}
                required
                value={form.maxStores}
                onChange={(e) =>
                  setForm({ ...form, maxStores: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1">
                Max Users
              </label>
              <Input
                type="number"
                min={1}
                required
                value={form.maxUsers}
                onChange={(e) =>
                  setForm({ ...form, maxUsers: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1">
                Max Products (-1 = Unlimited)
              </label>
              <Input
                type="number"
                min={-1}
                required
                value={form.maxProducts}
                onChange={(e) =>
                  setForm({ ...form, maxProducts: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
