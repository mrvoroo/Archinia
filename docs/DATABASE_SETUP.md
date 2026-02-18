# إعداد قاعدة البيانات | Database Setup

خطأ `ECONNREFUSED` يعني أن السيرفر لا يستطيع الاتصال بـ PostgreSQL. تأكد من التالي:

---

## 1. نسخ ملف البيئة

```bash
cd backend
copy .env.example .env
```

ثم عدّل `.env` وضع قيمة `DATABASE_URL` الصحيحة.

---

## 2. تشغيل PostgreSQL

### الخيار أ: استخدام Docker (الأسهل)

إذا كان Docker مثبتاً:

```bash
docker run -d --name architect-db -p 5432:5432 -e POSTGRES_PASSWORD=password -e POSTGRES_DB=architect_portfolio postgres:16
```

ثم في `.env`:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/architect_portfolio
```

### الخيار ب: PostgreSQL مثبت على الجهاز

1. تشغيل خدمة PostgreSQL (من Services في Windows أو `pg_ctl start`).
2. إنشاء قاعدة البيانات:
   - من **pgAdmin** أو **psql**:
   ```sql
   CREATE DATABASE architect_portfolio;
   ```
3. في `.env` استخدم نفس المستخدم وكلمة المرور والمنفذ (عادة 5432):
   ```
   DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/architect_portfolio
   ```

---

## 3. التحقق

- تأكد أن المنفذ **5432** غير مستخدم من برنامج آخر.
- إذا غيرت كلمة المرور أو اسم المستخدم، عدّل `DATABASE_URL` في `.env` ليطابقها.

بعد تشغيل PostgreSQL وتصحيح `.env`، أعد تشغيل السيرفر:

```bash
cd backend
npm run start:dev
```
