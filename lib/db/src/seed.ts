import bcrypt from "bcryptjs";
import { db, pool } from "./index";
import {
  projects,
  tasks,
  serviceTypes,
  serviceRequests,
  materials,
  orders,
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

  await db.insert(orders).values([
    { reference: "PO-100231", type: "order", status: "delivered", total: 412000, supplierName: "Hadeed SABIC", itemsCount: 8 },
    { reference: "PO-100232", type: "order", status: "shipped", total: 96500, supplierName: "Saudi Ceramics", itemsCount: 12 },
    { reference: "RFQ-100233", type: "rfq", status: "pending", total: 0, supplierName: "Marble Palace", itemsCount: 5 },
    { reference: "PO-100234", type: "order", status: "processing", total: 158000, supplierName: "Jotun Saudi", itemsCount: 20 },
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
