import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useListOrders } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import { Award, TrendingDown, Package, ChevronDown, ChevronUp, CalendarDays, Building2, Hash } from "lucide-react";

function RfqCompareGrid() {
  const { t, lang } = useI18n();
  const { data: orders = [], isLoading } = useListOrders();
  const rfqs = useMemo(() => orders.filter((o) => o.type === "rfq"), [orders]);

  const [selected, setSelected] = useState<number | null>(null);

  if (isLoading) return <div className="text-center text-muted-foreground py-16">{t("loading")}</div>;
  if (!rfqs.length) return <div className="text-center text-muted-foreground py-16">{t("noData")}</div>;

  const minTotal = Math.min(...rfqs.filter((o) => o.total > 0).map((o) => o.total));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {rfqs.map((o, idx) => {
        const isCheapest = o.total > 0 && o.total === minTotal && rfqs.filter((r) => r.total > 0).length > 1;
        const isSelected = selected === o.id;

        return (
          <motion.div
            key={o.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
          >
            <Card
              className={`flex flex-col h-full transition-all cursor-pointer ${
                isSelected ? "border-primary ring-2 ring-primary/30" : "hover:border-primary/40"
              }`}
              onClick={() => setSelected(isSelected ? null : o.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{o.reference}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-0.5">{o.supplierName}</p>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge variant={statusVariant(o.status)}>{statusLabel(o.status, lang)}</Badge>
                    {isCheapest && (
                      <Badge className="gap-1 text-[10px]">
                        <TrendingDown className="w-3 h-3" />
                        {lang === "ar" ? "الأقل سعراً" : "Best Price"}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-4 flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-secondary p-3 text-center">
                    <div className="text-xs text-muted-foreground mb-1">{t("comparePrice")}</div>
                    <div className="text-lg font-bold text-primary">
                      {o.total > 0 ? formatCurrency(o.total, lang) : t("quoteOnRequest")}
                    </div>
                  </div>
                  <div className="rounded-lg bg-secondary p-3 text-center">
                    <div className="text-xs text-muted-foreground mb-1">{t("compareItems")}</div>
                    <div className="text-lg font-bold">{o.itemsCount ?? 0}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("reference")}</span>
                  <span className="font-medium font-mono">{o.reference}</span>
                </div>

                <Button
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  className="w-full mt-auto gap-2"
                  onClick={(e) => { e.stopPropagation(); setSelected(isSelected ? null : o.id); }}
                >
                  <Award className="w-4 h-4" />
                  {isSelected ? (lang === "ar" ? "محدد ✓" : "Selected ✓") : t("selectQuote")}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

function AllOrdersTable() {
  const { t, lang } = useI18n();
  const { data: orders = [], isLoading } = useListOrders();
  const [expanded, setExpanded] = useState<number | null>(null);

  const toggle = (id: number) => setExpanded((prev) => (prev === id ? null : id));

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-SA", {
      year: "numeric", month: "short", day: "numeric",
    });

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>{t("reference")}</TableHead>
              <TableHead>{t("type")}</TableHead>
              <TableHead>{t("compareSupplier")}</TableHead>
              <TableHead>{t("compareItems")}</TableHead>
              <TableHead>{t("comparePrice")}</TableHead>
              <TableHead>{t("compareStatus")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">{t("loading")}</TableCell>
              </TableRow>
            ) : orders.length ? (
              orders.map((o) => {
                const isOpen = expanded === o.id;
                return (
                  <React.Fragment key={o.id}>
                    {/* Main row */}
                    <TableRow
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => toggle(o.id)}
                    >
                      <TableCell className="pr-0">
                        {isOpen
                          ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                          : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </TableCell>
                      <TableCell className="font-medium font-mono">{o.reference}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{o.type === "rfq" ? "RFQ" : "PO"}</Badge>
                      </TableCell>
                      <TableCell>{o.supplierName}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1">
                          <Package className="w-3.5 h-3.5 text-muted-foreground" />
                          {o.itemsCount ?? 0}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {o.total > 0 ? formatCurrency(o.total, lang) : (
                          <span className="text-muted-foreground text-sm">{t("quoteOnRequest")}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(o.status)}>{statusLabel(o.status, lang)}</Badge>
                      </TableCell>
                    </TableRow>

                    {/* Expanded detail row */}
                    {isOpen && (
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableCell colSpan={7} className="py-0">
                          <AnimatePresence>
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="py-4 px-2">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                  {t("orderDetails")}
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                  {/* Reference */}
                                  <div className="flex items-start gap-2">
                                    <Hash className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">{t("reference")}</p>
                                      <p className="font-semibold font-mono text-sm">{o.reference}</p>
                                    </div>
                                  </div>
                                  {/* Type */}
                                  <div className="flex items-start gap-2">
                                    <Package className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">{t("type")}</p>
                                      <p className="font-semibold text-sm">
                                        {o.type === "rfq" ? t("rfqRequest") : t("purchaseOrder")}
                                      </p>
                                    </div>
                                  </div>
                                  {/* Supplier */}
                                  <div className="flex items-start gap-2">
                                    <Building2 className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">{t("compareSupplier")}</p>
                                      <p className="font-semibold text-sm">{o.supplierName}</p>
                                    </div>
                                  </div>
                                  {/* Date */}
                                  <div className="flex items-start gap-2">
                                    <CalendarDays className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">{t("orderedOn")}</p>
                                      <p className="font-semibold text-sm">{formatDate(o.createdAt)}</p>
                                    </div>
                                  </div>
                                  {/* Items */}
                                  <div className="rounded-lg bg-background border border-border p-3 text-center">
                                    <p className="text-xs text-muted-foreground mb-1">{t("compareItems")}</p>
                                    <p className="text-2xl font-bold">{o.itemsCount ?? 0}</p>
                                  </div>
                                  {/* Total */}
                                  <div className="rounded-lg bg-background border border-border p-3 text-center sm:col-span-2">
                                    <p className="text-xs text-muted-foreground mb-1">{t("comparePrice")}</p>
                                    <p className="text-2xl font-bold text-primary">
                                      {o.total > 0 ? formatCurrency(o.total, lang) : t("quoteOnRequest")}
                                    </p>
                                  </div>
                                  {/* Status */}
                                  <div className="rounded-lg bg-background border border-border p-3 text-center">
                                    <p className="text-xs text-muted-foreground mb-1">{t("compareStatus")}</p>
                                    <Badge variant={statusVariant(o.status)} className="text-sm px-3 py-1">
                                      {statusLabel(o.status, lang)}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </AnimatePresence>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">{t("noData")}</TableCell>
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

      <Tabs defaultValue="compare">
        <TabsList>
          <TabsTrigger value="compare">{t("compareQuotes")}</TabsTrigger>
          <TabsTrigger value="all">{t("allOrders")}</TabsTrigger>
        </TabsList>
        <TabsContent value="compare" className="mt-4">
          <RfqCompareGrid />
        </TabsContent>
        <TabsContent value="all" className="mt-4">
          <AllOrdersTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
