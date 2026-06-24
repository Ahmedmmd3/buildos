import React from "react";
import { useI18n } from "@/lib/i18n";
import { useListOrders } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";

export default function Orders() {
  const { t, lang } = useI18n();
  const { data: orders, isLoading } = useListOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("orders")}</h1>
        <p className="text-muted-foreground mt-1">{t("ordersSubtitle")}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("reference")}</TableHead>
                <TableHead>{t("type")}</TableHead>
                <TableHead>{t("suppliers")}</TableHead>
                <TableHead>{t("items")}</TableHead>
                <TableHead>{t("amount")}</TableHead>
                <TableHead>{t("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">{t("loading")}</TableCell>
                </TableRow>
              ) : orders?.length ? (
                orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.reference}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {o.type === "rfq" ? "RFQ" : t("orders")}
                      </Badge>
                    </TableCell>
                    <TableCell>{o.supplierName}</TableCell>
                    <TableCell>{o.itemsCount ?? 0}</TableCell>
                    <TableCell>
                      {o.total > 0 ? formatCurrency(o.total, lang) : t("quoteOnRequest")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(o.status)}>
                        {statusLabel(o.status, lang)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    {t("noData")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
