import React from "react";
import { useI18n } from "@/lib/i18n";
import {
  useGetDashboardSummary,
  useGetRevenueSeries,
  useGetProjectStatusBreakdown,
  useGetProcurementByCategory,
  useListActivity,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { categoryLabel, statusLabel, monthLabel } from "@/lib/labels";
import {
  Activity,
  Briefcase,
  DollarSign,
  Wrench,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function Dashboard() {
  const { t, lang } = useI18n();
  const { data: summary, isLoading } = useGetDashboardSummary();
  const { data: revenue } = useGetRevenueSeries();
  const { data: statusBreakdown } = useGetProjectStatusBreakdown();
  const { data: procurement } = useGetProcurementByCategory();
  const { data: activity } = useListActivity();

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">{t("loading")}</div>;
  }

  const stats = [
    { title: t("activeProjects"), value: summary?.activeProjects ?? 0, icon: Briefcase },
    { title: t("totalRevenue"), value: formatCurrency(summary?.totalRevenue ?? 0, lang), icon: DollarSign },
    { title: t("totalSpend"), value: formatCurrency(summary?.totalSpend ?? 0, lang), icon: Activity },
    { title: t("pendingRequests"), value: summary?.pendingServiceRequests ?? 0, icon: Wrench },
    { title: t("openOrders"), value: summary?.openOrders ?? 0, icon: ShoppingCart },
    { title: t("suppliersCount"), value: summary?.suppliersCount ?? 0, icon: Users },
    { title: t("materialsCount"), value: summary?.materialsCount ?? 0, icon: Package },
    { title: t("completionRate"), value: `${summary?.completionRate ?? 0}%`, icon: TrendingUp },
  ];

  const procurementData = procurement?.map((p) => ({
    name: categoryLabel(p.category, lang),
    amount: p.amount,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard")}</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("revenueVsSpend")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenue ?? []}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="spd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="month" tickFormatter={(m) => monthLabel(String(m), lang)} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" width={40} />
                <Tooltip
                  labelFormatter={(m) => monthLabel(String(m), lang)}
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#rev)" strokeWidth={2} />
                <Area type="monotone" dataKey="spend" stroke="hsl(var(--accent))" fill="url(#spd)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("procurementByCategory")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={procurementData ?? []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" width={40} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("projectStatus")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {statusBreakdown?.length ? (
              statusBreakdown.map((s) => (
                <div key={s.status} className="flex items-center justify-between">
                  <span className="text-sm">{statusLabel(s.status, lang)}</span>
                  <span className="font-semibold">{s.count}</span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">{t("noData")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("recentActivity")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activity?.length ? (
              activity.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div className="text-sm">
                    <p>{lang === "ar" ? a.messageAr : a.messageEn}</p>
                    {a.actor && (
                      <p className="text-xs text-muted-foreground mt-0.5">{a.actor}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">{t("noData")}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
