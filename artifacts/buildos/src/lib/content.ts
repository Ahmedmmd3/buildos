import type { CSSProperties } from "react";

const asset = (name: string) => `${import.meta.env.BASE_URL}showcase/${name}.png`;

const villa = asset("villa");
const apartment = asset("apartment");
const office = asset("office");
const shop = asset("shop");
const facade = asset("facade");
const design = asset("design");
const mep = asset("mep");

const villaBefore = asset("villa-before");
const apartmentBefore = asset("apartment-before");
const officeBefore = asset("office-before");
const shopBefore = asset("shop-before");

export const ROOM_BLANK = asset("room-blank");

export type Bi = { en: string; ar: string };

export interface ServiceContent {
  key: string;
  icon: string;
  name: Bi;
  desc: Bi;
  longDesc: Bi;
  priceFrom: number;
  duration: Bi;
  gallery: string[];
}

export const SERVICES: ServiceContent[] = [
  {
    key: "architectural",
    icon: "ruler",
    name: { en: "Architectural Design", ar: "تصميم معماري" },
    desc: {
      en: "Concept-to-permit architectural plans tailored to your plot and vision.",
      ar: "تصاميم معمارية متكاملة من الفكرة حتى الترخيص تناسب أرضك ورؤيتك.",
    },
    longDesc: {
      en: "Full architectural design package: site analysis, space planning, 2D drawings, and 3D concept renders ready for municipal permits.",
      ar: "باقة تصميم معماري متكاملة تشمل تحليل الموقع وتوزيع المساحات والمخططات ثنائية الأبعاد والتصورات ثلاثية الأبعاد جاهزة لتراخيص البلدية.",
    },
    priceFrom: 15000,
    duration: { en: "3–6 weeks", ar: "3–6 أسابيع" },
    gallery: [design, villa, facade],
  },
  {
    key: "facade",
    icon: "building-2",
    name: { en: "Facade Design", ar: "تصميم واجهات" },
    desc: {
      en: "Striking, durable facades blending stone, glass, and modern cladding.",
      ar: "واجهات مميزة وعملية تمزج الحجر والزجاج والكسوة العصرية.",
    },
    longDesc: {
      en: "Facade engineering and aesthetics: material selection, lighting integration, and weather-resistant detailing for a lasting first impression.",
      ar: "هندسة وجماليات الواجهات: اختيار المواد ودمج الإضاءة وتفاصيل مقاومة للعوامل الجوية لانطباع أول يدوم.",
    },
    priceFrom: 9000,
    duration: { en: "2–4 weeks", ar: "2–4 أسابيع" },
    gallery: [facade, villa, office],
  },
  {
    key: "interior",
    icon: "sofa",
    name: { en: "Interior Design", ar: "تصميم داخلي" },
    desc: {
      en: "Functional, elegant interiors with curated finishes and lighting.",
      ar: "تصاميم داخلية عملية وأنيقة بتشطيبات وإضاءة مختارة بعناية.",
    },
    longDesc: {
      en: "Turnkey interior design: mood boards, furniture layouts, finish schedules, and full 3D visualization of every room.",
      ar: "تصميم داخلي متكامل: لوحات مزاجية وتوزيع الأثاث وجداول التشطيبات وتصور ثلاثي الأبعاد لكل غرفة.",
    },
    priceFrom: 12000,
    duration: { en: "3–5 weeks", ar: "3–5 أسابيع" },
    gallery: [apartment, shop, office],
  },
  {
    key: "mep",
    icon: "plug",
    name: { en: "Electrical & MEP Design", ar: "تصميم كهرباء وMEP" },
    desc: {
      en: "Safe, efficient electrical, mechanical, and plumbing systems.",
      ar: "أنظمة كهربائية وميكانيكية وسباكة آمنة وعالية الكفاءة.",
    },
    longDesc: {
      en: "Complete MEP engineering: load calculations, distribution layouts, HVAC sizing, and code-compliant documentation.",
      ar: "هندسة MEP متكاملة: حسابات الأحمال ومخططات التوزيع وتحديد أحجام التكييف وتوثيق متوافق مع الأكواد.",
    },
    priceFrom: 8000,
    duration: { en: "2–4 weeks", ar: "2–4 أسابيع" },
    gallery: [mep, design, office],
  },
  {
    key: "structural",
    icon: "panels-top-left",
    name: { en: "Structural Design", ar: "تصميم إنشائي" },
    desc: {
      en: "Certified structural analysis and reinforced concrete detailing.",
      ar: "تحليل إنشائي معتمد وتفاصيل الخرسانة المسلحة.",
    },
    longDesc: {
      en: "Structural engineering: foundation design, load-bearing analysis, seismic considerations, and stamped construction drawings.",
      ar: "الهندسة الإنشائية: تصميم الأساسات وتحليل الأحمال واعتبارات الزلازل ومخططات تنفيذية معتمدة.",
    },
    priceFrom: 10000,
    duration: { en: "2–5 weeks", ar: "2–5 أسابيع" },
    gallery: [design, facade, villa],
  },
  {
    key: "supervision",
    icon: "hard-hat",
    name: { en: "Engineering Supervision", ar: "إشراف هندسي" },
    desc: {
      en: "On-site supervision ensuring quality, safety, and schedule.",
      ar: "إشراف ميداني يضمن الجودة والسلامة والالتزام بالجدول.",
    },
    longDesc: {
      en: "Site supervision: periodic inspections, contractor coordination, quality assurance reports, and milestone sign-offs.",
      ar: "الإشراف على الموقع: زيارات تفتيش دورية وتنسيق مع المقاولين وتقارير ضمان الجودة واعتماد المراحل.",
    },
    priceFrom: 6000,
    duration: { en: "Per project", ar: "حسب المشروع" },
    gallery: [villa, mep, office],
  },
];

