import React from "react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { PublicHeader } from "@/components/landing/PublicHeader";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { motion } from "framer-motion";

const ease = [0.16, 1, 0.3, 1] as const;

const sections = {
  ar: [
    {
      title: "مقدمة",
      body: `تلتزم شركة بيلد أو إس بحماية خصوصية مستخدميها. توضح هذه السياسة كيفية جمع معلوماتك الشخصية واستخدامها وحمايتها عند استخدامك لمنصتنا.`,
    },
    {
      title: "المعلومات التي نجمعها",
      body: `نجمع المعلومات التي تقدمها مباشرة عند إنشاء حساب أو طلب خدمة أو إتمام عملية شراء، وتشمل: الاسم، البريد الإلكتروني، رقم الجوال، وبيانات الشركة. كما نجمع بيانات الاستخدام تلقائياً مثل صفحات الزيارة، ومدة الجلسة، والجهاز المستخدم.`,
    },
    {
      title: "كيف نستخدم معلوماتك",
      body: `نستخدم المعلومات لتشغيل الخدمات وتحسينها، ومعالجة الطلبات والمدفوعات، وإرسال الإشعارات المتعلقة بطلباتك، وتقديم الدعم الفني، وتحسين تجربة المستخدم.`,
    },
    {
      title: "مشاركة المعلومات",
      body: `لا نبيع بياناتك الشخصية لأطراف ثالثة. قد نشارك معلوماتك مع الموردين والمقاولين المرتبطين بطلباتك بالقدر الضروري لإتمام الخدمة، ومع مزودي الخدمات التقنية الذين يساعدوننا في تشغيل المنصة وفق سياسات خصوصية مماثلة.`,
    },
    {
      title: "حماية البيانات",
      body: `تعتمد المنصة على بنية تحتية أمنية متعددة الطبقات تشمل: تشفير الاتصالات عبر بروتوكول TLS، وإدارة الجلسات بمعرّفات مشفرة، وعزل الصلاحيات وفق مبدأ أدنى امتياز، إضافةً إلى مراجعات أمنية دورية. تُعدّ أمانة بيانات المستخدمين من أولى أولوياتنا، ونلتزم بالإفصاح الفوري في حال وقوع أي خرق أمني يمسّها.`,
    },
    {
      title: "ملفات تعريف الارتباط",
      body: `تستخدم المنصة ملفات ارتباط ضرورية للعمليات التشغيلية فحسب، تشمل: إدارة جلسات تسجيل الدخول، وحفظ اللغة المفضّلة. لا نستخدم ملفات ارتباط تتبعية أو إعلانية. يحق لك إدارة هذه الملفات عبر إعدادات المتصفح، مع التنبّه إلى أن تعطيلها قد يحول دون الوصول إلى بعض وظائف المنصة.`,
    },
    {
      title: "حقوقك كمستخدم",
      body: `وفقاً للأنظمة والتشريعات المعمول بها، يحق لك: الاطلاع على بياناتك الشخصية المحفوظة، وتصحيح أي معلومات غير دقيقة أو ناقصة، وطلب حذف حسابك وإزالة بياناتك، واستلام نسخة منظّمة وقابلة للقراءة من بياناتك. لممارسة أيٍّ من هذه الحقوق، يُرجى التواصل مع فريق الخصوصية لدينا عبر: privacy@buildos.sa وسيتم الرد خلال خمسة أيام عمل.`,
    },
    {
      title: "التغييرات على هذه السياسة",
      body: `قد نحدث هذه السياسة دورياً. سنعلمك بأي تغييرات جوهرية عبر البريد الإلكتروني أو إشعار داخل المنصة. آخر تحديث: يونيو ٢٠٢٦.`,
    },
  ],
  en: [
    {
      title: "Introduction",
      body: `BuildOS is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your personal information when you use our platform.`,
    },
    {
      title: "Information We Collect",
      body: `We collect information you provide directly when creating an account, requesting a service, or completing a purchase — including name, email, phone, and company details. We also collect usage data automatically such as pages visited, session duration, and device type.`,
    },
    {
      title: "How We Use Your Information",
      body: `We use your information to operate and improve our services, process orders and payments, send notifications related to your requests, provide technical support, and enhance your user experience.`,
    },
    {
      title: "Sharing Your Information",
      body: `We do not sell your personal data. We may share information with suppliers and contractors linked to your orders to the extent necessary to fulfil the service, and with technical service providers who help us operate the platform under similar privacy standards.`,
    },
    {
      title: "Data Security",
      body: `We apply industry security standards including HTTPS encryption, secure sessions, and periodic security audits. No system is 100% foolproof, so we encourage you to keep your password confidential.`,
    },
    {
      title: "Cookies",
      body: `We use cookies essential for session management and language preference storage. You can control them via browser settings, though disabling them may affect some functionality.`,
    },
    {
      title: "Your Rights",
      body: `You have the right to access your personal data, correct inaccuracies, request account deletion, and receive a copy of your data. To exercise these rights, contact us at: privacy@buildos.sa`,
    },
    {
      title: "Changes to This Policy",
      body: `We may update this policy periodically. We will notify you of material changes via email or an in-platform notice. Last updated: June 2026.`,
    },
  ],
};

export default function Privacy() {
  const { t, lang } = useI18n();
  const content = sections[lang] ?? sections.ar;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="container mx-auto px-6 py-16 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease }}
          >
            <Link href="/">
              <button className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 inline-flex items-center gap-1.5">
                ← {lang === "ar" ? "العودة إلى الرئيسية" : "Back to home"}
              </button>
            </Link>

            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3 tracking-tight">
              {lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
            </h1>
            <p className="text-muted-foreground mb-12">
              {lang === "ar"
                ? "نلتزم بحماية خصوصيتك وبياناتك الشخصية."
                : "We are committed to protecting your privacy and personal data."}
            </p>

            <div className="space-y-10">
              {content.map((sec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease, delay: i * 0.04 }}
                  className="space-y-3"
                >
                  <h2 className="text-lg font-semibold text-foreground">
                    {i + 1}. {sec.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed text-sm">
                    {sec.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
