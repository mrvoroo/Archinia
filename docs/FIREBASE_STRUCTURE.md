# هيكل قاعدة البيانات في Firebase Firestore

هيكل منظم ومقروء لجميع البيانات مع الحفاظ على إمكانية الاستعلام والأداء.

---

## المجموعات الرئيسية (Top-Level Collections)

### 1. `users`
مستند واحد لكل مستخدم، معرّف المستند = `userId` (نفس UID من Firebase Auth).

| الحقل | النوع | الوصف |
|--------|------|--------|
| `email` | string | البريد الإلكتروني |
| `username` | string \| null | اسم فريد لعرض البورتفوليو (مثل: yourname) |
| `createdAt` | timestamp | تاريخ الإنشاء |
| `updatedAt` | timestamp | آخر تحديث |

**ملاحظة:** إنشاء المستند يتم عند أول تسجيل دخول (بعد إنشاء الحساب في Auth).

```
users/
  {userId}/
    email: "user@example.com"
    username: "johndoe"
    createdAt: Timestamp
    updatedAt: Timestamp
```

---

### 2. `profiles`
ملف شخصي واحد لكل مستخدم. معرّف المستند = `userId` (نفس مستخدم Auth).

| الحقل | النوع | الوصف |
|--------|------|--------|
| `fullNameAr` | string \| null | الاسم بالعربية |
| `fullNameEn` | string \| null | الاسم بالإنجليزية |
| `avatarUrl` | string \| null | رابط الصورة الشخصية |
| `bio` | string \| null | السيرة المختصرة |
| `specialization` | string \| null | التخصص (عمارة، تخطيط، إلخ) |
| `yearOrExperience` | string \| null | السنة الدراسية أو مستوى الخبرة |
| `university` | string \| null | الجامعة/المؤسسة |
| `phone` | string \| null | الهاتف |
| `website` | string \| null | الموقع الشخصي |
| `linkedinUrl` | string \| null | LinkedIn |
| `instagramUrl` | string \| null | Instagram |
| `behanceUrl` | string \| null | Behance |
| `pinterestUrl` | string \| null | Pinterest |
| `city` | string \| null | المدينة |
| `country` | string \| null | الدولة |
| `locale` | string | اللغة الافتراضية (ar \| en) |
| `isPublic` | boolean | البورتفوليو عام أم خاص |
| `createdAt` | timestamp | |
| `updatedAt` | timestamp | |

```
profiles/
  {userId}/
    fullNameEn: "John Doe"
    bio: "..."
    specialization: "Architecture"
    ...
```

---

### 3. `projects`
مشروع واحد لكل مستند. المعرّف = `projectId` (توليد تلقائي).

| الحقل | النوع | الوصف |
|--------|------|--------|
| `userId` | string | صاحب المشروع (مرجع للمستخدم) |
| `titleAr` | string \| null | عنوان المشروع (عربي) |
| `titleEn` | string \| null | عنوان المشروع (إنجليزي) |
| `description` | string \| null | الوصف التفصيلي |
| `projectType` | string \| null | نوع المشروع (residential, commercial, ...) |
| `category` | string \| null | تصنيف (academic, personal, competition, ...) |
| `completionDate` | string \| null | تاريخ الإنجاز (ISO date) |
| `location` | string \| null | الموقع |
| `area` | string \| null | المساحة/النطاق |
| `status` | string \| null | الحالة (design, built, concept, ...) |
| `designConcept` | string \| null | المفهوم التصميمي |
| `tags` | array of string | كلمات مفتاحية |
| `sortOrder` | number | ترتيب العرض |
| `isPublished` | boolean | منشور في البورتفوليو أم مسودة |
| `createdAt` | timestamp | |
| `updatedAt` | timestamp | |

**قواعد الأمان (Security Rules):** القراءة للمنشور فقط أو لصاحب المشروع. الكتابة لصاحب المشروع فقط.

```
projects/
  {projectId}/
    userId: "abc123"
    titleEn: "Residential Tower"
    description: "..."
    isPublished: true
    ...
```

---

### 4. المجموعة الفرعية: `projects/{projectId}/images`
صور مشروع واحد. معرّف المستند = `imageId` (توليد تلقائي).

| الحقل | النوع | الوصف |
|--------|------|--------|
| `url` | string | رابط الصورة |
| `thumbnailUrl` | string \| null | رابط المصغّر |
| `category` | string \| null | نوع الصورة (site_analysis, floor_plan, rendering, ...) |
| `caption` | string \| null | عنوان توضيحي |
| `sortOrder` | number | ترتيب الصورة |
| `isCover` | boolean | صورة الغلاف للمشروع |
| `createdAt` | timestamp | |

```
projects/
  {projectId}/
    ... (حقول المشروع)
    images/          ← subcollection
      {imageId}/
        url: "https://..."
        caption: "Site plan"
        sortOrder: 0
        isCover: true
        ...
```

---

## فهرس الاستعلام (Indexes) المطلوبة

1. **projects:** استعلام المشاريع حسب المستخدم مع ترتيب:
   - المجموعة: `projects`
   - الحقول: `userId` (Ascending), `sortOrder` (Ascending), `createdAt` (Descending)
   - عند أول تشغيل قد يظهر لك رابط في الـ Console لإنشاء الفهرس تلقائياً — اضغط عليه أو أنشئه من Firebase Console → Firestore → Indexes.
2. **users:** استعلام `where('username', '==', value)` لا يحتاج فهرس مركّب.

---

## خريطة سريعة

```
firestore
├── users/{userId}           ← مستخدم واحد = Auth UID
├── profiles/{userId}        ← نفس الـ userId
├── projects/{projectId}     ← مشاريع كل المستخدمين
│   └── images/{imageId}     ← صور المشروع
```

بهذا الهيكل البيانات تبقى منظمة، والاستعلام عن مشاريع مستخدم معين يكون بـ `projects.where('userId','==',uid)` وعرض البورتفوليو العام بـ `users.where('username','==',username)` ثم جلب الـ profile والمشاريع المنشورة.
