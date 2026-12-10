"use client";

import React, { useEffect, useState } from "react";
import {
  Minus,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatNPR, formatDateTime } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

interface Product {
  _id: string;
  name: string;
  sku: string;
  barcode?: string;
  sellingPrice: number;
  taxPercent?: number;
  unit?: string;
  quantity: number;
}

interface Customer {
  _id: string;
  name: string;
  phone: string;
  loyaltyPoints?: number;
}

interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  taxPercent: number;
  quantity: number;
  maxStock: number;
}

export default function POSPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedSale, setCompletedSale] = useState<any>(null);

  // Quick Add Customer Modal
  const [customersEnabled, setCustomersEnabled] = useState(true);
  const [quickCustOpen, setQuickCustOpen] = useState(false);
  const [quickCust, setQuickCust] = useState({ name: "", phone: "", email: "" });

  const loadData = async () => {
    const [prodRes, custRes] = await Promise.all([
      fetch("/api/products", { cache: "no-store" }),
      fetch("/api/customers", { cache: "no-store" }),
    ]);
    const prodData = await prodRes.json();
    setProducts(prodData.products || []);
    if (custRes.ok) {
      const custData = await custRes.json();
      setCustomers(custData.customers || []);
      setCustomersEnabled(true);
    } else {
      setCustomers([]);
      setCustomersEnabled(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedCustomer = customers.find((c) => c._id === customerId);

  useEffect(() => {
    setUsePoints(false);
  }, [customerId]);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (product: Product) => {
    setError("");
    if (product.quantity <= 0) {
      setError(`${product.name} is out of stock.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        if (existing.quantity >= product.quantity) {
          setError(
            `Only ${product.quantity} units available for ${product.name}.`
          );
          return prev;
        }
        return prev.map((i) =>
          i.productId === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          sku: product.sku,
          price: product.sellingPrice,
          taxPercent: product.taxPercent || 0,
          quantity: 1,
          maxStock: product.quantity,
        },
      ];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.maxStock) {
            setError(`Max available stock is ${item.maxStock}`);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const taxAmount = Number(
    cart
      .reduce(
        (sum, i) => sum + (i.price * i.quantity * (i.taxPercent || 0)) / 100,
        0
      )
      .toFixed(2)
  );
  const beforePoints = Math.max(0, subtotal + taxAmount - discount);
  const availablePoints = selectedCustomer?.loyaltyPoints || 0;
  const pointsRedeemed =
    usePoints && availablePoints > 0
      ? Math.min(availablePoints, Math.floor(beforePoints))
      : 0;
  const totalAmount = Number(
    Math.max(0, beforePoints - pointsRedeemed).toFixed(2)
  );

  const handleQuickAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(quickCust),
    });
    if (res.ok) {
      const data = await res.json();
      await loadData();
      if (data.customer?._id) {
        setCustomerId(data.customer._id);
      }
      setQuickCust({ name: "", phone: "", email: "" });
      setQuickCustOpen(false);
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/pos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({
            productId: c.productId,
            quantity: c.quantity,
          })),
          customerId: customerId || undefined,
          discount,
          usePoints,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Checkout failed");
      } else {
        setCompletedSale(data.sale);
        setCart([]);
        setDiscount(0);
        setUsePoints(false);
        await loadData();
      }
    } catch {
      setError("Network error during checkout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("posBilling")}</h1>
          <p className="text-sm text-[#71717A]">
            {t("posSub")}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#DC2626] no-print">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
        {/* Product Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchProductsPlaceholder")}
              className="pl-10 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[65vh] overflow-y-auto pr-1">
            {filteredProducts.map((product) => (
              <button
                key={product._id}
                onClick={() => addToCart(product)}
                disabled={product.quantity <= 0}
                className="text-left rounded-xl border border-[#E5E7EB] bg-white p-4 hover:border-[#FF4B26] hover:shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-sm text-[#1A1A1A] line-clamp-1">
                    {product.name}
                  </p>
                  <Badge
                    variant={product.quantity > 0 ? "secondary" : "danger"}
                    className="shrink-0 text-[10px]"
                  >
                    {product.quantity}
                    {product.unit ? ` ${product.unit}` : ""}
                  </Badge>
                </div>
                <p className="text-xs text-[#71717A] mt-1">
                  SKU: {product.sku}
                  {product.taxPercent ? ` • Tax ${product.taxPercent}%` : ""}
                </p>
                <p className="text-base font-bold text-[#FF4B26] mt-3">
                  {formatNPR(product.sellingPrice)}
                  {product.unit ? ` / ${product.unit}` : ""}
                </p>
              </button>
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-12 text-center text-sm text-gray-400">
                No matching products found.
              </div>
            )}
          </div>
        </div>

        {/* Cart & Checkout */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader className="border-b border-gray-100">
            <CardTitle className="text-base flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-[#FF4B26]" />
              {t("currentBill")} ({cart.length} items)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-5">
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1A1A1A] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      {formatNPR(item.price)} x {item.quantity}
                      {item.taxPercent > 0 ? ` (+${item.taxPercent}% tax)` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateQty(item.productId, -1)}
                      className="h-7 w-7 rounded-md border border-[#E5E7EB] flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.productId, 1)}
                      className="h-7 w-7 rounded-md border border-[#E5E7EB] flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => updateQty(item.productId, -item.quantity)}
                      className="h-7 w-7 rounded-md text-[#DC2626] flex items-center justify-center hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">
                  Cart is empty. Click a product to add.
                </p>
              )}
            </div>

            <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#71717A]">
                    Customer
                  </label>
                  <div className="mt-1 flex items-center gap-1.5">
                    <select
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className="flex h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs"
                    >
                      <option value="">Walk-in Customer</option>
                      {customers.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                    {customersEnabled && (
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        onClick={() => setQuickCustOpen(true)}
                        title="Quick Add Customer"
                        className="h-9 w-9 shrink-0"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#71717A]">
                    {t("paymentMethod")}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 flex h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs"
                  >
                    <option value="CASH">Cash</option>
                    <option value="ESEWA">eSewa</option>
                    <option value="CARD">Card</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#71717A]">
                  {t("discountNpr")}
                </label>
                <Input
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                  className="mt-1 h-9 text-xs"
                />
              </div>

              {selectedCustomer && availablePoints > 0 && (
                <label className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50/50 px-3 py-2 text-xs cursor-pointer">
                  <span className="flex items-center gap-2 font-medium text-[#1A1A1A]">
                    <input
                      type="checkbox"
                      checked={usePoints}
                      onChange={(e) => setUsePoints(e.target.checked)}
                      className="rounded border-gray-300 text-[#FF4B26]"
                    />
                    Redeem Loyalty Points
                  </span>
                  <Badge variant="default">{availablePoints} pts available</Badge>
                </label>
              )}

              <div className="space-y-1.5 text-sm pt-2">
                <div className="flex justify-between text-[#71717A]">
                  <span>{t("subtotal")}</span>
                  <span>{formatNPR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#71717A]">
                  <span>{t("itemTaxes")}</span>
                  <span>{formatNPR(taxAmount)}</span>
                </div>
                <div className="flex justify-between text-[#71717A]">
                  <span>{t("discount")}</span>
                  <span>- {formatNPR(discount)}</span>
                </div>
                {pointsRedeemed > 0 && (
                  <div className="flex justify-between text-[#16A34A]">
                    <span>Loyalty Points Redeemed</span>
                    <span>- {formatNPR(pointsRedeemed)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-[#1A1A1A] border-t border-[#E5E7EB] pt-2">
                  <span>{t("total")}</span>
                  <span>{formatNPR(totalAmount)}</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={cart.length === 0 || loading}
                className="w-full"
                size="lg"
              >
                {loading
                  ? "Processing..."
                  : `${t("completeSale")} (${formatNPR(totalAmount)})`}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Add Customer Modal */}
      <Modal
        open={quickCustOpen}
        onClose={() => setQuickCustOpen(false)}
        title="Quick Add Customer"
      >
        <form onSubmit={handleQuickAddCustomer} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-700">
              Customer Name
            </label>
            <Input
              required
              value={quickCust.name}
              onChange={(e) =>
                setQuickCust({ ...quickCust, name: e.target.value })
              }
              placeholder="e.g. Hari Bahadur"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Phone Number
            </label>
            <Input
              required
              value={quickCust.phone}
              onChange={(e) =>
                setQuickCust({ ...quickCust, phone: e.target.value })
              }
              placeholder="98XXXXXXXX"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              Email (Optional)
            </label>
            <Input
              type="email"
              value={quickCust.email}
              onChange={(e) =>
                setQuickCust({ ...quickCust, email: e.target.value })
              }
              placeholder="customer@email.com"
            />
          </div>
          <Button type="submit" className="w-full">
            Create &amp; Select Customer
          </Button>
        </form>
      </Modal>

      {/* Invoice Modal */}
      <Modal
        open={!!completedSale}
        onClose={() => setCompletedSale(null)}
        title="Sale Completed"
      >
        {completedSale && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#16A34A] text-sm font-medium no-print">
              <CheckCircle2 className="h-5 w-5" />
              <span>Invoice generated &amp; inventory updated</span>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] p-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-gray-100 pb-2">
                <div>
                  <p className="font-bold text-[#1A1A1A]">
                    {completedSale.invoiceNumber}
                  </p>
                  <p className="text-xs text-[#71717A]">
                    {formatDateTime(completedSale.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{completedSale.customerName}</p>
                  <p className="text-xs text-[#71717A]">
                    {completedSale.paymentMethod}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                {completedSale.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span>
                      {item.productName} x {item.quantity}
                    </span>
                    <span>{formatNPR(item.total)}</span>
                  </div>
                ))}
              </div>

              {completedSale.pointsEarned > 0 && (
                <p className="text-xs text-[#FF4B26]">
                  +{completedSale.pointsEarned} loyalty points earned
                </p>
              )}

              <div className="border-t border-[#E5E7EB] pt-2 flex justify-between font-bold text-[#1A1A1A]">
                <span>Total Paid</span>
                <span>{formatNPR(completedSale.totalAmount)}</span>
              </div>
            </div>

            <div className="flex gap-3 no-print">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </Button>
              <Button
                className="flex-1"
                onClick={() => setCompletedSale(null)}
              >
                New Sale
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