export interface ShowcaseProject {
  key: string;
  title: Bi;
  type: Bi;
  location: Bi;
  beforeImage: string;
  afterImage: string;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    key: "villa",
    title: { en: "Modern Family Villa", ar: "فيلا عائلية عصرية" },
    type: { en: "Villa", ar: "فيلا" },
    location: { en: "Riyadh", ar: "الرياض" },
    beforeImage: villaBefore,
    afterImage: villa,
  },
  {
    key: "apartment",
    title: { en: "Luxury Apartment", ar: "شقة فاخرة" },
    type: { en: "Apartment", ar: "شقة" },
    location: { en: "Jeddah", ar: "جدة" },
    beforeImage: apartmentBefore,
    afterImage: apartment,
  },
  {
    key: "office",
    title: { en: "Corporate Office", ar: "مكتب شركات" },
    type: { en: "Office", ar: "مكتب" },
    location: { en: "Dammam", ar: "الدمام" },
    beforeImage: officeBefore,
    afterImage: office,
  },
  {
    key: "shop",
    title: { en: "Retail Storefront", ar: "محل تجاري" },
    type: { en: "Shop", ar: "محل" },
    location: { en: "Riyadh", ar: "الرياض" },
    beforeImage: shopBefore,
    afterImage: shop,
  },
];

export interface VisualizerOption {
  key: string;
  group: "marble" | "paint" | "lighting";
  label: Bi;
  css: CSSProperties;
}

export const VISUALIZER_OPTIONS: VisualizerOption[] = [
  {
    key: "marble-white",
    group: "marble",
    label: { en: "Carrara Marble", ar: "رخام كرارة" },
    css: {
      backgroundImage:
        "linear-gradient(135deg, rgba(245,245,245,0.55), rgba(210,214,220,0.55))",
      mixBlendMode: "overlay",
    },
  },
  {
    key: "marble-beige",
    group: "marble",
    label: { en: "Beige Marble", ar: "رخام بيج" },
    css: {
      backgroundImage:
        "linear-gradient(135deg, rgba(214,196,166,0.5), rgba(176,150,112,0.5))",
      mixBlendMode: "overlay",
    },
  },
  {
    key: "paint-sage",
    group: "paint",
    label: { en: "Sage Green", ar: "أخضر مريمي" },
    css: { backgroundColor: "rgba(122,140,116,0.4)", mixBlendMode: "multiply" },
  },
  {
    key: "paint-terracotta",
    group: "paint",
    label: { en: "Terracotta", ar: "تيراكوتا" },
    css: { backgroundColor: "rgba(192,108,80,0.4)", mixBlendMode: "multiply" },
  },
  {
    key: "paint-navy",
    group: "paint",
    label: { en: "Deep Navy", ar: "كحلي غامق" },
    css: { backgroundColor: "rgba(40,54,85,0.45)", mixBlendMode: "multiply" },
  },
  {
    key: "light-warm",
    group: "lighting",
    label: { en: "Warm Glow", ar: "إضاءة دافئة" },
    css: {
      backgroundImage:
        "radial-gradient(circle at 50% 30%, rgba(255,196,120,0.45), rgba(255,196,120,0) 60%)",
      mixBlendMode: "screen",
    },
  },
  {
    key: "light-cool",
    group: "lighting",
    label: { en: "Cool Daylight", ar: "إضاءة نهارية" },
    css: {
      backgroundImage:
        "radial-gradient(circle at 50% 30%, rgba(180,210,255,0.4), rgba(180,210,255,0) 60%)",
      mixBlendMode: "screen",
    },
  },
];

export const FINISH_TIERS = [
  { key: "economy", label: { en: "Economy", ar: "اقتصادي" }, costPerM2: 1300 },
  { key: "standard", label: { en: "Standard", ar: "قياسي" }, costPerM2: 1900 },
  { key: "premium", label: { en: "Premium", ar: "فاخر" }, costPerM2: 2800 },
  { key: "luxury", label: { en: "Luxury", ar: "ألترا فاخر" }, costPerM2: 4200 },
] as const;

export interface CalcInput {
  area: number;
  floors: number;
  costPerM2: number;
}

export interface CalcResult {
  totalArea: number;
  cost: number;
  cement: number;
  steel: number;
  blocks: number;
  months: number;
}

export function calculateBuild({ area, floors, costPerM2 }: CalcInput): CalcResult {
  const totalArea = area * floors;
  return {
    totalArea,
    cost: Math.round(totalArea * costPerM2),
    cement: Math.round(totalArea * 7),
    steel: Math.round(totalArea * 60),
    blocks: Math.round(totalArea * 12),
    months: Math.max(4, Math.round((totalArea / 120) + floors * 1.5)),
  };
}
