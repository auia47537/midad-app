/* ============================================================
   Midad — Default Workspace Seed Data, Covers, Emojis & Templates
   ============================================================ */
(function () {
  function uid(prefix) {
    return (prefix || "id") + "_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  const COVERS = [
    { id: "sandstone", label: "Sandstone", css: "url('assets/cover-sandstone.jpg')" },
    { id: "warm-linen", label: "Warm Linen", css: "linear-gradient(135deg, #e7dfd5 0%, #c9b79c 55%, #a89279 100%)" },
    { id: "ink-slate", label: "Ink Slate", css: "linear-gradient(135deg, #2b2d30 0%, #414852 50%, #1c1e21 100%)" },
    { id: "ocean-mist", label: "Ocean Mist", css: "linear-gradient(135deg, #5d8aa8 0%, #3b6978 55%, #204051 100%)" },
    { id: "sage-calm", label: "Sage Calm", css: "linear-gradient(135deg, #b8c6b8 0%, #7d9684 55%, #516b5a 100%)" },
    { id: "terracotta", label: "Terracotta", css: "linear-gradient(135deg, #e6b89c 0%, #c97b63 55%, #8c4a3e 100%)" },
    { id: "amber-dusk", label: "Amber Dusk", css: "linear-gradient(135deg, #f0d290 0%, #d49a6a 55%, #7c5240 100%)" },
    { id: "muted-steel", label: "Muted Steel", css: "linear-gradient(135deg, #cfd8dc 0%, #90a4ae 55%, #546e7a 100%)" },
    { id: "sand-rose", label: "Sand Rose", css: "linear-gradient(135deg, #ebd6d3 0%, #cfa7a4 55%, #997371 100%)" }
  ];

  const EMOJIS = [
    "📝", "📚", "🎯", "✅", "💡", "🚀", "📌",
    "🗂️", "📅", "🧠", "⚡", "🔥", "💼", "🎨",
    "🛠️", "💻", "📱", "🌍", "🧭", "📈", "🏆",
    "☕", "🌿", "✨", "🔍", "🔒", "📖", "🎓",
    "🧩", "🎬", "🎧", "🏠", "✈️", "💰", "❤️",
    "⭐", "🗒️", "📊", "🧾", "💬", "🔔", "🧪"
  ];

  const CALLOUT_COLORS = ["gray", "blue", "green", "yellow", "orange", "red", "pink", "brown"];

  function createStarterWorkspace() {
    const now = Date.now();
    return {
      version: 1,
      activePageId: "page_welcome",
      expandedIds: ["page_welcome", "page_projects"],
      pages: [
        {
          id: "page_welcome",
          parentId: null,
          title: "مرحباً بك في مِداد",
          description: "مساحة عملك الشاملة لكتابة الملاحظات، تنظيم الأفكار، وإدارة المهام — بدون إنترنت وبسرعة فائقة.",
          icon: "🖋️",
          cover: "url('assets/cover-sandstone.jpg')",
          favorite: true,
          font: "sans",
          smallText: false,
          fullWidth: false,
          locked: false,
          trashed: false,
          updatedAt: now,
          blocks: [
            {
              id: uid("b"),
              type: "callout",
              icon: "💡",
              color: "blue",
              content: "اكتب الرمز <strong>/</strong> في أي سطر لفتح قائمة الأوامر السريعة (عناوين، قوائم مهام، قوائم منسدلة، جداول، كود، تنبيهات، صور، وقواعد بيانات)."
            },
            {
              id: uid("b"),
              type: "h2",
              content: "خطواتك الأولى في مِداد"
            },
            {
              id: uid("b"),
              type: "todo",
              checked: true,
              content: "افتح القائمة الجانبية لاستعراض صفحاتك ومفضلتك"
            },
            {
              id: uid("b"),
              type: "todo",
              checked: false,
              content: "جرّب كتابة <code>/</code> في سطر جديد لإضافة قائمة منسدلة أو جدول مهام"
            },
            {
              id: uid("b"),
              type: "todo",
              checked: false,
              content: "بدّل بين الوضع الليلي والنهاري أو بين العربية والإنجليزية من أسفل القائمة"
            },
            {
              id: uid("b"),
              type: "todo",
              checked: false,
              content: "صدّر نسخة احتياطية JSON لبياناتك أو شارك أي صفحة بصيغة Markdown"
            },
            {
              id: uid("b"),
              type: "divider"
            },
            {
              id: uid("b"),
              type: "h2",
              content: "اختصارات الكتابة السريعة"
            },
            {
              id: uid("b"),
              type: "toggle",
              open: true,
              content: "اضغط هنا لرؤية اختصارات Markdown المدعومة",
              childrenText: "• اكتب <b># </b> ثم مسافة لتحويل السطر إلى عنوان رئيسي (H1)\n• اكتب <b>## </b> ثم مسافة لعنوان فرعي (H2)\n• اكتب <b>- </b> لقائمة نقطية أو <b>1. </b> لقائمة مرقمة\n• اكتب <b>[] </b> لمربع مهام (To-do)\n• اكتب <b>&gt; </b> لاقتباس، أو <b>---</b> لفاصل أفقي"
            },
            {
              id: uid("b"),
              type: "quote",
              content: "الأفكار الرائعة لا تنتظر؛ دوّنها أولاً، ثم نظّمها ونفّذها بهدوء."
            },
            {
              id: uid("b"),
              type: "h2",
              content: "معاينة سريعة لقاعدة البيانات"
            },
            {
              id: uid("b"),
              type: "database",
              db: {
                title: "مهام هذا الأسبوع",
                view: "table",
                rows: [
                  {
                    id: uid("r"),
                    title: "إعداد خطة المحتوى الشهري",
                    status: "done",
                    priority: "high",
                    tag: "عمل",
                    due: "2026-12-28"
                  },
                  {
                    id: uid("r"),
                    title: "تحديث تصميم صفحة البداية",
                    status: "in_progress",
                    priority: "medium",
                    tag: "تصميم",
                    due: "2026-12-30"
                  },
                  {
                    id: uid("r"),
                    title: "مراجعة قائمة الكتب والقراءة",
                    status: "todo",
                    priority: "low",
                    tag: "شخصي",
                    due: "2027-01-03"
                  }
                ]
              }
            }
          ]
        },
        {
          id: "page_projects",
          parentId: null,
          title: "المشاريع والمهام",
          description: "متابعة كل المهام والمشاريع بعروض الجدول والكانبان والقائمة.",
          icon: "🎯",
          cover: "linear-gradient(135deg, #2b2d30 0%, #414852 50%, #1c1e21 100%)",
          favorite: true,
          font: "sans",
          smallText: false,
          fullWidth: true,
          locked: false,
          trashed: false,
          updatedAt: now - 3600000,
          blocks: [
            {
              id: uid("b"),
              type: "database",
              db: {
                title: "لوحة المشاريع الرئيسية",
                view: "board",
                rows: [
                  {
                    id: uid("r"),
                    title: "إطلاق تطبيق مِداد للأندرويد",
                    status: "done",
                    priority: "high",
                    tag: "تطوير",
                    due: "2026-12-29"
                  },
                  {
                    id: uid("r"),
                    title: "توثيق ملفات المشروع على GitHub",
                    status: "in_progress",
                    priority: "high",
                    tag: "توثيق",
                    due: "2026-12-30"
                  },
                  {
                    id: uid("r"),
                    title: "تصميم قوالب دراسية إضافية",
                    status: "in_progress",
                    priority: "medium",
                    tag: "تصميم",
                    due: "2027-01-02"
                  },
                  {
                    id: uid("r"),
                    title: "كتابة ملخص الاجتماع الأسبوعي",
                    status: "todo",
                    priority: "medium",
                    tag: "إدارة",
                    due: "2027-01-04"
                  },
                  {
                    id: uid("r"),
                    title: "تنظيم ملفات المصادر والمراجع",
                    status: "todo",
                    priority: "low",
                    tag: "شخصي",
                    due: "2027-01-07"
                  }
                ]
              }
            }
          ]
        },
        {
          id: "page_meeting",
          parentId: "page_projects",
          title: "ملاحظات الاجتماع الأسبوعي",
          description: "أجندة الاجتماع والقرارات والمتابعات.",
          icon: "📅",
          cover: null,
          favorite: false,
          font: "sans",
          smallText: false,
          fullWidth: false,
          locked: false,
          trashed: false,
          updatedAt: now - 7200000,
          blocks: [
            { id: uid("b"), type: "callout", icon: "🗓️", color: "yellow", content: "التاريخ: الإثنين — الساعة 10:00 صباحاً | الحضور: فريق المنتج والتطوير" },
            { id: uid("b"), type: "h2", content: "جدول الأعمال" },
            { id: uid("b"), type: "numbered", content: "مراجعة ما تم إنجازه الأسبوع الماضي" },
            { id: uid("b"), type: "numbered", content: "تحديد أولويات الإصدار القادم" },
            { id: uid("b"), type: "numbered", content: "مناقشة ملاحظات المستخدمين" },
            { id: uid("b"), type: "h2", content: "المهام المطلوبة بعد الاجتماع" },
            { id: uid("b"), type: "todo", checked: false, content: "إرسال ملخص القرارات للفريق" },
            { id: uid("b"), type: "todo", checked: false, content: "تحديث لوحة الكانبان بالمواعيد الجديدة" }
          ]
        },
        {
          id: "page_daily",
          parentId: null,
          title: "المفكرة اليومية",
          description: "خطط ليومك، دوّن أهم ٣ أولويات، وتابع عاداتك.",
          icon: "☕",
          cover: "linear-gradient(135deg, #e7dfd5 0%, #c9b79c 55%, #a89279 100%)",
          favorite: false,
          font: "sans",
          smallText: false,
          fullWidth: false,
          locked: false,
          trashed: false,
          updatedAt: now - 10800000,
          blocks: [
            { id: uid("b"), type: "h2", content: "أهم 3 أولويات اليوم" },
            { id: uid("b"), type: "todo", checked: false, content: "إنهاء المهمة الأهم في بداية اليوم (Focus Block)" },
            { id: uid("b"), type: "todo", checked: false, content: "قراءة 20 صفحة أو مراجعة كورس تعليمي" },
            { id: uid("b"), type: "todo", checked: false, content: "ممارسة الرياضة لمدة 30 دقيقة" },
            { id: uid("b"), type: "h2", content: "متابعة العادات الأسبوعية" },
            {
              id: uid("b"),
              type: "table",
              rows: [
                ["العادة", "الهدف", "الحالة"],
                ["شرب الماء", "2 لتر يومياً", "✅"],
                ["تدوين الملاحظات", "10 دقائق مساءً", "✅"],
                ["النوم المبكر", "قبل 11:30 مساءً", "⏳"]
              ]
            },
            { id: uid("b"), type: "h2", content: "ملاحظات سريعة وأفكار" },
            { id: uid("b"), type: "text", content: "" }
          ]
        },
        {
          id: "page_code_notes",
          parentId: "page_welcome",
          title: "مقتطفات برمجية وتقنية",
          description: "مرجع سريع للأوامر والأكواد التي أستخدمها باستمرار.",
          icon: "💻",
          cover: null,
          favorite: false,
          font: "mono",
          smallText: false,
          fullWidth: false,
          locked: false,
          trashed: false,
          updatedAt: now - 14400000,
          blocks: [
            { id: uid("b"), type: "h2", content: "أوامر Git الأساسية" },
            {
              id: uid("b"),
              type: "code",
              lang: "bash",
              content: "git init\ngit add .\ngit commit -m \"feat: initial Midad app\"\ngit branch -M main\ngit remote add origin https://github.com/USERNAME/midad-app.git\ngit push -u origin main"
            },
            { id: uid("b"), type: "bookmark", url: "https://github.com", title: "GitHub — استضافة ومشاركة المشاريع البرمجية" }
          ]
        },
        {
          id: "page_reading",
          parentId: null,
          title: "قائمة القراءة والكتب",
          description: "الكتب والمقالات التي أقرأها مع أهم الاقتباسات.",
          icon: "📚",
          cover: "linear-gradient(135deg, #b8c6b8 0%, #7d9684 55%, #516b5a 100%)",
          favorite: false,
          font: "serif",
          smallText: false,
          fullWidth: false,
          locked: false,
          trashed: false,
          updatedAt: now - 18000000,
          blocks: [
            { id: uid("b"), type: "callout", icon: "📖", color: "green", content: "القراءة ليست لملء الوقت، بل لفتح نوافذ جديدة للتفكير والإبداع." },
            { id: uid("b"), type: "bullet", content: "العادات الذرية — جيمس كلير (مكتمل ⭐)" },
            { id: uid("b"), type: "bullet", content: "العمل العميق — كال نيوبورت (قيد القراءة)" },
            { id: uid("b"), type: "bullet", content: "صناعة العقل الثاني — تياجو فورتي (قريباً)" }
          ]
        }
      ]
    };
  }

  const TEMPLATES = [
    {
      id: "tpl_meeting",
      icon: "📅",
      titleAr: "ملاحظات اجتماع",
      titleEn: "Meeting Notes",
      descAr: "أجندة مرتبة، نقاط النقاش، وقائمة المهام التالية.",
      descEn: "Structured agenda, discussion points, and action items.",
      build: (lang) => ({
        title: lang === "ar" ? "ملاحظات اجتماع جديد" : "New Meeting Notes",
        icon: "📅",
        blocks: [
          { id: uid("b"), type: "callout", icon: "🗓️", color: "blue", content: lang === "ar" ? "التاريخ: اليوم | الحضور: ..." : "Date: Today | Attendees: ..." },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "جدول الأعمال" : "Agenda" },
          { id: uid("b"), type: "bullet", content: lang === "ar" ? "النقطة الأولى" : "Topic 1" },
          { id: uid("b"), type: "bullet", content: lang === "ar" ? "النقطة الثانية" : "Topic 2" },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "القرارات" : "Decisions" },
          { id: uid("b"), type: "text", content: "" },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "المهام المطلوبة" : "Action Items" },
          { id: uid("b"), type: "todo", checked: false, content: lang === "ar" ? "متابعة التنفيذ" : "Follow up on next steps" }
        ]
      })
    },
    {
      id: "tpl_project",
      icon: "🎯",
      titleAr: "متتبع المشاريع",
      titleEn: "Project Tracker",
      descAr: "لوحة كانبان وجدول مهام مع الأولويات والمواعيد.",
      descEn: "Kanban board & task table with priorities and due dates.",
      build: (lang) => ({
        title: lang === "ar" ? "مشروع جديد" : "New Project",
        icon: "🎯",
        cover: "linear-gradient(135deg, #2b2d30 0%, #414852 50%, #1c1e21 100%)",
        fullWidth: true,
        blocks: [
          { id: uid("b"), type: "callout", icon: "🚀", color: "green", content: lang === "ar" ? "الهدف الرئيسي للمشروع: اكتب هنا ملخصاً واضحاً للنتيجة المتوقعة." : "Project Goal: Write a clear summary of the desired outcome." },
          {
            id: uid("b"),
            type: "database",
            db: {
              title: lang === "ar" ? "مهام المشروع" : "Project Tasks",
              view: "board",
              rows: [
                { id: uid("r"), title: lang === "ar" ? "التخطيط الأولي" : "Initial planning", status: "done", priority: "high", tag: lang === "ar" ? "تخطيط" : "Plan", due: "" },
                { id: uid("r"), title: lang === "ar" ? "تنفيذ النموذج الأول" : "Build first draft", status: "in_progress", priority: "high", tag: lang === "ar" ? "تنفيذ" : "Build", due: "" },
                { id: uid("r"), title: lang === "ar" ? "المراجعة النهائية" : "Final review", status: "todo", priority: "medium", tag: lang === "ar" ? "مراجعة" : "QA", due: "" }
              ]
            }
          }
        ]
      })
    },
    {
      id: "tpl_daily",
      icon: "☀️",
      titleAr: "خطة يومية",
      titleEn: "Daily Planner",
      descAr: "أهم 3 أولويات، جدول اليوم، وتدوين الامتنان.",
      descEn: "Top 3 priorities, schedule, and evening reflection.",
      build: (lang) => ({
        title: lang === "ar" ? "خطة اليوم" : "Daily Plan",
        icon: "☀️",
        cover: "linear-gradient(135deg, #f0d290 0%, #d49a6a 55%, #7c5240 100%)",
        blocks: [
          { id: uid("b"), type: "h2", content: lang === "ar" ? "أهم 3 أولويات" : "Top 3 Priorities" },
          { id: uid("b"), type: "todo", checked: false, content: "" },
          { id: uid("b"), type: "todo", checked: false, content: "" },
          { id: uid("b"), type: "todo", checked: false, content: "" },
          { id: uid("b"), type: "divider" },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "تأمل وملاحظات المساء" : "Evening Reflection" },
          { id: uid("b"), type: "quote", content: "" }
        ]
      })
    },
    {
      id: "tpl_study",
      icon: "🎓",
      titleAr: "ملخص دراسي",
      titleEn: "Study Notes",
      descAr: "مفاهيم أساسية، أسئلة مراجعة قابلة للطي، ومراجع.",
      descEn: "Key concepts, collapsible quiz toggles, and references.",
      build: (lang) => ({
        title: lang === "ar" ? "ملخص الدرس / المحاضرة" : "Lecture Study Notes",
        icon: "🎓",
        font: "serif",
        blocks: [
          { id: uid("b"), type: "callout", icon: "📌", color: "yellow", content: lang === "ar" ? "المادة: ... | الفصل: ..." : "Course: ... | Chapter: ..." },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "الأفكار الرئيسية" : "Key Concepts" },
          { id: uid("b"), type: "bullet", content: "" },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "أسئلة للمراجعة الذاتية" : "Self-Review Questions" },
          { id: uid("b"), type: "toggle", open: false, content: lang === "ar" ? "السؤال الأول — اضغط لرؤية الإجابة" : "Question 1 — click to reveal answer", childrenText: lang === "ar" ? "اكتب الإجابة المختصرة هنا..." : "Write the concise answer here..." }
        ]
      })
    },
    {
      id: "tpl_books",
      icon: "📚",
      titleAr: "قائمة كتب ومقالات",
      titleEn: "Reading List",
      descAr: "نظّم الكتب التي تقرأها وأبرز الاقتباسات.",
      descEn: "Track books, articles, and memorable quotes.",
      build: (lang) => ({
        title: lang === "ar" ? "مكتبة القراءة" : "Reading Library",
        icon: "📚",
        cover: "linear-gradient(135deg, #b8c6b8 0%, #7d9684 55%, #516b5a 100%)",
        blocks: [
          {
            id: uid("b"),
            type: "table",
            rows: [
              [lang === "ar" ? "الكتاب" : "Title", lang === "ar" ? "المؤلف" : "Author", lang === "ar" ? "التقييم" : "Rating"],
              ["...", "...", "⭐⭐⭐⭐⭐"],
              ["...", "...", "⭐⭐⭐⭐"]
            ]
          },
          { id: uid("b"), type: "h2", content: lang === "ar" ? "اقتباسات أعجبتني" : "Favorite Quotes" },
          { id: uid("b"), type: "quote", content: "" }
        ]
      })
    },
    {
      id: "tpl_weekly",
      icon: "🗓️",
      titleAr: "المخطط الأسبوعي",
      titleEn: "Weekly Planner",
      descAr: "توزيع واضح لأهداف ومهام الأسبوع كامل.",
      descEn: "Clean layout to map out goals for the entire week.",
      build: (lang) => ({
        title: lang === "ar" ? "مخطط الأسبوع" : "Weekly Planner",
        icon: "🗓️",
        blocks: [
          { id: uid("b"), type: "callout", icon: "🎯", color: "orange", content: lang === "ar" ? "هدف الأسبوع الأهم: ..." : "Main Goal of the Week: ..." },
          { id: uid("b"), type: "h3", content: lang === "ar" ? "السبت - الأحد" : "Saturday - Sunday" },
          { id: uid("b"), type: "todo", checked: false, content: "" },
          { id: uid("b"), type: "h3", content: lang === "ar" ? "الإثنين - الثلاثاء" : "Monday - Tuesday" },
          { id: uid("b"), type: "todo", checked: false, content: "" },
          { id: uid("b"), type: "h3", content: lang === "ar" ? "الأربعاء - الخميس" : "Wednesday - Thursday" },
          { id: uid("b"), type: "todo", checked: false, content: "" }
        ]
      })
    }
  ];

  window.MidadData = {
    uid,
    COVERS,
    EMOJIS,
    CALLOUT_COLORS,
    createStarterWorkspace,
    TEMPLATES
  };
})();
