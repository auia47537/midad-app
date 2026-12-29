# مِداد — Midad Workspace

<p align="center">
  <img src="web/assets/logo.png" width="104" alt="Midad Logo" />
</p>

<p align="center">
  <strong>تطبيق مساحة عمل متكامل شبيه بـ Notion للملاحظات والمهام وقواعد البيانات — يعمل بالكامل بدون إنترنت (Android APK + Web).</strong>
</p>

---

## ✨ أبرز المميزات (Features)

- **محرر كتل ذكي (Block Editor)** شبيه بـ Notion:
  - قائمة أوامر سريعة بكتابة **`/`** في أي سطر
  - اختصارات Markdown تلقائية: `# ` للعناوين، `- ` للقوائم النقطية، `1. ` للمرقمة، `[] ` للمهام، `> ` للاقتباسات، `---` للفاصل، ```` ``` ```` للكود
  - أنواع كتل متعددة: نص، عناوين (H1/H2/H3)، قوائم مهام (To-do)، قوائم نقطية ومرقمة، قوائم منسدلة (Toggle)، اقتباسات، صناديق تنبيه (Callouts) بألوان وأيقونات قابلة للتغيير، كود برمجي مع زر نسخ، جداول بسيطة قابلة للتعديل، صور (رفع من الهاتف أو رابط)، إشارات مرجعية، وروابط صفحات فرعية!
  - سحب وإفلات لإعادة ترتيب الكتل (ومع أزرار ↑ ↓ في شريط الهاتف السفلي)
  - شريط تنسيق عائم عند تحديد النص (عريض، مائل، خط سفلي، يتوسطه خط، كود، تظليل، رابط، ألوان)
- **قواعد بيانات تفاعلية (Interactive Databases)** بـ 3 طرق عرض:
  - **جدول (Table View)** مع حالة، أولوية، تصنيف، موعد تسليم
  - **لوحة كانبان (Kanban Board)** مع سحب وإفلات أو أزرار نقل سريعة
  - **قائمة (List View)** مع شريط نسبة الإنجاز وبحث وتصفية
- **تنظيم كامل للصفحات**:
  - شجرة صفحات متداخلة لا نهائية (Nested Subpages)
  - قسم **المفضلة (Favorites)** و**سلة المهملات (Trash)** مع إمكانية الاستعادة
  - بحث سريع فوري (`Ctrl+K` / زر البحث)
  - أغلفة جاهزة (تشمل غلاف Sandstone مخصص) + رفع غلاف من الجهاز + منتقي أيقونات Emoji
  - **مكتبة قوالب جاهزة** (اجتماعات، مشاريع، خطة يومية، ملخص دراسي، كتب، مخطط أسبوعي)
  - خيارات صفحة: نوع الخط (افتراضي / كلاسيكي / أحادي)، خط صغير، عرض كامل، قفل الصفحة
- **دعم ثنائي اللغة ومظهرين**:
  - عربي كامل (`RTL`) وإنجليزي (`LTR`) بضغطة زر
  - وضع ليلي (Dark Mode) ونهاري (Light Mode) متزامنين تلقائياً مع شريط الحالة في أندرويد
- **الخصوصية والنسخ الاحتياطي**:
  - حفظ محلي فوري يعمل بدون إنترنت (`localStorage`)
  - تصدير واستيراد نسخة احتياطية كاملة `JSON`
  - تصدير ومشاركة أي صفحة بصيغة `Markdown` أو `HTML`

---

## 📁 هيكل المشروع (Project Structure)

```text
midad-app/
├── web/                         # تطبيق الويب (HTML + CSS + Vanilla JS)
│   ├── index.html
│   ├── css/styles.css
│   ├── js/
│   │   ├── i18n.js              # الترجمة العربية والإنجليزية
│   │   ├── data.js              # البيانات الافتراضية والقوالب والأغلفة
│   │   ├── storage.js           # الحفظ المحلي، التراجع/الإعادة، التصدير
│   │   ├── database.js          # قاعدة البيانات (جدول / كانبان / قائمة)
│   │   ├── editor.js            # محرر الكتل وأوامر /
│   │   └── app.js               # التحكم الرئيسي بالتطبيق
│   └── assets/                  # الشعار والغلاف الافتراضي
├── android/                     # مشروع Android Studio / Gradle كامل
│   └── app/src/main/
│       ├── AndroidManifest.xml
│       ├── java/app/midad/workspace/MainActivity.java
│       ├── res/                 # أيقونات التطبيق وSplash Screen والثيمات
│       └── assets/www/          # نسخة مدمجة من مجلد web/
├── scripts/
│   └── build-apk.sh             # سكربت بناء وتوقيع APK بأمر واحد
├── dist/
│   └── Midad-v1.0.0.apk         # ملف APK الجاهز للتثبيت
└── .github/workflows/
    └── build-apk.yml            # بناء APK تلقائي عبر GitHub Actions
```

---

## 🚀 رفع المشروع على GitHub

```bash
cd midad-app
git init
git add .
git commit -m "feat: initial release of Midad Workspace v1.0.0"
git branch -M main
git remote add origin https://github.com/USERNAME/midad-app.git
git push -u origin main
```

عند رفع المشروع على GitHub، سيعمل ملف `.github/workflows/build-apk.yml` تلقائياً لبناء نسخة `Midad-v1.0.0.apk` ضمن تبويب **Actions → Artifacts**.

---

## 🔨 بناء APK محلياً

بوجود Android SDK (platform 35 & build-tools 35.0.0) و JDK 17+:

```bash
chmod +x scripts/build-apk.sh
./scripts/build-apk.sh
```

أو افتح مجلد `android/` مباشرة داخل **Android Studio** واضغط **Build → Build APK(s)**.

---

## 📄 الرخصة (License)

MIT License © 2026 Midad Workspace
