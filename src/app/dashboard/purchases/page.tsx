"use client";

import React, { useEffect, useState } from "react";
import { Eye, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatNPR, formatDateTime } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";

interface OrderCartItem {
  productId: string;
  name: string;
  quantity: number;
  costPrice: number;
}

export default function PurchasesPage() {
  const { t, lang } = useTranslation();
  const [purchases, setPurchases] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [supplierId, setSupplierId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [costPrice, setCostPrice] = useState(0);
  const [orderItems, setOrderItems] = useState<OrderCartItem[]>([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [viewingPurchase, setViewingPurchase] = useState<any | null>(null);

  const load = async () => {
    const [purRes, prodRes, supRes] = await Promise.all([
      fetch("/api/purchases", { cache: "no-store" }),
      fetch("/api/products", { cache: "no-store" }),
      fetch("/api/suppliers", { cache: "no-store" }),
    ]);
    setPurchases((await purRes.json()).purchases || []);
    setProducts((await prodRes.json()).products || []);
    setSuppliers(supRes.ok ? (await supRes.json()).suppliers || [] : []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleProductSelect = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p._id === prodId);
    if (prod) {
      setCostPrice(prod.purchasePrice || 0);
    }
  };

  const handleAddToOrder = () => {
    setError("");
    if (!selectedProductId || quantity <= 0) {
      setError("Please select a product and valid quantity.");
      return;
    }
    const prod = products.find((p) => p._id === selectedProductId);
    if (!prod) return;

    setOrderItems((prev) => {
      const existing = prev.find((i) => i.productId === prod._id);
      if (existing) {
        return prev.map((i) =>
          i.productId === prod._id
            ? { ...i, quantity: i.quantity + quantity, costPrice }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: prod._id,
          name: prod.name,
          quantity,
          costPrice,
        },
      ];
    });
    setSelectedProductId("");
    setQuantity(1);
    setCostPrice(0);
  };

  const removeOrderItem = (productId: string) => {
    setOrderItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const orderTotal = orderItems.reduce(
    (sum, i) => sum + i.quantity * i.costPrice,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (orderItems.length === 0) {
      setError("Add at least one item to the order first.");
      return;
    }
    const res = await fetch("/api/purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        supplierId: supplierId || undefined,
        items: orderItems,
        notes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to record purchase");
      return;
    }
    setOrderItems([]);
    setSupplierId("");
    setNotes("");
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("purchases.title")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("purchases.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">
              {t("purchases.newOrder")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                  {error}
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  {t("purchases.supplier")}
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="">{t("purchases.directSupplier")}</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.company})
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-gray-50/70 p-3.5 space-y-3">
                <p className="text-xs font-semibold text-gray-700">
                  {t("purchases.addItemsToOrder")}
                </p>
                <div>
                  <label className="text-xs font-medium text-[#71717A] block mb-1">
                    {t("purchases.product")}
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                  >
                    <option value="">{t("purchases.selectProduct")}</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({t("inventory.stockPrefix")}: {p.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[#71717A] block mb-1">
                      {t("purchases.quantity")}
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="h-9 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#71717A] block mb-1">
                      {t("purchases.costPriceNpr")}
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={costPrice}
                      onChange={(e) => setCostPrice(Number(e.target.value))}
                      className="h-9 bg-white"
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddToOrder}
                  className="w-full gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  {t("purchases.addToOrder")}
                </Button>
              </div>

              {orderItems.length > 0 && (
                <div className="space-y-2 border-t border-[#E5E7EB] pt-3">
                  <p className="text-xs font-semibold text-gray-700">
                    {t("purchases.orderCart")} ({orderItems.length}{" "}
                    {t("common.items")})
                  </p>
                  {orderItems.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between text-xs bg-[#F7F7F8] rounded-lg px-3 py-2"
                    >
                      <div>
                        <p className="font-medium text-[#1A1A1A]">
                          {item.name}
                        </p>
                        <p className="text-[#71717A]">
                          {item.quantity} x {formatNPR(item.costPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1A1A1A]">
                          {formatNPR(item.quantity * item.costPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeOrderItem(item.productId)}
                          className="text-[#DC2626] hover:bg-red-50 p-1 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-bold text-[#1A1A1A] pt-2">
                    <span>{t("purchases.orderTotal")}</span>
                    <span>{formatNPR(orderTotal)}</span>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={orderItems.length === 0}
                className="w-full"
              >
                {t("purchases.submitOrder")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">
              {t("purchases.history")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("purchases.colRef")}</TableHead>
                  <TableHead>{t("purchases.colSupplier")}</TableHead>
                  <TableHead>{t("purchases.colItems")}</TableHead>
                  <TableHead>{t("purchases.colTotal")}</TableHead>
                  <TableHead>{t("purchases.colDate")}</TableHead>
                  <TableHead className="text-right">
                    {t("purchases.colDetails")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchases.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="font-medium text-[#1A1A1A]">
                      {p.refNumber || p.referenceNumber}
                    </TableCell>
                    <TableCell>{p.supplierName}</TableCell>
                    <TableCell>
                      {p.items?.length || 0} {t("common.items")}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatNPR(p.totalAmount)}
                    </TableCell>
                    <TableCell className="text-xs text-[#71717A]">
                      {formatDateTime(p.createdAt, lang)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setViewingPurchase(p)}
                        className="gap-1.5"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t("purchases.viewDetails")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {purchases.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-gray-400"
                    >
                      {t("purchases.empty")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Modal
        open={!!viewingPurchase}
        onClose={() => setViewingPurchase(null)}
        title={t("purchases.modalTitle")}
      >
        {viewingPurchase && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] p-4 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#71717A]">
                  {t("purchases.referenceNumber")}
                </span>
                <span className="font-semibold text-[#1A1A1A]">
                  {viewingPurchase.refNumber || viewingPurchase.referenceNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">
                  {t("purchases.supplier")}
                </span>
                <span className="font-medium text-[#1A1A1A]">
                  {viewingPurchase.supplierName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">{t("common.date")}</span>
                <span className="text-xs text-[#71717A]">
                  {formatDateTime(viewingPurchase.createdAt, lang)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-700 uppercase">
                Purchased Items
              </p>
              {viewingPurchase.items?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="flex justify-between items-center border-b border-gray-100 pb-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-[#1A1A1A]">
                      {item.name || item.productName}
                    </p>
                    <p className="text-[#71717A]">
                      {item.quantity} x{" "}
                      {formatNPR(item.costPrice ?? item.unitCost ?? 0)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#1A1A1A]">
                    {formatNPR(item.total)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-[#1A1A1A] pt-2">
                <span>Total Amount</span>
                <span>{formatNPR(viewingPurchase.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
