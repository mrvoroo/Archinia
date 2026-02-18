# إعداد Firebase Storage لرفع الصور

لكي يعمل رفع الصور (الصورة الشخصية + صور المشاريع) يجب تفعيل Storage وإضافة متغير البيئة ونشر القواعد.

## 1. تفعيل Storage في المشروع

1. افتح [Firebase Console](https://console.firebase.google.com) واختر مشروعك.
2. من القائمة الجانبية: **Build** → **Storage**.
3. إن لم يكن Storage مفعّلاً: اضغط **Get started** واختر وضع الإنتاج (Production mode)، ثم حدد موقع التخزين (مثل `eur3` أو `us-central1`).

## 2. متغير البيئة المطلوب

في ملف **`frontend/.env.local`** تأكد من وجود:

```env
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

استبدل `your-project-id` بمعرّف المشروع من Firebase (نفس القيمة في `NEXT_PUBLIC_FIREBASE_PROJECT_ID`).  
يمكنك نسخ قيمة **Storage bucket** من Firebase Console → Project settings → General → Your apps.

بدون هذا المتغير لن يتم تهيئة Storage وسيفشل الرفع.

## 3. نشر قواعد Storage

1. في Firebase Console: **Storage** → **Rules**.
2. استبدل المحتوى بقواعد الملف **`storage.rules`** في جذر المشروع (أو انسخها من هناك).
3. اضغط **Publish**.

مثال القواعد المطلوبة:

- **avatars/{userId}/***: القراءة للجميع، الكتابة فقط للمستخدم المسجّل الدخول الذي يطابق `userId`.
- **projects/{projectId}/***: القراءة للجميع، الكتابة لأي مستخدم مسجّل الدخول.

## 4. إعادة تشغيل المشروع

بعد تعديل `.env.local` أعد تشغيل سيرفر التطوير:

```bash
cd frontend && npm run dev
```

## 5. التحقق

- رفع الصورة الشخصية من **لوحة التحكم** → **الملف الشخصي**.
- رفع صورة مشروع من **تعديل المشروع** → **رفع صورة**.

إن ظهرت رسالة "التخزين غير مفعّل" أو "Storage not configured" فتحقق من وجود `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` في `.env.local` وإعادة تشغيل `npm run dev`.
