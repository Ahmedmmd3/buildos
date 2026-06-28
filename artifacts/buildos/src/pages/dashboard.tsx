import React from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Link } from "wouter";
import {
  useGetDashboardSummary,
  useGetRevenueSeries,
  useGetProjectStatusBreakdown,
  useGetProcurementByCategory,
  useListActivity,
  useListContracts,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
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
  FileText,
  ArrowUpRight,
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
import { statusVariant } from "@/lib/labels";

/* ─── Contract status label map ─── */
function contractStatusLabel(status: string, t: (k: any) => string) {
  const map: Record<string, string> = {
    draft: t("contractStatusDraft"),
    active: t("contractStatusActive"),
    expired: t("contractStatusExpired"),
    terminated: t("contractStatusTerminated"),
  };
  return map[status] ?? status;
}

export default function Dashboard() {
  const { t, lang } = useI18n();
  const { role } = useAuth();
  const isClient = role === "client";
  const isEngineer = role === "engineer";
  const isContractor = role === "contractor";
  const { data: summary, isLoading } = useGetDashboardSummary();
  const { data: revenue } = useGetRevenueSeries();
  const { data: statusBreakdown } = useGetProjectStatusBreakdown();
  const { data: procurement } = useGetProcurementByCategory();
  const { data: activity } = useListActivity();
  const { data: contracts } = useListContracts();

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">{t("loading")}</div>;
  }

  const allStats = [
    { title: t("activeProjects"),  value: summary?.activeProjects ?? 0,                              icon: Briefcase,   href: "/app/projects", clientVisible: true,  engineerVisible: true,  contractorVisible: true  },
    { title: t("totalRevenue"),    value: formatCurrency(summary?.totalRevenue ?? 0, lang),           icon: DollarSign,  href: null,            clientVisible: true,  engineerVisible: false, contractorVisible: false },
    { title: t("totalSpend"),      value: formatCurrency(summary?.totalSpend ?? 0, lang),             icon: Activity,    href: null,            clientVisible: true,  engineerVisible: false, contractorVisible: true  },
    { title: t("pendingRequests"), value: summary?.pendingServiceRequests ?? 0,                       icon: Wrench,      href: "/app/services", clientVisible: true,  engineerVisible: true,  contractorVisible: true  },
    { title: t("openOrders"),      value: summary?.openOrders ?? 0,                                   icon: ShoppingCart,href: "/app/orders",   clientVisible: false, engineerVisible: true,  contractorVisible: true  },
    { title: t("suppliersCount"),  value: summary?.suppliersCount ?? 0,                               icon: Users,       href: "/app/suppliers",clientVisible: false, engineerVisible: true,  contractorVisible: false },
    { title: t("materialsCount"),  value: summary?.materialsCount ?? 0,                               icon: Package,     href: "/app/store",    clientVisible: false, engineerVisible: true,  contractorVisible: true  },
    { title: t("completionRate"),  value: `${summary?.completionRate ?? 0}%`,                         icon: TrendingUp,  href: null,            clientVisible: true,  engineerVisible: true,  contractorVisible: true  },
  ];
  const stats = isClient     ? allStats.filter((s) => s.clientVisible)
              : isEngineer   ? allStats.filter((s) => s.engineerVisible)
              : isContractor ? allStats.filter((s) => s.contractorVisible)
              : allStats;

  const procurementData = procurement?.map((p) => ({
    name: categoryLabel(p.category, lang),
    amount: p.amount,
  }));

  const recentContracts = (contracts ?? []).slice(0, 4);
  const contractsTotal = contracts?.length ?? 0;
  const contractsActive = contracts?.filter((c) => c.status === "active").length ?? 0;
  const contractsTotalValue = contracts?.reduce((s, c) => s + c.value, 0) ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard")}</h1>

      {/* KPI stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          const inner = (
            <Card key={i} className={stat.href ? "hover:border-primary/50 transition-colors cursor-pointer" : ""}>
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
          return stat.href ? (
            <Link key={i} href={stat.href}>{inner}</Link>
          ) : inner;
        })}
      </div>

      {/* Charts row — hidden for engineer + contractor (financial data) */}
      {!isEngineer && !isContractor && (
      <div className={`grid grid-cols-1 gap-6 ${!isClient ? "lg:grid-cols-2" : ""}`}>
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

        {!isClient && (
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
        )}
      </div>
      )}

      {/* Bottom row: contracts + project status + activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Contracts widget */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              {t("recentContracts")}
            </CardTitle>
            <Link href="/app/contracts">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground hover:text-foreground">
                {t("viewContracts")}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-1 pt-0">
            {/* Mini stats */}
            <div className="grid grid-cols-3 gap-2 mb-4 rounded-lg bg-muted/50 p-3">
              <div className="text-center">
                <div className="text-lg font-bold">{contractsTotal}</div>
                <div className="text-[10px] text-muted-foreground">{t("contractsTotal")}</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-primary">{contractsActive}</div>
                <div className="text-[10px] text-muted-foreground">{t("contractsActive")}</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-xs truncate">{formatCurrency(contractsTotalValue, lang)}</div>
                <div className="text-[10px] text-muted-foreground">{t("contractsTotalValue")}</div>
              </div>
            </div>

            {/* Recent list */}
            {recentContracts.length ? (
              <div className="space-y-2">
                {recentContracts.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 py-2 border-b border-border last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {lang === "ar" ? c.titleAr : c.titleEn}
                      </p>
                      <p className="text-xs text-muted-foreground">{c.party}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant={statusVariant(c.status)} className="text-[10px] px-1.5 py-0">
                        {contractStatusLabel(c.status, t)}
                      </Badge>
                      <span className="text-xs font-medium text-primary">
                        {formatCurrency(c.value, lang)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">{t("noData")}</p>
            )}

            <div className="pt-2">
              <Link href="/app/contracts">
                <Button variant="outline" size="sm" className="w-full gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  {t("viewContracts")}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Project status */}
        <Card>
          <CardHeader>
            <CardTitle>{t("projectStatus")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {statusBreakdown?.length ? (
              statusBreakdown.map((s) => (
                <div key={s.status} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>{statusLabel(s.status, lang)}</span>
                    <span className="font-semibold">{s.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${Math.min(100, (s.count / Math.max(...(statusBreakdown.map(x => x.count)))) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">{t("noData")}</p>
            )}
          </CardContent>
        </Card>

        {/* Recent activity */}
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
