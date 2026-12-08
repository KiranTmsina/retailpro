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

export default function InventoryPage() {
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
        <h1 className="text-2xl font-bold text-[#172554]">
          Inventory Management
        </h1>
        <p className="text-sm text-slate-500">
          Record stock in, stock out, and audit stock movements
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Update Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdjust} className="space-y-4">
              {error && (
                <p className="text-xs text-[#DC2626] bg-red-50 p-2 rounded-lg">
                  {error}
                </p>
              )}
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Product
                </label>
                <select
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} (Stock: {p.quantity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Movement Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="STOCK_IN">Stock In (+)</option>
                  <option value="STOCK_OUT">Stock Out (-)</option>
                  <option value="ADJUSTMENT">Set Exact Quantity</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Quantity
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
                <label className="text-xs font-medium text-slate-700">
                  Reason / Note
                </label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. New supplier delivery"
                />
              </div>
              <Button type="submit" className="w-full">
                Update Inventory
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Stock Movement History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>New Stock</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m) => (
                  <TableRow key={m._id}>
                    <TableCell className="font-medium">
                      {m.productName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{m.type}</Badge>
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
                    <TableCell className="text-xs text-slate-500">
                      {formatDateTime(m.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
                {movements.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-slate-400"
                    >
                      No stock movements recorded yet.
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
