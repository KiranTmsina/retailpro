"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";

export default function InventoryPage() {
  const { t, td, lang } = useTranslation();
  const [products, setProducts] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [productId, setProductId] = useState("");
  const [type, setType] = useState("STOCK_IN");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const [pRes, iRes] = await Promise.all([
      fetch("/api/products", { cache: "no-store" }),
      fetch("/api/inventory", { cache: "no-store" }),
    ]);
    const pData = await pRes.json();
    const iData = await iRes.json();
    setProducts(pData.products || []);
    setMovements(iData.movements || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, type, quantity, reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update stock");
      return;
    }
    setQuantity(1);
    setReason("");
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("inventoryManagement")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("inventorySub")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("updateStock")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdjust} className="space-y-4">
              {error && (
                <p className="text-xs text-[#DC2626] bg-red-50 p-2 rounded-lg">
                  {error}
                </p>
              )}
              <div>
                <label className="text-xs font-medium text-gray-700">
                  {t("product")}
                </label>
                <select
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="">{t("selectProduct")}</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({t("stockPrefix")}: {p.quantity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">
                  {t("movementType")}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="STOCK_IN">{t("stockInPlus")}</option>
                  <option value="STOCK_OUT">{t("stockOutMinus")}</option>
                  <option value="ADJUSTMENT">{t("setExactQuantity")}</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">
                  {t("quantity")}
                </label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">
                  {t("reasonNote")}
                </label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t("reasonPlaceholder")}
                />
              </div>
              <Button type="submit" className="w-full">
                {t("updateInventory")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              {t("stockMovementHistory")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("inventory.colProduct")}</TableHead>
                  <TableHead>{t("inventory.colType")}</TableHead>
                  <TableHead>{t("inventory.colChange")}</TableHead>
                  <TableHead>{t("inventory.colNewStock")}</TableHead>
                  <TableHead>{t("inventory.colDate")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m) => (
                  <TableRow key={m._id}>
                    <TableCell className="font-medium">
                      {m.productName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{td(m.type)}</Badge>
                    </TableCell>
                    <TableCell
                      className={
                        m.quantityChange >= 0
                          ? "text-[#16A34A] font-medium"
                          : "text-[#DC2626] font-medium"
                      }
                    >
                      {m.quantityChange >= 0
                        ? `+${m.quantityChange}`
                        : m.quantityChange}
                    </TableCell>
                    <TableCell>{m.newStock}</TableCell>
                    <TableCell className="text-xs text-[#71717A]">
                      {formatDateTime(m.createdAt, lang)}
                    </TableCell>
                  </TableRow>
                ))}
                {movements.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-gray-400"
                    >
                      {t("noStockMovements")}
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
