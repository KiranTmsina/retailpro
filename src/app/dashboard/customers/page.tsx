"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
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
import { formatNPR, formatDateTime } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";
import { UpgradePrompt } from "@/components/upgrade-prompt";

export default function CustomersPage() {
  const { t, lang } = useTranslation();
  const [customers, setCustomers] = useState<any[]>([]);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  // Customer Details Modal
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [customerSales, setCustomerSales] = useState<any[]>([]);

  const load = async () => {
    const res = await fetch("/api/customers", { cache: "no-store" });
    const data = await res.json();
    if (res.status === 403) {
      setLockedMessage(
        data.error ||
          "Customer management is available on the Standard and Premium plans."
      );
      setCustomers([]);
      return;
    }
    setLockedMessage(null);
    setCustomers(data.customers || []);
  };

  useEffect(() => {
    load();
  }, []);

  const openDetails = async (customer: any) => {
    setSelectedCustomer(customer);
    setCustomerSales([]);
    const res = await fetch(`/api/customers?id=${customer._id}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setSelectedCustomer(data.customer);
      setCustomerSales(data.sales || []);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    setForm({ name: "", phone: "", email: "", address: "" });
    load();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await fetch(`/api/customers?id=${id}`, { method: "DELETE" });
    load();
  };

  if (lockedMessage) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("customers.title")}
          </h1>
          <p className="text-sm text-[#71717A]">{t("customers.subtitle")}</p>
        </div>
        <UpgradePrompt
          title="Customer Management Locked on Current Plan"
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
            {t("customers.title")}
          </h1>
          <p className="text-sm text-[#71717A]">{t("customers.subtitle")}</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          {t("customers.addCustomer")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("customers.colName")}</TableHead>
                <TableHead>{t("customers.colPhone")}</TableHead>
                <TableHead>{t("customers.colEmail")}</TableHead>
                <TableHead>{t("customers.colOrders")}</TableHead>
                <TableHead>{t("customers.colTotalSpent")}</TableHead>
                <TableHead>{t("customers.colPoints")}</TableHead>
                <TableHead className="text-right">
                  {t("customers.colAction")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow
                  key={c._id}
                  onClick={() => openDetails(c)}
                  className="cursor-pointer hover:bg-orange-50/40"
                >
                  <TableCell className="font-medium text-[#1A1A1A]">
                    {c.name}
                  </TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.email || "-"}</TableCell>
                  <TableCell>{c.totalPurchases || 0}</TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(c.totalSpent || 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="default">
                      {c.loyaltyPoints || 0} {t("customers.pts")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <button
                      onClick={(e) => handleDelete(e, c._id)}
                      className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {customers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-gray-400"
                  >
                    {t("customers.empty")}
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
        title={t("customers.addCustomer")}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            required
            placeholder={t("customers.fullNamePlaceholder")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            required
            placeholder={t("customers.phonePlaceholder")}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            type="email"
            placeholder={t("customers.emailPlaceholder")}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            placeholder={t("customers.addressPlaceholder")}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Button type="submit" className="w-full">
            {t("customers.saveCustomer")}
          </Button>
        </form>
      </Modal>

      <Modal
        open={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        title={t("customers.detailsTitle")}
      >
        {selectedCustomer && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold text-base text-[#1A1A1A]">
                  {selectedCustomer.name}
                </span>
                <Badge variant="default">
                  {selectedCustomer.loyaltyPoints || 0} {t("customers.pts")}
                </Badge>
              </div>
              <p className="text-xs text-[#71717A]">
                {selectedCustomer.phone}
                {selectedCustomer.email ? ` • ${selectedCustomer.email}` : ""}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E5E7EB]">
                <div>
                  <p className="text-xs text-[#71717A]">
                    {t("customers.totalOrders")}
                  </p>
                  <p className="font-bold text-[#1A1A1A]">
                    {selectedCustomer.totalPurchases || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#71717A]">
                    {t("customers.totalSpent")}
                  </p>
                  <p className="font-bold text-[#1A1A1A]">
                    {formatNPR(selectedCustomer.totalSpent || 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-700 uppercase">
                {t("customers.recentHistory")}
              </p>
              {customerSales.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {customerSales.map((s) => (
                    <div
                      key={s._id}
                      className="flex justify-between items-center rounded-lg border border-gray-100 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#1A1A1A]">
                          {s.invoiceNumber}
                        </p>
                        <p className="text-[#71717A]">
                          {formatDateTime(s.createdAt, lang)}
                        </p>
                      </div>
                      <span className="font-semibold text-[#1A1A1A]">
                        {formatNPR(s.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-4 text-center">
                  {t("customers.noCustomerPurchases")}
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
