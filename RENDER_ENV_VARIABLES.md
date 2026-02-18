# متغيرات البيئة على Render + ماذا تضيف في الكود

---

## 1) الـ Environment Variables اللي تضيفها على Render

من لوحة Render: اختر المشروع → **Environment** → **Environment Variables** → أضف الآتي (بنفس الأسماء بالضبط):

| الاسم (Key) | القيمة (Value) | ملاحظة |
|-------------|----------------|--------|
| `NEXT_PUBLIC_APP_URL` | `https://اسم-المشروع.onrender.com` | استبدل باسم مشروعك الفعلي على Render (الرابط اللي يفتح منه الموقع) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | نفس القيمة من `.env.local` | من Firebase Console → Project settings → Your apps |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | نفس القيمة من `.env.local` | |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | نفس القيمة من `.env.local` | |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | نفس القيمة من `.env.local` | |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | نفس القيمة من `.env.local` | |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | نفس القيمة من `.env.local` | |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | نفس القيمة من `.env.local` | (اختياري – للـ Analytics) |

**مثال لـ NEXT_PUBLIC_APP_URL:**
- لو رابط موقعك على Render: `https://archinia.onrender.com`  
  → حط: `NEXT_PUBLIC_APP_URL=https://archinia.onrender.com`

---

## 2) ماذا تضيف من Render في الكود؟

**لا شيء.**  
الكود يقرأ المتغيرات من `process.env` جاهز. كل المطلوب هو إضافة المتغيرات أعلاه في **Environment** على Render فقط، بدون تعديل أسماء المتغيرات في الكود.

---

## 3) ملخص سريع

| الخطوة | أين | ماذا تفعل |
|--------|-----|-----------|
| 1 | **Render** | Environment → أضف كل المتغيرات في الجدول فوق (القيم من `.env.local` ما عدا `NEXT_PUBLIC_APP_URL` = رابط موقعك على Render) |
| 2 | **الكود** | لا تغيّر شيء – المشروع جاهز لقراءة نفس الأسماء |

بعد الحفظ على Render، اعمل **Redeploy** للمشروع عشان التطبيق يقرأ القيم الجديدة.
