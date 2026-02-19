# منصة Portfolio للمهندسين المعماريين ومهندسي التخطيط

## Architect & Urban Planner Portfolio Platform

منصة ويب متكاملة لإنشاء معارض أعمال (Portfolio) احترافية قابلة للتخصيص مع نطاق فرعي أو نطاق خاص.

---

## هيكل المشروع | Project Structure

```
Architect Portfolio/
├── frontend/          # Next.js 14 (App Router) - TypeScript, Tailwind, RTL/LTR
├── backend/           # NestJS - REST API, JWT, PostgreSQL
├── docs/               # API docs, deployment, user manual
├── firestore.rules     # قواعد أمان Firestore (انسخها إلى Firebase Console)
├── PROJECT_SPEC.md     # المواصفات الكاملة للمشروع
└── README.md
```

## التقنيات | Tech Stack

| الطبقة | التقنيات |
|--------|----------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS, Framer Motion, React Hook Form, Zustand |
| **Backend** | NestJS, TypeScript, JWT, Bcrypt, class-validator |
| **Database** | PostgreSQL (TypeORM / Prisma) |
| **Storage** | Cloudinary / AWS S3 (صور وملفات) |
| **i18n** | عربي / إنجليزي مع RTL/LTR |

## التشغيل المحلي | Local Development

### المتطلبات
- Node.js 18+
- PostgreSQL 14+
- npm أو pnpm

### 1. Backend
```bash
cd backend
cp .env.example .env   # ضبط المتغيرات
npm install
npm run migration:run
npm run start:dev
```
API: `http://localhost:3001`

### 2. Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```
الواجهة: `http://localhost:3000`

### 3. قاعدة البيانات
- **عند استخدام Firebase:** لا تحتاج تشغيل الـ Backend. ضع إعدادات Firebase في `frontend/.env.local` ثم **انسخ قواعد Firestore** من الملف `firestore.rules` إلى Firebase Console → Firestore → Rules → Publish (راجع [docs/FIREBASE_RULES.md](docs/FIREBASE_RULES.md)).
- **عند استخدام الـ API فقط:** إنشاء PostgreSQL وتعبئة `backend/.env`. راجع [إعداد قاعدة البيانات](docs/DATABASE_SETUP.md) عند ظهور `ECONNREFUSED`.

---

## مراحل التطوير | Development Phases

### المرحلة الأولى (MVP) ✅
- [x] هيكل المشروع والتوثيق
- [ ] نظام التسجيل والدخول (JWT + تفعيل بريد)
- [ ] الملف الشخصي (الاسم، الصورة، Bio، التخصص، التواصل)
- [ ] إدارة المشاريع (إضافة/تعديل/حذف، صور، معلومات أساسية)
- [ ] قالبان جاهزان
- [ ] نطاق فرعي: `username.platform.com` أو `/username`
- [ ] عرض البورتفوليو العام

### المرحلة الثانية
- قوالب إضافية + تخصيص متقدم
- ربط النطاق الخاص + SSL
- رفع الفيديوهات (YouTube, Vimeo, روابط)
- SEO + نظام البحث

### المرحلة الثالثة
- Analytics، تصدير PDF، PWA، دعم لغات، ميزات Premium

---

## قبل الرفع إلى GitHub | Before Push to GitHub

لتجنب فشل النشر (مثل Render)، **شغّل البناء قبل أي رفع:**

```bash
cd frontend
npm run build
```

إذا نجح البناء، ارفع التغييرات. لتفعيل فحص البناء تلقائياً قبل كل رفع، انسخ الـ hook:
`copy scripts\pre-push.hook .git\hooks\pre-push` (Windows) أو
`cp scripts/pre-push.hook .git/hooks/pre-push && chmod +x .git/hooks/pre-push` (Mac/Linux).

To avoid deploy failures (e.g. on Render), **run the build before any push:**

```bash
cd frontend
npm run build
```

If the build succeeds, push your changes. To enable the check automatically before each push, install the hook:
`copy scripts\pre-push.hook .git\hooks\pre-push` (Windows) or
`cp scripts/pre-push.hook .git/hooks/pre-push && chmod +x .git/hooks/pre-push` (Mac/Linux).

---

## الوثائق | Documentation

- [المواصفات الكاملة](PROJECT_SPEC.md)
- [دليل API](docs/API.md)
- [دليل النشر](docs/DEPLOYMENT.md)
- [دليل المستخدم](docs/USER_MANUAL.md)

---

## الأمان | Security

- JWT مع انتهاء صلاحية وتجديد
- Bcrypt لكلمات المرور
- Rate limiting, CORS, تحقق من الملفات المرفوعة
- HTTPS في الإنتاج

## الترخيص | License

Proprietary - مشروع تعليمي/تجاري.
