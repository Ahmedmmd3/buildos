import React, { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { authedFetch } from "@/lib/authed-fetch";
import { Skeleton } from "@/components/ui/skeleton";
import { useListOrders, useUpdateOrder } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import type { Language } from "@/lib/i18n";
import { Package, ChevronDown, ChevronUp, CalendarDays, Building2, Hash, Printer, FileText, RefreshCw, Clock, Filter, X } from "lucide-react";

interface OrderItem {
  id: number;
  orderId: number;
  nameEn: string;
  nameAr: string;
  unit: string;
  unitAr: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: number;
  reference: string;
  type: string;
  status: string;
  total: number;
  supplierName: string;
  itemsCount?: number;
  createdAt: string;
}

function printInvoice(order: Order, items: OrderItem[], lang: string) {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const vat = subtotal * 0.15;
  const grand = subtotal + vat;
  const fmt = (n: number) =>
    n.toLocaleString(isAr ? "ar-SA" : "en-SA", { style: "currency", currency: "SAR", maximumFractionDigits: 0 });
  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isAr ? "ar-SA" : "en-SA", { year: "numeric", month: "long", day: "numeric" });

  const rows = items.map((it) => {
    const lineTotal = it.quantity * it.unitPrice;
    return `<tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;">${isAr ? it.nameAr : it.nameEn}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;text-align:center;">${it.quantity.toLocaleString()}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;text-align:center;">${isAr ? it.unitAr : it.unit}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;text-align:end;">${it.unitPrice > 0 ? fmt(it.unitPrice) : (isAr ? "عند الطلب" : "On Request")}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;text-align:end;font-weight:600;">${lineTotal > 0 ? fmt(lineTotal) : "—"}</td>
    </tr>`;
  }).join("");

  const typeLabel = order.type === "rfq"
    ? (isAr ? "طلب عرض سعر" : "Request for Quote")
    : (isAr ? "أمر شراء" : "Purchase Order");

  const html = `<!DOCTYPE html>
<html dir="${dir}" lang="${lang}">
<head>
  <meta charset="UTF-8"/>
  <title>${order.reference}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:${isAr ? "'Segoe UI',Tahoma,Arial,sans-serif" : "system-ui,sans-serif"};background:#fff;color:#1a1a1a;direction:${dir};}
    .page{max-width:900px;margin:0 auto;padding:40px 32px;}
    .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:36px;}
    .brand{font-size:22px;font-weight:800;letter-spacing:-0.5px;}
    .brand span{color:#c2410c;}
    .meta{text-align:${isAr ? "left" : "right"};font-size:13px;color:#666;line-height:1.7;}
    .title{font-size:26px;font-weight:700;margin-bottom:6px;}
    .badge{display:inline-block;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:6px;padding:4px 12px;font-size:12px;font-weight:600;margin-bottom:24px;}
    .info-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:32px;}
    .info-box{background:#fafafa;border:1px solid #e5e7eb;border-radius:10px;padding:16px;}
    .info-label{font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px;}
    .info-value{font-size:14px;font-weight:600;}
    table{width:100%;border-collapse:collapse;margin-bottom:24px;}
    thead{background:#1a1a1a;color:#fff;}
    thead th{padding:12px;text-align:${isAr ? "right" : "left"};font-size:13px;font-weight:600;}
    thead th:nth-child(2),thead th:nth-child(3){text-align:center;}
    thead th:nth-child(4),thead th:nth-child(5){text-align:end;}
    tbody tr:hover{background:#fafafa;}
    .totals{width:320px;margin-${isAr ? "left" : "right"}:0;margin-${isAr ? "right" : "left"}:auto;}
    .total-row{display:flex;justify-content:space-between;padding:8px 0;font-size:14px;border-bottom:1px solid #f0f0f0;}
    .grand{font-size:16px;font-weight:700;color:#c2410c;border-top:2px solid #1a1a1a;padding-top:12px;margin-top:4px;}
    .footer{margin-top:48px;padding-top:16px;border-top:1px solid #e5e5e5;font-size:11px;color:#888;display:flex;justify-content:space-between;}
    @media print{.page{padding:24px;}}
  </style>
</head>
<body>
<div class="page">
  <div class="header">
    <div>
      <div class="brand">بيلد <span>أو إس</span></div>
      <div style="font-size:12px;color:#888;margin-top:4px;">buildos.sa</div>
    </div>
    <div class="meta">
      <div>${fmtDate(order.createdAt)}</div>
      <div style="font-weight:600;font-size:14px;">${order.reference}</div>
    </div>
  </div>

  <div class="title">${isAr ? "فاتورة شراء إلكترونية" : "Electronic Purchase Invoice"}</div>
  <div class="badge">${typeLabel}</div>

  <div class="info-grid">
    <div class="info-box">
      <div class="info-label">${isAr ? "المورد" : "Supplier"}</div>
      <div class="info-value">${order.supplierName}</div>
    </div>
    <div class="info-box">
      <div class="info-label">${isAr ? "الحالة" : "Status"}</div>
      <div class="info-value">${order.status}</div>
    </div>
    <div class="info-box">
      <div class="info-label">${isAr ? "عدد البنود" : "Items Count"}</div>
      <div class="info-value">${items.length}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>${isAr ? "وصف الصنف" : "Item Description"}</th>
        <th>${isAr ? "الكمية" : "Qty"}</th>
        <th>${isAr ? "الوحدة" : "Unit"}</th>
        <th>${isAr ? "سعر الوحدة" : "Unit Price"}</th>
        <th>${isAr ? "الإجمالي" : "Total"}</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  ${subtotal > 0 ? `
  <div class="totals">
    <div class="total-row"><span>${isAr ? "المجموع الفرعي" : "Subtotal"}</span><span>${fmt(subtotal)}</span></div>
    <div class="total-row"><span>${isAr ? "ضريبة القيمة المضافة (15%)" : "VAT (15%)"}</span><span>${fmt(vat)}</span></div>
    <div class="total-row grand"><span>${isAr ? "الإجمالي النهائي" : "Grand Total"}</span><span>${fmt(grand)}</span></div>
  </div>` : `<p style="color:#888;font-size:13px;text-align:center;padding:16px;">${isAr ? "الأسعار ستُحدَّد بعد استلام عروض الأسعار" : "Prices will be confirmed upon receipt of quotes."}</p>`}

  <div class="footer">
    <span>${isAr ? "هذه فاتورة إلكترونية معتمدة" : "This is a certified electronic invoice"}</span>
    <span>${new Date().toLocaleDateString(isAr ? "ar-SA" : "en-SA")}</span>
  </div>
</div>
<script>window.onload=()=>{window.print();}</script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=960,height=700");
  if (win) { win.document.write(html); win.document.close(); }
}

/* ── Status options the supplier can set ── */
const SUPPLIER_STATUSES = ["processing", "shipped", "delivered", "cancelled"] as const;

function StatusChanger({ order, lang, t }: { order: Order; lang: Language; t: (k: string) => string }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useUpdateOrder({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["listOrders"] });
      },
    },
  });
  const [localStatus, setLocalStatus] = useState(order.status);

  const handleChange = (newStatus: string) => {
    setLocalStatus(newStatus);
    mutate({ id: order.id, data: { status: newStatus } });
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border">
      <RefreshCw className="w-4 h-4 text-muted-foreground shrink-0" />
      <span className="text-sm font-medium">{t("changeStatus")}</span>
      <Select value={localStatus} onValueChange={handleChange} disabled={isPending}>
        <SelectTrigger className="w-44 h-8 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SUPPLIER_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              <span className="flex items-center gap-2">
                {statusLabel(s, lang)}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isPending && <span className="text-xs text-muted-foreground">{t("saving")}</span>}
    </div>
  );
}

interface StatusHistoryEntry {
  id: number;
  status: string;
  changedAt: string;
  changedBy?: string;
}

function StatusHistoryPanel({ order, lang, t }: { order: Order; lang: Language; t: (k: string) => string }) {
  const { data: entries = [], isLoading } = useQuery<StatusHistoryEntry[]>({
    queryKey: ["order-history", order.id],
    queryFn: async () => {
      const res = await authedFetch(`${import.meta.env.BASE_URL}api/orders/${order.id}/history`);
      return res.json();
    },
    staleTime: 60_000,
  });

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5" />
        {t("statusHistory")}
      </p>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-3 w-3 rounded-full shrink-0" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24 ms-auto" />
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-lg border border-border bg-muted/20 py-8 flex flex-col items-center gap-2 text-muted-foreground">
          <Clock className="w-7 h-7 opacity-40" />
          <span className="text-sm">{t("noStatusHistory")}</span>
        </div>
      ) : (
        <ol className="relative border-s border-border ms-2 space-y-4 ps-5">
          {entries.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -start-[1.15rem] top-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary ring-4 ring-background" />
              <div className="flex items-center justify-between gap-4">
                <Badge variant={statusVariant(entry.status)} className="text-xs">
                  {statusLabel(entry.status, lang)}
                </Badge>
                <span className="text-xs text-muted-foreground shrink-0">
                  {new Date(entry.changedAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-SA", {
                    year: "numeric", month: "short", day: "numeric",
                  })}
                </span>
              </div>
              {entry.changedBy && (
                <p className="text-xs text-muted-foreground mt-0.5">{entry.changedBy}</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function OrderItemsPanel({ order, lang, t, isSupplier }: { order: Order; lang: Language; t: (k: string) => string; isSupplier: boolean }) {
  const { data: items = [], isLoading } = useQuery<OrderItem[]>({
    queryKey: ["order-items", order.id],
    queryFn: async () => {
      const res = await authedFetch(`${import.meta.env.BASE_URL}api/orders/${order.id}/items`);
      return res.json();
    },
    staleTime: 60_000,
  });

  const fmt = (n: number) => n.toLocaleString(lang === "ar" ? "ar-SA" : "en-SA", { style: "currency", currency: "SAR", maximumFractionDigits: 0 });

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const vat = subtotal * 0.15;
  const grand = subtotal + vat;

  if (isLoading) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          {t("lineItems")}
        </p>
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/60">
                <TableHead className="text-xs">{t("itemName")}</TableHead>
                <TableHead className="text-xs text-center w-20">{t("itemQty")}</TableHead>
                <TableHead className="text-xs text-center w-20">{t("itemUnit")}</TableHead>
                <TableHead className="text-xs text-end w-32">{t("itemUnitPrice")}</TableHead>
                <TableHead className="text-xs text-end w-32">{t("itemTotal")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i} className={i % 2 === 1 ? "bg-muted/20" : ""}>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="text-center"><Skeleton className="h-4 w-8 mx-auto" /></TableCell>
                  <TableCell className="text-center"><Skeleton className="h-4 w-10 mx-auto" /></TableCell>
                  <TableCell className="text-end"><Skeleton className="h-4 w-20 ms-auto" /></TableCell>
                  <TableCell className="text-end"><Skeleton className="h-4 w-24 ms-auto" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Line items table */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          {t("lineItems")}
        </p>
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/60">
                <TableHead className="text-xs">{t("itemName")}</TableHead>
                <TableHead className="text-xs text-center w-20">{t("itemQty")}</TableHead>
                <TableHead className="text-xs text-center w-20">{t("itemUnit")}</TableHead>
                <TableHead className="text-xs text-end w-32">{t("itemUnitPrice")}</TableHead>
                <TableHead className="text-xs text-end w-32">{t("itemTotal")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 && !isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Package className="w-7 h-7 opacity-40" />
                      <span className="text-sm">{t("noLineItems")}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item, idx) => {
                  const lineTotal = item.quantity * item.unitPrice;
                  return (
                    <TableRow key={item.id} className={idx % 2 === 1 ? "bg-muted/20" : ""}>
                      <TableCell className="text-sm font-medium">{lang === "ar" ? item.nameAr : item.nameEn}</TableCell>
                      <TableCell className="text-sm text-center">{item.quantity.toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-center text-muted-foreground">{lang === "ar" ? item.unitAr : item.unit}</TableCell>
                      <TableCell className="text-sm text-end">
                        {item.unitPrice > 0 ? fmt(item.unitPrice) : <span className="text-muted-foreground text-xs">{t("priceOnRequest")}</span>}
                      </TableCell>
                      <TableCell className="text-sm text-end font-semibold">
                        {lineTotal > 0 ? fmt(lineTotal) : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Totals + Print button */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        {subtotal > 0 ? (
          <div className="bg-background border border-border rounded-lg p-4 space-y-2 min-w-[280px]">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("subtotal")}</span>
              <span className="font-medium">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("vat")}</span>
              <span className="font-medium">{fmt(vat)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>{t("grandTotal")}</span>
              <span className="text-primary">{fmt(grand)}</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">{t("quoteOnRequest")}</p>
        )}

        <Button
          variant="outline"
          className="gap-2 shrink-0"
          onClick={() => printInvoice(order, items, lang)}
        >
          <Printer className="w-4 h-4" />
          {t("printInvoice")}
        </Button>
      </div>

      {/* Supplier: change order status */}
      {isSupplier && <StatusChanger order={order} lang={lang} t={t} />}
    </div>
  );
}


function AllOrdersTable() {
  const { t, lang } = useI18n();
  const { role } = useAuth();
  const isSupplier = role === "supplier";
  const { data: orders = [], isLoading } = useListOrders();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [datePreset, setDatePreset] = useState<string>("all");
  const [customFrom, setCustomFrom] = useState<string>("");
  const [customTo, setCustomTo] = useState<string>("");

  const toggle = (id: number) => setExpanded((prev) => (prev === id ? null : id));

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-SA", {
      year: "numeric", month: "short", day: "numeric",
    });

  function getDateBounds(): { from: Date | null; to: Date | null } {
    const now = new Date();
    if (datePreset === "7d") {
      const from = new Date(now);
      from.setDate(now.getDate() - 7);
      return { from, to: null };
    }
    if (datePreset === "30d") {
      const from = new Date(now);
      from.setDate(now.getDate() - 30);
      return { from, to: null };
    }
    if (datePreset === "quarter") {
      const quarter = Math.floor(now.getMonth() / 3);
      const from = new Date(now.getFullYear(), quarter * 3, 1);
      return { from, to: null };
    }
    if (datePreset === "custom") {
      return {
        from: customFrom ? new Date(customFrom) : null,
        to: customTo ? new Date(customTo + "T23:59:59") : null,
      };
    }
    return { from: null, to: null };
  }

  const { from: dateFrom, to: dateTo } = getDateBounds();

  const hasActiveFilters = statusFilter !== "all" || typeFilter !== "all" || datePreset !== "all";

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (typeFilter !== "all" && o.type !== typeFilter) return false;
    if (dateFrom || dateTo) {
      const orderDate = new Date(o.createdAt);
      if (dateFrom && orderDate < dateFrom) return false;
      if (dateTo && orderDate > dateTo) return false;
    }
    return true;
  });

  const clearFilters = () => {
    setStatusFilter("all");
    setTypeFilter("all");
    setDatePreset("all");
    setCustomFrom("");
    setCustomTo("");
  };

  const allStatuses = Array.from(new Set(orders.map((o) => o.status)));

  return (
    <Card>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-border bg-muted/20">
        <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-8 w-36 text-sm">
            <SelectValue placeholder={t("filterByType")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allOrders")}</SelectItem>
            <SelectItem value="rfq">{t("rfqOrders")}</SelectItem>
            <SelectItem value="po">{t("poOrders")}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 w-40 text-sm">
            <SelectValue placeholder={t("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("all")}</SelectItem>
            {allStatuses.map((s) => (
              <SelectItem key={s} value={s}>{statusLabel(s, lang)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={datePreset} onValueChange={(v) => { setDatePreset(v); setCustomFrom(""); setCustomTo(""); }}>
          <SelectTrigger className="h-8 w-40 text-sm">
            <CalendarDays className="w-3.5 h-3.5 me-1.5 text-muted-foreground" />
            <SelectValue placeholder={t("filterByDate")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allDates")}</SelectItem>
            <SelectItem value="7d">{t("last7Days")}</SelectItem>
            <SelectItem value="30d">{t("last30Days")}</SelectItem>
            <SelectItem value="quarter">{t("thisQuarter")}</SelectItem>
            <SelectItem value="custom">{t("customRange")}</SelectItem>
          </SelectContent>
        </Select>
        {datePreset === "custom" && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">{t("dateFrom")}</span>
            <Input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="h-8 w-36 text-sm"
            />
            <span className="text-xs text-muted-foreground">{t("dateTo")}</span>
            <Input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="h-8 w-36 text-sm"
            />
          </div>
        )}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-sm" onClick={clearFilters}>
            <X className="w-3.5 h-3.5" />
            {t("clearFilters")}
          </Button>
        )}
      </div>

      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-10" />
              <TableHead className="font-semibold">{t("reference")}</TableHead>
              <TableHead className="font-semibold w-20">{t("type")}</TableHead>
              <TableHead className="font-semibold">{t("compareSupplier")}</TableHead>
              <TableHead className="font-semibold w-24 text-center">{t("compareItems")}</TableHead>
              <TableHead className="font-semibold w-36">{t("comparePrice")}</TableHead>
              <TableHead className="font-semibold w-36">{t("compareStatus")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <>
                {Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="w-10"><Skeleton className="h-4 w-4" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell className="text-center"><Skeleton className="h-4 w-8 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  </TableRow>
                ))}
              </>
            ) : filteredOrders.length ? (
              filteredOrders.map((o) => {
                const isOpen = expanded === o.id;
                return (
                  <React.Fragment key={o.id}>
                    {/* Main row */}
                    <TableRow
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => toggle(o.id)}
                    >
                      <TableCell className="w-10">
                        {isOpen
                          ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                          : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </TableCell>
                      <TableCell className="font-mono font-medium text-sm">{o.reference}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">{o.type === "rfq" ? "RFQ" : "PO"}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{o.supplierName}</TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center gap-1 text-sm">
                          <Package className="w-3.5 h-3.5 text-muted-foreground" />
                          {o.itemsCount ?? 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {o.total > 0 ? formatCurrency(o.total, lang) : (
                          <span className="text-muted-foreground text-xs">{t("quoteOnRequest")}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(o.status)} className="text-xs whitespace-nowrap">
                          {statusLabel(o.status, lang)}
                        </Badge>
                      </TableCell>
                    </TableRow>

                    {/* Expanded detail + line items row */}
                    {isOpen && (
                      <TableRow className="bg-muted/10 hover:bg-muted/10">
                        <TableCell colSpan={7} className="py-0 border-b border-border">
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="py-5 px-4 space-y-5">
                              {/* Header summary cards */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="flex items-start gap-2">
                                  <Hash className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">{t("reference")}</p>
                                    <p className="font-semibold font-mono text-sm">{o.reference}</p>
                                  </div>
                                </div>
                                <div className="flex items-start gap-2">
                                  <Package className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">{t("type")}</p>
                                    <p className="font-semibold text-sm">{o.type === "rfq" ? t("rfqRequest") : t("purchaseOrder")}</p>
                                  </div>
                                </div>
                                <div className="flex items-start gap-2">
                                  <Building2 className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">{t("compareSupplier")}</p>
                                    <p className="font-semibold text-sm">{o.supplierName}</p>
                                  </div>
                                </div>
                                <div className="flex items-start gap-2">
                                  <CalendarDays className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">{t("orderedOn")}</p>
                                    <p className="font-semibold text-sm">{formatDate(o.createdAt)}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Status history timeline */}
                              <StatusHistoryPanel order={o as Order} lang={lang} t={t} />

                              {/* Line items + totals + print + status changer */}
                              <OrderItemsPanel order={o as Order} lang={lang} t={t} isSupplier={isSupplier} />
                            </div>
                          </motion.div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })
            ) : hasActiveFilters ? (
              <TableRow>
                <TableCell colSpan={7} className="py-16">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <Filter className="w-10 h-10 opacity-30" />
                    <p className="text-sm font-medium">{t("noOrdersMatchFilters")}</p>
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={clearFilters}>
                      <X className="w-3.5 h-3.5" />
                      {t("clearFilters")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="py-16">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <FileText className="w-10 h-10 opacity-30" />
                    <p className="text-sm">{t("noOrdersFound")}</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function Orders() {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("orders")}</h1>
        <p className="text-muted-foreground mt-1">{t("ordersSubtitle")}</p>
      </div>
      <AllOrdersTable />
    </div>
  );
}
