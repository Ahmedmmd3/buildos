import React from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetDashboardSummary,
  useGetRevenueSeries,
  useGetProjectStatusBreakdown,
  useGetProcurementByCategory,
  useListActivity,
  useListContracts,
  useListOrders,
  useListMaterials,
  useListProjects,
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
  TrendingDown,
  ClipboardList,
  BoxIcon,
  AlertTriangle,
  Clock,
  ExternalLink,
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

/* ─── Supplier Dashboard ─── */
function SupplierDashboard() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { data: allOrders = [], isLoading: ordersLoading } = useListOrders();
  const { data: allMaterials = [], isLoading: materialsLoading } = useListMaterials();

  const myName = user?.name ?? "";

  // My products listed in the store
  const myProducts = allMaterials.filter(
    (m) => m.supplierName?.toLowerCase() === myName.toLowerCase()
  );

  // My orders: orders where supplierName matches my name
  const myOrders = allOrders.filter(
    (o) => o.supplierName?.toLowerCase() === myName.toLowerCase()
  );

  // Revenue = delivered/completed orders
  const completedOrders = myOrders.filter((o) => o.status === "delivered");
  const totalRevenue = completedOrders.reduce((s, o) => s + (o.total ?? 0), 0);

  // Expenses / pending = open/processing orders I need to fulfill
  const pendingOrders = myOrders.filter((o) => o.status !== "delivered");
  const pendingValue = pendingOrders.reduce((s, o) => s + (o.total ?? 0), 0);

  const isLoading = ordersLoading || materialsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-28" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32 mb-1" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="flex flex-col">
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-56 mt-1" />
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <div className="space-y-1 items-end flex flex-col">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-14" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard")}</h1>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalSalesRevenue")}</CardTitle>
            <TrendingUp className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{formatCurrency(totalRevenue, lang)}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("supplierRevenueDesc")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("pendingOrdersValue")}</CardTitle>
            <TrendingDown className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(pendingValue, lang)}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("supplierExpensesDesc")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("myProductsCount")}</CardTitle>
            <BoxIcon className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myProducts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{t("myProducts")}</p>
          </CardContent>
        </Card>

        <Link href="/app/orders">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("completedSales")}</CardTitle>
              <ClipboardList className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedOrders.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{t("allOrders")}</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Two panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* الإيرادات — Completed/Delivered Orders */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                {t("supplierRevenue")}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">{t("supplierRevenueDesc")}</p>
            </div>
            <Badge variant="secondary" className="text-xs">{completedOrders.length}</Badge>
          </CardHeader>
          <CardContent className="flex-1">
            {completedOrders.length ? (
              <div className="space-y-2">
                {completedOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between gap-2 py-2.5 border-b border-border last:border-0">
                    <div className="min-w-0">
                      <p className="font-medium text-sm font-mono">{o.reference}</p>
                      <p className="text-xs text-muted-foreground">
                        {o.type === "rfq" ? "RFQ" : "PO"} · {new Date(o.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-SA", { month: "short", day: "numeric" })}
                      </p>
                    </div>
                    <div className="text-end shrink-0">
                      <p className="font-bold text-sm text-primary">{o.total > 0 ? formatCurrency(o.total, lang) : "—"}</p>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{statusLabel(o.status, lang)}</Badge>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-3 border-t border-border mt-1">
                  <span className="text-sm text-muted-foreground font-medium">{t("grandTotal")}</span>
                  <span className="font-bold text-primary">{formatCurrency(totalRevenue, lang)}</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm">
                <TrendingUp className="w-10 h-10 mb-3 opacity-20" />
                {t("noCompletedSales")}
              </div>
            )}
          </CardContent>
        </Card>

        {/* النفقات — Pending Orders to Fulfill */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-muted-foreground" />
                {t("supplierExpenses")}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">{t("supplierExpensesDesc")}</p>
            </div>
            <Badge variant={pendingOrders.length ? "destructive" : "secondary"} className="text-xs">
              {pendingOrders.length}
            </Badge>
          </CardHeader>
          <CardContent className="flex-1">
            {pendingOrders.length ? (
              <div className="space-y-2">
                {pendingOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between gap-2 py-2.5 border-b border-border last:border-0">
                    <div className="min-w-0">
                      <p className="font-medium text-sm font-mono">{o.reference}</p>
                      <p className="text-xs text-muted-foreground">
                        {o.type === "rfq" ? "RFQ" : "PO"} · {new Date(o.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-SA", { month: "short", day: "numeric" })}
                      </p>
                    </div>
                    <div className="text-end shrink-0">
                      <p className="font-bold text-sm">{o.total > 0 ? formatCurrency(o.total, lang) : t("quoteOnRequest")}</p>
                      <Badge variant={statusVariant(o.status)} className="text-[10px] px-1.5 py-0">{statusLabel(o.status, lang)}</Badge>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-3 border-t border-border mt-1">
                  <span className="text-sm text-muted-foreground font-medium">{t("grandTotal")}</span>
                  <span className="font-bold">{formatCurrency(pendingValue, lang)}</span>
                </div>
                <Link href="/app/orders">
                  <Button variant="outline" size="sm" className="w-full mt-2 gap-1.5">
                    <ClipboardList className="w-3.5 h-3.5" />
                    {t("fulfillOrders")}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm">
                <ClipboardList className="w-10 h-10 mb-3 opacity-20" />
                {t("noPendingOrders")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* My Products (inventory) */}
      {myProducts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="flex items-center gap-2">
              <BoxIcon className="w-4 h-4 text-primary" />
              {t("myProducts")}
            </CardTitle>
            <Link href="/app/store">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground hover:text-foreground">
                {t("store")}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {myProducts.slice(0, 8).map((m) => (
                <div key={m.id} className="rounded-lg border border-border p-3 bg-muted/30 space-y-1">
                  <p className="font-medium text-sm leading-snug truncate">{lang === "ar" ? m.nameAr : m.nameEn}</p>
                  <p className="text-xs text-muted-foreground">{categoryLabel(m.category, lang)}</p>
                  <p className="text-sm font-bold text-primary">{formatCurrency(m.price, lang)}<span className="text-[10px] font-normal text-muted-foreground"> /{m.unit}</span></p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { t, lang } = useI18n();
  const { role } = useAuth();

  if (role === "supplier") return <SupplierDashboard />;

  const isClient = role === "client";
  const isEngineer = role === "engineer";
  const isContractor = role === "contractor";
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: revenue } = useGetRevenueSeries();
  const { data: statusBreakdown, isLoading: statusLoading } = useGetProjectStatusBreakdown();
  const { data: procurement } = useGetProcurementByCategory();
  const { data: activity, isLoading: activityLoading } = useListActivity();
  const { data: contracts, isLoading: contractsLoading } = useListContracts();
  const { data: allProjects } = useListProjects();

  const isLoading = summaryLoading || statusLoading || activityLoading || contractsLoading;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const atRiskProjects = (allProjects ?? []).filter((p) => {
    if (p.status === "completed") return false;
    const isOverBudget = p.budget > 0 && p.spent > p.budget;
    const isOverdue = p.endDate ? new Date(p.endDate) < today : false;
    return isOverBudget || isOverdue;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[280px] w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className={i === 0 ? "lg:col-span-1" : ""}>
              <CardHeader>
                <Skeleton className="h-5 w-36" />
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-5 w-16" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const allStats = [
    { title: t("activeProjects"),  value: summary?.activeProjects ?? 0,                              icon: Briefcase,   iconColor: "text-blue-400",    iconBg: "bg-blue-500/10 border-blue-500/20",    href: "/app/projects", clientVisible: true,  engineerVisible: true,  contractorVisible: true  },
    { title: t("totalRevenue"),    value: formatCurrency(summary?.totalRevenue ?? 0, lang),           icon: DollarSign,  iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10 border-emerald-500/20", href: null,            clientVisible: true,  engineerVisible: false, contractorVisible: false },
    { title: t("totalSpend"),      value: formatCurrency(summary?.totalSpend ?? 0, lang),             icon: Activity,    iconColor: "text-orange-400",  iconBg: "bg-orange-500/10 border-orange-500/20",  href: null,            clientVisible: true,  engineerVisible: false, contractorVisible: true  },
    { title: t("pendingRequests"), value: summary?.pendingServiceRequests ?? 0,                       icon: Wrench,      iconColor: "text-yellow-400",  iconBg: "bg-yellow-500/10 border-yellow-500/20",  href: "/app/services", clientVisible: true,  engineerVisible: true,  contractorVisible: true  },
    { title: t("openOrders"),      value: summary?.openOrders ?? 0,                                   icon: ShoppingCart,iconColor: "text-primary",     iconBg: "bg-primary/10 border-primary/20",        href: "/app/orders",   clientVisible: false, engineerVisible: true,  contractorVisible: true  },
    { title: t("suppliersCount"),  value: summary?.suppliersCount ?? 0,                               icon: Users,       iconColor: "text-violet-400",  iconBg: "bg-violet-500/10 border-violet-500/20",  href: "/app/suppliers",clientVisible: false, engineerVisible: true,  contractorVisible: false },
    { title: t("materialsCount"),  value: summary?.materialsCount ?? 0,                               icon: Package,     iconColor: "text-cyan-400",    iconBg: "bg-cyan-500/10 border-cyan-500/20",      href: "/app/store",    clientVisible: false, engineerVisible: true,  contractorVisible: true  },
    { title: t("completionRate"),  value: `${summary?.completionRate ?? 0}%`,                         icon: TrendingUp,  iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10 border-emerald-500/20", href: null,            clientVisible: true,  engineerVisible: true,  contractorVisible: true  },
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
            <Card key={i} className={stat.href ? "hover:border-primary/40 transition-colors cursor-pointer group" : ""}>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${stat.iconBg}`}>
                  <Icon className={`w-4 h-4 ${stat.iconColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tabular-nums">{stat.value}</div>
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

      {/* At-Risk Projects widget — admin only */}
      {!isClient && !isEngineer && !isContractor && (
        <Card className={atRiskProjects.length > 0 ? "border-destructive/40" : ""}>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className={`w-4 h-4 ${atRiskProjects.length > 0 ? "text-destructive" : "text-muted-foreground"}`} />
                {t("atRiskProjects")}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">{t("atRiskProjectsDesc")}</p>
            </div>
            <Badge variant={atRiskProjects.length > 0 ? "destructive" : "secondary"} className="text-xs">
              {atRiskProjects.length}
            </Badge>
          </CardHeader>
          <CardContent>
            {atRiskProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground text-sm gap-2">
                <AlertTriangle className="w-8 h-8 opacity-20" />
                {t("noAtRiskProjects")}
              </div>
            ) : (
              <div className="space-y-3">
                {atRiskProjects.map((p) => {
                  const isOverBudget = p.budget > 0 && p.spent > p.budget;
                  const overrun = isOverBudget ? p.spent - p.budget : 0;
                  const overrunPct = p.budget > 0 ? Math.round((overrun / p.budget) * 100) : 0;
                  const endDate = p.endDate ? new Date(p.endDate) : null;
                  const daysLate = endDate ? Math.floor((today.getTime() - endDate.getTime()) / 86400000) : 0;
                  const isOverdue = daysLate > 0;
                  return (
                    <div key={p.id} className="flex items-start justify-between gap-3 py-2.5 border-b border-border last:border-0">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">
                          {lang === "ar" ? p.nameAr : p.nameEn}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">{p.clientName}</p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {isOverBudget && (
                            <Badge variant="destructive" className="text-[10px] px-1.5 py-0 gap-1">
                              <TrendingUp className="w-2.5 h-2.5" />
                              {t("overBudget")}: {formatCurrency(overrun, lang)} ({overrunPct}%)
                            </Badge>
                          )}
                          {isOverdue && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-1 border-orange-500/50 text-orange-400">
                              <Clock className="w-2.5 h-2.5" />
                              {t("overdue")}: {daysLate} {t("daysOverdue")}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Link href="/app/projects">
                        <Button variant="ghost" size="sm" className="shrink-0 h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground">
                          <ExternalLink className="w-3 h-3" />
                          {t("viewProject")}
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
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
              <div className="flex flex-col items-center py-6 text-muted-foreground">
                <FileText className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">{t("noRecentContracts")}</p>
              </div>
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
              <div className="flex flex-col items-center py-6 text-muted-foreground">
                <ClipboardList className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">{t("noProjectStatus")}</p>
              </div>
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
              <div className="flex flex-col items-center py-6 text-muted-foreground">
                <Activity className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">{t("noRecentActivity")}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
