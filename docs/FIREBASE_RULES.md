# قواعد الأمان Firestore و Firebase Auth

## 1. تفعيل قواعد Firestore (مهم جداً – بدونها يظهر "Missing or insufficient permissions")

### الطريقة الأولى: من Firebase Console (مفضلة)

1. افتح [Firebase Console](https://console.firebase.google.com) واختر مشروعك.
2. من القائمة الجانبية: **Firestore Database** → تبويب **Rules**.
3. **احذف** كل النص الموجود في المحرر.
4. **افتح الملف `firestore.rules`** الموجود في جذر المشروع (بجانب مجلد frontend و backend).
5. **انسخ محتواه بالكامل** والصقه في محرر القواعد في Firebase Console.
6. اضغط **Publish**.

### الطريقة الثانية: من الطرفية (إن كان Firebase CLI مثبتاً)

```bash
firebase deploy --only firestore:rules
```

(يتطلب تنفيذ `firebase init` وربط المشروع أولاً.)

---

## 2. ماذا تفعل القواعد؟

- **users:** كل مستخدم يقرأ/يكتب فقط في مستنده `users/{userId}` حيث `userId = uid` الخاص به. القراءة عامة للبحث بالـ username لعرض البورتفوليو.
- **profiles:** كل مستخدم يكتب فقط في `profiles/{userId}` الخاص به. القراءة عامة لعرض البورتفوليو.
- **projects:** إنشاء مشروع مسموح فقط إذا كان `userId` في البيانات = المستخدم الحالي. القراءة لصاحب المشروع أو إذا المشروع منشور (`isPublished == true`).
- **projects/{id}/images:** نفس منطق المشروع؛ لا يمكن إضافة/تعديل/حذف صور إلا لصاحب المشروع.
- **demo_portfolio:** القراءة للجميع (عرض صفحة /p/demo). الكتابة لأي مستخدم مسجّل دخول (التحقق من كون المستخدم أدمن يتم في التطبيق).

بهذا **كل يوزر له داتا خاصة ولا يستطيع أحد الدخول عليها بالغلط**. تأكد من نشر القواعد (Publish) بعد أي تعديل على الملف `firestore.rules`.

---

## 3. تفعيل طرق تسجيل الدخول في Firebase Auth

من Firebase Console → **Authentication** → **Sign-in method**:

- فعّل **Email/Password** (لتسجيل البريد وكلمة المرور).
- فعّل **Google** (للتسجيل بجوجل).

---

## 4. متغيرات البيئة (Frontend)

تأكد من وجود ملف **`.env.local`** في مجلد `frontend` مع قيم مشروعك من Firebase Console → Project settings → Your apps.

بعد أي تعديل على القواعد أو المتغيرات، أعد تشغيل المشروع: `npm run dev`.
