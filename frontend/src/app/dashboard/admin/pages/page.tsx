"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isAdminUser } from "@/lib/supabase-auth";
import {
  getStaticPage,
  saveStaticPage,
  getFaqPage,
  saveFaqPage,
} from "@/lib/supabase-db";
import type {
  StaticPageBlock,
  FaqItem,
} from "@/lib/firestore-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { MessageBlock } from "@/components/MessageBlock";

// ————————————————————————
// Block editor sub-component
// ————————————————————————
function BlockEditor({
  blocks,
  onChange,
  locale,
}: {
  blocks: StaticPageBlock[];
  onChange: (blocks: StaticPageBlock[]) => void;
  locale: "ar" | "en";
}) {
  function update(index: number, value: Partial<StaticPageBlock>) {
    const next = [...blocks];
    next[index] = { ...next[index], ...value } as StaticPageBlock;
    onChange(next);
  }
  function remove(index: number) {
    onChange(blocks.filter((_, i) => i !== index));
  }
  function move(index: number, dir: -1 | 1) {
    const next = [...blocks];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }
  function addBlock(type: StaticPageBlock["type"]) {
    let block: StaticPageBlock;
    if (type === "text") block = { type: "text", content: "", contentAr: "", contentEn: "" };
    else if (type === "heading") block = { type: "heading", content: "", contentAr: "", contentEn: "" };
    else if (type === "image") block = { type: "image", url: "", caption: "" };
    else block = { type: "link", label: "", url: "", labelAr: "", labelEn: "" };
    onChange([...blocks, block]);
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20";
  const btnCls =
    "px-2 py-1 text-xs rounded border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5";

  return (
    <div className="space-y-3">
      {blocks.map((block, i) => (
        <div
          key={i}
          className="border border-black/10 dark:border-white/10 rounded-xl p-4 space-y-2 bg-black/2 dark:bg-white/2"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
              {block.type}
            </span>
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} className={btnCls} title="Up">↑</button>
              <button type="button" onClick={() => move(i, 1)} className={btnCls} title="Down">↓</button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="px-2 py-1 text-xs rounded border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                ✕
              </button>
            </div>
          </div>

          {(block.type === "text" || block.type === "heading") && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <p className="text-xs text-gray-400 mb-1">🇸🇦 عربي</p>
                  {block.type === "text" ? (
                    <textarea
                      rows={4}
                      value={(block as { contentAr?: string }).contentAr ?? block.content ?? ""}
                      onChange={(e) => update(i, { contentAr: e.target.value } as Partial<StaticPageBlock>)}
                      className={inputCls}
                      placeholder="أدخل النص بالعربية..."
                      dir="rtl"
                    />
                  ) : (
                    <input
                      type="text"
                      value={(block as { contentAr?: string }).contentAr ?? block.content ?? ""}
                      onChange={(e) => update(i, { contentAr: e.target.value } as Partial<StaticPageBlock>)}
                      className={inputCls}
                      placeholder="أدخل العنوان بالعربية..."
                      dir="rtl"
                    />
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">🇬🇧 English</p>
                  {block.type === "text" ? (
                    <textarea
                      rows={4}
                      value={(block as { contentEn?: string }).contentEn ?? ""}
                      onChange={(e) => update(i, { contentEn: e.target.value } as Partial<StaticPageBlock>)}
                      className={inputCls}
                      placeholder="Enter text in English..."
                      dir="ltr"
                    />
                  ) : (
                    <input
                      type="text"
                      value={(block as { contentEn?: string }).contentEn ?? ""}
                      onChange={(e) => update(i, { contentEn: e.target.value } as Partial<StaticPageBlock>)}
                      className={inputCls}
                      placeholder="Enter heading in English..."
                      dir="ltr"
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {block.type === "image" && (
            <>
              <input
                type="url"
                value={block.url}
                onChange={(e) => update(i, { url: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "رابط الصورة..." : "Image URL..."}
              />
              <input
                type="text"
                value={block.caption || ""}
                onChange={(e) => update(i, { caption: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "وصف الصورة (اختياري)..." : "Caption (optional)..."}
              />
              {block.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={block.url}
                  alt="preview"
                  className="max-h-32 rounded-lg object-contain border border-black/10 dark:border-white/10"
                />
              )}
            </>
          )}

          {block.type === "link" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <p className="text-xs text-gray-400 mb-1">🇸🇦 نص الرابط (عربي)</p>
                  <input
                    type="text"
                    value={(block as { labelAr?: string }).labelAr ?? block.label ?? ""}
                    onChange={(e) => update(i, { labelAr: e.target.value } as Partial<StaticPageBlock>)}
                    className={inputCls}
                    placeholder="نص الرابط..."
                    dir="rtl"
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">🇬🇧 Link Label (English)</p>
                  <input
                    type="text"
                    value={(block as { labelEn?: string }).labelEn ?? ""}
                    onChange={(e) => update(i, { labelEn: e.target.value } as Partial<StaticPageBlock>)}
                    className={inputCls}
                    placeholder="Link label..."
                    dir="ltr"
                  />
                </div>
              </div>
              <input
                type="url"
                value={block.url}
                onChange={(e) => update(i, { url: e.target.value })}
                className={inputCls}
                placeholder="https://..."
              />
            </>
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-2 pt-1">
        {(["heading", "text", "image", "link"] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => addBlock(type)}
            className="px-3 py-1.5 text-sm rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-1"
          >
            <span>+</span>
            <span>{type === "heading" ? (locale === "ar" ? "عنوان" : "Heading") : type === "text" ? (locale === "ar" ? "نص" : "Text") : type === "image" ? (locale === "ar" ? "صورة" : "Image") : (locale === "ar" ? "رابط" : "Link")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ————————————————————————
// Default seed content for static pages
// ————————————————————————
const DEFAULT_CONTENT: Record<"about" | "privacy" | "contact", {
  titleAr: string; titleEn: string; blocks: StaticPageBlock[];
}> = {
  about: {
    titleAr: "من نحن",
    titleEn: "About Us",
    blocks: [
      {
        type: "heading",
        content: "مرحباً بك في Archfolio",
        contentAr: "مرحباً بك في Archfolio",
        contentEn: "Welcome to Archfolio",
      },
      {
        type: "text",
        content: "Archfolio منصة احترافية مصممة للمعماريين والمصممين والمبدعين، تتيح لهم عرض أعمالهم وبناء معارض بصرية متكاملة والتواصل مع العملاء حول العالم.\n\nنؤمن بأن التصميم الرائع يستحق منصة عرض استثنائية. مهمتنا هي تزويد المعماريين والمصممين بالأدوات التي يحتاجونها لتقديم مشاريعهم بأسلوب احترافي يليق بإبداعاتهم، دون الحاجة إلى الخوض في تعقيدات بناء موقع إلكتروني من الصفر.",
        contentAr: "Archfolio منصة احترافية مصممة للمعماريين والمصممين والمبدعين، تتيح لهم عرض أعمالهم وبناء معارض بصرية متكاملة والتواصل مع العملاء حول العالم.\n\nنؤمن بأن التصميم الرائع يستحق منصة عرض استثنائية. مهمتنا هي تزويد المعماريين والمصممين بالأدوات التي يحتاجونها لتقديم مشاريعهم بأسلوب احترافي يليق بإبداعاتهم، دون الحاجة إلى الخوض في تعقيدات بناء موقع إلكتروني من الصفر.",
        contentEn: "Archfolio is a professional platform built for architects, designers, and creative professionals to showcase their work, build stunning portfolio galleries, and connect with clients worldwide.\n\nWe believe that exceptional design deserves an exceptional stage. Our mission is to equip architects and designers with the tools they need to present their projects beautifully and professionally — without the complexity of building a website from scratch.",
      },
      {
        type: "heading",
        content: "مهمتنا",
        contentAr: "مهمتنا",
        contentEn: "Our Mission",
      },
      {
        type: "text",
        content: "نسعى إلى ردم الهوة بين المصممين الموهوبين والعملاء الذين يبحثون عنهم. من خلال توفير تجربة سلسة لبناء البورتفوليو، نمكّن المبدعين من التركيز على ما يجيدونه: تصميم مساحات وتجارب استثنائية تترك أثراً حقيقياً.",
        contentAr: "نسعى إلى ردم الهوة بين المصممين الموهوبين والعملاء الذين يبحثون عنهم. من خلال توفير تجربة سلسة لبناء البورتفوليو، نمكّن المبدعين من التركيز على ما يجيدونه: تصميم مساحات وتجارب استثنائية تترك أثراً حقيقياً.",
        contentEn: "We exist to bridge the gap between talented design professionals and the clients who are looking for them. By providing a seamless portfolio-building experience, we empower creatives to focus on what they do best — designing remarkable spaces and crafting experiences that leave a lasting impact.",
      },
      {
        type: "heading",
        content: "ما نقدمه",
        contentAr: "ما نقدمه",
        contentEn: "What We Offer",
      },
      {
        type: "text",
        content: "• صفحات بورتفوليو احترافية برابط URL مخصص خاص بك\n• معارض مشاريع تدعم الصور والفيديوهات والمستندات\n• نظام مراسلة فوري مع العملاء المحتملين\n• دعم كامل للغتين العربية والإنجليزية\n• مجتمع متنامٍ من المصممين والمعماريين المحترفين",
        contentAr: "• صفحات بورتفوليو احترافية برابط URL مخصص خاص بك\n• معارض مشاريع تدعم الصور والفيديوهات والمستندات\n• نظام مراسلة فوري مع العملاء المحتملين\n• دعم كامل للغتين العربية والإنجليزية\n• مجتمع متنامٍ من المصممين والمعماريين المحترفين",
        contentEn: "• Professional portfolio pages with your own custom URL\n• Project galleries with full support for images, videos, and documents\n• Real-time messaging with potential clients\n• Full bilingual support in Arabic and English\n• A growing community of architects and creative professionals",
      },
      {
        type: "heading",
        content: "قصتنا",
        contentAr: "قصتنا",
        contentEn: "Our Story",
      },
      {
        type: "text",
        content: "أسّس Archfolio مصممون يفهمون احتياجات المصممين. لاحظنا أن المعماريين والمبدعين الموهوبين يعانون في تقديم أعمالهم على الإنترنت بمستوى يعكس جودة تصاميمهم الحقيقية. بنينا Archfolio لتغيير هذا الواقع — لجعل إنشاء بورتفوليو احترافي أمراً سهلاً وبسيطاً وممتعاً.",
        contentAr: "أسّس Archfolio مصممون يفهمون احتياجات المصممين. لاحظنا أن المعماريين والمبدعين الموهوبين يعانون في تقديم أعمالهم على الإنترنت بمستوى يعكس جودة تصاميمهم الحقيقية. بنينا Archfolio لتغيير هذا الواقع — لجعل إنشاء بورتفوليو احترافي أمراً سهلاً وبسيطاً وممتعاً.",
        contentEn: "Archfolio was founded by designers, for designers. We recognized that talented architects and creatives were struggling to present their work online in a way that truly matched the caliber of their designs. We built Archfolio to change that — making it effortless, intuitive, and even enjoyable to create a portfolio that genuinely represents who you are and what you create.",
      },
    ],
  },

  privacy: {
    titleAr: "سياسة الخصوصية",
    titleEn: "Privacy Policy",
    blocks: [
      {
        type: "text",
        content: "آخر تحديث: يناير 2025",
        contentAr: "آخر تحديث: يناير 2025",
        contentEn: "Last updated: January 2025",
      },
      {
        type: "heading",
        content: "المقدمة",
        contentAr: "المقدمة",
        contentEn: "Introduction",
      },
      {
        type: "text",
        content: "في Archfolio، نأخذ خصوصيتك على محمل الجد. توضح سياسة الخصوصية هذه كيفية جمعنا للمعلومات واستخدامها والكشف عنها وحمايتها عند استخدامك لمنصتنا. يُرجى قراءة هذه السياسة بعناية. إذا كنت لا توافق على شروطها، فيُرجى التوقف عن استخدام الموقع.",
        contentAr: "في Archfolio، نأخذ خصوصيتك على محمل الجد. توضح سياسة الخصوصية هذه كيفية جمعنا للمعلومات واستخدامها والكشف عنها وحمايتها عند استخدامك لمنصتنا. يُرجى قراءة هذه السياسة بعناية. إذا كنت لا توافق على شروطها، فيُرجى التوقف عن استخدام الموقع.",
        contentEn: "At Archfolio, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform. Please read this policy carefully. If you do not agree with its terms, please discontinue your use of the site.",
      },
      {
        type: "heading",
        content: "المعلومات التي نجمعها",
        contentAr: "المعلومات التي نجمعها",
        contentEn: "Information We Collect",
      },
      {
        type: "text",
        content: "قد نجمع معلومات عنك بعدة طرق، تشمل:\n\n• البيانات الشخصية: معلومات تعريفية شخصية كاسمك وعنوان بريدك الإلكتروني وبيانات ملفك الشخصي التي تقدمها طوعاً عند التسجيل أو المشاركة في أنشطة المنصة.\n\n• محتوى البورتفوليو: المشاريع والصور والأوصاف وأي محتوى آخر ترفعه إلى بورتفوليو.\n\n• بيانات الاستخدام: معلومات تجمعها خوادمنا تلقائياً عند وصولك للمنصة، مثل عنوان IP ونوع المتصفح ونظام التشغيل وأوقات الوصول والصفحات التي اطلعت عليها.",
        contentAr: "قد نجمع معلومات عنك بعدة طرق، تشمل:\n\n• البيانات الشخصية: معلومات تعريفية شخصية كاسمك وعنوان بريدك الإلكتروني وبيانات ملفك الشخصي التي تقدمها طوعاً عند التسجيل أو المشاركة في أنشطة المنصة.\n\n• محتوى البورتفوليو: المشاريع والصور والأوصاف وأي محتوى آخر ترفعه إلى بورتفوليو.\n\n• بيانات الاستخدام: معلومات تجمعها خوادمنا تلقائياً عند وصولك للمنصة، مثل عنوان IP ونوع المتصفح ونظام التشغيل وأوقات الوصول والصفحات التي اطلعت عليها.",
        contentEn: "We may collect information about you in several ways. The information we collect includes:\n\n• Personal Data: Personally identifiable information — such as your name, email address, and profile details — that you voluntarily provide when registering or participating in activities on our platform.\n\n• Portfolio Content: Projects, images, descriptions, and any other content you upload to your portfolio.\n\n• Usage Data: Information automatically collected by our servers when you access the platform, such as your IP address, browser type, operating system, access times, and the pages you viewed.",
      },
      {
        type: "heading",
        content: "كيف نستخدم معلوماتك",
        contentAr: "كيف نستخدم معلوماتك",
        contentEn: "How We Use Your Information",
      },
      {
        type: "text",
        content: "نستخدم المعلومات التي نجمعها من أجل:\n\n• إنشاء حسابك وإدارته\n• عرض بورتفوليو للزوار\n• تيسير التواصل بينك وبين العملاء المحتملين\n• إرسال تحديثات المنصة والإشعارات ذات الصلة\n• تحسين المنصة وتطويرها باستمرار\n• الرد على استفساراتك وطلبات الدعم الفني",
        contentAr: "نستخدم المعلومات التي نجمعها من أجل:\n\n• إنشاء حسابك وإدارته\n• عرض بورتفوليو للزوار\n• تيسير التواصل بينك وبين العملاء المحتملين\n• إرسال تحديثات المنصة والإشعارات ذات الصلة\n• تحسين المنصة وتطويرها باستمرار\n• الرد على استفساراتك وطلبات الدعم الفني",
        contentEn: "We use the information we collect to:\n\n• Create and manage your account\n• Display your portfolio to visitors\n• Facilitate communication between you and potential clients\n• Send you platform updates and relevant notifications\n• Continuously improve and enhance our platform\n• Respond to your inquiries and technical support requests",
      },
      {
        type: "heading",
        content: "أمان البيانات",
        contentAr: "أمان البيانات",
        contentEn: "Data Security",
      },
      {
        type: "text",
        content: "نطبّق تدابير أمنية إدارية وتقنية ومادية لحماية بياناتك الشخصية. وعلى الرغم من أننا اتخذنا خطوات معقولة لتأمين المعلومات التي تقدمها، فلا توجد وسيلة حماية مثالية مئة بالمئة، ولا يمكننا ضمان الأمان المطلق التام.",
        contentAr: "نطبّق تدابير أمنية إدارية وتقنية ومادية لحماية بياناتك الشخصية. وعلى الرغم من أننا اتخذنا خطوات معقولة لتأمين المعلومات التي تقدمها، فلا توجد وسيلة حماية مثالية مئة بالمئة، ولا يمكننا ضمان الأمان المطلق التام.",
        contentEn: "We implement administrative, technical, and physical security measures to protect your personal information. While we have taken reasonable steps to secure the information you provide, no security system is impenetrable, and we cannot guarantee absolute protection of your data.",
      },
      {
        type: "heading",
        content: "خدمات الطرف الثالث",
        contentAr: "خدمات الطرف الثالث",
        contentEn: "Third-Party Services",
      },
      {
        type: "text",
        content: "قد تحتوي منصتنا على روابط لمواقع وخدمات تابعة لجهات خارجية. نحن غير مسؤولين عن ممارسات الخصوصية لدى هذه الجهات، وننصحك بمراجعة سياسات الخصوصية الخاصة بأي موقع خارجي تزوره.",
        contentAr: "قد تحتوي منصتنا على روابط لمواقع وخدمات تابعة لجهات خارجية. نحن غير مسؤولين عن ممارسات الخصوصية لدى هذه الجهات، وننصحك بمراجعة سياسات الخصوصية الخاصة بأي موقع خارجي تزوره.",
        contentEn: "Our platform may contain links to third-party websites and services. We are not responsible for the privacy practices of those third parties. We strongly encourage you to review the privacy policy of any external site you visit.",
      },
      {
        type: "heading",
        content: "حقوقك",
        contentAr: "حقوقك",
        contentEn: "Your Rights",
      },
      {
        type: "text",
        content: "يحق لك:\n\n• الاطلاع على البيانات الشخصية التي نحتفظ بها عنك\n• طلب تصحيح أي معلومات غير دقيقة\n• طلب حذف حسابك وجميع البيانات المرتبطة به\n• إلغاء الاشتراك في الرسائل التسويقية\n\nللتواصل معنا بشأن أي من هذه الحقوق، يُرجى التواصل عبر صفحة 'اتصل بنا'.",
        contentAr: "يحق لك:\n\n• الاطلاع على البيانات الشخصية التي نحتفظ بها عنك\n• طلب تصحيح أي معلومات غير دقيقة\n• طلب حذف حسابك وجميع البيانات المرتبطة به\n• إلغاء الاشتراك في الرسائل التسويقية\n\nللتواصل معنا بشأن أي من هذه الحقوق، يُرجى التواصل عبر صفحة 'اتصل بنا'.",
        contentEn: "You have the right to:\n\n• Access the personal information we hold about you\n• Request correction of any inaccurate data\n• Request deletion of your account and all associated data\n• Opt out of marketing communications\n\nTo exercise any of these rights, please reach out to us through the Contact Us page.",
      },
      {
        type: "heading",
        content: "تواصل معنا",
        contentAr: "تواصل معنا",
        contentEn: "Contact Us",
      },
      {
        type: "text",
        content: "إذا كانت لديك أي أسئلة أو استفسارات بشأن سياسة الخصوصية هذه، فلا تتردد في التواصل معنا عبر صفحة 'اتصل بنا'. نلتزم بمعالجة أي مخاوف تتعلق بالخصوصية بشفافية وسرعة.",
        contentAr: "إذا كانت لديك أي أسئلة أو استفسارات بشأن سياسة الخصوصية هذه، فلا تتردد في التواصل معنا عبر صفحة 'اتصل بنا'. نلتزم بمعالجة أي مخاوف تتعلق بالخصوصية بشفافية وسرعة.",
        contentEn: "If you have any questions or concerns about this Privacy Policy, please do not hesitate to reach out to us through the Contact Us page. We are committed to addressing all privacy-related concerns promptly and transparently.",
      },
    ],
  },

  contact: {
    titleAr: "اتصل بنا",
    titleEn: "Contact Us",
    blocks: [
      {
        type: "heading",
        content: "تواصل معنا",
        contentAr: "تواصل معنا",
        contentEn: "Get in Touch",
      },
      {
        type: "text",
        content: "يسعدنا سماع آرائك وتلقّي رسائلك في أي وقت. سواء كان لديك سؤال حول المنصة، أو تحتاج إلى دعم فني، أو تودّ مشاركة اقتراح، أو مجرد تريد التواصل — فريقنا هنا لمساعدتك.",
        contentAr: "يسعدنا سماع آرائك وتلقّي رسائلك في أي وقت. سواء كان لديك سؤال حول المنصة، أو تحتاج إلى دعم فني، أو تودّ مشاركة اقتراح، أو مجرد تريد التواصل — فريقنا هنا لمساعدتك.",
        contentEn: "We would love to hear from you at any time. Whether you have a question about our platform, need technical assistance, want to share a suggestion, or simply want to say hello — our team is always here to help.",
      },
      {
        type: "heading",
        content: "كيف يمكننا مساعدتك؟",
        contentAr: "كيف يمكننا مساعدتك؟",
        contentEn: "How Can We Help?",
      },
      {
        type: "text",
        content: "• استفسارات عن المنصة: أسئلة حول المميزات أو آلية عمل Archfolio\n• الدعم الفني: مشكلات في حسابك أو بورتفوليو أو أي عطل تقني\n• الاقتراحات: أفكار لتحسين المنصة — نأخذ كل اقتراح بجدية تامة\n• الإبلاغ عن محتوى: في حال لاحظت محتوى غير لائق على المنصة",
        contentAr: "• استفسارات عن المنصة: أسئلة حول المميزات أو آلية عمل Archfolio\n• الدعم الفني: مشكلات في حسابك أو بورتفوليو أو أي عطل تقني\n• الاقتراحات: أفكار لتحسين المنصة — نأخذ كل اقتراح بجدية تامة\n• الإبلاغ عن محتوى: في حال لاحظت محتوى غير لائق على المنصة",
        contentEn: "• Platform Inquiries: Questions about features, how things work, or anything related to Archfolio\n• Technical Support: Issues with your account, portfolio, or any technical difficulties\n• Suggestions: Ideas to improve the platform — we take every suggestion seriously\n• Content Reports: If you encounter inappropriate or violating content on the platform",
      },
      {
        type: "heading",
        content: "وقت الاستجابة",
        contentAr: "وقت الاستجابة",
        contentEn: "Response Time",
      },
      {
        type: "text",
        content: "نحرص على الرد على جميع الرسائل خلال 24 إلى 48 ساعة في أيام العمل. للمشكلات الفنية العاجلة، يُرجى ذكر كلمة 'عاجل' في موضوع رسالتك وسنعطي طلبك الأولوية القصوى.",
        contentAr: "نحرص على الرد على جميع الرسائل خلال 24 إلى 48 ساعة في أيام العمل. للمشكلات الفنية العاجلة، يُرجى ذكر كلمة 'عاجل' في موضوع رسالتك وسنعطي طلبك الأولوية القصوى.",
        contentEn: "We strive to respond to all messages within 24 to 48 hours on business days. For urgent technical issues, please include the word 'URGENT' in your message subject and we will prioritize your request accordingly.",
      },
    ],
  },
};

const DEFAULT_FAQ = {
  titleAr: "الأسئلة الشائعة",
  titleEn: "Frequently Asked Questions",
  items: [
    { id: "faq-1", questionAr: "ما هي Archfolio؟", questionEn: "What is Archfolio?", blocks: [{ type: "text" as const, content: "Archfolio is a professional portfolio platform designed specifically for architects, designers, and creative professionals. It allows you to create a stunning, personalized portfolio page with your own custom URL — making it easy to share your work with clients, employers, and collaborators around the world." }] },
    { id: "faq-2", questionAr: "كيف أنشئ بورتفوليو؟", questionEn: "How do I create a portfolio?", blocks: [{ type: "text" as const, content: "Creating your portfolio on Archfolio is simple:\n\n1. Register for a free account\n2. Complete your profile and choose a unique username\n3. Add your projects with images, descriptions, and details\n4. Publish your projects to make them visible to visitors\n5. Share your portfolio link — it'll be at archfolio.com/p/your-username" }] },
    { id: "faq-3", questionAr: "هل الخدمة مجانية؟", questionEn: "Is Archfolio free to use?", blocks: [{ type: "text" as const, content: "Yes, Archfolio offers a free tier that gives you access to the core portfolio features. You can create projects, upload images, and share your portfolio page at no cost. We may introduce premium features in the future, but we are committed to keeping the core experience free for all users." }] },
    { id: "faq-4", questionAr: "كيف أضيف مشاريعي؟", questionEn: "How do I add projects to my portfolio?", blocks: [{ type: "text" as const, content: "To add a project:\n\n1. Go to your Dashboard and click 'New Project'\n2. Fill in the project title, description, and category\n3. Upload images, videos, or PDFs of your work\n4. Add details like location, year, and your role\n5. Toggle the project to 'Published' when you're ready to share it\n\nYou can edit or update your projects at any time from your dashboard." }] },
    { id: "faq-5", questionAr: "هل يمكنني تغيير رابط البورتفوليو؟", questionEn: "Can I change my portfolio URL?", blocks: [{ type: "text" as const, content: "Yes, you can update your username (and therefore your portfolio URL) from your profile settings. Note that changing your username will update your portfolio link, so make sure to share the new link with anyone who has bookmarked your old one." }] },
    { id: "faq-6", questionAr: "كيف يرى الزوار بورتفوليو؟", questionEn: "How can visitors view my portfolio?", blocks: [{ type: "text" as const, content: "Your portfolio is publicly accessible at archfolio.com/p/your-username. You can share this link anywhere — on LinkedIn, Instagram, in emails, or on your business card. Visitors can browse all your published projects without needing to create an account." }] },
    { id: "faq-7", questionAr: "ما أنواع الملفات المدعومة؟", questionEn: "What file types can I upload?", blocks: [{ type: "text" as const, content: "Archfolio supports the following file types for your projects:\n\n• Images: JPG, PNG, WebP, GIF\n• Videos: MP4, WebM\n• Documents: PDF\n\nWe recommend using high-quality images (at least 1920px wide) to make your portfolio look its best on all screen sizes." }] },
    { id: "faq-8", questionAr: "كيف أتواصل مع فريق الدعم؟", questionEn: "How do I contact support?", blocks: [{ type: "text" as const, content: "You can reach our support team in two ways:\n\n1. Use the Contact Us page to send us a message directly — we'll reply within 24–48 hours\n2. If you're logged in, use the message icon in your dashboard to send us a message and track our replies in real time\n\nWe're always happy to help!" }] },
    { id: "faq-9", questionAr: "هل البيانات آمنة؟", questionEn: "Is my data safe and secure?", blocks: [{ type: "text" as const, content: "Absolutely. We take data security very seriously. Archfolio uses industry-standard security measures including:\n\n• Encrypted connections (HTTPS) for all data transfers\n• Secure authentication via Google Firebase\n• Role-based access control so only you can edit your portfolio\n• Regular security reviews and updates\n\nYour data is never sold or shared with third parties." }] },
    { id: "faq-10", questionAr: "كيف أحذف حسابي؟", questionEn: "How do I delete my account?", blocks: [{ type: "text" as const, content: "If you'd like to delete your account and all associated data, please contact us through our Contact page with your account email and the subject 'Account Deletion Request'. We will process your request within 7 business days and confirm once your data has been permanently removed." }] },
  ],
};

// ————————————————————————
// Static page tab (about / privacy / contact)
// ————————————————————————
function StaticPageEditor({
  slug,
  locale,
  userId,
}: {
  slug: "about" | "privacy" | "contact";
  locale: "ar" | "en";
  userId: string;
}) {
  const t = useTranslations(locale);
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [blocks, setBlocks] = useState<StaticPageBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    setLoading(true);
    getStaticPage(slug)
      .then((data) => {
        if (data && (data.blocks?.length || data.titleAr || data.titleEn)) {
          setTitleAr(data.titleAr || "");
          setTitleEn(data.titleEn || "");
          setBlocks(data.blocks || []);
        } else {
          // Load default seed content
          const seed = DEFAULT_CONTENT[slug];
          setTitleAr(seed.titleAr);
          setTitleEn(seed.titleEn);
          setBlocks(seed.blocks);
        }
      })
      .catch(() => {
        const seed = DEFAULT_CONTENT[slug];
        setTitleAr(seed.titleAr);
        setTitleEn(seed.titleEn);
        setBlocks(seed.blocks);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleSave() {
    setSaving(true);
    setMsg("");
    setMsgType(null);
    try {
      // Sync content field with contentAr as the canonical fallback
      const syncedBlocks = blocks.map((b) => {
        if ((b.type === "text" || b.type === "heading") && (b as { contentAr?: string }).contentAr) {
          return { ...b, content: (b as { contentAr?: string }).contentAr ?? b.content };
        }
        return b;
      });
      await saveStaticPage(slug, { titleAr, titleEn, blocks: syncedBlocks }, userId);
      setBlocks(syncedBlocks);
      setMsgType("success");
      setMsg(t.pageSaved);
    } catch {
      setMsgType("error");
      setMsg(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20";

  if (loading) return <div className="py-8 text-center text-gray-400">{t.loading}</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleAr}</label>
          <input
            type="text"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className={inputCls}
            placeholder="سياسة الخصوصية"
            dir="rtl"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleEn}</label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className={inputCls}
            placeholder="Privacy Policy"
          />
        </div>
      </div>

      <div>
        <p className="text-sm font-medium mb-3">
          {locale === "ar"
            ? "المحتوى (يُعرض بلغة الزائر)"
            : "Content (shown in visitor's language)"}
        </p>
        <BlockEditor blocks={blocks} onChange={setBlocks} locale={locale} />
      </div>

      {msg && msgType && (
        <MessageBlock type={msgType}>{msg}</MessageBlock>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="min-h-[44px] px-6 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium hover:opacity-90 disabled:opacity-50 transition"
      >
        {saving ? t.saving : t.save}
      </button>
    </div>
  );
}

// ————————————————————————
// FAQ page editor
// ————————————————————————
function FaqPageEditor({
  locale,
  userId,
}: {
  locale: "ar" | "en";
  userId: string;
}) {
  const t = useTranslations(locale);
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error" | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getFaqPage()
      .then((data) => {
        if (data && data.items?.length) {
          setTitleAr(data.titleAr || "");
          setTitleEn(data.titleEn || "");
          setItems(data.items || []);
          if (data.items?.length) setExpandedId(data.items[0].id);
        } else {
          // Load default seed FAQ content
          setTitleAr(DEFAULT_FAQ.titleAr);
          setTitleEn(DEFAULT_FAQ.titleEn);
          setItems(DEFAULT_FAQ.items);
          setExpandedId(DEFAULT_FAQ.items[0].id);
        }
      })
      .catch(() => {
        setTitleAr(DEFAULT_FAQ.titleAr);
        setTitleEn(DEFAULT_FAQ.titleEn);
        setItems(DEFAULT_FAQ.items);
        setExpandedId(DEFAULT_FAQ.items[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  function addQuestion() {
    const id = crypto.randomUUID ? crypto.randomUUID() : "q-" + Date.now();
    const newItem: FaqItem = { id, questionAr: "", questionEn: "", blocks: [] };
    setItems((prev) => [...prev, newItem]);
    setExpandedId(id);
  }

  function removeQuestion(id: string) {
    setItems((prev) => prev.filter((q) => q.id !== id));
  }

  function updateQuestion(id: string, patch: Partial<FaqItem>) {
    setItems((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  }

  function moveQuestion(id: string, dir: -1 | 1) {
    setItems((prev) => {
      const idx = prev.findIndex((q) => q.id === id);
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    setMsg("");
    setMsgType(null);
    try {
      await saveFaqPage({ titleAr, titleEn, items }, userId);
      setMsgType("success");
      setMsg(t.pageSaved);
    } catch {
      setMsgType("error");
      setMsg(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20";

  if (loading) return <div className="py-8 text-center text-gray-400">{t.loading}</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleAr}</label>
          <input
            type="text"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className={inputCls}
            placeholder="الأسئلة الشائعة"
            dir="rtl"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleEn}</label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className={inputCls}
            placeholder="FAQ"
          />
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="border border-black/10 dark:border-white/10 rounded-xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() =>
                setExpandedId(expandedId === item.id ? null : item.id)
              }
              className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-black/3 dark:bg-white/3 hover:bg-black/5 dark:hover:bg-white/5 transition text-left"
            >
              <span className="text-sm font-medium flex-1 truncate text-start">
                {(locale === "ar" ? item.questionAr : item.questionEn) ||
                  `${locale === "ar" ? "سؤال" : "Question"} ${idx + 1}`}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <span
                  className="text-xs px-1.5 py-0.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  onClick={(e) => { e.stopPropagation(); moveQuestion(item.id, -1); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && moveQuestion(item.id, -1)}
                >
                  ↑
                </span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  onClick={(e) => { e.stopPropagation(); moveQuestion(item.id, 1); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && moveQuestion(item.id, 1)}
                >
                  ↓
                </span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  onClick={(e) => { e.stopPropagation(); removeQuestion(item.id); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && removeQuestion(item.id)}
                >
                  ✕
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform duration-200 ${expandedId === item.id ? "rotate-180" : ""}`}
                  aria-hidden
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </button>

            {expandedId === item.id && (
              <div className="p-4 space-y-3 bg-background">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-gray-500">{t.questionAr}</label>
                    <input
                      type="text"
                      value={item.questionAr}
                      onChange={(e) =>
                        updateQuestion(item.id, { questionAr: e.target.value })
                      }
                      className={inputCls}
                      placeholder="كيف..."
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-gray-500">{t.questionEn}</label>
                    <input
                      type="text"
                      value={item.questionEn}
                      onChange={(e) =>
                        updateQuestion(item.id, { questionEn: e.target.value })
                      }
                      className={inputCls}
                      placeholder="How..."
                    />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">
                    {locale === "ar" ? "محتوى الإجابة (نصوص، صور، روابط)" : "Answer content (text, images, links)"}
                  </p>
                  <BlockEditor
                    blocks={item.blocks}
                    onChange={(blocks) => updateQuestion(item.id, { blocks })}
                    locale={locale}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addQuestion}
        className="w-full py-3 rounded-xl border-2 border-dashed border-black/15 dark:border-white/15 text-sm text-gray-500 hover:border-black/30 dark:hover:border-white/30 hover:text-foreground transition"
      >
        + {t.addQuestion}
      </button>

      {msg && msgType && (
        <MessageBlock type={msgType}>{msg}</MessageBlock>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="min-h-[44px] px-6 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium hover:opacity-90 disabled:opacity-50 transition"
      >
        {saving ? t.saving : t.save}
      </button>
    </div>
  );
}

// ————————————————————————
// Main admin pages manager
// ————————————————————————
type TabKey = "about" | "privacy" | "contact" | "faq";

const TABS: { key: TabKey; labelAr: string; labelEn: string }[] = [
  { key: "about", labelAr: "من نحن", labelEn: "About Us" },
  { key: "privacy", labelAr: "سياسة الخصوصية", labelEn: "Privacy Policy" },
  { key: "contact", labelAr: "اتصل بنا", labelEn: "Contact Us" },
  { key: "faq", labelAr: "الأسئلة الشائعة", labelEn: "FAQ" },
];

export default function AdminPagesPage() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [activeTab, setActiveTab] = useState<TabKey>("about");
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!isAdminUser(user)) {
      router.replace("/dashboard");
      return;
    }
    setChecked(true);
  }, [user, router]);

  if (!user || !checked) {
    return (
      <div className="min-h-[300px]">
        <LoadingScreen message={t.loading} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{t.managePagesTitle}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {locale === "ar"
              ? "تعديل محتوى الصفحات المهمة للموقع"
              : "Edit the content of important site pages"}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap text-sm">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/${tab.key}`}
              target="_blank"
              className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400"
            >
              {locale === "ar" ? tab.labelAr : tab.labelEn} ↗
            </Link>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-xl w-fit flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-background shadow-sm text-foreground"
                : "text-gray-500 hover:text-foreground"
            }`}
          >
            {locale === "ar" ? tab.labelAr : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Editor content */}
      <div className="border border-black/10 dark:border-white/10 rounded-2xl p-6">
        {activeTab === "faq" ? (
          <FaqPageEditor locale={locale} userId={user.id} />
        ) : (
          <StaticPageEditor slug={activeTab} locale={locale} userId={user.id} />
        )}
      </div>
    </div>
  );
}
