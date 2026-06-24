import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "ar" | "en";

interface I18nContextType {
  lang: Language;
  dir: "rtl" | "ltr";
  setLang: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}

const translations = {
  en: {
    // Brand
    brandName: "BuildOS",
    
    // Nav
    dashboard: "Dashboard",
    projects: "Projects",
    services: "Services",
    store: "Store",
    orders: "Orders",
    suppliers: "Suppliers",
    contracts: "Contracts",
    invoices: "Invoices",
    login: "Sign In",
    logout: "Sign Out",
    getStarted: "Get Started",
    watchDemo: "Watch Demo",
    
    // Landing
    heroTitle: "Integrated platform for construction management, engineering services, and supplies via AI",
    heroSubtitle: "BuildOS unifies your entire construction lifecycle into one premium command center.",
    
    // Dashboard
    activeProjects: "Active Projects",
    totalRevenue: "Total Revenue",
    totalSpend: "Total Spend",
    pendingRequests: "Pending Requests",
    
    // General
    search: "Search...",
    notifications: "Notifications",
    settings: "Settings",
    language: "اللغة العربية",
    
    // Actions
    create: "Create",
    edit: "Edit",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",

    // Dashboard extra
    openOrders: "Open Orders",
    suppliersCount: "Suppliers",
    materialsCount: "Materials",
    completionRate: "Completion Rate",
    revenueVsSpend: "Revenue vs Spend",
    projectStatus: "Projects by Status",
    procurementByCategory: "Procurement by Category",
    recentActivity: "Recent Activity",
    viewAll: "View All",

    // Common
    all: "All",
    status: "Status",
    value: "Value",
    amount: "Amount",
    dueDate: "Due Date",
    location: "Location",
    client: "Client",
    party: "Party",
    rating: "Rating",
    stock: "Stock",
    price: "Price",
    category: "Category",
    progress: "Progress",
    budget: "Budget",
    spent: "Spent",
    risk: "Risk",
    priority: "Priority",
    assignee: "Assignee",
    signedDate: "Signed Date",
    items: "Items",
    reference: "Reference",
    type: "Type",
    verified: "Verified",
    products: "Products",
    noData: "No data available",
    newRequest: "New Request",
    addNew: "Add New",
    requestService: "Request Service",
    addToOrder: "Add to Order",
    viewDetails: "View Details",
    tasks: "Tasks",
    invoiceNumber: "Invoice #",
    searchPlaceholder: "Search...",
    engineer: "Engineer",
    description: "Description",
    title: "Title",
    name: "Name",
    submit: "Submit",
    quoteOnRequest: "Quote on request",

    // Page subtitles
    projectsSubtitle: "Manage and track all your construction projects",
    servicesSubtitle: "Request engineering services and track requests",
    storeSubtitle: "Browse building materials from verified suppliers",
    ordersSubtitle: "Track purchase orders and RFQs",
    suppliersSubtitle: "Verified suppliers across all categories",
    contractsSubtitle: "Manage contracts and agreements",
    invoicesSubtitle: "Track invoices and payments",
    availableServices: "Available Services",
    myRequests: "My Requests",
    loading: "Loading...",
    role: "Role",
  },
  ar: {
    // Brand
    brandName: "بيلد أو إس",
    
    // Nav
    dashboard: "لوحة القيادة",
    projects: "المشاريع",
    services: "الخدمات",
    store: "المتجر",
    orders: "الطلبات",
    suppliers: "الموردين",
    contracts: "العقود",
    invoices: "الفواتير",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    getStarted: "ابدأ الآن",
    watchDemo: "مشاهدة العرض التوضيحي",
    
    // Landing
    heroTitle: "منصة متكاملة لإدارة مشاريع البناء والخدمات الهندسية والتوريدات باستخدام الذكاء الاصطناعي",
    heroSubtitle: "توحد بيلد أو إس دورة حياة البناء بأكملها في مركز قيادة متميز واحد.",
    
    // Dashboard
    activeProjects: "المشاريع النشطة",
    totalRevenue: "إجمالي الإيرادات",
    totalSpend: "إجمالي النفقات",
    pendingRequests: "الطلبات المعلقة",
    
    // General
    search: "بحث...",
    notifications: "الإشعارات",
    settings: "الإعدادات",
    language: "English",
    
    // Actions
    create: "إنشاء",
    edit: "تعديل",
    delete: "حذف",
    save: "حفظ",
    cancel: "إلغاء",

    // Dashboard extra
    openOrders: "الطلبات المفتوحة",
    suppliersCount: "الموردون",
    materialsCount: "المواد",
    completionRate: "نسبة الإنجاز",
    revenueVsSpend: "الإيرادات مقابل النفقات",
    projectStatus: "المشاريع حسب الحالة",
    procurementByCategory: "المشتريات حسب الفئة",
    recentActivity: "النشاط الأخير",
    viewAll: "عرض الكل",

    // Common
    all: "الكل",
    status: "الحالة",
    value: "القيمة",
    amount: "المبلغ",
    dueDate: "تاريخ الاستحقاق",
    location: "الموقع",
    client: "العميل",
    party: "الطرف",
    rating: "التقييم",
    stock: "المخزون",
    price: "السعر",
    category: "الفئة",
    progress: "التقدم",
    budget: "الميزانية",
    spent: "المصروف",
    risk: "المخاطر",
    priority: "الأولوية",
    assignee: "المسؤول",
    signedDate: "تاريخ التوقيع",
    items: "العناصر",
    reference: "المرجع",
    type: "النوع",
    verified: "موثّق",
    products: "المنتجات",
    noData: "لا توجد بيانات",
    newRequest: "طلب جديد",
    addNew: "إضافة جديد",
    requestService: "طلب خدمة",
    addToOrder: "إضافة للطلب",
    viewDetails: "عرض التفاصيل",
    tasks: "المهام",
    invoiceNumber: "رقم الفاتورة",
    searchPlaceholder: "بحث...",
    engineer: "المهندس",
    description: "الوصف",
    title: "العنوان",
    name: "الاسم",
    submit: "إرسال",
    quoteOnRequest: "عرض سعر عند الطلب",

    // Page subtitles
    projectsSubtitle: "إدارة ومتابعة جميع مشاريع البناء",
    servicesSubtitle: "اطلب الخدمات الهندسية وتابع الطلبات",
    storeSubtitle: "تصفح مواد البناء من موردين موثقين",
    ordersSubtitle: "تتبع أوامر الشراء وطلبات عروض الأسعار",
    suppliersSubtitle: "موردون موثقون في جميع الفئات",
    contractsSubtitle: "إدارة العقود والاتفاقيات",
    invoicesSubtitle: "تتبع الفواتير والمدفوعات",
    availableServices: "الخدمات المتاحة",
    myRequests: "طلباتي",
    loading: "جارٍ التحميل...",
    role: "الدور",
  }
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem("buildos_lang");
    return (saved as Language) || "ar";
  });

  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    localStorage.setItem("buildos_lang", lang);
  }, [lang, dir]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
  };

  const t = (key: keyof typeof translations.en) => {
    return translations[lang][key] || key;
  };

  return (
    <I18nContext.Provider value={{ lang, dir, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
