"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNPR, formatDate } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";
import { UpgradePrompt } from "@/components/upgrade-prompt";

export default function ExpensesPage() {
  const { t, td, lang } = useTranslation();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    category: "Rent & Utilities",
    amount: 0,
  });

  const load = async () => {
    const res = await fetch("/api/expenses", { cache: "no-store" });
    const data = await res.json();
    if (res.status === 403) {
      setLockedMessage(
        data.error ||
          "Expense management is available on the Standard and Premium plans."
      );
      setExpenses([]);
      return;
    }
    setLockedMessage(null);
    setExpenses(data.expenses || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", category: "Rent & Utilities", amount: 0 });
    load();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/expenses?id=${id}`, { method: "DELETE" });
    load();
  };

  if (lockedMessage) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("expenses.title")}
          </h1>
          <p className="text-sm text-[#71717A]">{t("expenses.subtitle")}</p>
        </div>
        <UpgradePrompt
          title="Expenses Locked on Current Plan"
          description={lockedMessage}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("expenses.title")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("expenses.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {t("expenses.addExpense")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <Input
                required
                placeholder={t("expenses.titlePlaceholder")}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Input
                required
                placeholder={t("expenses.categoryPlaceholder")}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
              <Input
                type="number"
                min={1}
                required
                placeholder={t("expenses.amountPlaceholder")}
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: Number(e.target.value) })
                }
              />
              <Button type="submit" className="w-full">
                {t("expenses.saveExpense")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("expenses.records")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("expenses.colTitle")}</TableHead>
                  <TableHead>{t("expenses.colCategory")}</TableHead>
                  <TableHead>{t("expenses.colAmount")}</TableHead>
                  <TableHead>{t("expenses.colDate")}</TableHead>
                  <TableHead className="text-right">
                    {t("expenses.colAction")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((ex) => (
                  <TableRow key={ex._id}>
                    <TableCell className="font-medium">{ex.title}</TableCell>
                    <TableCell>{td(ex.category)}</TableCell>
                    <TableCell className="font-semibold text-[#DC2626]">
                      {formatNPR(ex.amount)}
                    </TableCell>
                    <TableCell className="text-xs text-[#71717A]">
                      {formatDate(ex.date, lang)}
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleDelete(ex._id)}
                        className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {expenses.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-gray-400"
                    >
                      {t("expenses.empty")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
