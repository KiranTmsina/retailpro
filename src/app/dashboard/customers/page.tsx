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

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">Customers</h1>
          <p className="text-sm text-slate-500">
            Click any customer row to view loyalty points and purchase history
          </p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Points</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow
                  key={c._id}
                  onClick={() => openDetails(c)}
                  className="cursor-pointer hover:bg-blue-50/40"
                >
                  <TableCell className="font-medium text-slate-900">
                    {c.name}
                  </TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.email || "-"}</TableCell>
                  <TableCell>{c.totalPurchases || 0}</TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(c.totalSpent || 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="default">{c.loyaltyPoints || 0} pts</Badge>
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
                    className="text-center py-8 text-slate-400"
                  >
                    No customers added yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Customer">
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            required
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            type="email"
            placeholder="Email (optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            placeholder="Address (optional)"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Button type="submit" className="w-full">
            Save Customer
          </Button>
        </form>
      </Modal>

      <Modal
        open={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        title="Customer Details"
      >
        {selectedCustomer && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold text-base text-[#172554]">
                  {selectedCustomer.name}
                </span>
                <Badge variant="default">
                  {selectedCustomer.loyaltyPoints || 0} pts
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                {selectedCustomer.phone}
                {selectedCustomer.email ? ` • ${selectedCustomer.email}` : ""}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Total Orders</p>
                  <p className="font-bold text-[#172554]">
                    {selectedCustomer.totalPurchases || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Spent</p>
                  <p className="font-bold text-[#172554]">
                    {formatNPR(selectedCustomer.totalSpent || 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 uppercase">
                Recent Purchase History
              </p>
              {customerSales.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {customerSales.map((s) => (
                    <div
                      key={s._id}
                      className="flex justify-between items-center rounded-lg border border-slate-100 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {s.invoiceNumber}
                        </p>
                        <p className="text-slate-500">
                          {formatDateTime(s.createdAt)}
                        </p>
                      </div>
                      <span className="font-semibold text-[#172554]">
                        {formatNPR(s.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No purchases recorded for this customer yet.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
