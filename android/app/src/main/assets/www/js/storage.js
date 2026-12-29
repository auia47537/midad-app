/* ============================================================
   Midad — Persistence, Undo/Redo & Export Utilities
   ============================================================ */
(function () {
  const STORAGE_KEY = "midad_workspace_v1";
  const PREFS_KEY = "midad_prefs_v1";

  const undoStack = [];
  const redoStack = [];
  const MAX_HISTORY = 35;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Midad loadState fallback:", e);
    }
    return window.MidadData.createStarterWorkspace();
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Midad saveState failed (quota?):", e);
    }
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { theme: "light", lang: "ar", sidebarCollapsed: false };
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  function pushHistory(state) {
    try {
      const snap = JSON.stringify(state.pages);
      if (undoStack.length && undoStack[undoStack.length - 1] === snap) return;
      undoStack.push(snap);
      if (undoStack.length > MAX_HISTORY) undoStack.shift();
      redoStack.length = 0;
    } catch (e) {}
  }

  function canUndo() {
    return undoStack.length > 1;
  }

  function canRedo() {
    return redoStack.length > 0;
  }

  function undo(state) {
    if (!canUndo()) return false;
    const current = undoStack.pop();
    redoStack.push(current);
    const prev = undoStack[undoStack.length - 1];
    state.pages = JSON.parse(prev);
    saveState(state);
    return true;
  }

  function redo(state) {
    if (!canRedo()) return false;
    const next = redoStack.pop();
    undoStack.push(next);
    state.pages = JSON.parse(next);
    saveState(state);
    return true;
  }

  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html || "";
    return tmp.textContent || tmp.innerText || "";
  }

  function pageToMarkdown(page) {
    const lines = [];
    lines.push(`# ${page.icon ? page.icon + " " : ""}${page.title || "Untitled"}`);
    if (page.description) {
      lines.push("", `> ${page.description}`);
    }
    lines.push("");

    let numIdx = 1;
    (page.blocks || []).forEach((b) => {
      if (b.type !== "numbered") numIdx = 1;
      const txt = stripHtml(b.content || "");
      switch (b.type) {
        case "h1": lines.push(`# ${txt}`); break;
        case "h2": lines.push(`## ${txt}`); break;
        case "h3": lines.push(`### ${txt}`); break;
        case "todo": lines.push(`- [${b.checked ? "x" : " "}] ${txt}`); break;
        case "bullet": lines.push(`- ${txt}`); break;
        case "numbered": lines.push(`${numIdx++}. ${txt}`); break;
        case "quote": lines.push(`> ${txt}`); break;
        case "callout": lines.push(`> ${b.icon || "💡"} ${txt}`); break;
        case "toggle":
          lines.push(`<details><summary>${txt}</summary>\n\n${stripHtml(b.childrenText || "")}\n\n</details>`);
          break;
        case "code":
          lines.push("```" + (b.lang || "") + "\n" + (b.content || "") + "\n```");
          break;
        case "divider": lines.push("---"); break;
        case "image":
          lines.push(`![${b.caption || ""}](${b.url || ""})`);
          break;
        case "bookmark":
          lines.push(`[${b.title || b.url}](${b.url || ""})`);
          break;
        case "table":
          if (Array.isArray(b.rows) && b.rows.length) {
            b.rows.forEach((row, i) => {
              lines.push("| " + row.map((c) => String(c || "").replace(/\|/g, "\\|")).join(" | ") + " |");
              if (i === 0) lines.push("| " + row.map(() => "---").join(" | ") + " |");
            });
          }
          break;
        case "database":
          if (b.db) {
            lines.push(`### ${b.db.title || "Tasks"}`);
            lines.push("| Task | Status | Priority | Tag | Due |");
            lines.push("| --- | --- | --- | --- | --- |");
            (b.db.rows || []).forEach((r) => {
              lines.push(`| ${r.title || ""} | ${r.status || ""} | ${r.priority || ""} | ${r.tag || ""} | ${r.due || ""} |`);
            });
          }
          break;
        default:
          lines.push(txt);
      }
      lines.push("");
    });

    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }

  function pageToHtml(page, lang) {
    const dir = lang === "ar" ? "rtl" : "ltr";
    const esc = (s) => String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    const bodyParts = [];
    bodyParts.push(`<h1>${esc(page.icon || "")} ${esc(page.title || "Untitled")}</h1>`);
    if (page.description) bodyParts.push(`<p style="color:#6b6a66">${esc(page.description)}</p>`);
    (page.blocks || []).forEach((b) => {
      switch (b.type) {
        case "h1": bodyParts.push(`<h1>${b.content || ""}</h1>`); break;
        case "h2": bodyParts.push(`<h2>${b.content || ""}</h2>`); break;
        case "h3": bodyParts.push(`<h3>${b.content || ""}</h3>`); break;
        case "todo": bodyParts.push(`<p>${b.checked ? "☑" : "☐"} ${b.content || ""}</p>`); break;
        case "bullet": bodyParts.push(`<ul><li>${b.content || ""}</li></ul>`); break;
        case "numbered": bodyParts.push(`<ol><li>${b.content || ""}</li></ol>`); break;
        case "quote": bodyParts.push(`<blockquote>${b.content || ""}</blockquote>`); break;
        case "callout": bodyParts.push(`<div class="callout">${esc(b.icon || "💡")} ${b.content || ""}</div>`); break;
        case "code": bodyParts.push(`<pre><code>${esc(b.content || "")}</code></pre>`); break;
        case "divider": bodyParts.push(`<hr/>`); break;
        case "image": if (b.url) bodyParts.push(`<figure><img src="${esc(b.url)}" alt="${esc(b.caption || "")}" style="max-width:100%"/><figcaption>${esc(b.caption || "")}</figcaption></figure>`); break;
        case "bookmark": bodyParts.push(`<p><a href="${esc(b.url || "#")}">${esc(b.title || b.url)}</a></p>`); break;
        case "table":
          if (Array.isArray(b.rows)) {
            bodyParts.push("<table>" + b.rows.map((r, i) => `<tr>${r.map((c) => i === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("") + "</table>");
          }
          break;
        default: bodyParts.push(`<p>${b.content || ""}</p>`);
      }
    });

    return `<!DOCTYPE html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${esc(page.title || "Midad")}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:740px;margin:40px auto;padding:0 20px;line-height:1.7;color:#37352f}blockquote{border-inline-start:3px solid #37352f;padding:4px 14px;margin:12px 0}.callout{background:#f1f1ef;padding:12px 16px;border-radius:8px;margin:12px 0}pre{background:#f7f6f3;padding:14px;border-radius:8px;overflow:auto;direction:ltr;text-align:left}table{border-collapse:collapse;width:100%}th,td{border:1px solid #e9e9e7;padding:8px 10px;text-align:start}th{background:#f7f7f5}</style></head><body>${bodyParts.join("\n")}</body></html>`;
  }

  function downloadFile(filename, content, mimeType) {
    // Prefer Android native bridge when running inside APK
    if (window.MidadAndroid && typeof window.MidadAndroid.saveFile === "function") {
      window.MidadAndroid.saveFile(filename, content, mimeType || "text/plain");
      return;
    }
    const blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  window.MidadStorage = {
    loadState,
    saveState,
    loadPrefs,
    savePrefs,
    pushHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    stripHtml,
    pageToMarkdown,
    pageToHtml,
    downloadFile
  };
})();
