# نسخة المشروع بدون Supabase

هذه النسخة من **Archinia** لا تحتوي على أي كود أو اعتماديات خاصة بـ Supabase.

## التشغيل

- **تسجيل الدخول:** على http://localhost:3000 فقط، استخدم:
  - البريد: admin@local.dev
  - كلمة المرور: admin
- **البيانات:** لا يوجد حفظ حقيقي (لا قاعدة بيانات). لوحة التحكم تعمل للتجربة لكن إنشاء المشاريع/الصور/الفيديو سيعطي رسالة أن الـ Backend غير مُعد.

## إضافة الريبو الجديدة

```bash
cd Architect-Portfolio-NoSupabase
git init
git add .
git commit -m "Initial commit - no Supabase"
git remote add origin <رابط الريبو الجديدة>
git push -u origin main
```

## استعادة Supabase لاحقاً

إذا أردت ربط قاعدة بيانات حقيقية لاحقاً، يمكنك إضافة Supabase كمشروع جديد وتنفيذ الـ schema ثم استبدال ملفات `frontend/src/lib/supabase*.ts` بالنسخ الأصلية من المشروع الأصلي.
