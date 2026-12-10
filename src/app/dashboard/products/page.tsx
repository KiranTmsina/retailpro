"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Plus, Search, Pencil, Trash2 } from "lucide-react";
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
import { formatNPR } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

interface Product {
  _id: string;
  name: string;
  sku: string;
  barcode?: string;
  categoryId?: string;
  categoryName?: string;
  purchasePrice: number;
  sellingPrice: number;
  taxPercent: number;
  unit?: string;
  quantity: number;
  minStock: number;
}

interface CategoryOption {
  _id: string;
  name: string;
}

interface ProductLimitInfo {
  allowed: boolean;
  currentCount: number;
  maxProducts: number;
  planCode?: string | null;
  planName?: string | null;
  message?: string | null;
}

const unitOptions = ["", "pcs", "kg", "g", "liter", "ml", "box", "pack"];

export default function ProductsPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [limitInfo, setLimitInfo] = useState<ProductLimitInfo | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    sku: "",
    barcode: "",
    categoryId: "",
    categoryName: "",
    purchasePrice: 0,
    sellingPrice: 0,
    taxPercent: 0,
    unit: "",
    quantity: 0,
    minStock: 5,
  });

  const loadCategories = async () => {
    const res = await fetch("/api/categories", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const list = data.categories || [];
      setCategories(list);
      return list as CategoryOption[];
    }
    return [] as CategoryOption[];
  };

  const loadProducts = async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/products?${params.toString()}`, {
      cache: "no-store",
    });
    const data = await res.json();
    setProducts(data.products || []);
    if (data.limitInfo) {
      setLimitInfo(data.limitInfo);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [search]);

  const openAdd = async () => {
    setEditing(null);
    setError("");
    const latestCategories = await loadCategories();
    const firstCat = latestCategories[0];
    setForm({
      name: "",
      sku: "",
      barcode: "",
      categoryId: firstCat?._id || "",
      categoryName: firstCat?.name || "General",
      purchasePrice: 0,
      sellingPrice: 0,
      taxPercent: 0,
      unit: "",
      quantity: 0,
      minStock: 5,
    });
    setModalOpen(true);
  };

  const openEdit = async (p: Product) => {
    setEditing(p);
    setError("");
    const latestCategories = await loadCategories();
    const matchedCat =
      latestCategories.find(
        (c) => c._id === p.categoryId || c.name === p.categoryName
      ) || null;
    setForm({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode || "",
      categoryId: matchedCat?._id || p.categoryId || "",
      categoryName: matchedCat?.name || p.categoryName || "General",
      purchasePrice: p.purchasePrice,
      sellingPrice: p.sellingPrice,
      taxPercent: p.taxPercent || 0,
      unit: p.unit || "",
      quantity: p.quantity,
      minStock: p.minStock,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const method = editing ? "PUT" : "POST";
    const body = editing ? { ...form, _id: editing._id } : form;

    const res = await fetch("/api/products", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to save product");
      return;
    }
    setModalOpen(false);
    loadProducts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    loadProducts();
  };

  const isAtProductLimit = limitInfo !== null && !limitInfo.allowed;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("products")}</h1>
            {limitInfo && limitInfo.maxProducts !== -1 && (
              <Badge variant={isAtProductLimit ? "danger" : "secondary"}>
                {limitInfo.currentCount} / {limitInfo.maxProducts}
              </Badge>
            )}
          </div>
          <p className="text-sm text-[#71717A]">
            {t("productsSub")}
          </p>
        </div>
        {!isAtProductLimit && (
          <Button onClick={openAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            {t("addProduct")}
          </Button>
        )}
      </div>

      {isAtProductLimit && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Product Limit Reached
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {limitInfo?.message ||
                  `You have reached the maximum of ${limitInfo?.maxProducts} products for your current plan.`}
              </p>
            </div>
          </div>
          <Link href="/dashboard/subscription" className="shrink-0">
            <Button size="sm">Upgrade Plan</Button>
          </Link>
        </div>
      )}

      <div className="relative max-w-md w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchProductsPlaceholder")}
          className="pl-10 bg-white"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Purchase</TableHead>
                <TableHead>Selling</TableHead>
                <TableHead>Tax (%)</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="font-medium text-[#1A1A1A]">
                    {p.name}
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A]">{p.sku}</TableCell>
                  <TableCell>{p.categoryName || "General"}</TableCell>
                  <TableCell>{formatNPR(p.purchasePrice)}</TableCell>
                  <TableCell className="font-semibold text-[#1A1A1A]">
                    {formatNPR(p.sellingPrice)}
                    {p.unit ? ` / ${p.unit}` : ""}
                  </TableCell>
                  <TableCell>{p.taxPercent || 0}%</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        p.quantity <= p.minStock ? "danger" : "success"
                      }
                    >
                      {p.quantity}
                      {p.unit ? ` ${p.unit}` : ""}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <button
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-lg text-[#71717A] hover:bg-gray-100 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {products.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-10 text-gray-400"
                  >
                    No products found. Click &quot;Add Product&quot; to create
                    one.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Product" : "Add New Product"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-[#DC2626]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700">
                Product Name
              </label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">SKU</label>
              <Input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700">
                Barcode
              </label>
              <Input
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">
                Category
              </label>
              <select
                value={form.categoryName}
                onChange={(e) => {
                  const selectedName = e.target.value;
                  const matched = categories.find(
                    (c) => c.name === selectedName
                  );
                  setForm({
                    ...form,
                    categoryId: matched?._id || "",
                    categoryName: selectedName,
                  });
                }}
                className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#1A1A1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B26]"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
                {!categories.some((c) => c.name === "General") && (
                  <option value="General">General</option>
                )}
                {form.categoryName &&
                  form.categoryName !== "General" &&
                  !categories.some((c) => c.name === form.categoryName) && (
                    <option value={form.categoryName}>
                      {form.categoryName}
                    </option>
                  )}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700">
                Purchase Price (NPR)
              </label>
              <Input
                type="number"
                min={0}
                required
                value={form.purchasePrice}
                onChange={(e) =>
                  setForm({ ...form, purchasePrice: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">
                Selling Price (NPR)
              </label>
              <Input
                type="number"
                min={0}
                required
                value={form.sellingPrice}
                onChange={(e) =>
                  setForm({ ...form, sellingPrice: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">
                Tax Percentage (%)
              </label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.taxPercent}
                onChange={(e) =>
                  setForm({ ...form, taxPercent: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700">
                Unit (Optional)
              </label>
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
              >
                <option value="">None</option>
                {unitOptions
                  .filter((u) => u !== "")
                  .map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">
                Quantity
              </label>
              <Input
                type="number"
                min={0}
                required
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">
                Minimum Stock
              </label>
              <Input
                type="number"
                min={0}
                required
                value={form.minStock}
                onChange={(e) =>
                  setForm({ ...form, minStock: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
