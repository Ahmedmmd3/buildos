import type { Language } from "@/lib/i18n";

type Bi = { en: string; ar: string };

const STATUS: Record<string, Bi> = {
  planning: { en: "Planning", ar: "تخطيط" },
  in_progress: { en: "In Progress", ar: "قيد التنفيذ" },
  completed: { en: "Completed", ar: "مكتمل" },
  on_hold: { en: "On Hold", ar: "معلق" },
  todo: { en: "To Do", ar: "قيد الانتظار" },
  done: { en: "Done", ar: "منجز" },
  pending: { en: "Pending", ar: "معلق" },
  in_review: { en: "In Review", ar: "قيد المراجعة" },
  approved: { en: "Approved", ar: "معتمد" },
  rejected: { en: "Rejected", ar: "مرفوض" },
  processing: { en: "Processing", ar: "قيد المعالجة" },
  shipped: { en: "Shipped", ar: "تم الشحن" },
  delivered: { en: "Delivered", ar: "تم التسليم" },
  cancelled: { en: "Cancelled", ar: "ملغى" },
  draft: { en: "Draft", ar: "مسودة" },
  active: { en: "Active", ar: "ساري" },
  expired: { en: "Expired", ar: "منتهي" },
  paid: { en: "Paid", ar: "مدفوع" },
  unpaid: { en: "Unpaid", ar: "غير مدفوع" },
  overdue: { en: "Overdue", ar: "متأخر" },
};

const CATEGORY: Record<string, Bi> = {
  cement: { en: "Cement", ar: "أسمنت" },
  steel: { en: "Steel", ar: "حديد" },
  marble: { en: "Marble", ar: "رخام" },
  ceramic: { en: "Ceramic", ar: "سيراميك" },
  wood: { en: "Wood", ar: "خشب" },
  paint: { en: "Paint", ar: "دهانات" },
  plumbing: { en: "Plumbing", ar: "سباكة" },
  lighting: { en: "Lighting", ar: "إضاءة" },
  electrical: { en: "Electrical", ar: "كهرباء" },
};

const PRIORITY: Record<string, Bi> = {
  low: { en: "Low", ar: "منخفض" },
  medium: { en: "Medium", ar: "متوسط" },
  high: { en: "High", ar: "عالي" },
  urgent: { en: "Urgent", ar: "عاجل" },
};

const RISK: Record<string, Bi> = {
  low: { en: "Low", ar: "منخفض" },
  medium: { en: "Medium", ar: "متوسط" },
  high: { en: "High", ar: "عالي" },
};

const ROLE: Record<string, Bi> = {
  client: { en: "Client / Owner", ar: "عميل / مالك" },
  engineer: { en: "Engineer", ar: "مهندس" },
  contractor: { en: "Contractor", ar: "مقاول" },
  supplier: { en: "Supplier", ar: "مورّد" },
  admin: { en: "System Admin", ar: "مدير النظام" },
};

const MONTHS_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];
const MONTHS_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const pick = (map: Record<string, Bi>, key: string, lang: Language) =>
  map[key]?.[lang] ?? key;

export const statusLabel = (key: string, lang: Language) =>
  pick(STATUS, key, lang);
export const categoryLabel = (key: string, lang: Language) =>
  pick(CATEGORY, key, lang);
export const priorityLabel = (key: string, lang: Language) =>
  pick(PRIORITY, key, lang);
export const riskLabel = (key: string, lang: Language) => pick(RISK, key, lang);
export const roleLabel = (key: string, lang: Language) => pick(ROLE, key, lang);
export const monthLabel = (month: string, lang: Language) => {
  const idx = Number(month) - 1;
  if (idx < 0 || idx > 11) return month;
  return (lang === "ar" ? MONTHS_AR : MONTHS_EN)[idx]!;
};

export function statusVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  if (["completed", "done", "approved", "active", "paid", "delivered"].includes(status))
    return "default";
  if (["pending", "todo", "planning", "in_review", "processing", "shipped", "unpaid"].includes(status))
    return "secondary";
  if (["rejected", "overdue", "cancelled", "expired"].includes(status))
    return "destructive";
  return "outline";
}
