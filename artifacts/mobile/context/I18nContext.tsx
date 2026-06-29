import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { I18nManager } from "react-native";

export type Language = "en" | "ar";

const LANG_KEY = "buildos_language";

const translations = {
  en: {
    appName: "BuildOS",
    login: "Sign In",
    email: "Email",
    password: "Password",
    signInBtn: "Sign In",
    signingIn: "Signing in...",
    invalidCredentials: "Invalid email or password",
    dashboard: "Dashboard",
    projects: "Projects",
    services: "Services",
    orders: "Orders",
    profile: "Profile",
    logout: "Sign Out",
    totalProjects: "Total Projects",
    activeProjects: "Active",
    completed: "Completed",
    pending: "Pending",
    inProgress: "In Progress",
    onHold: "On Hold",
    atRisk: "At Risk",
    planning: "Planning",
    progress: "Progress",
    budget: "Budget",
    spent: "Spent",
    location: "Location",
    startDate: "Start",
    endDate: "End",
    tasks: "Tasks",
    client: "Client",
    noProjects: "No projects yet",
    noServices: "No service requests yet",
    noOrders: "No orders yet",
    noTasks: "No tasks for this project",
    noDashboardData: "Nothing to show yet. Head to Projects or Services to get started.",
    serviceRequest: "Service Request",
    newRequest: "New Request",
    orderStatus: "Order Status",
    orderTotal: "Total",
    supplier: "Supplier",
    materials: "Materials",
    quantity: "Qty",
    unit: "Unit",
    price: "Price",
    status: "Status",
    submitted: "Submitted",
    approved: "Approved",
    rejected: "Rejected",
    delivered: "Delivered",
    rfq: "RFQ",
    purchase: "Purchase",
    projectDetail: "Project Detail",
    loading: "Loading...",
    error: "Something went wrong",
    retry: "Retry",
    welcome: "Welcome back",
    recentActivity: "Recent Activity",
    openOrders: "Open Orders",
    hello: "Hello",
    role: "Role",
    name: "Name",
    engineer: "Engineer",
    contractor: "Contractor",
    admin: "Admin",
    clientRole: "Client",
    supplierRole: "Supplier",
    revenue: "Revenue",
    riskLevel: "Risk Level",
    low: "Low",
    medium: "Medium",
    high: "High",
    high_risk: "High Risk",
    language: "Language",
    english: "English",
    arabic: "Arabic",
    due: "Due",
    priority: "Priority",
    assignee: "Assignee",
    dragToUpdate: "Drag to update progress",
    tapToToggle: "Tap to change status",
    saving: "Saving...",
    saved: "Saved",
    updateFailed: "Update failed",
    newOrder: "New Order",
    serviceType: "Service Type",
    titleEnLabel: "Title (English)",
    titleArLabel: "Title (Arabic)",
    descriptionLabel: "Description (optional)",
    clientNameLabel: "Client Name",
    orderType: "Order Type",
    totalAmount: "Total Amount ($)",
    itemsCount: "Items Count (optional)",
    selectType: "Select type...",
    cancel: "Cancel",
    submit: "Submit",
    submitting: "Submitting...",
    fieldRequired: "This field is required",
    successRequest: "Service request submitted!",
    successOrder: "Order submitted!",
    addEvidence: "Add Evidence",
    evidenceNote: "Note (optional)",
    evidenceNotePlaceholder: "Describe the completed work...",
    addPhoto: "Add Photo",
    changePhoto: "Change Photo",
    submitEvidence: "Mark Done",
    skipEvidence: "Skip",
    evidenceTitle: "Document completion",
    evidenceSubtitle: "Add a note or photo before marking this task done.",
    uploading: "Uploading...",
    photoAdded: "Photo added",
    evidenceNote_label: "Field Note",
    evidencePhoto_label: "Photo",
    editEvidenceTitle: "Edit evidence",
    editEvidenceSubtitle: "Update the note or swap the photo for this completed task.",
    saveChanges: "Save Changes",
    removeEvidence: "Remove Evidence",
    existingPhoto: "Existing photo",
    swapPhoto: "Tap to swap photo",
    noEvidence: "No evidence attached",
    addEvidenceTitle: "Add evidence",
    addEvidenceSubtitle: "Attach a note or photo to document this completed task.",
    saveEvidence: "Save Evidence",
    lastEdited: "Last edited",
    evidenceEditHistory: "Edit History",
    evidenceHistorySessionExpired: "Session expired. Please sign in again.",
    evidenceHistoryError: "Failed to load history. Try again.",
    evidenceHistoryEmpty: "No edits recorded yet.",
    evidenceFieldNote: "Note",
    evidenceFieldPhoto: "Photo",
    evidenceChangedBy: "by",
    evidenceRemoved: "removed",
    evidenceRefresh: "Refresh",
    evidenceRetry: "Retry",
  },
  ar: {
    appName: "بيلد OS",
    login: "تسجيل الدخول",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    signInBtn: "دخول",
    signingIn: "جاري تسجيل الدخول...",
    invalidCredentials: "بريد إلكتروني أو كلمة مرور غير صحيحة",
    dashboard: "لوحة التحكم",
    projects: "المشاريع",
    services: "الخدمات",
    orders: "الطلبات",
    profile: "الملف الشخصي",
    logout: "تسجيل الخروج",
    totalProjects: "إجمالي المشاريع",
    activeProjects: "النشطة",
    completed: "مكتمل",
    pending: "معلق",
    inProgress: "قيد التنفيذ",
    onHold: "متوقف",
    atRisk: "في خطر",
    planning: "تخطيط",
    progress: "التقدم",
    budget: "الميزانية",
    spent: "المنفق",
    location: "الموقع",
    startDate: "البداية",
    endDate: "النهاية",
    tasks: "المهام",
    client: "العميل",
    noProjects: "لا توجد مشاريع بعد",
    noServices: "لا توجد طلبات خدمة بعد",
    noOrders: "لا توجد طلبات بعد",
    noTasks: "لا توجد مهام لهذا المشروع",
    noDashboardData: "لا يوجد شيء للعرض بعد. توجّه إلى المشاريع أو الخدمات للبدء.",
    serviceRequest: "طلب خدمة",
    newRequest: "طلب جديد",
    orderStatus: "حالة الطلب",
    orderTotal: "الإجمالي",
    supplier: "المورد",
    materials: "المواد",
    quantity: "الكمية",
    unit: "الوحدة",
    price: "السعر",
    status: "الحالة",
    submitted: "مُقدَّم",
    approved: "موافق عليه",
    rejected: "مرفوض",
    delivered: "تم التسليم",
    rfq: "طلب عرض أسعار",
    purchase: "شراء",
    projectDetail: "تفاصيل المشروع",
    loading: "جاري التحميل...",
    error: "حدث خطأ ما",
    retry: "إعادة المحاولة",
    welcome: "مرحباً بعودتك",
    recentActivity: "النشاط الأخير",
    openOrders: "الطلبات المفتوحة",
    hello: "مرحباً",
    role: "الدور",
    name: "الاسم",
    engineer: "مهندس",
    contractor: "مقاول",
    admin: "مدير",
    clientRole: "عميل",
    supplierRole: "مورد",
    revenue: "الإيرادات",
    riskLevel: "مستوى الخطر",
    low: "منخفض",
    medium: "متوسط",
    high: "عالٍ",
    high_risk: "خطر عالٍ",
    language: "اللغة",
    english: "الإنجليزية",
    arabic: "العربية",
    due: "الاستحقاق",
    priority: "الأولوية",
    assignee: "المُعيَّن",
    dragToUpdate: "اسحب لتحديث التقدم",
    tapToToggle: "اضغط لتغيير الحالة",
    saving: "جاري الحفظ...",
    saved: "تم الحفظ",
    updateFailed: "فشل التحديث",
    newOrder: "طلب جديد",
    serviceType: "نوع الخدمة",
    titleEnLabel: "العنوان (إنجليزي)",
    titleArLabel: "العنوان (عربي)",
    descriptionLabel: "الوصف (اختياري)",
    clientNameLabel: "اسم العميل",
    orderType: "نوع الطلب",
    totalAmount: "المبلغ الإجمالي ($)",
    itemsCount: "عدد العناصر (اختياري)",
    selectType: "اختر النوع...",
    cancel: "إلغاء",
    submit: "إرسال",
    submitting: "جاري الإرسال...",
    fieldRequired: "هذا الحقل مطلوب",
    successRequest: "تم تقديم طلب الخدمة!",
    successOrder: "تم تقديم الطلب!",
    addEvidence: "إضافة دليل",
    evidenceNote: "ملاحظة (اختياري)",
    evidenceNotePlaceholder: "صف العمل المنجز...",
    addPhoto: "إضافة صورة",
    changePhoto: "تغيير الصورة",
    submitEvidence: "تم الإنجاز",
    skipEvidence: "تخطي",
    evidenceTitle: "توثيق الإنجاز",
    evidenceSubtitle: "أضف ملاحظة أو صورة قبل تحديد هذه المهمة كمنجزة.",
    uploading: "جاري الرفع...",
    photoAdded: "تمت إضافة الصورة",
    evidenceNote_label: "ملاحظة ميدانية",
    evidencePhoto_label: "صورة",
    editEvidenceTitle: "تعديل الدليل",
    editEvidenceSubtitle: "تحديث الملاحظة أو استبدال الصورة لهذه المهمة المنجزة.",
    saveChanges: "حفظ التغييرات",
    removeEvidence: "إزالة الدليل",
    existingPhoto: "الصورة الحالية",
    swapPhoto: "اضغط لاستبدال الصورة",
    noEvidence: "لا يوجد دليل مرفق",
    addEvidenceTitle: "إضافة دليل",
    addEvidenceSubtitle: "أرفق ملاحظة أو صورة لتوثيق هذه المهمة المنجزة.",
    saveEvidence: "حفظ الدليل",
    lastEdited: "آخر تعديل",
    evidenceEditHistory: "سجل التعديلات",
    evidenceHistorySessionExpired: "انتهت الجلسة. يرجى تسجيل الدخول مجدداً.",
    evidenceHistoryError: "فشل تحميل السجل. حاول مجدداً.",
    evidenceHistoryEmpty: "لا توجد تعديلات مسجلة بعد.",
    evidenceFieldNote: "ملاحظة",
    evidenceFieldPhoto: "صورة",
    evidenceChangedBy: "بواسطة",
    evidenceRemoved: "محذوف",
    evidenceRefresh: "تحديث",
    evidenceRetry: "إعادة المحاولة",
  },
};

export type TranslationKey = keyof typeof translations.en;

interface I18nState {
  language: Language;
  t: (key: TranslationKey) => string;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
  nameKey: (item: { nameEn?: string | null; nameAr?: string | null }) => string;
  titleKey: (item: { titleEn?: string | null; titleAr?: string | null }) => string;
}

const I18nContext = createContext<I18nState | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<Language>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((saved) => {
      if (saved === "ar" || saved === "en") {
        setLangState(saved);
      }
    });
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLangState(lang);
    AsyncStorage.setItem(LANG_KEY, lang);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => translations[language][key] ?? translations.en[key],
    [language],
  );

  const isRTL = language === "ar";

  const nameKey = useCallback(
    (item: { nameEn?: string | null; nameAr?: string | null }): string => {
      if (language === "ar" && item.nameAr) return item.nameAr;
      return item.nameEn ?? "";
    },
    [language],
  );

  const titleKey = useCallback(
    (item: { titleEn?: string | null; titleAr?: string | null }): string => {
      if (language === "ar" && item.titleAr) return item.titleAr;
      return item.titleEn ?? "";
    },
    [language],
  );

  return (
    <I18nContext.Provider value={{ language, t, setLanguage, isRTL, nameKey, titleKey }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nState {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
