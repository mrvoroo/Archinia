# نشر Archinia على Render

دليل نشر تطبيق Archinia (Next.js + Supabase) على [Render](https://render.com).

---

## 1. إعداد Supabase (قبل النشر)

1. أنشئ مشروعاً جديداً في [Supabase](https://supabase.com).
2. من **Project Settings → API** انسخ:
   - **Project URL** → ستضعه في المتغير `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → ستضعه في المتغير `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. من **SQL Editor** نفّذ محتويات الملف `supabase/schema.sql` (إنشاء الجداول، RLS، والـ Triggers).
4. (اختياري) لتسجيل الدخول بـ Google: **Authentication → Providers → Google** ثم أضف Client ID و Secret.

---

## 2. إنشاء Web Service على Render

1. سجّل الدخول إلى [Render](https://render.com) واربط مستودع GitHub.
2. **New → Web Service** واختر مستودع المشروع.
3. **Name:** `archinia` (أو أي اسم).
4. **Region:** اختر الأقرب للمستخدمين.
5. **Runtime:** Node.

---

## 3. أوامر البناء والتشغيل (Build & Start)

> **مهم:** مشروع Next.js داخل مجلد `frontend/`. لو ظهر خطأ مثل  
> `ENOENT: no such file or directory, open '.../package.json'`  
> فالمشكلة أن Render يشغّل الأوامر من جذر المستودع. **الحل:** استخدم **الخيار ب** (Root Directory = `frontend`).

### الخيار أ: المشروع في الجذر (Root Directory فارغ)

| الحقل | القيمة |
|--------|--------|
| **Root Directory** | اتركه **فارغاً** |
| **Build Command** | `cd frontend && npm ci && npm run build` |
| **Start Command** | `cd frontend && npm run start` |

إذا كنت تستخدم **Yarn**:
- **Build Command:** `cd frontend && yarn install && yarn build`
- **Start Command:** `cd frontend && yarn start`

### الخيار ب: جذر المشروع = مجلد الفرونت (Root Directory = frontend)

| الحقل | القيمة |
|--------|--------|
| **Root Directory** | `frontend` |
| **Build Command** | `npm ci && npm run build` |
| **Start Command** | `npm run start` |

مع Yarn:
- **Build Command:** `yarn && yarn build`
- **Start Command:** `yarn start`

---

## 4. متغيرات البيئة (Environment Variables)

في قسم **Environment** في Render اضغط **Add Environment Variable** وأضف المتغيرات التالية:

| الاسم (KEY) | القيمة (Value) | مطلوب؟ |
|-------------|----------------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL من Supabase (مثل `https://xxxxx.supabase.co`) | نعم |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | مفتاح **anon public** من Supabase (Project Settings → API) | نعم |
| `NEXT_PUBLIC_APP_URL` | رابط الموقع بعد النشر (مثل `https://archinia.onrender.com`) | يُفضّل (لـ OAuth والروابط) |

### مثال قيم (لا تنسَ استبدالها بقيم مشروعك):

```
NEXT_PUBLIC_SUPABASE_URL=https://vczwojwnuvrdrwqrxjjb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY =eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjendvandudXZyZHJ3cXJ4ampiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzNDQ2MzQsImV4cCI6MjA4NjkyMDYzNH0.F_5YLr9dFJBPZC7OehhWE8VsY3ZJp_Z-5MrwgmBz3YQ
NEXT_PUBLIC_APP_URL=https://archinia.onrender.com
```

- **NEXT_PUBLIC_SUPABASE_URL** و **NEXT_PUBLIC_SUPABASE_ANON_KEY** ضروريان لتشغيل الموقع مع Supabase.
- **NEXT_PUBLIC_APP_URL** يُستخدم في إعدادات تسجيل الدخول (مثل Google) بعد النشر.

---

## 5. إنهاء الإعداد والحفظ

1. تأكد من **Build Command** و **Start Command** و **Environment Variables** كما أعلاه.
2. اضغط **Create Web Service** (أو **Save** إن كنت تعدّل خدمة موجودة).
3. انتظر انتهاء الـ Build ثم افتح رابط الخدمة للتأكد من التشغيل.

---

## 6. إعداد OAuth (تسجيل الدخول / إنشاء حساب بـ Google)

بعد ظهور رابط التطبيق (مثل `https://archinia.onrender.com`):

1. في **Supabase → Authentication → URL Configuration**:
   - **Site URL:** `https://archinia.onrender.com` (أو رابط موقعك)
   - **Redirect URLs:** أضف:
     - `https://archinia.onrender.com/**`
     - `https://archinia.onrender.com/auth/callback` (مهم لصفحة العودة بعد Google)
     - للتطوير المحلي: `http://localhost:3000/auth/callback`
2. في **Supabase → Authentication → Providers → Google**:
   - فعّل **Enable Sign in with Google**
   - **Client IDs:** من Google Cloud Console (Credentials → OAuth 2.0 Client ID للويب)
   - **Client Secret:** من نفس الشاشة في Google
   - انسخ **Callback URL** من Supabase وأضفه في Google (انظر الخطوة 3).
3. في **Google Cloud Console** (console.cloud.google.com → APIs & Services → Credentials → OAuth 2.0 Client ID):
   - **Authorized redirect URIs:** أضف الرابط الذي يظهر في Supabase (شكل: `https://<project-ref>.supabase.co/auth/v1/callback`).

بعد ذلك يعمل زر «المتابعة مع جوجل» في صفحة تسجيل الدخول وصفحة إنشاء الحساب (إنشاء حساب أو دخول بحساب Google موجود).

---

## 7. البناء المحلي (للتحقق)

```bash
cd frontend
npm ci
npm run build
npm run start
```

تأكد من وجود `.env.local` يحتوي على `NEXT_PUBLIC_SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## 8. ملاحظات

- **Free tier على Render:** الخدمة قد تتوقف بعد فترة عدم استخدام؛ الطلب الأول قد يأخذ عدة ثوانٍ.
- **البيانات والمصادقة:** تعمل عبر Supabase؛ لا حاجة لـ Backend إضافي على Render.

---

## 9. تحسين زمن التحميل (على Render)

- **شاشات التحميل:** تم إضافة `loading.tsx` للصفحة الرئيسية ولوحة التحكم؛ يظهر مؤشر تحميل فوراً حتى ينتهي الرد من السيرفر.
- **باقة مدفوعة (مثل 7$):** الخدمة لا تتوقف، لكن الطلب الأول بعد فترة خمول قد يأخذ 10–30 ثانية (cold start). لتقليل ذلك:
  - استخدم **Health Check** في Render: **Settings → Health Check Path** مثلاً `/` أو `/login`؛ Render يرسل طلباً دورياً لتفعيل السيرفر.
  - أو استخدم خدمة خارجية (مثل UptimeRobot) لطلب الموقع كل 5–10 دقائق حتى يبقى السيرفر دافئاً.
