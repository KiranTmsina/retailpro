"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useLanguage } from "@/components/language-provider";

interface CategoryItem {
  _id: string;
  name: string;
  description?: string;
  productCount?: number;
}

export default function CategoriesPage() {
  const { t } = useLanguage();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    const res = await fetch("/api/categories", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add category");
      return;
    }
    setName("");
    setDescription("");
    load();
  };

  const openDeleteModal = (cat: CategoryItem) => {
    setDeleteTarget(cat);
    if ((cat.productCount || 0) > 0) {
      setDeleteError(
        `Cannot delete category with active products (${cat.productCount} active product${cat.productCount === 1 ? "" : "s"} assigned). Reassign or remove those products first.`
      );
    } else {
      setDeleteError("");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if ((deleteTarget.productCount || 0) > 0) {
      setDeleteError(
        `Cannot delete category with active products (${deleteTarget.productCount} active product${deleteTarget.productCount === 1 ? "" : "s"} assigned).`
      );
      return;
    }
    setDeleteError("");
    setDeleting(true);
    try {
      const res = await fetch(`/api/categories?id=${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(data.error || "Failed to delete category");
        setDeleting(false);
        return;
      }
      setDeleteTarget(null);
      setDeleting(false);
      load();
    } catch {
      setDeleteError("Network error. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("categories")}</h1>
        <p className="text-sm text-[#71717A]">
          {t("categoriesSub")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("addCategory")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              {error && (
                <p className="text-xs text-[#DC2626] bg-red-50 p-2 rounded-lg">
                  {error}
                </p>
              )}
              <div>
                <label className="text-xs font-medium text-gray-700">
                  Category Name
                </label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Beverages"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">
                  Description
                </label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <Button type="submit" className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Category
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">All Categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/60 px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-[#1A1A1A] text-sm">
                      {cat.name}
                    </p>
                    <Badge variant="default">
                      {cat.productCount || 0} product
                      {(cat.productCount || 0) === 1 ? "" : "s"}
                    </Badge>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-[#71717A]">{cat.description}</p>
                  )}
                </div>
                <button
                  onClick={() => openDeleteModal(cat)}
                  className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  title="Delete category"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="text-sm text-gray-400 py-8 text-center">
                No categories created yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={!!deleteTarget}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete Category"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
              <p>
                Are you sure you want to permanently delete the category{" "}
                <strong>{deleteTarget.name}</strong>? This action cannot be
                undone.
              </p>
            </div>

            {deleteError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-[#DC2626]">
                {deleteError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleting || (deleteTarget.productCount || 0) > 0}
                onClick={handleConfirmDelete}
                className="gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? "Deleting..." : "Delete Permanently"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
