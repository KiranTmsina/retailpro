"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslation } from "@/components/language-provider";

export default function AdminBusinessesPage() {
  const { t, td } = useTranslation();
  const [businesses, setBusinesses] = useState<any[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/overview");
    const data = await res.json();
    setBusinesses(data.businesses || []);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id: string, current: string) => {
    const status = current === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId: id, status }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("admin.businessesTitle")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("admin.businessesSub")}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.colBusinessName")}</TableHead>
                <TableHead>{t("admin.colOwner")}</TableHead>
                <TableHead>{t("admin.colEmail")}</TableHead>
                <TableHead>{t("admin.colType")}</TableHead>
                <TableHead>{t("admin.colStatus")}</TableHead>
                <TableHead className="text-right">
                  {t("admin.colAction")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {businesses.map((b) => (
                <TableRow key={b._id}>
                  <TableCell className="font-medium">{b.businessName}</TableCell>
                  <TableCell>{b.ownerName}</TableCell>
                  <TableCell>{b.email}</TableCell>
                  <TableCell>{td(b.businessType)}</TableCell>
                  <TableCell>
                    <Badge variant={b.status === "ACTIVE" ? "success" : "danger"}>
                      {td(b.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant={b.status === "ACTIVE" ? "destructive" : "default"}
                      onClick={() => toggleStatus(b._id, b.status)}
                    >
                      {b.status === "ACTIVE"
                        ? t("admin.suspend")
                        : t("admin.activate")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
