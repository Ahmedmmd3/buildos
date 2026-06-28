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
    heroTitle: "The first smart construction platform for engineering services, supplies, and project management — powered by AI",
    heroSubtitle: "From design to delivery, BuildOS unifies your entire construction lifecycle into one premium command center.",
    exploreServices: "Explore Services",
    browseProducts: "Browse Products",
    tryAI: "Try AI",

    // Login gate
    loginRequiredTitle: "Sign in required",
    loginRequiredDesc: "Please sign in to continue with this action.",

    // Auth / login page
    loginSubtitle: "Sign in to your account",
    emailLabel: "Email",
    emailPlaceholder: "you@buildos.sa",
    passwordLabel: "Password",
    passwordPlaceholder: "Your password",
    signInButton: "Sign In",
    signingIn: "Signing in...",
    invalidCredentials: "Invalid email or password",
    demoAccounts: "Demo accounts",
    demoAccountsHint: "Click an account to fill the form, then sign in. Password: demo1234",
    welcomeBack: "Welcome back",

    // Services section
    servicesHeading: "Engineering Services",
    servicesTagline: "Specialized engineering, delivered end to end — explore freely, no account needed.",
    startingFrom: "Starting from",
    duration: "Duration",
    gallery: "Gallery",
    about: "About",

    // Store preview
    storeHeading: "Building Materials Marketplace",
    storeTagline: "Browse products, compare prices, and discover verified suppliers.",
    addToCart: "Add to Cart",
    added: "Added!",
    requestQuote: "Request Quote",
    browseFullStore: "Browse Full Marketplace",

    // Cart
    cartTitle: "Cart",
    cartEmpty: "Your cart is empty",
    cartEmptyHint: "Add products from the store below.",
    cartCheckout: "Complete Purchase",
    cartClear: "Clear",
    cartSubtotal: "Subtotal",
    addedToCart: "Added to cart",
    viewCart: "View Cart",
    cartLoginHint: "You'll sign in at checkout — no account needed to browse.",

    // Service inquiry form
    inquiryFormTitle: "Request This Service",
    yourName: "Your name",
    yourNamePlaceholder: "Mohammed Al-Harbi",
    yourPhone: "Phone number",
    yourPhonePlaceholder: "+966 5X XXX XXXX",
    yourNotes: "Additional notes (optional)",
    yourNotesPlaceholder: "Project size, timeline, special requirements...",
    submitInquiry: "Send Request",
    submittingInquiry: "Sending...",
    signInToSubmit: "Sign in to complete your request",
    signInToSubmitDesc: "We just need to verify your identity before submitting. Your form details are saved.",
    backToForm: "Back to form",
    goToLogin: "Sign In",
    inquirySuccess: "Request submitted!",
    inquirySuccessDesc: "Our team will be in touch within 24 hours.",
    errorGeneric: "Something went wrong, please try again.",

    uploadPhoto: "Upload a Photo",
    uploadHint: "Upload a wall, room, or facade photo",
    useSample: "Use a sample room",
    marble: "Marble",
    paint: "Paint",
    lighting: "Lighting",
    none: "None",
    reset: "Reset",
    saveDesign: "Save Design",
    instantPreview: "Instant Preview",

    // Projects showcase
    projectsHeading: "Completed Projects",
    projectsTagline: "Real transformations — drag to compare before and after.",
    before: "Before",
    after: "After",

    // Suppliers section
    suppliersHeading: "Top Suppliers",
    suppliersTagline: "Trusted partners across every material category.",

    // Calculator
    calcHeading: "Smart Build Calculator",
    calcTagline: "Estimate your project cost, materials, and timeline in seconds — no sign-in needed.",
    buildArea: "Built-up area per floor (m²)",
    floors: "Number of floors",
    finishLevel: "Finish level",
    calculate: "Calculate",
    estimatedCost: "Estimated cost",
    materialsNeeded: "Estimated materials",
    estimatedDuration: "Estimated duration",
    cementTons: "Cement (tons)",
    steelTons: "Steel (tons)",
    blocksUnits: "Blocks (units)",
    monthsUnit: "months",
    totalBuiltArea: "Total built-up area",
    disclaimerEstimate: "Indicative estimate only. Final figures depend on design and site conditions.",

    // AI Assistant
    assistantHeading: "AI Build Assistant",
    assistantTagline: "Ask anything about building, renovating, or finishing — get an instant answer.",
    assistantPlaceholder: "e.g. I want to build a 350 m² villa",
    send: "Send",
    assistantWelcome: "Hi! I'm your BuildOS assistant. Ask me about construction costs, renovations, or finishing — for example: \"How much to finish a 200 m² apartment?\"",
    assistantSavePrompt: "Want to save this project or talk to an engineer?",
    saveProject: "Save Project",
    contactEngineer: "Contact an Engineer",
    suggestion1: "Build a 350 m² villa",
    suggestion2: "Renovate a house facade",
    suggestion3: "Cost to finish a 200 m² apartment",

    // Footer
    footerTagline: "The smart operating system for construction.",
    footerRights: "All rights reserved.",
    
    // Dashboard
    activeProjects: "Active Projects",
    totalRevenue: "Total Revenue",
    totalSpend: "Total Spend",
    supplierRevenue: "Revenue",
    supplierExpenses: "Expenses",
    supplierRevenueDesc: "Income from delivered orders",
    supplierExpensesDesc: "Pending orders to fulfill",
    myProducts: "My Products",
    completedSales: "Completed Sales",
    pendingFulfillment: "Pending Fulfillment",
    totalSalesRevenue: "Total Sales Revenue",
    pendingOrdersValue: "Pending Orders Value",
    myProductsCount: "Listed Products",
    fulfillOrders: "Go to Orders",
    noCompletedSales: "No completed sales yet",
    noPendingOrders: "No pending orders",
    pendingRequests: "Pending Requests",
    
    // General
    search: "Search...",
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
    addProduct: "Add Product",
    editProduct: "Edit Product",
    productNameEn: "Product name (English)",
    productNameAr: "Product name (Arabic)",
    descriptionEnLabel: "Description (English)",
    descriptionArLabel: "Description (Arabic)",
    unitLabel: "Unit",
    unitPlaceholder: "e.g. ton, m², piece",
    supplierLabel: "Supplier name",
    productImage: "Product image",
    uploadImage: "Upload image",
    changeImage: "Change image",
    uploading: "Uploading...",
    saving: "Saving...",
    productSaved: "Product saved",
    productSaveError: "Could not save the product",
    imageUploadError: "Image upload failed",
    ordersSubtitle: "Track purchase orders and RFQs",
    suppliersSubtitle: "Verified suppliers across all categories",
    contractsSubtitle: "Manage contracts and agreements",
    invoicesSubtitle: "Track invoices and payments",
    availableServices: "Available Services",
    myRequests: "My Requests",
    loading: "Loading...",
    role: "Role",

    // Notifications
    notifications: "Notifications",
    noNotifications: "You're all caught up!",
    markAllRead: "Mark all read",

    // Kanban
    kanbanPlanning: "Planning",
    kanbanInProgress: "In Progress",
    kanbanReview: "Review",
    kanbanCompleted: "Completed",
    moveToNext: "Move forward",
    moveToPrev: "Move back",
    kanbanView: "Kanban",
    listView: "List",
    projectsCount: "projects",

    // Service tracking
    trackingTitle: "Request Timeline",
    trackPending: "Submitted",
    trackReviewing: "Under Review",
    trackApproved: "Approved",
    trackInProgress: "In Progress",
    trackCompleted: "Completed",
    viewTracking: "Track",

    // Quote comparison
    compareQuotes: "Compare Quotes",
    allOrders: "All Orders",
    rfqOrders: "RFQ Quotes",
    compareSupplier: "Supplier",
    comparePrice: "Price",
    compareItems: "Items",
    compareStatus: "Status",
    orderedOn: "Ordered On",
    orderDetails: "Order Details",
    purchaseOrder: "Purchase Order",
    rfqRequest: "Request for Quote",
    lineItems: "Line Items",
    itemName: "Item Description",
    itemQty: "Qty",
    itemUnit: "Unit",
    itemUnitPrice: "Unit Price",
    itemTotal: "Total",
    subtotal: "Subtotal",
    vat: "VAT (15%)",
    grandTotal: "Grand Total",
    printInvoice: "Print Invoice",
    priceOnRequest: "Price on Request",
    invoiceTitle: "Electronic Purchase Invoice",
    rfqSummaryTitle: "RFQ Summary",
    loadingItems: "Loading items…",
    selectQuote: "Select this quote",
    poOrders: "Purchase Orders",

    // Service request management (admin/engineer)
    manageRequests: "Manage Requests",
    allRequests: "All Client Requests",
    assignEngineer: "Assign engineer",
    changeStatus: "Change Status",
    saveChanges: "Save",
    clientLabel: "Client",
    requestUpdated: "Request updated",
    requestUpdateError: "Update failed",
    engineerPlaceholder: "Engineer name",
    noRequestsYet: "No service requests yet",

    // Visualizer section
    visualizerHeading: "AI Interior Visualizer",
    visualizerTagline: "Upload a room photo and instantly preview marble, paint, or lighting overlays — no sign-in needed.",
    visualizerSaveHint: "Sign in to save this design to your project.",
    terracotta: "Terracotta",
    wood: "Wood",
    warmLight: "Warm Light",
    uploadYourPhoto: "Upload your photo",
    orUseSample: "or use sample room",

    // Role descriptions (login page)
    roleDescClient: "Request services, track projects, and manage purchases.",
    roleDescEngineer: "Manage engineering services and supervise projects.",
    roleDescContractor: "Submit bids and execute construction contracts.",
    roleDescSupplier: "List products, manage quotes and supply orders.",
    roleDescAdmin: "Full access to all platform features and settings.",

    // Contracts
    createContract: "New Contract",
    createContractTitle: "Create New Contract",
    contractTitleEn: "Contract title (English)",
    contractTitleAr: "Contract title (Arabic)",
    contractParty: "Counterparty",
    contractPartyPlaceholder: "Company or individual name",
    contractValue: "Contract value (SAR)",
    contractSignedDate: "Signing date",
    contractCreated: "Contract created",
    contractUpdated: "Contract updated",
    contractsTotal: "Total contracts",
    contractsActive: "Active",
    contractsDraft: "Draft",
    contractsTotalValue: "Total value",
    recentContracts: "Recent Contracts",
    viewContracts: "View all contracts",
    signContract: "Mark as Signed",
    contractDetails: "Contract Details",
    updateStatus: "Update status",
    contractStatusDraft: "Draft",
    contractStatusActive: "Active",
    contractStatusExpired: "Expired",
    contractStatusTerminated: "Terminated",
    contractValueLabel: "Value",

    // Blueprints
    blueprints: "Blueprints",
    blueprintsHeading: "Engineering Blueprints",
    blueprintsTagline: "Upload, manage, and review engineering drawings and floor plans.",
    uploadBlueprint: "Upload Blueprint",
    uploadBlueprintTitle: "Upload New Blueprint",
    blueprintTitleEn: "Title (English)",
    blueprintTitleAr: "Title (Arabic)",
    blueprintDescription: "Description (optional)",
    blueprintFile: "File (PDF or image)",
    blueprintVersion: "Version",
    blueprintUploadedBy: "Uploaded by",
    blueprintCreated: "Blueprint uploaded successfully",
    blueprintDeleted: "Blueprint deleted",
    addComment: "Add Comment",
    commentText: "Your comment",
    comments: "Comments",
    noComments: "No comments yet. Be the first to comment.",
    noBlueprints: "No blueprints uploaded yet.",
    deleteBlueprint: "Delete",
    viewFile: "View File",
    uploadSuccess: "Upload successful",
    blueprintFileName: "File",
    cadFile: "CAD / Engineering File",
    updateProgress: "Update Progress",
    progressUpdated: "Progress updated",
    manageServiceTypes: "Service Types",
    addServiceType: "Add Service Type",
    serviceTypeSaved: "Service type saved",
    typeNameEn: "Name (English)",
    typeNameAr: "Name (Arabic)",
    typeDescEn: "Description (EN)",
    typeDescAr: "Description (AR)",
    typeIcon: "Icon name",
    printContract: "Print Contract",
    editItem: "Edit",
    blueprintPostedBy: "Posted by",
    blueprintUploadHint: "PDF, PNG, JPG up to 20 MB",
    commentPosted: "Comment posted",

    // Footer links
    footerServices: "Services",
    footerStore: "Store",
    footerCalculator: "Calculator",
    footerContact: "Contact",
    footerPrivacy: "Privacy",
    footerPlatform: "Platform",
    footerCompany: "Company",
  },
  ar: {
    // Brand
    brandName: "بيلد أو إس",
    
    // Nav
    dashboard: "لوحة التحكم",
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
    heroTitle: "منصة البناء الذكية الأولى للخدمات الهندسية والتوريدات وإدارة المشاريع بالذكاء الاصطناعي",
    heroSubtitle: "من التصميم حتى التسليم، تجمع بيلد أو إس دورة حياة البناء بأكملها في مركز قيادة واحد متميز.",
    exploreServices: "استكشف الخدمات",
    browseProducts: "تصفح المنتجات",
    tryAI: "جرّب الذكاء الاصطناعي",

    // Login gate
    loginRequiredTitle: "يلزم تسجيل الدخول",
    loginRequiredDesc: "يرجى تسجيل الدخول لإتمام هذا الإجراء.",

    // Auth / login page
    loginSubtitle: "سجّل الدخول إلى حسابك",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "you@buildos.sa",
    passwordLabel: "كلمة المرور",
    passwordPlaceholder: "كلمة المرور",
    signInButton: "تسجيل الدخول",
    signingIn: "جارٍ تسجيل الدخول...",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
    demoAccounts: "حسابات تجريبية",
    demoAccountsHint: "اضغط على حساب لتعبئة النموذج ثم سجّل الدخول. كلمة المرور: demo1234",
    welcomeBack: "مرحباً بعودتك",

    // Services section
    servicesHeading: "الخدمات الهندسية",
    servicesTagline: "خدمات هندسية متخصصة من الألف إلى الياء — تصفّحها بحرية دون الحاجة لحساب.",
    startingFrom: "تبدأ من",
    duration: "مدة التنفيذ",
    gallery: "معرض الأعمال",
    about: "نبذة",

    // Store preview
    storeHeading: "متجر مواد البناء",
    storeTagline: "تصفّح المنتجات وقارن الأسعار واكتشف الموردين الموثقين.",
    addToCart: "إضافة للسلة",
    added: "أُضيف!",
    requestQuote: "طلب عرض سعر",
    browseFullStore: "تصفّح المتجر كاملاً",

    // Cart
    cartTitle: "السلة",
    cartEmpty: "سلتك فارغة",
    cartEmptyHint: "أضف منتجات من المتجر أدناه.",
    cartCheckout: "إتمام الشراء",
    cartClear: "إفراغ",
    cartSubtotal: "المجموع",
    addedToCart: "أُضيف للسلة",
    viewCart: "عرض السلة",
    cartLoginHint: "ستسجّل دخولك عند الدفع — لا حاجة لحساب للتصفح.",

    // Service inquiry form
    inquiryFormTitle: "طلب هذه الخدمة",
    yourName: "اسمك",
    yourNamePlaceholder: "محمد الحربي",
    yourPhone: "رقم الجوال",
    yourPhonePlaceholder: "05X XXX XXXX",
    yourNotes: "ملاحظات إضافية (اختياري)",
    yourNotesPlaceholder: "مساحة المشروع، الجدول الزمني، متطلبات خاصة...",
    submitInquiry: "إرسال الطلب",
    submittingInquiry: "جاري الإرسال...",
    signInToSubmit: "سجّل دخولك لإرسال طلبك",
    signInToSubmitDesc: "نحتاج فقط للتحقق من هويتك قبل الإرسال. بياناتك محفوظة.",
    backToForm: "العودة للنموذج",
    goToLogin: "تسجيل الدخول",
    inquirySuccess: "تم إرسال طلبك!",
    inquirySuccessDesc: "سيتواصل معك فريقنا خلال 24 ساعة.",
    errorGeneric: "حدث خطأ، يرجى المحاولة مجدداً.",

    uploadPhoto: "ارفع صورة",
    uploadHint: "ارفع صورة جدار أو غرفة أو واجهة",
    useSample: "استخدم غرفة تجريبية",
    marble: "رخام",
    paint: "دهان",
    lighting: "إضاءة",
    none: "بدون",
    reset: "إعادة تعيين",
    saveDesign: "احفظ التصميم",
    instantPreview: "معاينة فورية",

    // Projects showcase
    projectsHeading: "المشاريع المنفذة",
    projectsTagline: "تحولات حقيقية — اسحب للمقارنة بين قبل وبعد.",
    before: "قبل",
    after: "بعد",

    // Suppliers section
    suppliersHeading: "أبرز الموردين",
    suppliersTagline: "شركاء موثوقون في كل فئات المواد.",

    // Calculator
    calcHeading: "حاسبة البناء الذكية",
    calcTagline: "احسب تكلفة مشروعك والمواد والمدة خلال ثوانٍ — دون تسجيل دخول.",
    buildArea: "مساحة البناء لكل دور (م²)",
    floors: "عدد الأدوار",
    finishLevel: "مستوى التشطيب",
    calculate: "احسب",
    estimatedCost: "التكلفة التقديرية",
    materialsNeeded: "المواد التقديرية",
    estimatedDuration: "المدة التقديرية",
    cementTons: "أسمنت (طن)",
    steelTons: "حديد (طن)",
    blocksUnits: "بلوك (وحدة)",
    monthsUnit: "شهر",
    totalBuiltArea: "إجمالي مساحة البناء",
    disclaimerEstimate: "تقدير استرشادي فقط. تعتمد الأرقام النهائية على التصميم وظروف الموقع.",

    // AI Assistant
    assistantHeading: "مساعد البناء بالذكاء الاصطناعي",
    assistantTagline: "اسأل عن أي شيء حول البناء أو التجديد أو التشطيب — واحصل على إجابة فورية.",
    assistantPlaceholder: "مثال: أبغى أبني فيلا 350 متر",
    send: "إرسال",
    assistantWelcome: "أهلاً! أنا مساعد بيلد أو إس. اسألني عن تكاليف البناء أو التجديد أو التشطيب — مثلاً: «كم تكلفة تشطيب شقة 200 متر؟»",
    assistantSavePrompt: "تبغى تحفظ هذا المشروع أو تتواصل مع مهندس؟",
    saveProject: "احفظ المشروع",
    contactEngineer: "تواصل مع مهندس",
    suggestion1: "أبني فيلا 350 متر",
    suggestion2: "أجدد واجهة بيت",
    suggestion3: "تكلفة تشطيب شقة 200 متر",

    // Footer
    footerTagline: "نظام التشغيل الذكي لقطاع البناء.",
    footerRights: "جميع الحقوق محفوظة.",
    
    // Dashboard
    activeProjects: "المشاريع النشطة",
    totalRevenue: "إجمالي الإيرادات",
    totalSpend: "إجمالي النفقات",
    supplierRevenue: "الإيرادات",
    supplierExpenses: "النفقات",
    supplierRevenueDesc: "الدخل من الطلبات المنجزة",
    supplierExpensesDesc: "الطلبات المعلقة للتنفيذ",
    myProducts: "منتجاتي",
    completedSales: "المبيعات المنجزة",
    pendingFulfillment: "طلبات التنفيذ",
    totalSalesRevenue: "إجمالي إيرادات المبيعات",
    pendingOrdersValue: "قيمة الطلبات المعلقة",
    myProductsCount: "المنتجات المعروضة",
    fulfillOrders: "الذهاب للطلبات",
    noCompletedSales: "لا توجد مبيعات منجزة بعد",
    noPendingOrders: "لا توجد طلبات معلقة",
    pendingRequests: "الطلبات المعلقة",
    
    // General
    search: "بحث...",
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
    addProduct: "إضافة منتج",
    editProduct: "تعديل المنتج",
    productNameEn: "اسم المنتج (إنجليزي)",
    productNameAr: "اسم المنتج (عربي)",
    descriptionEnLabel: "الوصف (إنجليزي)",
    descriptionArLabel: "الوصف (عربي)",
    unitLabel: "الوحدة",
    unitPlaceholder: "مثال: طن، م²، قطعة",
    supplierLabel: "اسم المورّد",
    productImage: "صورة المنتج",
    uploadImage: "رفع صورة",
    changeImage: "تغيير الصورة",
    uploading: "جارٍ الرفع...",
    saving: "جارٍ الحفظ...",
    productSaved: "تم حفظ المنتج",
    productSaveError: "تعذّر حفظ المنتج",
    imageUploadError: "فشل رفع الصورة",
    ordersSubtitle: "تتبع أوامر الشراء وطلبات عروض الأسعار",
    suppliersSubtitle: "موردون موثقون في جميع الفئات",
    contractsSubtitle: "إدارة العقود والاتفاقيات",
    invoicesSubtitle: "تتبع الفواتير والمدفوعات",
    availableServices: "الخدمات المتاحة",
    myRequests: "طلباتي",
    loading: "جارٍ التحميل...",
    role: "الدور",

    // Notifications
    notifications: "الإشعارات",
    noNotifications: "لا توجد إشعارات جديدة",
    markAllRead: "تحديد الكل كمقروء",

    // Kanban
    kanbanPlanning: "التخطيط",
    kanbanInProgress: "قيد التنفيذ",
    kanbanReview: "المراجعة",
    kanbanCompleted: "مكتملة",
    moveToNext: "تقديم",
    moveToPrev: "تأخير",
    kanbanView: "كانبان",
    listView: "قائمة",
    projectsCount: "مشاريع",

    // Service tracking
    trackingTitle: "مسار الطلب",
    trackPending: "مُقدَّم",
    trackReviewing: "قيد المراجعة",
    trackApproved: "مُعتمَد",
    trackInProgress: "قيد التنفيذ",
    trackCompleted: "مكتمل",
    viewTracking: "تتبع",

    // Quote comparison
    compareQuotes: "مقارنة العروض",
    allOrders: "جميع الطلبات",
    rfqOrders: "عروض الأسعار",
    compareSupplier: "المورد",
    comparePrice: "السعر",
    compareItems: "البنود",
    compareStatus: "الحالة",
    orderedOn: "تاريخ الطلب",
    orderDetails: "تفاصيل الطلب",
    purchaseOrder: "أمر شراء",
    rfqRequest: "طلب عرض سعر",
    lineItems: "بنود الطلب",
    itemName: "وصف الصنف",
    itemQty: "الكمية",
    itemUnit: "الوحدة",
    itemUnitPrice: "سعر الوحدة",
    itemTotal: "الإجمالي",
    subtotal: "المجموع الفرعي",
    vat: "ضريبة القيمة المضافة (15%)",
    grandTotal: "الإجمالي النهائي",
    printInvoice: "طباعة الفاتورة",
    priceOnRequest: "السعر عند الطلب",
    invoiceTitle: "فاتورة شراء إلكترونية",
    rfqSummaryTitle: "ملخص طلب عرض السعر",
    loadingItems: "جاري تحميل البنود…",
    selectQuote: "اختر هذا العرض",
    poOrders: "أوامر الشراء",

    // Service request management (admin/engineer)
    manageRequests: "إدارة الطلبات",
    allRequests: "جميع طلبات العملاء",
    assignEngineer: "تعيين مهندس",
    changeStatus: "تغيير الحالة",
    saveChanges: "حفظ",
    clientLabel: "العميل",
    requestUpdated: "تم تحديث الطلب",
    requestUpdateError: "فشل التحديث",
    engineerPlaceholder: "اسم المهندس",
    noRequestsYet: "لا توجد طلبات خدمة بعد",

    // Visualizer section
    visualizerHeading: "المُصمِّم الذكي للتصور المرئي",
    visualizerTagline: "ارفع صورة غرفة وشاهد فوراً معاينات الرخام والدهان والإضاءة — دون تسجيل دخول.",
    visualizerSaveHint: "سجّل دخولك لحفظ هذا التصميم في مشروعك.",
    terracotta: "تيراكوتا",
    wood: "خشب",
    warmLight: "إضاءة دافئة",
    uploadYourPhoto: "ارفع صورتك",
    orUseSample: "أو استخدم غرفة تجريبية",

    // Role descriptions (login page)
    roleDescClient: "اطلب الخدمات وتتبع المشاريع وأدر مشترياتك.",
    roleDescEngineer: "أدر الخدمات الهندسية وأشرف على المشاريع.",
    roleDescContractor: "قدّم عروض الأسعار ونفّذ عقود البناء.",
    roleDescSupplier: "أدرج المنتجات وأدر عروض الأسعار وأوامر التوريد.",
    roleDescAdmin: "وصول كامل لجميع ميزات المنصة والإعدادات.",

    // Contracts
    createContract: "عقد جديد",
    createContractTitle: "إنشاء عقد جديد",
    contractTitleEn: "عنوان العقد (إنجليزي)",
    contractTitleAr: "عنوان العقد (عربي)",
    contractParty: "الطرف الآخر",
    contractPartyPlaceholder: "اسم الشركة أو الشخص",
    contractValue: "قيمة العقد (ريال)",
    contractSignedDate: "تاريخ التوقيع",
    contractCreated: "تم إنشاء العقد",
    contractUpdated: "تم تحديث العقد",
    contractsTotal: "إجمالي العقود",
    contractsActive: "نشط",
    contractsDraft: "مسودة",
    contractsTotalValue: "إجمالي القيمة",
    recentContracts: "أحدث العقود",
    viewContracts: "عرض جميع العقود",
    signContract: "تحديد كموقّع",
    contractDetails: "تفاصيل العقد",
    updateStatus: "تحديث الحالة",
    contractStatusDraft: "مسودة",
    contractStatusActive: "نشط",
    contractStatusExpired: "منتهي",
    contractStatusTerminated: "مُنهى",
    contractValueLabel: "القيمة",

    // Blueprints
    blueprints: "المخططات",
    blueprintsHeading: "المخططات الهندسية",
    blueprintsTagline: "رفع وإدارة ومراجعة المخططات الهندسية ومخططات الطوابق.",
    uploadBlueprint: "رفع مخطط",
    uploadBlueprintTitle: "رفع مخطط جديد",
    blueprintTitleEn: "العنوان (إنجليزي)",
    blueprintTitleAr: "العنوان (عربي)",
    blueprintDescription: "الوصف (اختياري)",
    blueprintFile: "الملف (PDF أو صورة)",
    blueprintVersion: "الإصدار",
    blueprintUploadedBy: "رُفع بواسطة",
    blueprintCreated: "تم رفع المخطط بنجاح",
    blueprintDeleted: "تم حذف المخطط",
    addComment: "إضافة تعليق",
    commentText: "تعليقك",
    comments: "التعليقات",
    noComments: "لا توجد تعليقات بعد. كن أول من يعلّق.",
    noBlueprints: "لم يُرفع أي مخطط بعد.",
    deleteBlueprint: "حذف",
    viewFile: "عرض الملف",
    uploadSuccess: "تم الرفع بنجاح",
    blueprintFileName: "الملف",
    cadFile: "ملف هندسي / CAD",
    updateProgress: "تحديث التقدم",
    progressUpdated: "تم تحديث نسبة التقدم",
    manageServiceTypes: "أنواع الخدمات",
    addServiceType: "إضافة نوع خدمة",
    serviceTypeSaved: "تم حفظ الخدمة",
    typeNameEn: "الاسم بالإنجليزية",
    typeNameAr: "الاسم بالعربية",
    typeDescEn: "الوصف (EN)",
    typeDescAr: "الوصف (AR)",
    typeIcon: "اسم الأيقونة",
    printContract: "طباعة العقد",
    editItem: "تعديل",
    blueprintPostedBy: "بقلم",
    blueprintUploadHint: "PDF أو PNG أو JPG، حتى 20 ميغابايت",
    commentPosted: "تم نشر التعليق",

    // Footer links
    footerServices: "الخدمات",
    footerStore: "المتجر",
    footerCalculator: "الحاسبة",
    footerContact: "تواصل معنا",
    footerPrivacy: "الخصوصية",
    footerPlatform: "المنصة",
    footerCompany: "الشركة",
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
