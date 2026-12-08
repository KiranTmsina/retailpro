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

interface OrderCartItem {
  productId: string;
  name: string;
  quantity: number;
  costPrice: number;
}

export default function PurchasesPage() {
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
    setSuppliers((await supRes.json()).suppliers || []);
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
        <h1 className="text-2xl font-bold text-[#172554]">Purchases</h1>
        <p className="text-sm text-slate-500">
          Create multi-item purchase orders and automatically restock inventory
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">New Purchase Order</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                  {error}
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Supplier
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="">Direct Supplier</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.company})
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                <p className="text-xs font-semibold text-slate-700">
                  Add Items to Order
                </p>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1">
                    Product
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="">Select Product</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} (Stock: {p.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1">
                      Quantity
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
                    <label className="text-xs font-medium text-slate-600 block mb-1">
                      Cost Price (NPR)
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
                  Add to Order
                </Button>
              </div>

              {orderItems.length > 0 && (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Order Cart ({orderItems.length} items)
                  </p>
                  {orderItems.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-slate-500">
                          {item.quantity} x {formatNPR(item.costPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#172554]">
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
                  <div className="flex justify-between text-sm font-bold text-[#172554] pt-2">
                    <span>Order Total</span>
                    <span>{formatNPR(orderTotal)}</span>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={orderItems.length === 0}
                className="w-full"
              >
                Submit Purchase Order
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">Purchase History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref #</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchases.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="font-medium text-[#172554]">
                      {p.refNumber || p.referenceNumber}
                    </TableCell>
                    <TableCell>{p.supplierName}</TableCell>
                    <TableCell>{p.items?.length || 0} items</TableCell>
                    <TableCell className="font-semibold">
                      {formatNPR(p.totalAmount)}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDateTime(p.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setViewingPurchase(p)}
                        className="gap-1.5"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {purchases.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-slate-400"
                    >
                      No purchases recorded yet.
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
        title="Purchase Order Details"
      >
        {viewingPurchase && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Reference #</span>
                <span className="font-semibold text-[#172554]">
                  {viewingPurchase.refNumber || viewingPurchase.referenceNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Supplier</span>
                <span className="font-medium text-slate-900">
                  {viewingPurchase.supplierName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="text-xs text-slate-600">
                  {formatDateTime(viewingPurchase.createdAt)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 uppercase">
                Purchased Items
              </p>
              {viewingPurchase.items?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="flex justify-between items-center border-b border-slate-100 pb-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {item.name || item.productName}
                    </p>
                    <p className="text-slate-500">
                      {item.quantity} x{" "}
                      {formatNPR(item.costPrice ?? item.unitCost ?? 0)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#172554]">
                    {formatNPR(item.total)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-[#172554] pt-2">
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
