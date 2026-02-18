# إعداد المشروع للتشغيل المحلي | Local Setup Guide

## ✅ الخطوات المكتملة

1. ✅ تم نسخ ملفات التكوين (.env و .env.local)
2. ✅ تم تثبيت التبعيات في Backend و Frontend

## 🚀 كيفية التشغيل

### الخيار 1: بدون قاعدة بيانات (Firebase فقط)

إذا كنت تريد استخدام Firebase فقط بدون PostgreSQL:

1. **عدّل ملف `backend/.env`:**
   - اترك `DATABASE_URL` فارغاً أو احذفه
   - أو ضع `DATABASE_URL=`

2. **شغّل Backend:**
   ```bash
   cd backend
   npm run start:dev
   ```
   سيعمل على: `http://localhost:3001`

3. **شغّل Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
   سيعمل على: `http://localhost:3000`

### الخيار 2: مع قاعدة بيانات PostgreSQL

1. **تأكد من تثبيت PostgreSQL:**
   - يجب أن يكون PostgreSQL مثبتاً ويعمل على `localhost:5432`
   - أنشئ قاعدة بيانات باسم `architect_portfolio`

2. **عدّل ملف `backend/.env`:**
   ```env
   DATABASE_URL=postgresql://postgres:password@localhost:5432/architect_portfolio
   ```
   - غيّر `postgres` و `password` حسب إعدادات PostgreSQL لديك

3. **شغّل Backend:**
   ```bash
   cd backend
   npm run start:dev
   ```
   - سيتم إنشاء الجداول تلقائياً في وضع التطوير (`synchronize: true`)

4. **شغّل Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

## 📝 ملاحظات مهمة

- **JWT Secret:** في ملف `backend/.env`، غيّر `JWT_SECRET` لقيمة آمنة في الإنتاج
- **CORS:** تم ضبط CORS للسماح بـ `http://localhost:3000`
- **البريد الإلكتروني:** إعدادات SMTP اختيارية (لتفعيل الحساب واسترجاع كلمة المرور)

## 🔍 التحقق من التشغيل

- Backend Health Check: `http://localhost:3001/api` أو `http://localhost:3001`
- Frontend: `http://localhost:3000`

## ⚠️ استكشاف الأخطاء

### خطأ الاتصال بقاعدة البيانات
إذا ظهر خطأ `ECONNREFUSED`:
- تأكد من تشغيل PostgreSQL
- تحقق من صحة `DATABASE_URL` في `backend/.env`
- تأكد من وجود قاعدة البيانات `architect_portfolio`

### خطأ في المنافذ
إذا كانت المنافذ 3000 أو 3001 مستخدمة:
- غيّر `PORT` في `backend/.env`
- أو غيّر منفذ Next.js في `frontend/package.json`
