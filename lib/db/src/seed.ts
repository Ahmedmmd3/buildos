import bcrypt from "bcryptjs";
import { db, pool } from "./index";
import {
  projects,
  tasks,
  serviceTypes,
  serviceRequests,
  materials,
  orders,
  orderItems,
  suppliers,
  contracts,
  invoices,
  activity,
  users,
} from "./schema";

async function seed() {
  console.log("Seeding BuildOS database...");

  await db.delete(users);
  await db.delete(tasks);
  await db.delete(projects);
  await db.delete(serviceRequests);
  await db.delete(serviceTypes);
  await db.delete(materials);
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(suppliers);
  await db.delete(contracts);
  await db.delete(invoices);
  await db.delete(activity);

  const insertedProjects = await db
    .insert(projects)
    .values([
      {
        nameEn: "Riyadh Marina Towers",
        nameAr: "أبراج مارينا الرياض",
        descriptionEn:
          "Mixed-use high-rise development with residential and retail space.",
        descriptionAr: "مجمع أبراج متعدد الاستخدامات سكني وتجاري.",
        status: "in_progress",
        progress: 62,
        budget: 48000000,
        spent: 29500000,
        clientName: "Al Faisal Group",
        location: "Riyadh",
        startDate: "2025-03-01",
        endDate: "2027-06-30",
        riskLevel: "medium",
      },
      {
        nameEn: "Jeddah Corniche Villas",
        nameAr: "فلل كورنيش جدة",
        descriptionEn: "Luxury beachfront villa compound, 24 units.",
        descriptionAr: "مجمع فلل فاخر على الواجهة البحرية، 24 وحدة.",
        status: "in_progress",
        progress: 38,
        budget: 32000000,
        spent: 11200000,
        clientName: "Reem Holdings",
        location: "Jeddah",
        startDate: "2025-09-15",
        endDate: "2027-01-20",
        riskLevel: "low",
      },
      {
        nameEn: "NEOM Logistics Hub",
        nameAr: "مركز نيوم اللوجستي",
        descriptionEn: "Industrial warehousing and distribution center.",
        descriptionAr: "مركز تخزين وتوزيع صناعي.",
        status: "planning",
        progress: 8,
        budget: 76000000,
        spent: 3400000,
        clientName: "NEOM Co.",
        location: "Tabuk",
        startDate: "2026-02-01",
        endDate: "2028-12-31",
        riskLevel: "high",
      },
      {
        nameEn: "Dammam Medical Center",
        nameAr: "مركز الدمام الطبي",
        descriptionEn: "Six-story specialized healthcare facility.",
        descriptionAr: "منشأة رعاية صحية تخصصية من ستة طوابق.",
        status: "completed",
        progress: 100,
        budget: 41000000,
        spent: 39800000,
        clientName: "Ministry of Health",
        location: "Dammam",
        startDate: "2023-01-10",
        endDate: "2025-11-30",
        riskLevel: "low",
      },
    ])
    .returning();

  const p1 = insertedProjects[0]!.id;
  const p2 = insertedProjects[1]!.id;

  await db.insert(tasks).values([
    {
      projectId: p1,
      titleEn: "Pour foundation - Tower A",
      titleAr: "صب الأساسات - البرج A",
      status: "done",
      priority: "high",
      assignee: "Eng. Khalid",
      dueDate: "2025-05-20",
    },
    {
      projectId: p1,
      titleEn: "Steel structure level 12-18",
      titleAr: "الهيكل الحديدي للطوابق 12-18",
      status: "in_progress",
      priority: "high",
      assignee: "Eng. Sara",
      dueDate: "2026-08-15",
    },
    {
      projectId: p1,
      titleEn: "MEP rough-in inspection",
      titleAr: "فحص التمديدات الكهروميكانيكية",
      status: "todo",
      priority: "medium",
      assignee: "Eng. Omar",
      dueDate: "2026-09-30",
    },
    {
      projectId: p2,
      titleEn: "Site grading and excavation",
      titleAr: "تسوية وحفر الموقع",
      status: "done",
      priority: "medium",
      assignee: "Contractor Nasser",
      dueDate: "2025-10-30",
    },
    {
      projectId: p2,
      titleEn: "Villa block B masonry",
      titleAr: "أعمال البناء للمجموعة B",
      status: "in_progress",
      priority: "high",
      assignee: "Eng. Layla",
      dueDate: "2026-04-12",
    },
  ]);

  await db.insert(serviceTypes).values([
    {
      nameEn: "Architectural Design",
      nameAr: "تصميم معماري",
      descriptionEn: "Concept to detailed architectural drawings.",
      descriptionAr: "من الفكرة إلى المخططات المعمارية التفصيلية.",
      icon: "ruler",
    },
    {
      nameEn: "Structural Design",
      nameAr: "تصميم إنشائي",
      descriptionEn: "Load-bearing structural engineering.",
      descriptionAr: "هندسة إنشائية للعناصر الحاملة.",
      icon: "building-2",
    },
    {
      nameEn: "Interior Design",
      nameAr: "تصميم داخلي",
      descriptionEn: "Functional and aesthetic interior spaces.",
      descriptionAr: "مساحات داخلية عملية وجمالية.",
      icon: "sofa",
    },
    {
      nameEn: "Facade Design",
      nameAr: "تصميم واجهات",
      descriptionEn: "Building envelope and facade systems.",
      descriptionAr: "أنظمة الغلاف الخارجي والواجهات.",
      icon: "panels-top-left",
    },
    {
      nameEn: "MEP Design",
      nameAr: "تصميم MEP",
      descriptionEn: "Mechanical, electrical, and plumbing.",
      descriptionAr: "الميكانيكا والكهرباء والسباكة.",
      icon: "plug",
    },
    {
      nameEn: "Engineering Supervision",
      nameAr: "إشراف هندسي",
      descriptionEn: "On-site quality and progress supervision.",
      descriptionAr: "إشراف على الجودة والتقدم في الموقع.",
      icon: "hard-hat",
    },
    {
      nameEn: "Project Management",
      nameAr: "إدارة مشاريع",
      descriptionEn: "End-to-end project delivery management.",
      descriptionAr: "إدارة تسليم المشاريع من البداية للنهاية.",
      icon: "clipboard-list",
    },
  ]);

  await db.insert(serviceRequests).values([
    {
      serviceType: "Architectural Design",
      titleEn: "Modern villa 400sqm design",
      titleAr: "تصميم فيلا مودرن 400 متر",
      descriptionEn: "Modern villa, budget 800k SAR.",
      descriptionAr: "فيلا مودرن بميزانية 800 ألف ريال.",
      status: "pending",
      budget: 800000,
      location: "Riyadh",
      clientName: "Abdullah Al Saud",
    },
    {
      serviceType: "MEP Design",
      titleEn: "Commercial tower MEP package",
      titleAr: "حزمة MEP لبرج تجاري",
      descriptionEn: "Full MEP for a 20-story tower.",
      descriptionAr: "أنظمة كهروميكانيكية متكاملة لبرج 20 طابق.",
      status: "in_review",
      budget: 1200000,
      location: "Jeddah",
      clientName: "Reem Holdings",
      assignedEngineer: "Eng. Sara",
    },
    {
      serviceType: "Structural Design",
      titleEn: "Warehouse structural review",
      titleAr: "مراجعة إنشائية لمستودع",
      status: "approved",
      budget: 350000,
      location: "Tabuk",
      clientName: "NEOM Co.",
      assignedEngineer: "Eng. Khalid",
    },
  ]);

  const materialRows = [
    { nameEn: "Portland Cement Type I", nameAr: "أسمنت بورتلاندي نوع 1", category: "cement", price: 18, unit: "bag", stock: 4200, supplierName: "Saudi Cement Co.", rating: 4.7 },
    { nameEn: "Rapid Hardening Cement", nameAr: "أسمنت سريع التصلب", category: "cement", price: 24, unit: "bag", stock: 1800, supplierName: "Yamama Cement", rating: 4.5 },
    { nameEn: "Reinforcement Steel 16mm", nameAr: "حديد تسليح 16 مم", category: "steel", price: 2750, unit: "ton", stock: 320, supplierName: "Hadeed SABIC", rating: 4.8 },
    { nameEn: "Steel Mesh 6mm", nameAr: "شبك حديد 6 مم", category: "steel", price: 45, unit: "sheet", stock: 950, supplierName: "Al Ittefaq Steel", rating: 4.4 },
    { nameEn: "Carrara White Marble", nameAr: "رخام كرارا أبيض", category: "marble", price: 320, unit: "sqm", stock: 640, supplierName: "Marble Palace", rating: 4.9 },
    { nameEn: "Emperador Brown Marble", nameAr: "رخام إمبرادور بني", category: "marble", price: 280, unit: "sqm", stock: 410, supplierName: "Stone World", rating: 4.6 },
    { nameEn: "Porcelain Tile 60x60", nameAr: "سيراميك بورسلان 60×60", category: "ceramic", price: 38, unit: "sqm", stock: 5200, supplierName: "Saudi Ceramics", rating: 4.5 },
    { nameEn: "Glazed Wall Tile", nameAr: "سيراميك جدران لامع", category: "ceramic", price: 26, unit: "sqm", stock: 3100, supplierName: "RAK Ceramics", rating: 4.3 },
    { nameEn: "Oak Wood Flooring", nameAr: "أرضيات خشب بلوط", category: "wood", price: 145, unit: "sqm", stock: 880, supplierName: "Timber House", rating: 4.7 },
    { nameEn: "Marine Plywood Sheet", nameAr: "خشب أبلكاش بحري", category: "wood", price: 95, unit: "sheet", stock: 540, supplierName: "Wood Mart", rating: 4.2 },
    { nameEn: "Interior Emulsion Paint", nameAr: "دهان داخلي مائي", category: "paint", price: 165, unit: "gallon", stock: 2400, supplierName: "Jotun Saudi", rating: 4.8 },
    { nameEn: "Exterior WeatherShield", nameAr: "دهان خارجي مقاوم", category: "paint", price: 220, unit: "gallon", stock: 1600, supplierName: "National Paints", rating: 4.6 },
    { nameEn: "Ceramic Wash Basin", nameAr: "مغسلة سيراميك", category: "plumbing", price: 380, unit: "piece", stock: 320, supplierName: "Saudi Sanitary", rating: 4.4 },
    { nameEn: "Concealed Cistern Set", nameAr: "طقم خزان مخفي", category: "plumbing", price: 540, unit: "set", stock: 210, supplierName: "Geberit Agent", rating: 4.7 },
    { nameEn: "LED Panel Light 40W", nameAr: "لوحة إضاءة LED 40 واط", category: "lighting", price: 75, unit: "piece", stock: 4100, supplierName: "Philips Lighting", rating: 4.6 },
    { nameEn: "Outdoor Flood Light 100W", nameAr: "كشاف خارجي 100 واط", category: "lighting", price: 190, unit: "piece", stock: 720, supplierName: "Osram Agent", rating: 4.5 },
    { nameEn: "Copper Cable 3x2.5mm", nameAr: "كابل نحاس 3×2.5 مم", category: "electrical", price: 6, unit: "meter", stock: 18000, supplierName: "Riyadh Cables", rating: 4.8 },
    { nameEn: "Distribution Board 12-way", nameAr: "لوحة توزيع 12 خط", category: "electrical", price: 420, unit: "piece", stock: 260, supplierName: "Schneider Agent", rating: 4.7 },
  ];
  await db.insert(materials).values(materialRows);

  await db.insert(suppliers).values([
    { nameEn: "Saudi Cement Co.", nameAr: "شركة الأسمنت السعودية", category: "cement", rating: 4.7, productsCount: 24, location: "Dammam", verified: true },
    { nameEn: "Hadeed SABIC", nameAr: "حديد سابك", category: "steel", rating: 4.8, productsCount: 56, location: "Jubail", verified: true },
    { nameEn: "Marble Palace", nameAr: "قصر الرخام", category: "marble", rating: 4.9, productsCount: 88, location: "Riyadh", verified: true },
    { nameEn: "Saudi Ceramics", nameAr: "الخزف السعودي", category: "ceramic", rating: 4.5, productsCount: 142, location: "Riyadh", verified: true },
    { nameEn: "Jotun Saudi", nameAr: "جوتن السعودية", category: "paint", rating: 4.8, productsCount: 64, location: "Jeddah", verified: true },
    { nameEn: "Riyadh Cables", nameAr: "أسلاك الرياض", category: "electrical", rating: 4.8, productsCount: 95, location: "Riyadh", verified: false },
  ]);

  const insertedOrders = await db.insert(orders).values([
    { reference: "PO-100231", type: "order", status: "delivered", total: 412000, supplierName: "Hadeed SABIC", itemsCount: 8 },
    { reference: "PO-100232", type: "order", status: "shipped", total: 96500, supplierName: "Saudi Ceramics", itemsCount: 12 },
    { reference: "RFQ-100233", type: "rfq", status: "pending", total: 0, supplierName: "Marble Palace", itemsCount: 5 },
    { reference: "PO-100234", type: "order", status: "processing", total: 158000, supplierName: "Jotun Saudi", itemsCount: 20 },
  ]).returning();

  const [po1, po2, rfq3, po4] = insertedOrders;

  // PO-100231: Hadeed SABIC — steel materials (total 412,000)
  await db.insert(orderItems).values([
    { orderId: po1.id, nameEn: "Steel Rebar 16mm", nameAr: "حديد تسليح 16مم", unit: "ton", unitAr: "طن", quantity: 100, unitPrice: 900 },
    { orderId: po1.id, nameEn: "Steel Rebar 12mm", nameAr: "حديد تسليح 12مم", unit: "ton", unitAr: "طن", quantity: 80, unitPrice: 850 },
    { orderId: po1.id, nameEn: "HEA200 Steel Beam", nameAr: "حديد هيكلي HEA200", unit: "ton", unitAr: "طن", quantity: 20, unitPrice: 2800 },
    { orderId: po1.id, nameEn: "Steel Pipe 4\"", nameAr: "أنبوب حديد 4\"", unit: "m", unitAr: "م", quantity: 500, unitPrice: 120 },
    { orderId: po1.id, nameEn: "Steel Plate 10mm", nameAr: "صفيحة فولاذية 10مم", unit: "ton", unitAr: "طن", quantity: 15, unitPrice: 3200 },
    { orderId: po1.id, nameEn: "Steel Rebar 8mm", nameAr: "حديد تسليح 8مم", unit: "ton", unitAr: "طن", quantity: 40, unitPrice: 750 },
    { orderId: po1.id, nameEn: "Binding Wire", nameAr: "أسلاك ربط", unit: "kg", unitAr: "كجم", quantity: 2000, unitPrice: 15 },
    { orderId: po1.id, nameEn: "Structural Bolts & Fasteners", nameAr: "براغي ومسامير هيكلية", unit: "pcs", unitAr: "قطعة", quantity: 10000, unitPrice: 3 },
  ]);

  // PO-100232: Saudi Ceramics — tiles & sanitaryware (total 96,500)
  await db.insert(orderItems).values([
    { orderId: po2.id, nameEn: "Porcelain Floor Tile 60×60", nameAr: "بلاط أرضية بورسلين 60×60", unit: "m²", unitAr: "م²", quantity: 500, unitPrice: 65 },
    { orderId: po2.id, nameEn: "Wall Tile 30×60", nameAr: "بلاط جدار 30×60", unit: "m²", unitAr: "م²", quantity: 300, unitPrice: 55 },
    { orderId: po2.id, nameEn: "Bathroom Suite (WC + Basin)", nameAr: "طقم حمام (مرحاض + حوض)", unit: "set", unitAr: "طقم", quantity: 8, unitPrice: 2200 },
    { orderId: po2.id, nameEn: "Bathtub Acrylic 170cm", nameAr: "بانيو أكريليك 170سم", unit: "pcs", unitAr: "قطعة", quantity: 4, unitPrice: 1800 },
    { orderId: po2.id, nameEn: "Shower Cabin 90×90", nameAr: "كابينة استحمام 90×90", unit: "pcs", unitAr: "قطعة", quantity: 4, unitPrice: 2500 },
    { orderId: po2.id, nameEn: "Kitchen Sink Double", nameAr: "حوض مطبخ مزدوج", unit: "pcs", unitAr: "قطعة", quantity: 6, unitPrice: 850 },
    { orderId: po2.id, nameEn: "Grout & Adhesive", nameAr: "مونة ولصاق بلاط", unit: "bag", unitAr: "كيس", quantity: 200, unitPrice: 35 },
    { orderId: po2.id, nameEn: "Waterproofing Membrane", nameAr: "غشاء عازل للماء", unit: "m²", unitAr: "م²", quantity: 250, unitPrice: 45 },
    { orderId: po2.id, nameEn: "Expansion Joint Strip", nameAr: "شريط فاصل التمدد", unit: "m", unitAr: "م", quantity: 400, unitPrice: 12 },
    { orderId: po2.id, nameEn: "Anti-slip Mosaic Tile", nameAr: "فسيفساء مضادة للانزلاق", unit: "m²", unitAr: "م²", quantity: 80, unitPrice: 95 },
    { orderId: po2.id, nameEn: "Decorative Border Tile", nameAr: "بلاط زخرفي حدودي", unit: "m", unitAr: "م", quantity: 300, unitPrice: 28 },
    { orderId: po2.id, nameEn: "Caulking & Sealant", nameAr: "مانع تسرب وكوكينج", unit: "tube", unitAr: "أنبوبة", quantity: 100, unitPrice: 22 },
  ]);

  // RFQ-100233: Marble Palace — marble request (price TBD)
  await db.insert(orderItems).values([
    { orderId: rfq3.id, nameEn: "Bianco Carrara Marble 2cm", nameAr: "رخام بيانكو كرارا 2سم", unit: "m²", unitAr: "م²", quantity: 200, unitPrice: 0 },
    { orderId: rfq3.id, nameEn: "Nero Marquina Marble 2cm", nameAr: "رخام نيرو ماركينا 2سم", unit: "m²", unitAr: "م²", quantity: 80, unitPrice: 0 },
    { orderId: rfq3.id, nameEn: "Marble Stair Tread 120cm", nameAr: "درجة سلم رخام 120سم", unit: "pcs", unitAr: "قطعة", quantity: 40, unitPrice: 0 },
    { orderId: rfq3.id, nameEn: "Marble Window Sill 30cm", nameAr: "عتبة نافذة رخام 30سم", unit: "pcs", unitAr: "قطعة", quantity: 60, unitPrice: 0 },
    { orderId: rfq3.id, nameEn: "Marble Polishing & Finishing", nameAr: "تلميع وتشطيب الرخام", unit: "m²", unitAr: "م²", quantity: 280, unitPrice: 0 },
  ]);

  // PO-100234: Jotun Saudi — paints & coatings (total 158,000)
  await db.insert(orderItems).values([
    { orderId: po4.id, nameEn: "Jotun Jotashield Extreme 20L", nameAr: "جوتن جوتاشيلد اكستريم 20 لتر", unit: "pail", unitAr: "دلو", quantity: 60, unitPrice: 520 },
    { orderId: po4.id, nameEn: "Jotun Fenomastic Pure Brilliant 20L", nameAr: "جوتن فينوماستيك برليانت 20 لتر", unit: "pail", unitAr: "دلو", quantity: 80, unitPrice: 480 },
    { orderId: po4.id, nameEn: "Jotun Jotafloor TopCoat 5L", nameAr: "جوتن جوتافلور طبقة نهائية 5 لتر", unit: "can", unitAr: "علبة", quantity: 40, unitPrice: 350 },
    { orderId: po4.id, nameEn: "Jotun Multicoat Primer 20L", nameAr: "جوتن مالتيكوت أساس 20 لتر", unit: "pail", unitAr: "دلو", quantity: 50, unitPrice: 320 },
    { orderId: po4.id, nameEn: "Jotun Waterflex Waterproofing 20L", nameAr: "جوتن ووترفليكس عازل 20 لتر", unit: "pail", unitAr: "دلو", quantity: 30, unitPrice: 580 },
    { orderId: po4.id, nameEn: "Anti-Corrosion Epoxy Primer 5L", nameAr: "أساس إيبوكسي مضاد للصدأ 5 لتر", unit: "can", unitAr: "علبة", quantity: 25, unitPrice: 420 },
    { orderId: po4.id, nameEn: "Textured Stone Finish Paint 20L", nameAr: "دهان حجري مُنسَّق 20 لتر", unit: "pail", unitAr: "دلو", quantity: 20, unitPrice: 610 },
    { orderId: po4.id, nameEn: "Solvent Thinner 4L", nameAr: "مذيب ومخفف 4 لتر", unit: "can", unitAr: "علبة", quantity: 100, unitPrice: 45 },
    { orderId: po4.id, nameEn: "Paint Roller 23cm (box 12)", nameAr: "رول دهان 23سم (كرتون 12)", unit: "box", unitAr: "كرتون", quantity: 20, unitPrice: 180 },
    { orderId: po4.id, nameEn: "Masking Tape 48mm×50m", nameAr: "شريط تغطية 48مم×50م", unit: "roll", unitAr: "بكرة", quantity: 200, unitPrice: 18 },
    { orderId: po4.id, nameEn: "Sandpaper Sheets (box 100)", nameAr: "ورق صنفرة (كرتون 100 ورقة)", unit: "box", unitAr: "كرتون", quantity: 30, unitPrice: 85 },
    { orderId: po4.id, nameEn: "Paint Tray & Grid Set", nameAr: "طاسة وشبكة دهان", unit: "set", unitAr: "طقم", quantity: 40, unitPrice: 35 },
    { orderId: po4.id, nameEn: "Brush Set Professional", nameAr: "طقم فرش احترافية", unit: "set", unitAr: "طقم", quantity: 30, unitPrice: 75 },
    { orderId: po4.id, nameEn: "Spray Machine Airless 500W", nameAr: "مكينة رش بدون هواء 500 واط", unit: "pcs", unitAr: "قطعة", quantity: 2, unitPrice: 3500 },
    { orderId: po4.id, nameEn: "Protective Sheet Plastic 4×5m", nameAr: "شيت حماية بلاستيك 4×5م", unit: "roll", unitAr: "بكرة", quantity: 50, unitPrice: 28 },
    { orderId: po4.id, nameEn: "Sugar Soap Cleaner 5L", nameAr: "منظف شوقر صوب 5 لتر", unit: "can", unitAr: "علبة", quantity: 30, unitPrice: 65 },
    { orderId: po4.id, nameEn: "Scraper & Putty Knife Set", nameAr: "طقم مكشطة وسكين معجون", unit: "set", unitAr: "طقم", quantity: 20, unitPrice: 55 },
    { orderId: po4.id, nameEn: "Floor Paint Non-Slip 20L", nameAr: "دهان أرضية مضاد للانزلاق 20 لتر", unit: "pail", unitAr: "دلو", quantity: 15, unitPrice: 490 },
    { orderId: po4.id, nameEn: "Cement Filler & Putty 20kg", nameAr: "فيلر إسمنتي ومعجون 20كجم", unit: "bag", unitAr: "كيس", quantity: 60, unitPrice: 55 },
    { orderId: po4.id, nameEn: "Silicone Sealant 300ml", nameAr: "سيليكون سيلانت 300مل", unit: "tube", unitAr: "أنبوبة", quantity: 120, unitPrice: 25 },
  ]);

  await db.insert(contracts).values([
    { titleEn: "Main Contractor Agreement - Marina Towers", titleAr: "عقد المقاول الرئيسي - أبراج مارينا", status: "active", value: 38000000, party: "Al Faisal Group", signedDate: "2025-02-15" },
    { titleEn: "MEP Subcontract - Corniche Villas", titleAr: "عقد المقاول الفرعي MEP - فلل الكورنيش", status: "pending", value: 4200000, party: "Reem Holdings", signedDate: null },
    { titleEn: "Supply Agreement - Steel", titleAr: "اتفاقية توريد - الحديد", status: "active", value: 6500000, party: "Hadeed SABIC", signedDate: "2025-04-01" },
  ]);

  await db.insert(invoices).values([
    { number: "INV-200145", status: "paid", amount: 1250000, clientName: "Al Faisal Group", dueDate: "2026-01-15" },
    { number: "INV-200146", status: "unpaid", amount: 680000, clientName: "Reem Holdings", dueDate: "2026-07-30" },
    { number: "INV-200147", status: "overdue", amount: 320000, clientName: "NEOM Co.", dueDate: "2026-05-10" },
    { number: "INV-200148", status: "unpaid", amount: 540000, clientName: "Ministry of Health", dueDate: "2026-08-20" },
  ]);

  await db.insert(activity).values([
    { type: "project", messageEn: "Marina Towers reached 62% completion", messageAr: "وصلت أبراج مارينا إلى 62% من الإنجاز", actor: "Eng. Sara" },
    { type: "order", messageEn: "Order PO-100231 was delivered", messageAr: "تم تسليم الطلب PO-100231", actor: "Hadeed SABIC" },
    { type: "service", messageEn: "New service request: Modern villa 400sqm", messageAr: "طلب خدمة جديد: فيلا مودرن 400 متر", actor: "Abdullah Al Saud" },
    { type: "invoice", messageEn: "Invoice INV-200145 was paid", messageAr: "تم سداد الفاتورة INV-200145", actor: "Al Faisal Group" },
    { type: "contract", messageEn: "Steel supply agreement signed", messageAr: "تم توقيع اتفاقية توريد الحديد", actor: "Procurement" },
  ]);

  const demoPasswordHash = await bcrypt.hash("demo1234", 10);
  await db.insert(users).values([
    { name: "Abdullah Al Saud", email: "client@buildos.sa", passwordHash: demoPasswordHash, role: "client" },
    { name: "Eng. Sara Al Otaibi", email: "engineer@buildos.sa", passwordHash: demoPasswordHash, role: "engineer" },
    { name: "Nasser Contracting", email: "contractor@buildos.sa", passwordHash: demoPasswordHash, role: "contractor" },
    { name: "Marble Palace", email: "supplier@buildos.sa", passwordHash: demoPasswordHash, role: "supplier" },
    { name: "Platform Admin", email: "admin@buildos.sa", passwordHash: demoPasswordHash, role: "admin" },
  ]);

  console.log("Seed complete.");
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
