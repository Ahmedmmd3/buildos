import React from "react";
import { useI18n } from "@/lib/i18n";
import {
  useListServiceTypes,
  useListServiceRequests,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import * as Icons from "lucide-react";

function ServiceIcon({ name }: { name: string }) {
  const map: Record<string, React.ComponentType<{ className?: string }>> = {
    ruler: Icons.Ruler,
    "building-2": Icons.Building2,
    sofa: Icons.Sofa,
    "panels-top-left": Icons.PanelsTopLeft,
    plug: Icons.Plug,
    "hard-hat": Icons.HardHat,
    "clipboard-list": Icons.ClipboardList,
  };
  const Cmp = map[name] ?? Icons.Wrench;
  return <Cmp className="w-6 h-6 text-primary" />;
}

export default function Services() {
  const { t, lang } = useI18n();
  const { data: types } = useListServiceTypes();
  const { data: requests } = useListServiceRequests();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("services")}</h1>
        <p className="text-muted-foreground mt-1">{t("servicesSubtitle")}</p>
      </div>

      <Tabs defaultValue="catalog">
        <TabsList>
          <TabsTrigger value="catalog">{t("availableServices")}</TabsTrigger>
          <TabsTrigger value="requests">{t("myRequests")}</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {types?.map((s) => (
              <Card key={s.id}>
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                    <ServiceIcon name={s.icon} />
                  </div>
                  <CardTitle className="text-lg">
                    {lang === "ar" ? s.nameAr : s.nameEn}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground min-h-[2.5rem]">
                    {lang === "ar" ? s.descriptionAr : s.descriptionEn}
                  </p>
                  <Button variant="outline" className="w-full">
                    {t("requestService")}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="requests" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("title")}</TableHead>
                    <TableHead>{t("type")}</TableHead>
                    <TableHead>{t("budget")}</TableHead>
                    <TableHead>{t("engineer")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests?.length ? (
                    requests.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">
                          {lang === "ar" ? r.titleAr : r.titleEn}
                        </TableCell>
                        <TableCell>{r.serviceType}</TableCell>
                        <TableCell>
                          {r.budget ? formatCurrency(r.budget, lang) : "—"}
                        </TableCell>
                        <TableCell>{r.assignedEngineer ?? "—"}</TableCell>
                        <TableCell>
                          <Badge variant={statusVariant(r.status)}>
                            {statusLabel(r.status, lang)}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
