/* ============================================================
   Midad — Block-Based Notion Editor Engine
   Supports / slash commands, Markdown shortcuts, drag-and-drop,
   inline toolbar, toggles, callouts, code blocks, tables, images
   ============================================================ */
(function () {
  const SLASH_COMMANDS = [
    { type: "text", icon: "¶", titleAr: "نص عادي", titleEn: "Text", descAr: "فقرة كتابة بسيطة", descEn: "Just start writing plain text", keys: "text p paragraph نص فقرة" },
    { type: "h1", icon: "H1", titleAr: "عنوان رئيسي 1", titleEn: "Heading 1", descAr: "عنوان قسم كبير", descEn: "Big section heading", keys: "h1 heading title عنوان" },
    { type: "h2", icon: "H2", titleAr: "عنوان فرعي 2", titleEn: "Heading 2", descAr: "عنوان قسم متوسط", descEn: "Medium section heading", keys: "h2 heading عنوان فرعي" },
    { type: "h3", icon: "H3", titleAr: "عنوان 3", titleEn: "Heading 3", descAr: "عنوان قسم صغير", descEn: "Small section heading", keys: "h3 heading عنوان صغير" },
    { type: "todo", icon: "☑", titleAr: "قائمة مهام", titleEn: "To-do list", descAr: "تتبع المهام بمربع اختيار", descEn: "Track tasks with a checkbox", keys: "todo task check مهمه مهام قائمة" },
    { type: "bullet", icon: "•", titleAr: "قائمة نقطية", titleEn: "Bulleted list", descAr: "إنشاء قائمة بنقاط", descEn: "Create a simple bulleted list", keys: "bullet list قائمة نقطية" },
    { type: "numbered", icon: "1.", titleAr: "قائمة مرقمة", titleEn: "Numbered list", descAr: "إنشاء قائمة بأرقام تسلسلية", descEn: "Create a numbered list", keys: "number ordered list مرقمة" },
    { type: "toggle", icon: "▸", titleAr: "قائمة منسدلة", titleEn: "Toggle list", descAr: "إخفاء وإظهار التفاصيل بالضغط", descEn: "Expandable collapsible content", keys: "toggle collapse منسدلة طي" },
    { type: "quote", icon: "❝", titleAr: "اقتباس", titleEn: "Quote", descAr: "إبراز اقتباس أو فكرة مهمة", descEn: "Capture a quote", keys: "quote اقتباس" },
    { type: "callout", icon: "💡", titleAr: "صندوق تنبيه", titleEn: "Callout", descAr: "تمييز ملاحظة بلون وأيقونة", descEn: "Make writing stand out", keys: "callout note info تنبيه ملاحظة" },
    { type: "code", icon: "</>", titleAr: "كود برمجي", titleEn: "Code block", descAr: "عرض كود مع زر نسخ سريع", descEn: "Capture a code snippet", keys: "code snippet كود برمجة" },
    { type: "divider", icon: "—", titleAr: "فاصل أفقي", titleEn: "Divider", descAr: "خط فاصل بين الأقسام", descEn: "Visually divide blocks", keys: "divider line hr فاصل خط" },
    { type: "table", icon: "⊞", titleAr: "جدول بسيط", titleEn: "Simple table", descAr: "جدول صفوف وأعمدة قابل للتعديل", descEn: "Editable rows and columns", keys: "table grid جدول" },
    { type: "database", icon: "🗂️", titleAr: "قاعدة بيانات مهام", titleEn: "Tasks Database", descAr: "جدول + لوحة كانبان + قائمة", descEn: "Table, Kanban board & list views", keys: "database kanban board tasks مهام قاعدة كانبان" },
    { type: "image", icon: "🖼️", titleAr: "صورة", titleEn: "Image", descAr: "رفع صورة أو لصق رابط", descEn: "Upload or embed an image", keys: "image photo صورة" },
    { type: "bookmark", icon: "🔗", titleAr: "إشارة مرجعية", titleEn: "Web bookmark", descAr: "بطاقة رابط لموقع خارجي", descEn: "Save a link card", keys: "bookmark link url رابط" },
    { type: "subpage", icon: "📄", titleAr: "صفحة فرعية جديدة", titleEn: "New Subpage", descAr: "إنشاء صفحة داخل هذه الصفحة", descEn: "Nest a new page inside", keys: "subpage page صفحة فرعية" }
  ];

  function createBlock(type, overrides) {
    const base = {
      id: window.MidadData.uid("b"),
      type: type || "text",
      content: ""
    };
    if (type === "todo") base.checked = false;
    if (type === "toggle") { base.open = true; base.childrenText = ""; }
    if (type === "callout") { base.icon = "💡"; base.color = "blue"; }
    if (type === "code") { base.lang = "javascript"; }
    if (type === "image") { base.url = ""; base.caption = ""; }
    if (type === "bookmark") { base.url = ""; base.title = ""; }
    if (type === "table") {
      base.rows = [
        ["العمود 1", "العمود 2", "العمود 3"],
        ["", "", ""],
        ["", "", ""]
      ];
    }
    if (type === "database") {
      base.db = {
        title: "",
        view: "table",
        rows: [
          { id: window.MidadData.uid("r"), title: "", status: "todo", priority: "medium", tag: "", due: "" }
        ]
      };
    }
    return Object.assign(base, overrides || {});
  }

  function createEditorController(appApi) {
    const blocksList = document.getElementById("blocksList");
    const slashMenu = document.getElementById("slashMenu");
    const slashMenuList = document.getElementById("slashMenuList");
    const inlineToolbar = document.getElementById("inlineToolbar");
    const blockMenu = document.getElementById("blockMenu");
    const blockImageInput = document.getElementById("blockImageInput");

    let activeSlashBlockId = null;
    let activeSlashQuery = "";
    let slashSelectedIdx = 0;
    let contextBlockId = null;
    let focusedBlockId = null;
    let draggedBlockId = null;
    let pendingImageBlockId = null;

    function t(key) { return appApi.t(key); }
    function getPage() { return appApi.getActivePage(); }

    function placeholderFor(type) {
      switch (type) {
        case "h1": return t("h1Placeholder");
        case "h2": return t("h2Placeholder");
        case "h3": return t("h3Placeholder");
        case "todo": return t("todoPlaceholder");
        case "quote": return t("quotePlaceholder");
        case "callout": return t("calloutPlaceholder");
        case "code": return t("codePlaceholder");
        default: return t("textPlaceholder");
      }
    }

    function placeCaretAtEnd(el) {
      if (!el) return;
      el.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (e) {}
    }

    function focusBlockById(blockId, toEnd = true) {
      setTimeout(() => {
        const wrapper = blocksList.querySelector(`[data-block-id="${blockId}"]`);
        if (!wrapper) return;
        const target = wrapper.querySelector(".block-editable, pre[contenteditable]");
        if (target) {
          if (toEnd) placeCaretAtEnd(target);
          else target.focus();
          focusedBlockId = blockId;
        }
      }, 10);
    }

    // Slash Command Menu
    function getFilteredSlashItems() {
      const q = activeSlashQuery.trim().toLowerCase();
      if (!q) return SLASH_COMMANDS;
      return SLASH_COMMANDS.filter((item) =>
        item.titleAr.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.keys.toLowerCase().includes(q)
      );
    }

    function renderSlashItems() {
      const items = getFilteredSlashItems();
      if (slashSelectedIdx >= items.length) slashSelectedIdx = 0;
      slashMenuList.innerHTML = "";
      if (!items.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.padding = "14px";
        empty.textContent = t("noSearchResults");
        slashMenuList.appendChild(empty);
        return;
      }
      const lang = appApi.getLang();
      items.forEach((cmd, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slash-item" + (idx === slashSelectedIdx ? " selected" : "");
        btn.innerHTML = `
          <span class="slash-item-icon">${cmd.icon}</span>
          <span class="slash-item-meta">
            <span class="slash-item-title">${lang === "ar" ? cmd.titleAr : cmd.titleEn}</span>
            <span class="slash-item-desc">${lang === "ar" ? cmd.descAr : cmd.descEn}</span>
          </span>
        `;
        btn.addEventListener("mousedown", (e) => {
          e.preventDefault();
          applySlashCommand(cmd.type);
        });
        slashMenuList.appendChild(btn);
      });
    }

    function openSlashMenuFor(blockId, anchorEl) {
      activeSlashBlockId = blockId;
      activeSlashQuery = "";
      slashSelectedIdx = 0;
      renderSlashItems();
      slashMenu.classList.remove("hidden");

      const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: 24, bottom: 200, top: 180 };
      const menuW = Math.min(292, window.innerWidth - 20);
      const menuH = 310;
      let left = rect.left;
      if (left + menuW > window.innerWidth - 10) left = window.innerWidth - menuW - 10;
      if (left < 10) left = 10;
      let top = rect.bottom + 6;
      if (top + menuH > window.innerHeight - 54) {
        top = Math.max(12, rect.top - menuH - 6);
      }
      slashMenu.style.width = menuW + "px";
      slashMenu.style.left = left + "px";
      slashMenu.style.top = top + "px";
    }

    function closeSlashMenu() {
      slashMenu.classList.add("hidden");
      activeSlashBlockId = null;
      activeSlashQuery = "";
    }

    function isSlashMenuOpen() {
      return !slashMenu.classList.contains("hidden");
    }

    function applySlashCommand(type) {
      const page = getPage();
      if (!page || !activeSlashBlockId) return;
      const idx = page.blocks.findIndex((b) => b.id === activeSlashBlockId);
      if (idx === -1) return;

      closeSlashMenu();

      if (type === "subpage") {
        const current = page.blocks[idx];
        // Clean slash trigger text
        current.content = "";
        const sub = appApi.createPage({ parentId: page.id, title: t("untitled"), icon: "📄" });
        page.blocks.splice(idx + 1, 0, createBlock("pageLink", { targetId: sub.id }));
        appApi.touchAndSave(true);
        appApi.renderAll();
        return;
      }

      if (type === "bookmark") {
        const url = window.prompt(t("bookmarkUrlPrompt"), "https://");
        if (!url) { render(); return; }
        const title = window.prompt(t("bookmarkTitlePrompt"), url.replace(/^https?:\/\//, "")) || url;
        page.blocks[idx] = createBlock("bookmark", { url, title });
        appApi.touchAndSave(true);
        render();
        return;
      }

      const existing = page.blocks[idx];
      let cleaned = (existing.content || "").replace(/\/[^\/\s<]*$/, "").trim();
      const newBlock = createBlock(type, {
        id: existing.id,
        content: ["divider", "table", "database", "image", "bookmark"].includes(type) ? "" : cleaned
      });
      if (type === "table" && appApi.getLang() === "en") {
        newBlock.rows = [["Column 1", "Column 2", "Column 3"], ["", "", ""], ["", "", ""]];
      }
      if (type === "database") {
        newBlock.db.title = t("dbDefaultTitle");
      }
      page.blocks[idx] = newBlock;
      appApi.touchAndSave(true);
      render();
      if (type === "divider") {
        const next = createBlock("text");
        page.blocks.splice(idx + 1, 0, next);
        appApi.touchAndSave(false);
        render();
        focusBlockById(next.id);
      } else if (!["table", "database", "image"].includes(type)) {
        focusBlockById(newBlock.id);
      }
    }

    // Block Context Menu (⋮⋮)
    function openBlockMenu(blockId, anchorBtn) {
      contextBlockId = blockId;
      const rect = anchorBtn.getBoundingClientRect();
      blockMenu.classList.remove("hidden");
      const mw = 220;
      let left = rect.left;
      if (left + mw > window.innerWidth - 10) left = window.innerWidth - mw - 10;
      let top = rect.bottom + 4;
      if (top + 280 > window.innerHeight - 10) top = Math.max(10, rect.top - 270);
      blockMenu.style.left = Math.max(10, left) + "px";
      blockMenu.style.top = top + "px";
    }

    function closeBlockMenu() {
      blockMenu.classList.add("hidden");
      contextBlockId = null;
    }

    blockMenu.querySelectorAll("button[data-baction]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.baction;
        const page = getPage();
        if (!page || !contextBlockId) return;
        const idx = page.blocks.findIndex((b) => b.id === contextBlockId);
        if (idx === -1) return;
        const b = page.blocks[idx];

        if (action === "duplicate") {
          const clone = JSON.parse(JSON.stringify(b));
          clone.id = window.MidadData.uid("b");
          page.blocks.splice(idx + 1, 0, clone);
        } else if (action === "turn-text") {
          b.type = "text";
        } else if (action === "turn-h2") {
          b.type = "h2";
        } else if (action === "turn-todo") {
          b.type = "todo";
          b.checked = Boolean(b.checked);
        } else if (action === "turn-callout") {
          b.type = "callout";
          b.icon = b.icon || "💡";
          b.color = b.color || "blue";
        } else if (action === "move-up" && idx > 0) {
          [page.blocks[idx - 1], page.blocks[idx]] = [page.blocks[idx], page.blocks[idx - 1]];
        } else if (action === "move-down" && idx < page.blocks.length - 1) {
          [page.blocks[idx + 1], page.blocks[idx]] = [page.blocks[idx], page.blocks[idx + 1]];
        } else if (action === "delete") {
          page.blocks.splice(idx, 1);
          if (!page.blocks.length) page.blocks.push(createBlock("text"));
        }
        closeBlockMenu();
        appApi.touchAndSave(true);
        render();
      });
    });

    // Inline Formatting Toolbar
    function updateInlineToolbar() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.toString().trim()) {
        inlineToolbar.classList.add("hidden");
        return;
      }
      const anchor = sel.anchorNode;
      const el = anchor && anchor.nodeType === 3 ? anchor.parentElement : anchor;
      if (!el || !blocksList.contains(el) || !el.closest("[contenteditable='true']")) {
        inlineToolbar.classList.add("hidden");
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      inlineToolbar.classList.remove("hidden");
      const tw = inlineToolbar.offsetWidth || 280;
      let left = rect.left + rect.width / 2 - tw / 2;
      left = Math.max(8, Math.min(window.innerWidth - tw - 8, left));
      let top = rect.top - 44;
      if (top < 54) top = rect.bottom + 8;
      inlineToolbar.style.left = left + "px";
      inlineToolbar.style.top = top + "px";
    }

    document.addEventListener("selectionchange", () => {
      if (window.innerWidth > 500) updateInlineToolbar();
    });

    inlineToolbar.querySelectorAll("button[data-fmt]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        const fmt = btn.dataset.fmt;
        applyInlineFormat(fmt);
      });
    });

    function applyInlineFormat(fmt) {
      if (fmt === "code") {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) {
          document.execCommand("insertHTML", false, `<code>${sel.toString()}</code>`);
        }
      } else if (fmt === "highlight") {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) {
          document.execCommand("insertHTML", false, `<mark>${sel.toString()}</mark>`);
        }
      } else if (fmt === "link") {
        const url = window.prompt(t("linkPrompt"), "https://");
        if (url) document.execCommand("createLink", false, url);
      } else if (fmt === "color") {
        const colors = ["#e03e3e", "#0b6e99", "#0f7b6c", "#d9730d", "#6940a5", "inherit"];
        const current = colors[Math.floor(Math.random() * (colors.length - 1))];
        document.execCommand("foreColor", false, current);
      } else if (fmt === "clear") {
        document.execCommand("removeFormat", false, null);
      } else {
        document.execCommand(fmt, false, null);
      }
      appApi.touchAndSave(false);
    }

    // Markdown shortcut detection on Space / typing
    function tryMarkdownShortcut(block, el, idx, page) {
      const text = (el.textContent || "").replace(/\u00A0/g, " ");
      const rules = [
        { re: /^### $/, type: "h3" },
        { re: /^## $/, type: "h2" },
        { re: /^# $/, type: "h1" },
        { re: /^[-*] $/, type: "bullet" },
        { re: /^1\. $/, type: "numbered" },
        { re: /^\[\s?\] $/, type: "todo" },
        { re: /^> $/, type: "quote" },
        { re: /^---$/, type: "divider" },
        { re: /^```$/, type: "code" }
      ];
      for (const r of rules) {
        if (r.re.test(text) && block.type === "text") {
          block.type = r.type;
          block.content = "";
          if (r.type === "todo") block.checked = false;
          if (r.type === "code") block.lang = "javascript";
          if (r.type === "divider") {
            const next = createBlock("text");
            page.blocks.splice(idx + 1, 0, next);
            appApi.touchAndSave(true);
            render();
            focusBlockById(next.id);
            return true;
          }
          appApi.touchAndSave(true);
          render();
          focusBlockById(block.id);
          return true;
        }
      }
      return false;
    }

    // Handle uploaded image for Image block
    blockImageInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !pendingImageBlockId) return;
      const reader = new FileReader();
      reader.onload = () => {
        const page = getPage();
        const block = page && page.blocks.find((b) => b.id === pendingImageBlockId);
        if (block) {
          block.url = reader.result;
          appApi.touchAndSave(true);
          render();
        }
        pendingImageBlockId = null;
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    // Attach common key & input handlers to a contenteditable element
    function wireEditable(el, block, idx, page, isFirstEmpty) {
      el.contentEditable = page.locked ? "false" : "true";
      el.spellcheck = false;
      el.className = "block-editable";
      el.dataset.placeholder = placeholderFor(block.type);
      if (isFirstEmpty) el.dataset.alwaysPlaceholder = "true";
      el.innerHTML = block.content || "";

      el.addEventListener("focus", () => {
        focusedBlockId = block.id;
      });

      el.addEventListener("input", () => {
        block.content = el.innerHTML;
        if (tryMarkdownShortcut(block, el, idx, page)) return;

        const txt = el.textContent || "";
        const slashIdx = txt.lastIndexOf("/");
        if (slashIdx !== -1 && (slashIdx === 0 || /\s/.test(txt[slashIdx - 1]))) {
          const query = txt.slice(slashIdx + 1);
          if (!query.includes(" ") && query.length <= 18) {
            if (!isSlashMenuOpen() || activeSlashBlockId !== block.id) {
              openSlashMenuFor(block.id, el);
            }
            activeSlashQuery = query;
            slashSelectedIdx = 0;
            renderSlashItems();
          } else {
            closeSlashMenu();
          }
        } else if (isSlashMenuOpen() && activeSlashBlockId === block.id) {
          closeSlashMenu();
        }

        appApi.touchAndSave(false);
        appApi.updatePageStats();
      });

      el.addEventListener("keydown", (e) => {
        if (isSlashMenuOpen() && activeSlashBlockId === block.id) {
          const items = getFilteredSlashItems();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            slashSelectedIdx = (slashSelectedIdx + 1) % Math.max(1, items.length);
            renderSlashItems();
            return;
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            slashSelectedIdx = (slashSelectedIdx - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
            renderSlashItems();
            return;
          }
          if (e.key === "Enter" && items.length) {
            e.preventDefault();
            applySlashCommand(items[slashSelectedIdx].type);
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            closeSlashMenu();
            return;
          }
        }

        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          const currentTxt = (el.textContent || "").trim();
          // Pressing Enter on empty list/todo/quote converts it back to plain text (Notion behavior)
          if (!currentTxt && ["todo", "bullet", "numbered", "quote"].includes(block.type)) {
            block.type = "text";
            appApi.touchAndSave(true);
            render();
            focusBlockById(block.id);
            return;
          }
          const nextType = ["todo", "bullet", "numbered"].includes(block.type) ? block.type : "text";
          const newBlock = createBlock(nextType);
          page.blocks.splice(idx + 1, 0, newBlock);
          appApi.touchAndSave(true);
          render();
          focusBlockById(newBlock.id);
          return;
        }

        if (e.key === "Backspace" && !(el.textContent || "").length) {
          e.preventDefault();
          if (block.type !== "text") {
            block.type = "text";
            appApi.touchAndSave(true);
            render();
            focusBlockById(block.id);
            return;
          }
          if (page.blocks.length > 1) {
            const prevId = idx > 0 ? page.blocks[idx - 1].id : null;
            page.blocks.splice(idx, 1);
            appApi.touchAndSave(true);
            render();
            if (prevId) focusBlockById(prevId, true);
          }
        }

        if (e.key === "ArrowUp" && idx > 0 && window.getSelection().anchorOffset === 0) {
          focusBlockById(page.blocks[idx - 1].id, true);
        }
        if (e.key === "ArrowDown" && idx < page.blocks.length - 1) {
          const txtLen = (el.textContent || "").length;
          if (window.getSelection().anchorOffset >= txtLen) {
            focusBlockById(page.blocks[idx + 1].id, true);
          }
        }
      });
    }

    function render() {
      const page = getPage();
      blocksList.innerHTML = "";
      if (!page) return;
      if (!Array.isArray(page.blocks) || page.blocks.length === 0) {
        page.blocks = [createBlock("text")];
      }

      let numCounter = 1;
      page.blocks.forEach((block, idx) => {
        if (block.type !== "numbered") numCounter = 1;

        const wrapper = document.createElement("div");
        wrapper.className = `block-wrapper block-${block.type}`;
        wrapper.dataset.blockId = block.id;

        // Drag & Drop handlers on wrapper
        wrapper.addEventListener("dragover", (e) => {
          if (page.locked || !draggedBlockId || draggedBlockId === block.id) return;
          e.preventDefault();
          const rect = wrapper.getBoundingClientRect();
          const isTop = e.clientY < rect.top + rect.height / 2;
          wrapper.classList.toggle("drag-over-top", isTop);
          wrapper.classList.toggle("drag-over-bottom", !isTop);
        });
        wrapper.addEventListener("dragleave", () => {
          wrapper.classList.remove("drag-over-top", "drag-over-bottom");
        });
        wrapper.addEventListener("drop", (e) => {
          wrapper.classList.remove("drag-over-top", "drag-over-bottom");
          if (page.locked || !draggedBlockId || draggedBlockId === block.id) return;
          e.preventDefault();
          const fromIdx = page.blocks.findIndex((b) => b.id === draggedBlockId);
          if (fromIdx === -1) return;
          const rect = wrapper.getBoundingClientRect();
          let toIdx = page.blocks.findIndex((b) => b.id === block.id);
          if (e.clientY >= rect.top + rect.height / 2) toIdx++;
          const [moved] = page.blocks.splice(fromIdx, 1);
          if (fromIdx < toIdx) toIdx--;
          page.blocks.splice(toIdx, 0, moved);
          draggedBlockId = null;
          appApi.haptic();
          appApi.touchAndSave(true);
          render();
        });

        // Desktop Hover Gutter (+ and ⋮⋮)
        if (!page.locked) {
          const gutter = document.createElement("div");
          gutter.className = "block-gutter";
          const addBtn = document.createElement("button");
          addBtn.type = "button";
          addBtn.className = "gutter-btn";
          addBtn.textContent = "＋";
          addBtn.title = "Add block below";
          addBtn.addEventListener("click", () => {
            const nb = createBlock("text");
            page.blocks.splice(idx + 1, 0, nb);
            appApi.touchAndSave(true);
            render();
            setTimeout(() => {
              const w = blocksList.querySelector(`[data-block-id="${nb.id}"] .block-editable`);
              if (w) {
                w.focus();
                openSlashMenuFor(nb.id, w);
              }
            }, 20);
          });

          const dragBtn = document.createElement("button");
          dragBtn.type = "button";
          dragBtn.className = "gutter-btn gutter-drag";
          dragBtn.textContent = "⋮⋮";
          dragBtn.draggable = true;
          dragBtn.title = "Drag to reorder or click for options";
          dragBtn.addEventListener("dragstart", (e) => {
            draggedBlockId = block.id;
            wrapper.classList.add("dragging");
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", block.id);
          });
          dragBtn.addEventListener("dragend", () => {
            draggedBlockId = null;
            wrapper.classList.remove("dragging");
          });
          dragBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openBlockMenu(block.id, dragBtn);
          });
          gutter.append(addBtn, dragBtn);
          wrapper.appendChild(gutter);
        }

        const contentArea = document.createElement("div");
        contentArea.className = "block-content-area";
        const isFirstEmpty = page.blocks.length === 1 && !(block.content || "").trim();

        if (block.type === "todo") {
          const row = document.createElement("div");
          row.className = "todo-row" + (block.checked ? " checked" : "");
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "todo-checkbox";
          cb.checked = Boolean(block.checked);
          cb.disabled = Boolean(page.locked);
          cb.addEventListener("change", () => {
            block.checked = cb.checked;
            row.classList.toggle("checked", cb.checked);
            appApi.haptic();
            appApi.touchAndSave(false);
          });
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          row.append(cb, ed);
          contentArea.appendChild(row);
        } else if (block.type === "bullet") {
          const row = document.createElement("div");
          row.className = "list-row";
          const bul = document.createElement("span");
          bul.className = "list-bullet";
          bul.textContent = "•";
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          row.append(bul, ed);
          contentArea.appendChild(row);
        } else if (block.type === "numbered") {
          const row = document.createElement("div");
          row.className = "list-row";
          const num = document.createElement("span");
          num.className = "list-number";
          num.textContent = numCounter++ + ".";
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          row.append(num, ed);
          contentArea.appendChild(row);
        } else if (block.type === "toggle") {
          const box = document.createElement("div");
          box.className = "toggle-block" + (block.open ? " open" : "");
          const head = document.createElement("div");
          head.className = "toggle-header";
          const arrow = document.createElement("button");
          arrow.type = "button";
          arrow.className = "toggle-arrow";
          arrow.textContent = "▸";
          arrow.addEventListener("click", () => {
            block.open = !block.open;
            box.classList.toggle("open", block.open);
            appApi.touchAndSave(false);
          });
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          head.append(arrow, ed);

          const body = document.createElement("div");
          body.className = "toggle-body";
          const inner = document.createElement("div");
          inner.className = "block-editable";
          inner.contentEditable = page.locked ? "false" : "true";
          inner.dataset.placeholder = t("togglePlaceholder");
          inner.dataset.alwaysPlaceholder = "true";
          inner.innerHTML = block.childrenText || "";
          inner.addEventListener("input", () => {
            block.childrenText = inner.innerHTML;
            appApi.touchAndSave(false);
          });
          body.appendChild(inner);
          box.append(head, body);
          contentArea.appendChild(box);
        } else if (block.type === "quote") {
          const q = document.createElement("div");
          q.className = "quote-block";
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          q.appendChild(ed);
          contentArea.appendChild(q);
        } else if (block.type === "callout") {
          const c = document.createElement("div");
          c.className = "callout-block";
          c.dataset.color = block.color || "blue";
          const iconBtn = document.createElement("button");
          iconBtn.type = "button";
          iconBtn.className = "callout-icon-btn";
          iconBtn.textContent = block.icon || "💡";
          iconBtn.addEventListener("click", () => {
            if (page.locked) return;
            const choices = ["💡", "📌", "⚠️", "✅", "🔥", "📝", "🎯", "🗓️", "📖", "🚀"];
            const next = choices[(choices.indexOf(block.icon) + 1) % choices.length];
            block.icon = next;
            iconBtn.textContent = next;
            appApi.touchAndSave(false);
          });
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          const colorDot = document.createElement("button");
          colorDot.type = "button";
          colorDot.className = "callout-color-dot";
          colorDot.title = "Change tint color";
          colorDot.style.background = `var(--tint-${block.color || "blue"})`;
          colorDot.addEventListener("click", () => {
            if (page.locked) return;
            const cols = window.MidadData.CALLOUT_COLORS;
            const next = cols[(cols.indexOf(block.color || "blue") + 1) % cols.length];
            block.color = next;
            c.dataset.color = next;
            colorDot.style.background = `var(--tint-${next})`;
            appApi.touchAndSave(false);
          });
          c.append(iconBtn, ed, colorDot);
          contentArea.appendChild(c);
        } else if (block.type === "code") {
          const cb = document.createElement("div");
          cb.className = "code-block";
          const head = document.createElement("div");
          head.className = "code-block-header";
          const langSel = document.createElement("select");
          langSel.className = "code-lang-select";
          langSel.disabled = Boolean(page.locked);
          ["javascript", "python", "bash", "html", "css", "json", "sql", "kotlin", "java", "dart"].forEach((lg) => {
            const o = document.createElement("option");
            o.value = lg;
            o.textContent = lg;
            if ((block.lang || "javascript") === lg) o.selected = true;
            langSel.appendChild(o);
          });
          langSel.addEventListener("change", () => {
            block.lang = langSel.value;
            appApi.touchAndSave(false);
          });
          const copyBtn = document.createElement("button");
          copyBtn.type = "button";
          copyBtn.className = "code-copy-btn";
          copyBtn.textContent = t("copy");
          copyBtn.addEventListener("click", () => {
            navigator.clipboard?.writeText(block.content || "").catch(() => {});
            copyBtn.textContent = t("copied");
            setTimeout(() => (copyBtn.textContent = t("copy")), 1500);
          });
          head.append(langSel, copyBtn);

          const pre = document.createElement("pre");
          pre.contentEditable = page.locked ? "false" : "true";
          pre.spellcheck = false;
          pre.textContent = block.content || "";
          pre.addEventListener("input", () => {
            block.content = pre.textContent;
            appApi.touchAndSave(false);
          });
          cb.append(head, pre);
          contentArea.appendChild(cb);
        } else if (block.type === "divider") {
          const div = document.createElement("div");
          div.className = "divider-block";
          div.innerHTML = `<div class="divider-line"></div>`;
          contentArea.appendChild(div);
        } else if (block.type === "image") {
          const imgBox = document.createElement("div");
          imgBox.className = "image-block";
          if (block.url) {
            const img = document.createElement("img");
            img.src = block.url;
            img.alt = block.caption || "Image";
            const cap = document.createElement("div");
            cap.className = "image-caption";
            cap.contentEditable = page.locked ? "false" : "true";
            cap.textContent = block.caption || "";
            cap.dataset.placeholder = t("captionPlaceholder");
            cap.addEventListener("input", () => {
              block.caption = cap.textContent;
              appApi.touchAndSave(false);
            });
            imgBox.append(img, cap);
          } else {
            const ph = document.createElement("div");
            ph.className = "image-placeholder";
            const upBtn = document.createElement("button");
            upBtn.type = "button";
            upBtn.className = "primary-btn";
            upBtn.textContent = "📁 " + t("imagePickBtn");
            upBtn.addEventListener("click", () => {
              pendingImageBlockId = block.id;
              blockImageInput.click();
            });
            const urlBtn = document.createElement("button");
            urlBtn.type = "button";
            urlBtn.className = "secondary-btn";
            urlBtn.textContent = "🔗 " + t("imageUrlBtn");
            urlBtn.addEventListener("click", () => {
              const url = window.prompt(t("imageUrlPrompt"), "https://");
              if (url) {
                block.url = url;
                appApi.touchAndSave(true);
                render();
              }
            });
            ph.append(upBtn, urlBtn);
            imgBox.appendChild(ph);
          }
          contentArea.appendChild(imgBox);
        } else if (block.type === "bookmark") {
          const card = document.createElement("div");
          card.className = "bookmark-block";
          const link = document.createElement("a");
          link.className = "bookmark-body";
          link.href = block.url || "#";
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.innerHTML = `<div class="bookmark-title">${block.title || block.url || "Link"}</div><div class="bookmark-url">${block.url || ""}</div>`;
          const strip = document.createElement("div");
          strip.className = "bookmark-icon-strip";
          strip.textContent = "🔗";
          card.append(link, strip);
          contentArea.appendChild(card);
        } else if (block.type === "pageLink") {
          const target = appApi.getPageById(block.targetId);
          if (target) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "page-link-card";
            btn.innerHTML = `<span>${target.icon || "📄"}</span><span>${target.title || t("untitled")}</span>`;
            btn.addEventListener("click", () => appApi.selectPage(target.id));
            contentArea.appendChild(btn);
          }
        } else if (block.type === "table") {
          const wrap = document.createElement("div");
          wrap.className = "simple-table-wrap";
          const tbl = document.createElement("table");
          tbl.className = "simple-table";
          const rows = Array.isArray(block.rows) && block.rows.length ? block.rows : [["", ""], ["", ""]];
          const thead = document.createElement("thead");
          const htr = document.createElement("tr");
          rows[0].forEach((cell, cIdx) => {
            const th = document.createElement("th");
            th.contentEditable = page.locked ? "false" : "true";
            th.textContent = cell;
            th.addEventListener("input", () => {
              rows[0][cIdx] = th.textContent;
              appApi.touchAndSave(false);
            });
            htr.appendChild(th);
          });
          thead.appendChild(htr);
          const tbody = document.createElement("tbody");
          rows.slice(1).forEach((r, rOffset) => {
            const rIdx = rOffset + 1;
            const tr = document.createElement("tr");
            r.forEach((cell, cIdx) => {
              const td = document.createElement("td");
              td.contentEditable = page.locked ? "false" : "true";
              td.textContent = cell;
              td.addEventListener("input", () => {
                rows[rIdx][cIdx] = td.textContent;
                appApi.touchAndSave(false);
              });
              tr.appendChild(td);
            });
            tbody.appendChild(tr);
          });
          tbl.append(thead, tbody);
          wrap.appendChild(tbl);
          if (!page.locked) {
            const acts = document.createElement("div");
            acts.className = "simple-table-actions";
            const addRowBtn = document.createElement("button");
            addRowBtn.type = "button";
            addRowBtn.className = "table-mini-btn";
            addRowBtn.textContent = t("addRow");
            addRowBtn.addEventListener("click", () => {
              rows.push(rows[0].map(() => ""));
              appApi.touchAndSave(true);
              render();
            });
            const addColBtn = document.createElement("button");
            addColBtn.type = "button";
            addColBtn.className = "table-mini-btn";
            addColBtn.textContent = t("addCol");
            addColBtn.addEventListener("click", () => {
              rows.forEach((r, ri) => r.push(ri === 0 ? "..." : ""));
              appApi.touchAndSave(true);
              render();
            });
            acts.append(addRowBtn, addColBtn);
            wrap.appendChild(acts);
          }
          contentArea.appendChild(wrap);
        } else if (block.type === "database") {
          const dbNode = window.MidadDatabase.renderDatabase(block, {
            t,
            locked: page.locked,
            haptic: appApi.haptic,
            onMutate: (pushHist = true) => appApi.touchAndSave(pushHist)
          });
          contentArea.appendChild(dbNode);
        } else {
          const ed = document.createElement("div");
          wireEditable(ed, block, idx, page, isFirstEmpty);
          contentArea.appendChild(ed);
        }

        wrapper.appendChild(contentArea);
        blocksList.appendChild(wrapper);
      });
    }

    function addBlockAtEnd(type = "text") {
      const page = getPage();
      if (!page || page.locked) return;
      const nb = createBlock(type);
      page.blocks.push(nb);
      appApi.touchAndSave(true);
      render();
      focusBlockById(nb.id);
      return nb;
    }

    function handleMobileAction(action) {
      const page = getPage();
      if (!page || page.locked) return;
      if (action === "bold" || action === "italic") {
        applyInlineFormat(action);
        return;
      }
      if (action === "addBlock") {
        addBlockAtEnd("text");
        return;
      }
      let idx = page.blocks.findIndex((b) => b.id === focusedBlockId);
      if (idx === -1) idx = page.blocks.length - 1;
      const b = page.blocks[idx];

      if (action === "slash") {
        const w = blocksList.querySelector(`[data-block-id="${b.id}"] .block-editable`);
        if (w) openSlashMenuFor(b.id, w);
        else {
          const nb = addBlockAtEnd("text");
          setTimeout(() => {
            const nw = blocksList.querySelector(`[data-block-id="${nb.id}"] .block-editable`);
            if (nw) openSlashMenuFor(nb.id, nw);
          }, 30);
        }
      } else if (action === "todo" || action === "h2" || action === "bullet" || action === "callout") {
        if (["divider", "database", "table", "image"].includes(b.type)) {
          addBlockAtEnd(action);
        } else {
          b.type = b.type === action ? "text" : action;
          if (b.type === "callout") { b.icon = "💡"; b.color = "blue"; }
          if (b.type === "todo") b.checked = false;
          appApi.touchAndSave(true);
          render();
          focusBlockById(b.id);
        }
      } else if (action === "up" && idx > 0) {
        [page.blocks[idx - 1], page.blocks[idx]] = [page.blocks[idx], page.blocks[idx - 1]];
        appApi.haptic();
        appApi.touchAndSave(true);
        render();
        focusBlockById(b.id);
      } else if (action === "down" && idx < page.blocks.length - 1) {
        [page.blocks[idx + 1], page.blocks[idx]] = [page.blocks[idx], page.blocks[idx + 1]];
        appApi.haptic();
        appApi.touchAndSave(true);
        render();
        focusBlockById(b.id);
      }
    }

    return {
      render,
      addBlockAtEnd,
      closeSlashMenu,
      isSlashMenuOpen,
      closeBlockMenu,
      handleMobileAction,
      createBlock
    };
  }

  window.MidadEditor = { createEditorController, createBlock };
})();
