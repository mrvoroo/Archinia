# المواصفات الوظيفية والتقنية - منصة Portfolio للمعماريين والتخطيط

## 1. نظام المستخدمين والحسابات
- التسجيل بالبريد وكلمة المرور، تفعيل بالبريد، استرجاع كلمة المرور
- تسجيل دخول آمن (JWT أو Session)
- إدارة الملف الشخصي: الاسم (عربي/إنجليزي)، صورة، Bio، التخصص، السنة/الخبرة، الجامعة، الاتصال، روابط اجتماعية (LinkedIn, Instagram, Behance, Pinterest)، الموقع الجغرافي

## 2. نظام إدارة المشاريع
- **أساسي:** عنوان، وصف، نوع المشروع، تصنيف (أكاديمي/تدريبي/شخصي/مسابقة/عمل حقيقي)، تاريخ، موقع، مساحة، حالة
- **بصري:** معرض صور غير محدود مع تصنيفات (Site Analysis, Concept, Plans, Elevations, Sections, Details, Perspectives, Renderings, Models, Construction)، ترتيب بالسحب والإفلات، عناوين، صورة غلاف
- **فيديو:** روابط (YouTube, Vimeo, Drive, إلخ) – ريندر، walkthrough، presentation؛ نظام فيديو متقدم (قسم 2.1)
- **تقني:** برامج مستخدمة، تقنيات، فريق/دور، مشرف
- **ملفات:** Portfolio PDF، CAD/BIM (اختياري)، مستندات
- **إضافي:** جوائز، مفهوم تصميمي، استدامة، Tags

## 3. المهارات والخبرات
- مهارات تقنية (برامج تصميم، 3D، إظهار، تحليل، برمجة)
- أخرى: رسم يدوي، ماكيتات، تصوير معماري، عرض، إدارة مشاريع
- خبرات: تدريبات، ورش، مشاريع حقيقية، مسابقات

## 4. التعليم والشهادات
- درجات أكاديمية، شهادات مهنية، دورات، جوائز، منح

## 5. المنشورات والأبحاث (اختياري)
- أبحاث، مقالات، مؤتمرات، كتب/فصول

## 6. القوالب والتخصيص
- 5–10 قوالب (minimalist، كلاسيكي، creative)، responsive
- تخصيص: ألوان، خطوط، هيدر/فوتر، Hero، ترتيب أقسام، إظهار/إخفاء، Layout (Grid/Masonry/Carousel)

## 7. النطاقات
- نطاق فرعي مجاني: `username.platform.com` أو `platform.com/username`
- نطاق خاص: ربط، DNS، SSL تلقائي، تحقق

## 8. مميزات إضافية
- SEO: Meta, Open Graph, Sitemap, URLs، Structured Data
- تحليلات: زيارات، مشاريع الأكثر مشاهدة، مصادر
- مشاركة اجتماعية، QR
- خصوصية: عام / خاص بكلمة مرور / مسودات
- تصدير: PDF، JSON/CSV
- بحث وفلترة (تخصص، نوع مشروع، موقع)

## 2.1 نظام الفيديوهات المتقدم
- منصات: YouTube, Vimeo, Drive, Dropbox, OneDrive, Facebook, Dailymotion + رفع مباشر (حتى 100MB)
- أنواع: Main Rendering, Walkthrough, Presentation, Time-lapse, Drone, Design Process, 360°/VR, Animation
- معلومات وإعدادات: عنوان، وصف، نوع، رابط، thumbnail، مدة، إعدادات عرض (autoplay, loop, controls، وقت بدء/نهاية، featured، ترتيب)، مشاركة وخصوصية
- معالجة روابط: تعرف تلقائي على المنصة، تحويل لـ embed، التحقق من الصلاحية، جلب عنوان/وصف/thumbnail/مدة
- أنماط عرض: Hero Video, Grid, Carousel, Tabbed, Lightbox, Mixed
- مشغل مخصص: تحكم كامل، سرعات، جودة، ترجمات، اختصارات لوحة، Resume، تحسينات موبايل
- واجهة إضافة وإدارة: لصق رابط، معاينة فورية، Drag & Drop، معالجة أخطاء ورسائل عربية
- تخزين: كل الحقول المذكورة في المواصفات + إعدادات JSON
- أمان: التحقق من الروابط، Sanitization، خصوصية ومتابعة

---

## المواصفات التقنية المختصرة

### Frontend
- Next.js (يفضل للـ SSR و SEO), TypeScript, Tailwind أو Material-UI, Framer Motion, React Hook Form, Zustand
- Responsive, PWA قابل, Lazy loading, تحسين صور, Dark/Light, عربي/إنجليزي RTL/LTR, WCAG

### Backend
- Node.js (Express أو NestJS) أو Python (Django/FastAPI), REST أو GraphQL, JWT, Bcrypt
- PostgreSQL أو MongoDB, فهارس، نسخ احتياطي
- تخزين: S3 / Cloudinary / Spaces، ضغط، أحجام متعددة، CDN
- أمان: Rate limit, CORS, XSS, SQL injection, HTTPS, تحقق رفع ملفات, حماية brute force

### البنية
- Frontend: Vercel/Netlify | Backend: AWS/DigitalOcean/Railway
- نطاقات: Wildcard SSL، توجيه subdomain، DNS

### معايير الجودة
- تحميل الصفحة < 3 ثواني، PageSpeed موبايل 90+، Uptime 99.9%، دعم آخر نسختين من المتصفحات الرئيسية

---

*هذا المستند ملخص للمواصفات الكاملة المقدمة في وثيقة المشروع.*
