# خطوات رفع المشروع على Firebase Hosting

## 1. تثبيت Firebase CLI

### إذا ظهر خطأ مع `npm install -g firebase-tools` (مثلاً صلاحيات أو PATH):

**الطريقة الأولى – استخدام npx (بدون تثبيت عام):**  
استخدم الأوامر التالية كما هي؛ لا تحتاج تثبيت أي شيء مسبقاً:
```bash
npx firebase-tools login
npx firebase-tools init
npx firebase-tools deploy
```

**الطريقة الثانية – تثبيت عام على Windows:**  
افتح **PowerShell أو CMD كمسؤول (Run as Administrator)** ثم:
```bash
npm install -g firebase-tools
```

**الطريقة الثالثة – تثبيت بدون صلاحيات مسؤول:**  
تثبيت في مجلد المستخدم وتعديل PATH إذا لزم:
```bash
npm config set prefix "%APPDATA%\npm"
npm install -g firebase-tools
```
ثم أضف `%APPDATA%\npm` إلى متغير البيئة PATH إن لم يكن مضافاً.

---

## 2. فتح الطرفية والانتقال لمجلد المشروع

المجلد الصحيح هو مجلد الـ **frontend** (جذر تطبيق الويب):

```bash
cd "d:\A - Ahmadz\Ai Agents Course\Projects\Architect Portfolio\frontend"
```

أو إذا كنت داخل مجلد المشروع أصلاً:
```bash
cd frontend
```

---

## 3. تسجيل الدخول إلى Google (Firebase)

من نفس المجلد (`frontend`):

```bash
firebase login
```

أو مع npx:
```bash
npx firebase-tools login
```

- يفتح المتصفح لتسجيل الدخول بحساب Google المرتبط بمشروع Firebase.
- بعد الموافقة، ارجع للطرفية وتأكد أن الرسالة توضح أنك مسجّل الدخول.

---

## 4. ربط المشروع بـ Firebase (init)

من مجلد **frontend**:

```bash
firebase init
```

أو مع npx:
```bash
npx firebase-tools init
```

في القائمة:
1. اختر **Hosting** (استخدم السهم والمسافة ثم Enter).
2. **"Use an existing project"** واختر مشروعك (مثل `architect-portfolio-ff9d0`).
3. **What do you want to use as your public directory?**  
   - إذا كنت تستخدم **تصدير ثابت (static export)** من Next.js فاختر: **`out`**.  
   - إذا لم تضبط بعد: اكتب **`out`** ثم سنضبط Next ليقوم بالتصدير إلى `out` (انظر القسم التالي).
4. **Configure as a single-page app?** يمكن **No** لموقع عادي.
5. **Set up automatic builds with GitHub?** اختياري – **No** يكفي في البداية.
6. إذا سألك عن استبدال ملفات موجودة (مثل `index.html`) اختر حسب ما يناسبك (عادة **No** إن كان عندك بناء Next).

بعد الانتهاء سيُنشأ ملفان: `firebase.json` و `.firebaserc` داخل مجلد `frontend`.

---

## 5. (مهم لـ Next.js) التصدير الثابت ثم النشر

Firebase Hosting يخدم ملفات ثابتة. مع Next.js تحتاج بناء ثم تصدير إلى مجلد (مثل `out`):

1. في `next.config.mjs` تأكد من وجود:
   ```js
   const nextConfig = { output: 'export' };
   ```
2. ثم من مجلد `frontend`:
   ```bash
   npm run build
   ```
   سيُنشأ مجلد **`out`**.
3. النشر:
   ```bash
   firebase deploy
   ```
   أو:
   ```bash
   npx firebase-tools deploy
   ```

بعد النشر يعطيك الرابط في الطرفية (مثل `https://architect-portfolio-ff9d0.web.app`).

---

## ملخص الأوامر بالترتيب (من مجلد frontend)

```bash
cd "d:\A - Ahmadz\Ai Agents Course\Projects\Architect Portfolio\frontend"
npx firebase-tools login
npx firebase-tools init
npm run build
npx firebase-tools deploy
```

إذا ثبّت `firebase-tools` globally واستجابة الأمر `firebase` تعمل، استبدل `npx firebase-tools` بـ `firebase` في كل الأماكن أعلاه.
