/* ============================================================
   Midad (مِداد) — Main Application Controller
   ============================================================ */
(function () {
  const state = window.MidadStorage.loadState();
  const prefs = window.MidadStorage.loadPrefs();
  window.MidadStorage.pushHistory(state);

  const pageHistoryStack = [];
  let saveTimer = null;
  let toastTimer = null;

  // DOM References
  const appShell = document.getElementById("app");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const editorScroll = document.getElementById("editorScroll");
  const topbar = document.querySelector(".topbar");
  const breadcrumbs = document.getElementById("breadcrumbs");
  const saveIndicator = document.getElementById("saveIndicator");
  const favoritesSection = document.getElementById("favoritesSection");
  const favoritesList = document.getElementById("favoritesList");
  const pageTree = document.getElementById("pageTree");
  const trashCountBadge = document.getElementById("trashCountBadge");

  const pageContainer = document.getElementById("pageContainer");
  const pageCover = document.getElementById("pageCover");
  const pageCoverBg = document.getElementById("pageCoverBg");
  const pageEmojiBtn = document.getElementById("pageEmojiBtn");
  const pageTitle = document.getElementById("pageTitle");
  const pageDescription = document.getElementById("pageDescription");
  const pageStatsRow = document.getElementById("pageStatsRow");
  const favoriteToggleBtn = document.getElementById("favoriteToggleBtn");
  const subpagesBar = document.getElementById("subpagesBar");
  const subpagesList = document.getElementById("subpagesList");

  const undoBtn = document.getElementById("undoBtn");
  const redoBtn = document.getElementById("redoBtn");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const langLabel = document.getElementById("langLabel");

  const pageOptionsMenu = document.getElementById("pageOptionsMenu");
  const emojiPicker = document.getElementById("emojiPicker");
  const emojiGrid = document.getElementById("emojiGrid");
  const toastEl = document.getElementById("toast");

  function t(key) {
    const dict = window.MidadI18n[prefs.lang] || window.MidadI18n.ar;
    return dict[key] || window.MidadI18n.en[key] || key;
  }

  function haptic() {
    if (window.MidadAndroid && typeof window.MidadAndroid.haptic === "function") {
      try { window.MidadAndroid.haptic(); } catch (e) {}
    } else if (navigator.vibrate) {
      try { navigator.vibrate(10); } catch (e) {}
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2300);
  }

  function getPageById(id) {
    return state.pages.find((p) => p.id === id);
  }

  function getActivePage() {
    let p = getPageById(state.activePageId);
    if (!p || p.trashed) {
      p = state.pages.find((x) => !x.trashed);
      if (p) state.activePageId = p.id;
    }
    return p;
  }

  function touchAndSave(pushHist = false) {
    const p = getActivePage();
    if (p) p.updatedAt = Date.now();
    saveIndicator.textContent = t("saving");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      window.MidadStorage.saveState(state);
      if (pushHist) window.MidadStorage.pushHistory(state);
      updateUndoRedoButtons();
      saveIndicator.textContent = t("saved");
      setTimeout(() => {
        if (saveIndicator.textContent === t("saved")) saveIndicator.textContent = "";
      }, 1500);
    }, 220);
  }

  function updateUndoRedoButtons() {
    undoBtn.disabled = !window.MidadStorage.canUndo();
    redoBtn.disabled = !window.MidadStorage.canRedo();
  }

  function applyThemeAndLang() {
    const isDark = prefs.theme === "dark";
    document.documentElement.setAttribute("data-theme", prefs.theme);
    document.documentElement.setAttribute("lang", prefs.lang);
    document.documentElement.setAttribute("dir", prefs.lang === "ar" ? "rtl" : "ltr");
    const metaTheme = document.getElementById("metaThemeColor");
    if (metaTheme) metaTheme.content = isDark ? "#191919" : "#FFFFFF";

    // Notify Android Native Shell for status bar / nav bar coloring
    if (window.MidadAndroid && typeof window.MidadAndroid.setTheme === "function") {
      try { window.MidadAndroid.setTheme(isDark); } catch (e) {}
    }

    themeIcon.textContent = isDark ? "☀️" : "🌙";
    themeLabel.textContent = isDark ? t("lightMode") : t("darkMode");
    langLabel.textContent = prefs.lang === "ar" ? "EN" : "عربي";

    // Update all static i18n text
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    pageTitle.dataset.placeholder = t("untitled");
    pageDescription.dataset.placeholder = t("descPlaceholder");

    const sThemeBtn = document.getElementById("settingsThemeBtn");
    const sLangBtn = document.getElementById("settingsLangBtn");
    if (sThemeBtn) sThemeBtn.textContent = isDark ? "☀️ " + t("lightMode") : "🌙 " + t("darkMode");
    if (sLangBtn) sLangBtn.textContent = prefs.lang === "ar" ? "English (LTR)" : "العربية (RTL)";

    if (prefs.sidebarCollapsed && window.innerWidth > 820) {
      appShell.classList.add("sidebar-collapsed");
    } else {
      appShell.classList.remove("sidebar-collapsed");
    }
  }

  function closeMobileSidebar() {
    appShell.classList.remove("mobile-sidebar-open");
    sidebarBackdrop.classList.remove("active");
  }

  function openMobileSidebar() {
    appShell.classList.add("mobile-sidebar-open");
    sidebarBackdrop.classList.add("active");
  }

  function closeAllPopovers() {
    pageOptionsMenu.classList.add("hidden");
    emojiPicker.classList.add("hidden");
    editor.closeSlashMenu();
    editor.closeBlockMenu();
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-overlay").forEach((m) => m.classList.add("hidden"));
  }

  function selectPage(id, pushBack = true) {
    const target = getPageById(id);
    if (!target || target.trashed) return;
    if (pushBack && state.activePageId && state.activePageId !== id) {
      pageHistoryStack.push(state.activePageId);
    }
    state.activePageId = id;
    window.MidadStorage.saveState(state);
    closeAllPopovers();
    closeMobileSidebar();
    renderAll();
    editorScroll.scrollTop = 0;
  }

  function createPage(opts = {}) {
    const p = {
      id: window.MidadData.uid("page"),
      parentId: opts.parentId || null,
      title: opts.title !== undefined ? opts.title : "",
      description: opts.description || "",
      icon: opts.icon !== undefined ? opts.icon : "📄",
      cover: opts.cover || null,
      favorite: false,
      font: opts.font || "sans",
      smallText: false,
      fullWidth: Boolean(opts.fullWidth),
      locked: false,
      trashed: false,
      updatedAt: Date.now(),
      blocks: opts.blocks || [window.MidadEditor.createBlock("text")]
    };
    state.pages.push(p);
    if (p.parentId && !state.expandedIds.includes(p.parentId)) {
      state.expandedIds.push(p.parentId);
    }
    state.activePageId = p.id;
    touchAndSave(true);
    renderAll();
    closeMobileSidebar();
    setTimeout(() => {
      if (!p.title) pageTitle.focus();
    }, 30);
    return p;
  }

  function trashPage(pageId) {
    const activePages = state.pages.filter((p) => !p.trashed);
    const p = getPageById(pageId);
    if (!p) return;
    // Also mark descendants as trashed
    const toTrash = new Set([pageId]);
    let added = true;
    while (added) {
      added = false;
      state.pages.forEach((x) => {
        if (!x.trashed && x.parentId && toTrash.has(x.parentId) && !toTrash.has(x.id)) {
          toTrash.add(x.id);
          added = true;
        }
      });
    }
    if (toTrash.size >= activePages.length) {
      // Ensure at least one page exists
      createPage({ title: t("untitled"), icon: "📄" });
    }
    state.pages.forEach((x) => {
      if (toTrash.has(x.id)) {
        x.trashed = true;
        x.favorite = false;
      }
    });
    if (toTrash.has(state.activePageId)) {
      const next = state.pages.find((x) => !x.trashed);
      if (next) state.activePageId = next.id;
    }
    touchAndSave(true);
    closeAllPopovers();
    renderAll();
    showToast(t("movedToTrash"));
  }

  function duplicatePage(pageId) {
    const orig = getPageById(pageId);
    if (!orig) return;
    const clone = JSON.parse(JSON.stringify(orig));
    clone.id = window.MidadData.uid("page");
    clone.title = (orig.title || t("untitled")) + " (Copy)";
    clone.updatedAt = Date.now();
    clone.blocks.forEach((b) => (b.id = window.MidadData.uid("b")));
    state.pages.push(clone);
    state.activePageId = clone.id;
    touchAndSave(true);
    closeAllPopovers();
    renderAll();
    showToast(t("pageDuplicated"));
  }

  // Recursive Sidebar Tree Renderer
  function renderTreeRows(parentId, container, depth = 0) {
    const children = state.pages.filter((p) => !p.trashed && (p.parentId || null) === parentId);
    children.forEach((page) => {
      const subChildren = state.pages.filter((p) => !p.trashed && p.parentId === page.id);
      const isExpanded = state.expandedIds.includes(page.id);

      const row = document.createElement("div");
      row.className = "tree-row" + (page.id === state.activePageId ? " active" : "");
      row.style.paddingInlineStart = (8 + depth * 16) + "px";

      const chev = document.createElement("button");
      chev.type = "button";
      chev.className = "tree-chevron" + (subChildren.length ? (isExpanded ? " expanded" : "") : " empty");
      chev.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
      chev.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isExpanded) state.expandedIds = state.expandedIds.filter((id) => id !== page.id);
        else state.expandedIds.push(page.id);
        window.MidadStorage.saveState(state);
        renderSidebar();
      });

      const icon = document.createElement("span");
      icon.className = "tree-icon";
      icon.textContent = page.icon || "📄";

      const title = document.createElement("span");
      title.className = "tree-title";
      title.textContent = page.title || t("untitled");

      const actions = document.createElement("div");
      actions.className = "tree-row-actions";
      const addSub = document.createElement("button");
      addSub.type = "button";
      addSub.className = "icon-btn icon-btn-xs";
      addSub.title = t("addSubpage");
      addSub.textContent = "＋";
      addSub.addEventListener("click", (e) => {
        e.stopPropagation();
        createPage({ parentId: page.id, title: "" });
      });
      actions.appendChild(addSub);

      row.append(chev, icon, title, actions);
      row.addEventListener("click", () => selectPage(page.id));
      container.appendChild(row);

      if (subChildren.length && isExpanded) {
        renderTreeRows(page.id, container, depth + 1);
      }
    });
  }

  function renderSidebar() {
    // Favorites
    const favs = state.pages.filter((p) => !p.trashed && p.favorite);
    favoritesSection.classList.toggle("hidden", favs.length === 0);
    favoritesList.innerHTML = "";
    favs.forEach((p) => {
      const row = document.createElement("div");
      row.className = "tree-row" + (p.id === state.activePageId ? " active" : "");
      row.style.paddingInlineStart = "10px";
      row.innerHTML = `<span class="tree-icon">${p.icon || "📄"}</span><span class="tree-title">${p.title || t("untitled")}</span>`;
      row.addEventListener("click", () => selectPage(p.id));
      favoritesList.appendChild(row);
    });

    // Main Tree
    pageTree.innerHTML = "";
    renderTreeRows(null, pageTree, 0);

    // Trash Badge
    const trashedCount = state.pages.filter((p) => p.trashed).length;
    trashCountBadge.textContent = String(trashedCount);
    trashCountBadge.classList.toggle("hidden", trashedCount === 0);
  }

  function renderBreadcrumbs() {
    const active = getActivePage();
    breadcrumbs.innerHTML = "";
    if (!active) return;
    const chain = [];
    let cur = active;
    const guard = new Set();
    while (cur && !guard.has(cur.id)) {
      guard.add(cur.id);
      chain.unshift(cur);
      cur = cur.parentId ? getPageById(cur.parentId) : null;
    }
    chain.forEach((item, idx) => {
      if (idx > 0) {
        const sep = document.createElement("span");
        sep.className = "crumb-sep";
        sep.textContent = "/";
        breadcrumbs.appendChild(sep);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "crumb-btn" + (idx === chain.length - 1 ? " current" : "");
      btn.textContent = `${item.icon ? item.icon + " " : ""}${item.title || t("untitled")}`;
      btn.addEventListener("click", () => selectPage(item.id));
      breadcrumbs.appendChild(btn);
    });
  }

  function updatePageStats() {
    const page = getActivePage();
    if (!page) return;
    const textChunks = [page.title || "", page.description || ""];
    (page.blocks || []).forEach((b) => {
      if (b.content) textChunks.push(window.MidadStorage.stripHtml(b.content));
      if (b.childrenText) textChunks.push(window.MidadStorage.stripHtml(b.childrenText));
    });
    const fullText = textChunks.join(" ").trim();
    const words = fullText ? fullText.split(/\s+/).length : 0;
    const d = new Date(page.updatedAt || Date.now());
    const timeStr = d.toLocaleTimeString(prefs.lang === "ar" ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" });
    pageStatsRow.innerHTML = `
      <span class="stat-chip">${words} ${t("wordsLabel")}</span>
      <span>•</span>
      <span class="stat-chip">${(page.blocks || []).length} ${t("blocksLabel")}</span>
      <span>•</span>
      <span class="stat-chip">${t("updatedLabel")} ${timeStr}</span>
      ${page.locked ? `<span>•</span><span class="stat-chip">🔒</span>` : ""}
    `;
  }

  function renderActivePageHeader() {
    const page = getActivePage();
    if (!page) return;

    // Cover
    const hasCover = Boolean(page.cover);
    pageCover.classList.toggle("hidden", !hasCover);
    pageContainer.classList.toggle("has-cover", hasCover);
    if (hasCover) {
      pageCoverBg.style.backgroundImage = page.cover;
    }

    // Classes (font, width, size, locked)
    pageContainer.classList.toggle("full-width", Boolean(page.fullWidth));
    pageContainer.classList.toggle("small-text", Boolean(page.smallText));
    pageContainer.classList.toggle("locked", Boolean(page.locked));
    pageContainer.classList.remove("font-sans", "font-serif", "font-mono");
    pageContainer.classList.add("font-" + (page.font || "sans"));

    // Emoji Icon
    if (page.icon) {
      pageEmojiBtn.textContent = page.icon;
      pageEmojiBtn.classList.remove("hidden");
      pageContainer.classList.remove("no-icon");
    } else {
      pageEmojiBtn.classList.add("hidden");
      pageContainer.classList.add("no-icon");
    }

    // Show Add Icon / Cover / Description only when missing (clean Notion UX)
    document.getElementById("addIconBtn").classList.toggle("hidden", Boolean(page.icon));
    document.getElementById("addCoverBtn").classList.toggle("hidden", hasCover);
    document.getElementById("addSubtitleBtn").classList.toggle("hidden", Boolean(page.description));

    // Title & Description
    if (document.activeElement !== pageTitle) {
      pageTitle.textContent = page.title || "";
    }
    pageTitle.contentEditable = page.locked ? "false" : "true";

    const showDesc = Boolean(page.description);
    pageDescription.classList.toggle("hidden", !showDesc);
    if (document.activeElement !== pageDescription) {
      pageDescription.textContent = page.description || "";
    }
    pageDescription.contentEditable = page.locked ? "false" : "true";

    // Star Button
    favoriteToggleBtn.classList.toggle("starred", Boolean(page.favorite));

    // Options Menu Active States
    pageOptionsMenu.querySelectorAll(".font-choice").forEach((b) => {
      b.classList.toggle("active", b.dataset.font === (page.font || "sans"));
    });
    document.getElementById("smallTextSwitch").classList.toggle("on", Boolean(page.smallText));
    document.getElementById("fullWidthSwitch").classList.toggle("on", Boolean(page.fullWidth));
    document.getElementById("lockedSwitch").classList.toggle("on", Boolean(page.locked));

    // Subpages inline cards
    const subs = state.pages.filter((p) => !p.trashed && p.parentId === page.id);
    subpagesBar.classList.toggle("hidden", subs.length === 0);
    subpagesList.innerHTML = "";
    subs.forEach((s) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "subpage-card";
      card.innerHTML = `<span>${s.icon || "📄"}</span><span>${s.title || t("untitled")}</span>`;
      card.addEventListener("click", () => selectPage(s.id));
      subpagesList.appendChild(card);
    });

    updatePageStats();
  }

  const editor = window.MidadEditor.createEditorController({
    t,
    getLang: () => prefs.lang,
    getActivePage,
    getPageById,
    selectPage,
    createPage,
    touchAndSave,
    updatePageStats,
    haptic,
    renderAll: () => renderAll()
  });

  function renderAll() {
    renderSidebar();
    renderBreadcrumbs();
    renderActivePageHeader();
    editor.render();
    updateUndoRedoButtons();
  }

  // Initialize Emoji Picker Grid
  window.MidadData.EMOJIS.forEach((em) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "emoji-choice";
    b.textContent = em;
    b.addEventListener("click", () => {
      const p = getActivePage();
      if (!p) return;
      p.icon = em;
      emojiPicker.classList.add("hidden");
      touchAndSave(true);
      renderAll();
    });
    emojiGrid.appendChild(b);
  });

  function openEmojiPicker(anchor) {
    closeAllPopovers();
    const rect = anchor.getBoundingClientRect();
    emojiPicker.classList.remove("hidden");
    let left = Math.min(window.innerWidth - 300, Math.max(10, rect.left));
    let top = rect.bottom + 6;
    if (top + 280 > window.innerHeight - 10) top = Math.max(12, rect.top - 280);
    emojiPicker.style.left = left + "px";
    emojiPicker.style.top = top + "px";
  }

  // Cover Gallery Modal
  function openCoverModal() {
    const grid = document.getElementById("coverGrid");
    grid.innerHTML = "";
    window.MidadData.COVERS.forEach((cov) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cover-option";
      btn.style.backgroundImage = cov.css;
      btn.innerHTML = `<span>${cov.label}</span>`;
      btn.addEventListener("click", () => {
        const p = getActivePage();
        if (p) {
          p.cover = cov.css;
          touchAndSave(true);
          renderActivePageHeader();
        }
        document.getElementById("coverModal").classList.add("hidden");
      });
      grid.appendChild(btn);
    });
    document.getElementById("coverModal").classList.remove("hidden");
  }

  // Templates Modal
  function openTemplatesModal() {
    const grid = document.getElementById("templatesGrid");
    grid.innerHTML = "";
    window.MidadData.TEMPLATES.forEach((tpl) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "template-card";
      card.innerHTML = `
        <span class="template-icon">${tpl.icon}</span>
        <span class="template-title">${prefs.lang === "ar" ? tpl.titleAr : tpl.titleEn}</span>
        <span class="template-desc">${prefs.lang === "ar" ? tpl.descAr : tpl.descEn}</span>
      `;
      card.addEventListener("click", () => {
        const built = tpl.build(prefs.lang);
        createPage(built);
        document.getElementById("templatesModal").classList.add("hidden");
        showToast(t("templateAdded"));
      });
      grid.appendChild(card);
    });
    document.getElementById("templatesModal").classList.remove("hidden");
  }

  // Quick Search Modal
  function renderSearchResults(query) {
    const resultsEl = document.getElementById("searchResults");
    const q = (query || "").trim().toLowerCase();
    const matches = state.pages.filter((p) => {
      if (p.trashed) return false;
      if (!q) return true;
      const titleMatch = (p.title || "").toLowerCase().includes(q);
      const descMatch = (p.description || "").toLowerCase().includes(q);
      const blockMatch = (p.blocks || []).some((b) =>
        window.MidadStorage.stripHtml(b.content || "").toLowerCase().includes(q)
      );
      return titleMatch || descMatch || blockMatch;
    });
    resultsEl.innerHTML = "";
    if (!matches.length) {
      resultsEl.innerHTML = `<div class="empty-state">${t("noSearchResults")}</div>`;
      return;
    }
    matches.forEach((p) => {
      const firstText = (p.blocks || []).map((b) => window.MidadStorage.stripHtml(b.content || "")).find((s) => s.trim()) || p.description || "";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result-item";
      btn.innerHTML = `
        <span class="search-result-icon">${p.icon || "📄"}</span>
        <span class="search-result-text">
          <span class="search-result-title">${p.title || t("untitled")}</span>
          <span class="search-result-snippet">${firstText.slice(0, 80)}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        document.getElementById("searchModal").classList.add("hidden");
        selectPage(p.id);
      });
      resultsEl.appendChild(btn);
    });
  }

  function openSearchModal() {
    closeAllPopovers();
    const modal = document.getElementById("searchModal");
    const inp = document.getElementById("searchInput");
    inp.value = "";
    renderSearchResults("");
    modal.classList.remove("hidden");
    setTimeout(() => inp.focus(), 40);
  }

  // Trash Modal
  function renderTrashList() {
    const list = document.getElementById("trashList");
    const trashed = state.pages.filter((p) => p.trashed);
    list.innerHTML = "";
    if (!trashed.length) {
      list.innerHTML = `<div class="empty-state">${t("trashEmpty")}</div>`;
      return;
    }
    trashed.forEach((p) => {
      const item = document.createElement("div");
      item.className = "trash-item";
      item.innerHTML = `<div class="trash-item-meta"><span>${p.icon || "📄"}</span><span>${p.title || t("untitled")}</span></div>`;
      const acts = document.createElement("div");
      acts.className = "trash-item-actions";
      const resBtn = document.createElement("button");
      resBtn.type = "button";
      resBtn.className = "secondary-btn";
      resBtn.style.padding = "4px 10px";
      resBtn.style.fontSize = "12px";
      resBtn.textContent = t("restore");
      resBtn.addEventListener("click", () => {
        p.trashed = false;
        if (p.parentId && (!getPageById(p.parentId) || getPageById(p.parentId).trashed)) {
          p.parentId = null;
        }
        touchAndSave(true);
        renderTrashList();
        renderSidebar();
        showToast(t("restored"));
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "danger-btn";
      delBtn.style.padding = "4px 10px";
      delBtn.style.fontSize = "12px";
      delBtn.textContent = t("deleteForever");
      delBtn.addEventListener("click", () => {
        state.pages = state.pages.filter((x) => x.id !== p.id);
        touchAndSave(true);
        renderTrashList();
        renderSidebar();
      });
      acts.append(resBtn, delBtn);
      item.appendChild(acts);
      list.appendChild(item);
    });
  }

  // Event Wiring
  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    if (window.innerWidth <= 820) openMobileSidebar();
    else {
      prefs.sidebarCollapsed = !prefs.sidebarCollapsed;
      window.MidadStorage.savePrefs(prefs);
      appShell.classList.toggle("sidebar-collapsed", prefs.sidebarCollapsed);
    }
  });
  document.getElementById("collapseSidebarBtn").addEventListener("click", () => {
    if (window.innerWidth <= 820) closeMobileSidebar();
    else {
      prefs.sidebarCollapsed = true;
      window.MidadStorage.savePrefs(prefs);
      appShell.classList.add("sidebar-collapsed");
    }
  });
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  editorScroll.addEventListener("scroll", () => {
    topbar.classList.toggle("scrolled", editorScroll.scrollTop > 10);
  });

  // Page Title & Description editing
  pageTitle.addEventListener("input", () => {
    const p = getActivePage();
    if (!p) return;
    p.title = pageTitle.textContent;
    touchAndSave(false);
    renderSidebar();
    renderBreadcrumbs();
  });
  pageTitle.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const first = document.querySelector("#blocksList .block-editable");
      if (first) first.focus();
      else editor.addBlockAtEnd("text");
    }
  });
  pageDescription.addEventListener("input", () => {
    const p = getActivePage();
    if (!p) return;
    p.description = pageDescription.textContent;
    touchAndSave(false);
  });

  // Meta Buttons
  document.getElementById("addIconBtn").addEventListener("click", (e) => openEmojiPicker(e.currentTarget));
  pageEmojiBtn.addEventListener("click", (e) => openEmojiPicker(e.currentTarget));
  document.getElementById("removeEmojiBtn").addEventListener("click", () => {
    const p = getActivePage();
    if (p) {
      p.icon = "";
      touchAndSave(true);
      renderAll();
    }
    emojiPicker.classList.add("hidden");
  });
  document.getElementById("addCoverBtn").addEventListener("click", openCoverModal);
  document.getElementById("changeCoverBtn").addEventListener("click", openCoverModal);
  document.getElementById("removeCoverBtn").addEventListener("click", () => {
    const p = getActivePage();
    if (p) { p.cover = null; touchAndSave(true); renderActivePageHeader(); }
  });
  document.getElementById("coverRemoveModalBtn").addEventListener("click", () => {
    const p = getActivePage();
    if (p) { p.cover = null; touchAndSave(true); renderActivePageHeader(); }
    document.getElementById("coverModal").classList.add("hidden");
  });
  document.getElementById("coverFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const p = getActivePage();
      if (p) {
        p.cover = `url('${reader.result}')`;
        touchAndSave(true);
        renderActivePageHeader();
      }
      document.getElementById("coverModal").classList.add("hidden");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  });
  document.getElementById("addSubtitleBtn").addEventListener("click", () => {
    pageDescription.classList.remove("hidden");
    pageDescription.focus();
  });

  // Tail Tap Zone
  document.getElementById("editorTailTap").addEventListener("click", () => {
    const p = getActivePage();
    if (!p || p.locked) return;
    const last = p.blocks[p.blocks.length - 1];
    if (last && last.type === "text" && !(last.content || "").trim()) {
      const el = document.querySelector(`[data-block-id="${last.id}"] .block-editable`);
      if (el) { el.focus(); return; }
    }
    editor.addBlockAtEnd("text");
  });

  // Topbar & Sidebar Actions
  document.getElementById("openSearchBtn").addEventListener("click", openSearchModal);
  document.getElementById("topbarSearchBtn").addEventListener("click", openSearchModal);
  document.getElementById("searchInput").addEventListener("input", (e) => renderSearchResults(e.target.value));
  document.getElementById("openTemplatesBtn").addEventListener("click", openTemplatesModal);
  document.getElementById("openTrashBtn").addEventListener("click", () => {
    renderTrashList();
    document.getElementById("trashModal").classList.remove("hidden");
  });
  document.getElementById("openSettingsBtn").addEventListener("click", () => {
    document.getElementById("settingsModal").classList.remove("hidden");
  });
  document.getElementById("sidebarAddPageBtn").addEventListener("click", () => createPage({ title: "" }));
  document.getElementById("newPageFooterBtn").addEventListener("click", () => createPage({ title: "" }));
  document.getElementById("newDatabaseBtn").addEventListener("click", () => {
    createPage({
      title: t("dbDefaultTitle"),
      icon: "🗂️",
      fullWidth: true,
      blocks: [
        window.MidadEditor.createBlock("database", {
          db: {
            title: t("dbDefaultTitle"),
            view: "board",
            rows: [
              { id: window.MidadData.uid("r"), title: prefs.lang === "ar" ? "مهمة جديدة" : "New task", status: "todo", priority: "medium", tag: "", due: "" }
            ]
          }
        })
      ]
    });
  });

  favoriteToggleBtn.addEventListener("click", () => {
    const p = getActivePage();
    if (!p) return;
    p.favorite = !p.favorite;
    haptic();
    touchAndSave(false);
    renderSidebar();
    renderActivePageHeader();
  });

  undoBtn.addEventListener("click", () => {
    if (window.MidadStorage.undo(state)) {
      renderAll();
      showToast(t("undo"));
    }
  });
  redoBtn.addEventListener("click", () => {
    if (window.MidadStorage.redo(state)) {
      renderAll();
      showToast(t("redo"));
    }
  });

  // Share / Export Markdown
  document.getElementById("sharePageBtn").addEventListener("click", () => {
    const p = getActivePage();
    if (!p) return;
    const md = window.MidadStorage.pageToMarkdown(p);
    if (window.MidadAndroid && typeof window.MidadAndroid.shareText === "function") {
      window.MidadAndroid.shareText(p.title || "Midad", md);
    } else if (navigator.share) {
      navigator.share({ title: p.title || "Midad", text: md }).catch(() => {});
    } else {
      window.MidadStorage.downloadFile((p.title || "midad-page") + ".md", md, "text/markdown");
      showToast(t("mdExported"));
    }
  });

  // Page Options Menu (•••)
  document.getElementById("pageOptionsBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = pageOptionsMenu.classList.contains("hidden");
    closeAllPopovers();
    if (!isHidden) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pageOptionsMenu.classList.remove("hidden");
    let left = rect.right - 235;
    if (left < 10) left = 10;
    if (left + 240 > window.innerWidth - 10) left = window.innerWidth - 250;
    pageOptionsMenu.style.left = left + "px";
    pageOptionsMenu.style.top = (rect.bottom + 6) + "px";
  });

  pageOptionsMenu.querySelectorAll(".font-choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = getActivePage();
      if (!p) return;
      p.font = btn.dataset.font;
      touchAndSave(false);
      renderActivePageHeader();
    });
  });

  pageOptionsMenu.querySelectorAll("button[data-paction]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = getActivePage();
      if (!p) return;
      const act = btn.dataset.paction;
      if (act === "smallText") { p.smallText = !p.smallText; touchAndSave(false); renderActivePageHeader(); }
      else if (act === "fullWidth") { p.fullWidth = !p.fullWidth; touchAndSave(false); renderActivePageHeader(); }
      else if (act === "locked") { p.locked = !p.locked; touchAndSave(false); renderAll(); }
      else if (act === "addSubpage") { closeAllPopovers(); createPage({ parentId: p.id, title: "" }); }
      else if (act === "duplicatePage") duplicatePage(p.id);
      else if (act === "exportMd") {
        window.MidadStorage.downloadFile((p.title || "midad-page") + ".md", window.MidadStorage.pageToMarkdown(p), "text/markdown");
        closeAllPopovers();
        showToast(t("mdExported"));
      } else if (act === "exportHtml") {
        window.MidadStorage.downloadFile((p.title || "midad-page") + ".html", window.MidadStorage.pageToHtml(p, prefs.lang), "text/html");
        closeAllPopovers();
        showToast(t("htmlExported"));
      } else if (act === "trashPage") trashPage(p.id);
    });
  });

  // Theme & Language Switchers
  function toggleTheme() {
    prefs.theme = prefs.theme === "dark" ? "light" : "dark";
    window.MidadStorage.savePrefs(prefs);
    applyThemeAndLang();
    haptic();
  }
  function toggleLang() {
    prefs.lang = prefs.lang === "ar" ? "en" : "ar";
    window.MidadStorage.savePrefs(prefs);
    applyThemeAndLang();
    renderAll();
    haptic();
  }
  document.getElementById("toggleThemeBtn").addEventListener("click", toggleTheme);
  document.getElementById("settingsThemeBtn").addEventListener("click", toggleTheme);
  document.getElementById("toggleLangBtn").addEventListener("click", toggleLang);
  document.getElementById("settingsLangBtn").addEventListener("click", toggleLang);

  // Backup Export / Import / Reset
  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const json = JSON.stringify(state, null, 2);
    window.MidadStorage.downloadFile("midad-backup-" + new Date().toISOString().slice(0, 10) + ".json", json, "application/json");
    showToast(t("backupExported"));
  });

  document.getElementById("importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.pages)) throw new Error("Invalid");
        state.pages = parsed.pages;
        state.expandedIds = parsed.expandedIds || [];
        state.activePageId = parsed.activePageId || (parsed.pages[0] && parsed.pages[0].id);
        touchAndSave(true);
        renderAll();
        closeAllModals();
        showToast(t("backupImported"));
      } catch (err) {
        showToast(t("backupInvalid"));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("resetWorkspaceBtn").addEventListener("click", () => {
    if (!window.confirm(t("confirmReset"))) return;
    const fresh = window.MidadData.createStarterWorkspace();
    state.pages = fresh.pages;
    state.activePageId = fresh.activePageId;
    state.expandedIds = fresh.expandedIds;
    window.MidadStorage.saveState(state);
    renderAll();
    closeAllModals();
  });

  document.getElementById("emptyTrashBtn").addEventListener("click", () => {
    if (!state.pages.some((p) => p.trashed)) return;
    if (!window.confirm(t("confirmEmptyTrash"))) return;
    state.pages = state.pages.filter((p) => !p.trashed);
    touchAndSave(true);
    renderTrashList();
    renderSidebar();
  });

  // Mobile Bottom Toolbar
  document.querySelectorAll("#mobileToolbar .mt-btn").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => editor.handleMobileAction(btn.dataset.maction));
  });

  // Modal Close handlers
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.add("hidden");
    });
  });

  // Global click-outside to dismiss popovers
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#pageOptionsMenu") && !e.target.closest("#pageOptionsBtn")) {
      pageOptionsMenu.classList.add("hidden");
    }
    if (!e.target.closest("#emojiPicker") && !e.target.closest("#addIconBtn") && !e.target.closest("#pageEmojiBtn")) {
      emojiPicker.classList.add("hidden");
    }
    if (!e.target.closest("#blockMenu") && !e.target.closest(".gutter-drag")) {
      editor.closeBlockMenu();
    }
    if (!e.target.closest("#slashMenu") && !e.target.closest(".mt-btn[data-maction='slash']")) {
      if (editor.isSlashMenuOpen() && !e.target.closest("#blocksList")) editor.closeSlashMenu();
    }
  });

  // Keyboard shortcuts (Ctrl+K, Ctrl+Z, Ctrl+Shift+Z)
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === "Escape") {
      closeAllPopovers();
      closeAllModals();
    }
  });

  // Android Hardware/Gesture Back Button Handler
  window.__midadHandleBack = function () {
    const anyModal = document.querySelector(".modal-overlay:not(.hidden)");
    if (anyModal) { anyModal.classList.add("hidden"); return true; }
    if (!pageOptionsMenu.classList.contains("hidden") || !emojiPicker.classList.contains("hidden") || editor.isSlashMenuOpen()) {
      closeAllPopovers();
      return true;
    }
    if (appShell.classList.contains("mobile-sidebar-open")) {
      closeMobileSidebar();
      return true;
    }
    if (pageHistoryStack.length > 0) {
      const prevId = pageHistoryStack.pop();
      const prev = getPageById(prevId);
      if (prev && !prev.trashed) {
        selectPage(prevId, false);
        return true;
      }
    }
    return false;
  };

  // Boot
  applyThemeAndLang();
  renderAll();
})();
