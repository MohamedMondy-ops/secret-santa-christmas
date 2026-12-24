# Secret Santa — سكرت سنتا 🎄🎁

🌐 **Live Website (GitHub Pages):** https://mohamedmondy-ops.github.io/secret-santa-christmas/

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMohamedMondy-ops%2Fsecret-santa-christmas&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,APP_SECRET&project-name=secret-santa-christmas)

تطبيق **سكرت سنتا (Secret Santa)** بأجواء الكريسمس لقرعة هدايا عشوائية من شيت الأسماء بحساب خاص (`username` + `password`) لكل مشارك وخصوصية تامة 100%.

A festive, privacy-first **Secret Santa Christmas Gift Exchange** web application built with **Next.js (App Router)**, **Supabase PostgreSQL**, and **Vercel**.

---

## المميزات — Highlights

- **استيراد الشيت بسهولة:** رفع ملفات **Excel (`.xlsx` / `.xls`) و CSV** أو لصق رابط **Google Sheets** عام أو لصق الأسماء مباشرة، مع شيت Excel تجريبي جاهز للتحميل من داخل التطبيق.
- **قرعة عشوائية آمنة (`crypto.randomInt`):** تضمن ألا يحصل أي شخص على اسمه، مع خيار منع التبادل المتبادل (`A ↔ B`).
- **حساب شخصي لكل مشارك:** يولّد النظام `username` و `password` لكل شخص (تُحفظ مشفّرة بـ `scrypt`) مع تحميل ملف Excel/CSV للحسابات ورسائل واتساب جاهزة للنسخ — **بدون كشف من سيشتري لمن حتى للمنظّم نفسه**.
- **أجواء الكريسمس وفتح الظرف المختوم:** تصميم شتوي دافئ، ثلج متساقط، أنوار احتفالية، ظرف مختوم بالشمع الذهبي مع نغمة احتفالية، زر إخفاء الاسم مؤقتاً، وقسم سري لكتابة تلميحات الهدية.
- **حماية صارمة للبيانات:** تفعيل **Row Level Security (RLS)** على جميع جداول Supabase وإجراء كل الاستعلامات من الخادم فقط عبر جلسات `HttpOnly` موقّعة بـ HMAC-SHA256.

---

## النشر والربط مع Supabase و Vercel (دقيقتين فقط)

### 1. تجهيز قاعدة بيانات Supabase
1. أنشئ مشروعاً مجانياً على [Supabase](https://supabase.com/dashboard).
2. افتح **SQL Editor** وانسخ محتوى الملف [`supabase/schema.sql`](supabase/schema.sql) واضغط **Run**.
3. من **Project Settings → API** انسخ:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. النشر على Vercel بضغطة واحدة
اضغط على زر **Deploy with Vercel** في أعلى الصفحة (أو استورد المستودع من [vercel.com/new](https://vercel.com/new)) وأضف المتغيرات الأربعة:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | مفتاح `anon` العام |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح `service_role` السري (للسيرفر فقط) |
| `APP_SECRET` | أي نص عشوائي طويل (32+ حرف) لتوقيع جلسات الدخول |

---

## التشغيل المحلي — Local Development

```bash
npm install
npm run dev
```

افتح `http://localhost:3000`. عند عدم وجود متغيرات Supabase محلياً، يعمل التطبيق تلقائياً في وضع المعاينة المحلي (`.data/secret-santa-local.json`) لتجربة كل الميزات فوراً.
