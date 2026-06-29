import React from "react";
import { useI18n } from "@/lib/i18n";
import { useListInvoices } from "@workspace/api-client-react";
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
import { formatCurrency, formatDate } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import { ReceiptText } from "lucide-react";

export default function Invoices() {
  const { t, lang } = useI18n();
  const { data: invoices, isLoading } = useListInvoices();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("invoices")}</h1>
        <p className="text-muted-foreground mt-1">{t("invoicesSubtitle")}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("invoiceNumber")}</TableHead>
                <TableHead>{t("client")}</TableHead>
                <TableHead>{t("amount")}</TableHead>
                <TableHead>{t("dueDate")}</TableHead>
                <TableHead>{t("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">{t("loading")}</TableCell>
                </TableRow>
              ) : invoices?.length ? (
                invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.number}</TableCell>
                    <TableCell>{inv.clientName}</TableCell>
                    <TableCell>{formatCurrency(inv.amount, lang)}</TableCell>
                    <TableCell>{formatDate(inv.dueDate, lang)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(inv.status)}>
                        {statusLabel(inv.status, lang)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                    <div className="flex flex-col items-center gap-2">
                      <ReceiptText className="w-10 h-10 opacity-30" />
                      {t("noInvoicesFound")}
                    </div>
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
