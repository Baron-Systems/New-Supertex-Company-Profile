# موقع نيو سوبرتكس — التشغيل والنشر

## التشغيل محليًا
```bash
npm install
cp .env.example .env            # ثم عدّل القيم (انظر أدناه)
npx prisma migrate deploy       # ينشئ قاعدة البيانات data/supertex.db
npm run build
npm start                       # http://localhost:3000
```
- الموقع: `/en` و `/ar`
- لوحة الإدارة: `/admin` — المنتجات، طلبات عروض الأسعار، بانرات السلايدر (`/admin/banners`)، صور الفئات (`/admin/categories`)، العلامات التجارية (`/admin/brands`)

## التشغيل بنسخة الإنتاج (سكربت جاهز)
```bash
./start-production.sh            # جلب آخر تحديث (git pull) ← تثبيت ← تحديث قاعدة البيانات ← build ← تشغيل على البورت 6873
./start-production.sh --no-pull  # بدون جلب تحديث: يشغّل الملفات الموجودة كما هي
./start-production.sh --pm2      # نفس الشيء لكن في الخلفية عبر pm2 (يعيد التشغيل تلقائيًا عند أي توقف)
./start-production.sh --skip-build   # تشغيل آخر build بدون إعادة بناء
PORT=8080 ./start-production.sh  # بورت آخر
./start-production.sh --http     # للتجربة فقط: يسمح بدخول الأدمن عبر http بدون HTTPS
```
- جلب التحديث يعمل إذا كان المجلد مستنسخًا من مستودع git (مثل GitHub). إذا فشل الجلب (لا يوجد إنترنت مثلًا) يكمل تشغيل النسخة الحالية مع تنبيه.
- السكربت يتحقق من نسخة Node ومن ملف `.env`، وينبّهك إذا كانت كلمة مرور الأدمن ما زالت التجريبية.
- يبني في مجلد `.next-prod` المنفصل، فيمكن تشغيله مع `npm run dev` في نفس الوقت بدون تعارض.
- دخول الأدمن في وضع الإنتاج يحتاج HTTPS (أو `localhost`). إذا فتحت الموقع عبر `http://IP:6873` لن يعمل الدخول إلا مع `--http`.

## إعداد ملف `.env`
| المتغير | الوصف |
|---|---|
| `ADMIN_USER` | اسم مستخدم الأدمن |
| `ADMIN_PASSWORD_HASH` | يُولَّد بالأمر: `npm run hash-password -- "كلمة-مرور-قوية"` ثم انسخ السطر الناتج |
| `SESSION_SECRET` | نص عشوائي طويل: `openssl rand -base64 48` |
| `DATABASE_URL` | اتركه `file:../data/supertex.db` |
| `SITE_URL` | `https://www.newsupertex.ps` |

> لتغيير كلمة المرور: ولّد hash جديدًا، ضعه في `.env`، ثم أعد تشغيل الموقع.

## النشر على VPS (Ubuntu)
1. ثبّت **Node.js 20 LTS أو أحدث** و `nginx` و `pm2` (`npm i -g pm2`).
2. انسخ المشروع إلى `/var/www/newsupertex` (بدون `node_modules` و `.next`).
3. داخل المجلد:
   ```bash
   ./start-production.sh --pm2
   pm2 startup    # مرة واحدة: نفّذ الأمر الذي يطبعه ليعمل الموقع تلقائيًا بعد إعادة تشغيل السيرفر
   ```
4. إعداد nginx:
   ```nginx
   server {
     server_name newsupertex.ps www.newsupertex.ps;
     client_max_body_size 8m;
     location / {
       proxy_pass http://127.0.0.1:6873;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $remote_addr;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```
5. شهادة HTTPS: `sudo certbot --nginx -d newsupertex.ps -d www.newsupertex.ps`
   (الكوكي الخاص بالأدمن يعمل على HTTPS فقط في وضع الإنتاج.)

## التحديث لاحقًا
```bash
./start-production.sh --pm2   # يجلب آخر تحديث تلقائيًا ثم يعيد البناء والتشغيل
```

## النسخ الاحتياطي (مهم)
كل بيانات المنتجات موجودة في مجلدين فقط — انسخهما احتياطيًا بشكل دوري:
- `data/` (قاعدة البيانات)
- `uploads/` (صور المنتجات)

مثال cron يومي:
```bash
0 3 * * * tar czf /root/backups/supertex-$(date +\%F).tgz -C /var/www/newsupertex data uploads
```

## ملاحظات
- طلبات عروض الأسعار تُحفظ في قاعدة البيانات وتظهر في `/admin/requests` مع عدّاد للطلبات الجديدة. الحد 5 طلبات في الساعة لكل عنوان، مع حقل مخفي لصد الرسائل الآلية.
- صورة المبنى في الواجهة `public/images/building.jpg` مقتطعة من غلاف ملف التعريف؛ استبدلها بصورة حقيقية بدقة أعلى عند توفرها (يُفضّل 1600px عرضاً).
- الصور المرفوعة: JPG / PNG / WebP بحد أقصى 5MB، ويُتحقق من نوع الملف الفعلي وليس الامتداد فقط.
- تسجيل الدخول يُقفل 15 دقيقة بعد 5 محاولات خاطئة من نفس العنوان.
- الشعارات (`public/logo.svg` للخلفيات الفاتحة، `public/logo-reversed.svg` للكحلي، `public/mark.png` للرمز) والألوان والخطوط مأخوذة من نظام التصميم «New Supertex».
- اللغة الافتراضية العربية: الرابط `/` يحوّل إلى `/ar`.
- رابط Threads غير مضاف — أضفه في `lib/site.ts` عند توفر رابط الحساب.
