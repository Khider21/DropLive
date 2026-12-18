# DropLive

مشروع بسيط لمشاركة الصور بالزمن الحقيقي باستخدام Express وMongoDB وCloudinary وSocket.IO.

## المميزات

- رفع صور JPEG / PNG / WEBP بحجم أقصى 5MB باستخدام Multer.
- حفظ الصورة في Cloudinary وبياناتها في MongoDB.
- عرض الصور وحذفها وتحديثها من خلال REST API.
- تحديث كل المتصفحات مباشرة عند الإضافة أو التحديث أو الحذف.
- عرض عدد المستخدمين المتصلين.
- جلب اقتباس عشوائي من Public API باستخدام Axios.
- واجهة HTML وCSS وJavaScript بسيطة (تم إنشاؤها بمساعدة ChatGPT).

## التشغيل

1. ثبّت Node.js وشغّل MongoDB محلياً، أو استخدم MongoDB Atlas.
2. أنشئ حساب Cloudinary وخذ بيانات الاتصال.
3. انسخ `.env.example` إلى ملف جديد اسمه `.env` وضع بياناتك الحقيقية.
4. ثبّت الحزم وشغّل المشروع:

```bash
npm install
npm run dev
```

5. افتح `http://localhost:3000`.

## نقاط الـ API

| Method | URL | الوصف |
| --- | --- | --- |
| GET | `/api/items` | جلب جميع العناصر |
| POST | `/api/items` | رفع عنصر جديد (`title`, `description`, `file`) |
| PUT | `/api/items/:id` | تحديث البيانات والصورة اختيارياً |
| DELETE | `/api/items/:id` | حذف العنصر والصورة من Cloudinary |
| GET | `/api/items/quote` | جلب اقتباس من Public API |

يمكن تجربة التحديث عبر Postman باستخدام `form-data`، لأن الواجهة تركّز على المتطلبات الأساسية: الرفع والعرض والحذف والتحديث المباشر.
