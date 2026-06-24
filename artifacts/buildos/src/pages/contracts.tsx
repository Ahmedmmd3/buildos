import React from "react";
import { useI18n } from "@/lib/i18n";
import { useListContracts } from "@workspace/api-client-react";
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

export default function Contracts() {
  const { t, lang } = useI18n();
  const { data: contracts, isLoading } = useListContracts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("contracts")}</h1>
        <p className="text-muted-foreground mt-1">{t("contractsSubtitle")}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("title")}</TableHead>
                <TableHead>{t("party")}</TableHead>
                <TableHead>{t("value")}</TableHead>
                <TableHead>{t("signedDate")}</TableHead>
                <TableHead>{t("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">{t("loading")}</TableCell>
                </TableRow>
              ) : contracts?.length ? (
                contracts.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">
                      {lang === "ar" ? c.titleAr : c.titleEn}
                    </TableCell>
                    <TableCell>{c.party}</TableCell>
                    <TableCell>{formatCurrency(c.value, lang)}</TableCell>
                    <TableCell>
                      {c.signedDate ? formatDate(c.signedDate, lang) : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(c.status)}>
                        {statusLabel(c.status, lang)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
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
