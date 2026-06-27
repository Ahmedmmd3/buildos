import { useMemo } from "react";
import { useListOrders, useListServiceRequests } from "@workspace/api-client-react";

export interface AppNotification {
  id: string;
  icon: "order" | "service";
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  timestamp: string;
}

const STATUS_LABEL: Record<string, { en: string; ar: string }> = {
  pending:    { en: "Pending review",    ar: "في انتظار المراجعة" },
  reviewing:  { en: "Under review",      ar: "قيد المراجعة" },
  approved:   { en: "Approved ✓",        ar: "تمت الموافقة ✓" },
  in_progress:{ en: "In progress",       ar: "قيد التنفيذ" },
  completed:  { en: "Completed ✓",       ar: "مكتملة ✓" },
  processing: { en: "Processing",        ar: "جاري المعالجة" },
  shipped:    { en: "Shipped",           ar: "تم الشحن" },
  delivered:  { en: "Delivered ✓",       ar: "تم التسليم ✓" },
  rejected:   { en: "Rejected",          ar: "مرفوض" },
};

const STORAGE_KEY = "buildos_read_notifs";

function getReadIds(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

export function useNotifications() {
  const { data: orders = [] } = useListOrders();
  const { data: serviceReqs = [] } = useListServiceRequests();

  const notifications: AppNotification[] = useMemo(() => {
    const items: AppNotification[] = [];

    for (const o of orders) {
      const sl = STATUS_LABEL[o.status] ?? { en: o.status, ar: o.status };
      items.push({
        id: `order_${o.id}_${o.status}`,
        icon: "order",
        titleEn: `Order ${o.reference}`,
        titleAr: `طلب ${o.reference}`,
        bodyEn: sl.en,
        bodyAr: sl.ar,
        timestamp: o.createdAt ?? new Date().toISOString(),
      });
    }

    for (const r of serviceReqs) {
      const sl = STATUS_LABEL[r.status] ?? { en: r.status, ar: r.status };
      items.push({
        id: `service_${r.id}_${r.status}`,
        icon: "service",
        titleEn: r.titleEn ?? `Service Request #${r.id}`,
        titleAr: r.titleAr ?? `طلب خدمة #${r.id}`,
        bodyEn: sl.en,
        bodyAr: sl.ar,
        timestamp: r.createdAt ?? new Date().toISOString(),
      });
    }

    return items.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [orders, serviceReqs]);

  const readIds = getReadIds();
  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markAsRead = (id: string) => {
    const ids = getReadIds();
    ids.add(id);
    saveReadIds(ids);
  };

  const markAllRead = () => {
    const ids = getReadIds();
    notifications.forEach((n) => ids.add(n.id));
    saveReadIds(ids);
  };

  const isRead = (id: string) => readIds.has(id);

  return { notifications, unreadCount, markAsRead, markAllRead, isRead };
}
