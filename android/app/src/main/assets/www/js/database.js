/* ============================================================
   Midad — Interactive Database Component (Table / Board / List)
   ============================================================ */
(function () {
  const STATUSES = ["todo", "in_progress", "done"];
  const PRIORITIES = ["high", "medium", "low"];

  function statusLabel(status, t) {
    if (status === "in_progress") return t("dbStatusProgress");
    if (status === "done") return t("dbStatusDone");
    return t("dbStatusTodo");
  }

  function prioLabel(prio, t) {
    if (prio === "high") return t("dbPrioHigh");
    if (prio === "low") return t("dbPrioLow");
    return t("dbPrioMed");
  }

  function renderDatabase(block, ctx) {
    const { t, onMutate, locked, haptic } = ctx;
    if (!block.db) {
      block.db = { title: t("dbDefaultTitle"), view: "table", rows: [] };
    }
    const db = block.db;
    if (!Array.isArray(db.rows)) db.rows = [];
    if (!db.view) db.view = "table";

    const state = {
      query: "",
      statusFilter: "all"
    };

    const root = document.createElement("div");
    root.className = "db-widget";
    root.dataset.blockId = block.id;

    function getFilteredRows() {
      const q = state.query.trim().toLowerCase();
      return db.rows.filter((r) => {
        if (state.statusFilter !== "all" && r.status !== state.statusFilter) return false;
        if (!q) return true;
        return (
          (r.title || "").toLowerCase().includes(q) ||
          (r.tag || "").toLowerCase().includes(q)
        );
      });
    }

    function addRow(status = "todo") {
      if (locked) return;
      db.rows.push({
        id: window.MidadData.uid("r"),
        title: "",
        status,
        priority: "medium",
        tag: "",
        due: ""
      });
      if (haptic) haptic();
      onMutate();
      drawBody();
      // Focus newest row input if present
      setTimeout(() => {
        const inputs = root.querySelectorAll(".db-cell-input, .kanban-card-title");
        if (inputs.length) inputs[inputs.length - 1].focus();
      }, 20);
    }

    function deleteRow(rowId) {
      if (locked) return;
      db.rows = db.rows.filter((r) => r.id !== rowId);
      onMutate();
      drawBody();
    }

    // Header Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "db-toolbar";

    const titleWrap = document.createElement("div");
    titleWrap.className = "db-title-wrap";
    const iconSpan = document.createElement("span");
    iconSpan.textContent = "🗂️";
    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.className = "db-title-input";
    titleInput.value = db.title || t("dbDefaultTitle");
    titleInput.readOnly = Boolean(locked);
    titleInput.addEventListener("input", () => {
      db.title = titleInput.value;
      onMutate(false);
    });
    titleWrap.append(iconSpan, titleInput);

    const viewSwitch = document.createElement("div");
    viewSwitch.className = "db-views";
    [
      { id: "table", label: t("dbViewTable") },
      { id: "board", label: t("dbViewBoard") },
      { id: "list", label: t("dbViewList") }
    ].forEach((v) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "db-view-btn" + (db.view === v.id ? " active" : "");
      btn.textContent = v.label;
      btn.addEventListener("click", () => {
        db.view = v.id;
        viewSwitch.querySelectorAll(".db-view-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        onMutate(false);
        drawBody();
      });
      viewSwitch.appendChild(btn);
    });
    toolbar.append(titleWrap, viewSwitch);

    // Search + Status Filter Controls
    const controls = document.createElement("div");
    controls.className = "db-controls-row";
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "db-search-input";
    searchInput.placeholder = t("dbSearchPlaceholder");
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      drawBody();
    });

    const filterSelect = document.createElement("select");
    filterSelect.className = "db-filter-select";
    [
      { value: "all", label: t("dbAllStatuses") },
      { value: "todo", label: t("dbStatusTodo") },
      { value: "in_progress", label: t("dbStatusProgress") },
      { value: "done", label: t("dbStatusDone") }
    ].forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label;
      filterSelect.appendChild(o);
    });
    filterSelect.addEventListener("change", () => {
      state.statusFilter = filterSelect.value;
      drawBody();
    });

    controls.append(searchInput, filterSelect);

    // Progress Bar
    const progressWrap = document.createElement("div");
    progressWrap.className = "db-progress-bar";
    const bodyContainer = document.createElement("div");

    function updateProgress() {
      const total = db.rows.length;
      const done = db.rows.filter((r) => r.status === "done").length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      progressWrap.innerHTML = `
        <span>${done}/${total} ${t("dbCompleted")} (${pct}%)</span>
        <div class="db-progress-track"><div class="db-progress-fill" style="width:${pct}%"></div></div>
      `;
    }

    function drawTableView(rows) {
      const scroll = document.createElement("div");
      scroll.className = "db-table-scroll";
      const table = document.createElement("table");
      table.className = "db-table";
      table.innerHTML = `
        <thead>
          <tr>
            <th>${t("dbColTask")}</th>
            <th>${t("dbColStatus")}</th>
            <th>${t("dbColPriority")}</th>
            <th>${t("dbColTag")}</th>
            <th>${t("dbColDue")}</th>
            <th style="width:36px"></th>
          </tr>
        </thead>
      `;
      const tbody = document.createElement("tbody");
      rows.forEach((row) => {
        const tr = document.createElement("tr");

        // Title
        const tdTitle = document.createElement("td");
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "db-cell-input";
        inp.value = row.title || "";
        inp.placeholder = t("todoPlaceholder");
        inp.readOnly = Boolean(locked);
        inp.addEventListener("input", () => {
          row.title = inp.value;
          onMutate(false);
        });
        tdTitle.appendChild(inp);

        // Status
        const tdStatus = document.createElement("td");
        const selStatus = document.createElement("select");
        selStatus.className = `db-badge-select status-${row.status || "todo"}`;
        selStatus.disabled = Boolean(locked);
        STATUSES.forEach((st) => {
          const o = document.createElement("option");
          o.value = st;
          o.textContent = statusLabel(st, t);
          if (row.status === st) o.selected = true;
          selStatus.appendChild(o);
        });
        selStatus.addEventListener("change", () => {
          row.status = selStatus.value;
          selStatus.className = `db-badge-select status-${row.status}`;
          if (haptic) haptic();
          updateProgress();
          onMutate(false);
        });
        tdStatus.appendChild(selStatus);

        // Priority
        const tdPrio = document.createElement("td");
        const selPrio = document.createElement("select");
        selPrio.className = `db-badge-select prio-${row.priority || "medium"}`;
        selPrio.disabled = Boolean(locked);
        PRIORITIES.forEach((pr) => {
          const o = document.createElement("option");
          o.value = pr;
          o.textContent = prioLabel(pr, t);
          if (row.priority === pr) o.selected = true;
          selPrio.appendChild(o);
        });
        selPrio.addEventListener("change", () => {
          row.priority = selPrio.value;
          selPrio.className = `db-badge-select prio-${row.priority}`;
          onMutate(false);
        });
        tdPrio.appendChild(selPrio);

        // Tag
        const tdTag = document.createElement("td");
        const tagInput = document.createElement("input");
        tagInput.type = "text";
        tagInput.className = "db-tag-pill";
        tagInput.style.width = "88px";
        tagInput.value = row.tag || "";
        tagInput.placeholder = "+ tag";
        tagInput.readOnly = Boolean(locked);
        tagInput.addEventListener("input", () => {
          row.tag = tagInput.value;
          onMutate(false);
        });
        tdTag.appendChild(tagInput);

        // Due Date
        const tdDue = document.createElement("td");
        const dueInput = document.createElement("input");
        dueInput.type = "date";
        dueInput.className = "db-date-input";
        dueInput.value = row.due || "";
        dueInput.disabled = Boolean(locked);
        dueInput.addEventListener("change", () => {
          row.due = dueInput.value;
          onMutate(false);
        });
        tdDue.appendChild(dueInput);

        // Delete
        const tdDel = document.createElement("td");
        if (!locked) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "icon-btn icon-btn-xs";
          delBtn.textContent = "✕";
          delBtn.title = t("delete");
          delBtn.addEventListener("click", () => deleteRow(row.id));
          tdDel.appendChild(delBtn);
        }

        tr.append(tdTitle, tdStatus, tdPrio, tdTag, tdDue, tdDel);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      scroll.appendChild(table);
      bodyContainer.appendChild(scroll);

      if (!rows.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.padding = "18px";
        empty.textContent = t("dbNoRows");
        bodyContainer.appendChild(empty);
      }

      if (!locked) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "db-add-row-btn";
        addBtn.textContent = t("dbNewRow");
        addBtn.addEventListener("click", () => addRow("todo"));
        bodyContainer.appendChild(addBtn);
      }
    }

    function drawBoardView(rows) {
      const board = document.createElement("div");
      board.className = "db-board";
      let draggedRowId = null;

      STATUSES.forEach((status, sIdx) => {
        const colRows = rows.filter((r) => (r.status || "todo") === status);
        const col = document.createElement("div");
        col.className = "kanban-col";
        col.dataset.status = status;

        col.addEventListener("dragover", (e) => {
          if (locked) return;
          e.preventDefault();
          col.classList.add("drag-over");
        });
        col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
        col.addEventListener("drop", (e) => {
          if (locked) return;
          e.preventDefault();
          col.classList.remove("drag-over");
          const rid = e.dataTransfer.getData("text/plain") || draggedRowId;
          const target = db.rows.find((r) => r.id === rid);
          if (target) {
            target.status = status;
            if (haptic) haptic();
            onMutate(false);
            drawBody();
          }
        });

        const colHead = document.createElement("div");
        colHead.className = "kanban-col-header";
        colHead.innerHTML = `<span class="kanban-col-badge status-${status}">${statusLabel(status, t)}</span><span class="kanban-count">${colRows.length}</span>`;
        col.appendChild(colHead);

        colRows.forEach((row) => {
          const card = document.createElement("div");
          card.className = "kanban-card";
          card.draggable = !locked;
          card.addEventListener("dragstart", (e) => {
            draggedRowId = row.id;
            e.dataTransfer.setData("text/plain", row.id);
          });

          const titleEl = document.createElement("div");
          titleEl.className = "kanban-card-title";
          titleEl.contentEditable = locked ? "false" : "true";
          titleEl.textContent = row.title || "";
          titleEl.dataset.placeholder = t("todoPlaceholder");
          titleEl.addEventListener("input", () => {
            row.title = titleEl.textContent;
            onMutate(false);
          });

          const meta = document.createElement("div");
          meta.className = "kanban-card-meta";
          const prio = document.createElement("span");
          prio.className = `db-badge-select prio-${row.priority || "medium"}`;
          prio.style.fontSize = "11px";
          prio.textContent = prioLabel(row.priority || "medium", t);
          meta.appendChild(prio);
          if (row.tag) {
            const tag = document.createElement("span");
            tag.className = "db-tag-pill";
            tag.textContent = row.tag;
            meta.appendChild(tag);
          }
          if (row.due) {
            const due = document.createElement("span");
            due.style.fontSize = "11px";
            due.style.color = "var(--text-muted)";
            due.textContent = "📅 " + row.due;
            meta.appendChild(due);
          }

          card.append(titleEl, meta);

          if (!locked) {
            const actions = document.createElement("div");
            actions.className = "kanban-card-actions";
            const moveWrap = document.createElement("div");
            moveWrap.style.display = "flex";
            moveWrap.style.gap = "4px";
            if (sIdx > 0) {
              const prevBtn = document.createElement("button");
              prevBtn.type = "button";
              prevBtn.className = "kanban-move-btn";
              prevBtn.textContent = "↩";
              prevBtn.title = statusLabel(STATUSES[sIdx - 1], t);
              prevBtn.addEventListener("click", () => {
                row.status = STATUSES[sIdx - 1];
                if (haptic) haptic();
                onMutate(false);
                drawBody();
              });
              moveWrap.appendChild(prevBtn);
            }
            if (sIdx < STATUSES.length - 1) {
              const nextBtn = document.createElement("button");
              nextBtn.type = "button";
              nextBtn.className = "kanban-move-btn";
              nextBtn.textContent = "↪";
              nextBtn.title = statusLabel(STATUSES[sIdx + 1], t);
              nextBtn.addEventListener("click", () => {
                row.status = STATUSES[sIdx + 1];
                if (haptic) haptic();
                onMutate(false);
                drawBody();
              });
              moveWrap.appendChild(nextBtn);
            }
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "kanban-move-btn";
            delBtn.textContent = "🗑";
            delBtn.addEventListener("click", () => deleteRow(row.id));
            actions.append(moveWrap, delBtn);
            card.appendChild(actions);
          }

          col.appendChild(card);
        });

        if (!locked) {
          const addColBtn = document.createElement("button");
          addColBtn.type = "button";
          addColBtn.className = "db-add-row-btn";
          addColBtn.style.padding = "6px 8px";
          addColBtn.textContent = t("dbNewRow");
          addColBtn.addEventListener("click", () => addRow(status));
          col.appendChild(addColBtn);
        }

        board.appendChild(col);
      });
      bodyContainer.appendChild(board);
    }

    function drawListView(rows) {
      const list = document.createElement("div");
      list.className = "db-list-view";
      rows.forEach((row) => {
        const item = document.createElement("div");
        item.className = "db-list-item" + (row.status === "done" ? " done" : "");

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "todo-checkbox";
        cb.style.marginTop = "0";
        cb.checked = row.status === "done";
        cb.disabled = Boolean(locked);
        cb.addEventListener("change", () => {
          row.status = cb.checked ? "done" : "todo";
          item.classList.toggle("done", cb.checked);
          if (haptic) haptic();
          updateProgress();
          onMutate(false);
        });

        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "db-cell-input";
        inp.value = row.title || "";
        inp.placeholder = t("todoPlaceholder");
        inp.readOnly = Boolean(locked);
        inp.addEventListener("input", () => {
          row.title = inp.value;
          onMutate(false);
        });

        const prio = document.createElement("span");
        prio.className = `db-badge-select prio-${row.priority || "medium"}`;
        prio.textContent = prioLabel(row.priority || "medium", t);

        item.append(cb, inp, prio);
        if (row.due) {
          const due = document.createElement("span");
          due.style.fontSize = "11.5px";
          due.style.color = "var(--text-muted)";
          due.textContent = row.due;
          item.appendChild(due);
        }
        if (!locked) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "icon-btn icon-btn-xs";
          delBtn.textContent = "✕";
          delBtn.addEventListener("click", () => deleteRow(row.id));
          item.appendChild(delBtn);
        }
        list.appendChild(item);
      });
      bodyContainer.appendChild(list);

      if (!rows.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.padding = "18px";
        empty.textContent = t("dbNoRows");
        bodyContainer.appendChild(empty);
      }

      if (!locked) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "db-add-row-btn";
        addBtn.textContent = t("dbNewRow");
        addBtn.addEventListener("click", () => addRow("todo"));
        bodyContainer.appendChild(addBtn);
      }
    }

    function drawBody() {
      bodyContainer.innerHTML = "";
      updateProgress();
      const rows = getFilteredRows();
      if (db.view === "board") drawBoardView(rows);
      else if (db.view === "list") drawListView(rows);
      else drawTableView(rows);
    }

    root.append(toolbar, controls, progressWrap, bodyContainer);
    drawBody();
    return root;
  }

  window.MidadDatabase = { renderDatabase };
})();
