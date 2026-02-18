# خطوات ربط المشروع بـ Firebase (باختصار)

---

## الجزء اللي هتعمله في Firebase Console

### 1️⃣ إنشاء المشروع
1. ادخل على [Firebase Console](https://console.firebase.google.com)
2. **Add project** → سمّ المشروع (مثلاً `archinia`) → Next → اختار/اعمل Google Analytics أو Skip → **Create project**

### 2️⃣ تفعيل الخدمات
| الخدمة | منين تفعّلها |
|--------|----------------|
| **Firestore** | Build → **Firestore Database** → **Create database** → ابدأ بـ Production أو Test (مؤقت) → اختر Region (مثلاً `europe-west1`) |
| **Storage** | Build → **Storage** → **Get started** → Next → Next → **Done** |
| **Authentication** | Build → **Authentication** → **Get started** → فعّل **Email/Password** و **Google** (لو محتاجهم) |

### 2.1 بعد ما تضغط "Create" على Firestore (مهم جداً)
لو اخترت **Production mode**، افتراضياً كل القراءة والكتابة **ممنوعة**. لازم تضيف قواعد الأمان عشان التطبيق يقرأ/يكتب:

1. من القائمة الجانبية: **Firestore Database** → تبويب **Rules**.
2. **احذف** النص الافتراضي اللي شكله `allow read, write: if false;`.
3. **افتح الملف `firestore.rules`** في جذر المشروع (بجانب مجلد frontend).
4. **انسخ محتواه كامل** والصقه في محرر القواعد في Firebase Console.
5. اضغط **Publish**.

بدون هالخطوة هتظهر أخطاء من نوع "Missing or insufficient permissions" لما التطبيق يحاول يقرأ أو يكتب.

### 3️⃣ أخذ الـ Config (مهم)
1. أيقونة الترس بجانب **Project Overview** → **Project settings**
2. تحت **Your apps** لو مفيش Web app: **Add app** → أيقونة **</>** (Web)
3. سمّ الـ app (مثلاً `archinia-web`) → **Register app**
4. هتظهر لك كتلة فيها شيء زي:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "archinia-xxxxx.firebaseapp.com",
  projectId: "archinia-xxxxx",
  storageBucket: "archinia-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

**انسخ القيم دي بالظبط** (بدون الـ `"` لو حاططهم في ملف .env).

---

## متغيرات البيئة (Environment Variables) بالظبط

### الملف: `frontend/.env.local`

انسخ القيم من الـ `firebaseConfig` اللي فوق وحطها هنا (استبدل `...` بالقيم الحقيقية):

```env
# التطبيق
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Firebase (من Project settings → Your apps → Web app config)
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=archinia-xxxxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=archinia-xxxxx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=archinia-xxxxx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### جدول الربط (Config → متغير البيئة)

| من Firebase Config | اسم المتغير في `.env.local` |
|-------------------|-----------------------------|
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `storageBucket` | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| `measurementId` | `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (اختياري – للـ Analytics) |

---

## ملاحظات مهمة

1. **لا ترفع ملف `.env.local` على Git** — هو موجود في `.gitignore` فعلاً.
2. **لو هتنشر على Netlify/Vercel:** حط نفس المتغيرات في **Environment variables** في إعدادات الموقع، بنفس الأسماء.
3. **بعد ما تحط القيم:** احفظ الملف وأعد تشغيل السيرفر (`npm run dev`) عشان التطبيق يقرأ القيم الجديدة.
4. الخطوة اللي بعد كده في الكود: إنشاء `frontend/src/lib/firebase.ts` وربط التطبيق بهذه المتغيرات (هنعمله بعد ما تبني المشروع وتجيب الـ config).

---

## Checklist سريع

- [ ] مشروع Firebase منشأ
- [ ] Firestore مفعّل
- [ ] Storage مفعّل
- [ ] Authentication مفعّل (Email/Password و/أو Google)
- [ ] Web app مضافة في Project settings
- [ ] نسخت الـ config (الـ 6 قيم)
- [ ] حاطط القيم في `frontend/.env.local` بالأسماء الصحيحة
- [ ] أعدت تشغيل `npm run dev`

بعد ما تخلص، قول لي وهكمل معاك إنشاء ملفات الربط في الكود (`firebase.ts`, Auth, Firestore, Storage).

---

## عند ظهور طلب إنشاء Index من Firestore

لو Firebase طلب منك إنشاء **Composite index** (مثلاً للمجموعة `projects`):
- اضغط الرابط اللي يظهر في رسالة الخطأ أو من **Firestore → Indexes**.
- أنشئ الـ index كما مقترح (مثلاً: `userId` Ascending, `sortOrder` Ascending).
- انتظر دقائق حتى يصبح الـ index جاهزاً ثم جرّب مرة ثانية.
