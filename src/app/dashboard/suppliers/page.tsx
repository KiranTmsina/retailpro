"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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
import { useTranslation } from "@/components/language-provider";
import { UpgradePrompt } from "@/components/upgrade-prompt";

export default function SuppliersPage() {
  const { t } = useTranslation();
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    address: "",
  });

  const load = async () => {
    const res = await fetch("/api/suppliers", { cache: "no-store" });
    const data = await res.json();
    if (res.status === 403) {
      setLockedMessage(
        data.error ||
          "Supplier management is available on the Standard and Premium plans."
      );
      setSuppliers([]);
      return;
    }
    setLockedMessage(null);
    setSuppliers(data.suppliers || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    setForm({ name: "", company: "", phone: "", email: "", address: "" });
    load();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/suppliers?id=${id}`, { method: "DELETE" });
    load();
  };

  if (lockedMessage) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("suppliers.title")}
          </h1>
          <p className="text-sm text-[#71717A]">{t("suppliers.subtitle")}</p>
        </div>
        <UpgradePrompt
          title="Suppliers Locked on Current Plan"
          description={lockedMessage}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("suppliers.title")}
          </h1>
          <p className="text-sm text-[#71717A]">{t("suppliers.subtitle")}</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          {t("suppliers.addSupplier")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("suppliers.colName")}</TableHead>
                <TableHead>{t("suppliers.colCompany")}</TableHead>
                <TableHead>{t("suppliers.colPhone")}</TableHead>
                <TableHead>{t("suppliers.colEmail")}</TableHead>
                <TableHead>{t("suppliers.colAddress")}</TableHead>
                <TableHead className="text-right">
                  {t("suppliers.colAction")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliers.map((s) => (
                <TableRow key={s._id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{s.company}</TableCell>
                  <TableCell>{s.phone}</TableCell>
                  <TableCell>{s.email || "-"}</TableCell>
                  <TableCell>{s.address || "-"}</TableCell>
                  <TableCell className="text-right">
                    <button
                      onClick={() => handleDelete(s._id)}
                      className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {suppliers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-400">
                    {t("suppliers.empty")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("suppliers.addSupplier")}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            required
            placeholder={t("suppliers.contactNamePlaceholder")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            required
            placeholder={t("suppliers.companyNamePlaceholder")}
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          />
          <Input
            required
            placeholder={t("suppliers.phonePlaceholder")}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            type="email"
            placeholder={t("suppliers.emailPlaceholder")}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            placeholder={t("suppliers.addressPlaceholder")}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Button type="submit" className="w-full">
            {t("suppliers.saveSupplier")}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
