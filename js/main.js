/**
 * 主入口 - 页签切换、初始化、事件绑定
 */
(function () {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function switchTab(tabId) {
    tabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === "tab-" + tabId);
    });
    if (tabId === "signin") {
      renderSignIn();
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // ========== 页签1: 道具价值总表 ==========
  const IMG_EXTS = ["png", "jpg", "jpeg", "gif", "webp"];
  const IMG_BASE = "assets/items/";

  function getItemImageUrls(itemId) {
    const type = String(itemId).substring(0, 2) || "";
    const configured = typeof ITEM_TYPE_FOLDERS !== "undefined" && ITEM_TYPE_FOLDERS[type];
    const folders = [...new Set([configured || type, type].filter(Boolean))];
    const nameFormats = ["item_" + itemId, itemId];
    const urls = [];
    for (const folder of folders) {
      for (const name of nameFormats) {
        for (const ext of IMG_EXTS) {
          urls.push(IMG_BASE + folder + "/" + name + "." + ext);
        }
      }
    }
    return urls;
  }

  function loadItemImage(cell, itemId) {
    const urls = getItemImageUrls(itemId);
    let idx = 0;
    const img = new Image();
    img.className = "item-thumb";
    img.alt = "";
    function tryNext() {
      if (idx >= urls.length) return;
      img.src = urls[idx++];
    }
    img.onload = () => {
      cell.appendChild(img);
    };
    img.onerror = tryNext;
    tryNext();
  }

  function loadSignInItemImage(container, itemId, quantity) {
    container.innerHTML = "";
    if (!itemId || quantity <= 0) return;
    const wrap = document.createElement("div");
    wrap.className = "signin-reward-preview-inner";
    const qtySpan = document.createElement("span");
    qtySpan.className = "signin-reward-qty";
    qtySpan.textContent = String(quantity);
    wrap.appendChild(qtySpan);
    const urls = getItemImageUrls(itemId);
    let idx = 0;
    const img = new Image();
    img.className = "signin-reward-img";
    img.alt = "";
    function tryNext() {
      if (idx >= urls.length) {
        container.appendChild(wrap);
        return;
      }
      img.src = urls[idx++];
    }
    img.onload = () => {
      wrap.insertBefore(img, qtySpan);
      container.appendChild(wrap);
    };
    img.onerror = tryNext;
    tryNext();
  }

  function renderItems() {
    const tbody = document.getElementById("items-tbody");
    const countEl = document.getElementById("items-count");
    const items = ItemsManager.getAll();

    tbody.innerHTML = items
      .map(
        (item) => `
      <tr>
        <td class="item-image-cell" data-item-id="${escapeHtml(item.id)}"></td>
        <td>${escapeHtml(item.id)}</td>
        <td>${escapeHtml(item.name)}</td>
        <td>${item.value}</td>
        <td>
          <button class="btn btn-edit" data-edit-id="${escapeHtml(item.id)}">编辑</button>
          <button class="btn btn-danger" data-delete-id="${escapeHtml(item.id)}">删除</button>
        </td>
      </tr>
    `
      )
      .join("");

    countEl.textContent = items.length;

    tbody.querySelectorAll(".item-image-cell").forEach((cell) => {
      loadItemImage(cell, cell.dataset.itemId);
    });

    tbody.querySelectorAll("[data-edit-id]").forEach((btn) => {
      btn.addEventListener("click", () => openItemModal(btn.dataset.editId));
    });
    tbody.querySelectorAll("[data-delete-id]").forEach((btn) => {
      btn.addEventListener("click", () => deleteItem(btn.dataset.deleteId));
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function openItemModal(editId) {
    const modal = document.getElementById("item-modal");
    const title = document.getElementById("modal-title");
    const form = document.getElementById("item-form");
    const idInput = document.getElementById("item-id");
    const nameInput = document.getElementById("item-name");
    const valueInput = document.getElementById("item-value");
    const editIdInput = document.getElementById("item-edit-id");

    if (editId) {
      const item = ItemsManager.getById(editId);
      if (!item) return;
      title.textContent = "编辑道具";
      editIdInput.value = editId;
      idInput.value = item.id;
      idInput.disabled = true;
      nameInput.value = item.name;
      valueInput.value = item.value;
    } else {
      title.textContent = "新增道具";
      editIdInput.value = "";
      idInput.value = "";
      idInput.disabled = false;
      nameInput.value = "";
      valueInput.value = "";
    }
    modal.classList.add("active");
  }

  function closeItemModal() {
    document.getElementById("item-modal").classList.remove("active");
  }

  function saveItem(e) {
    e.preventDefault();
    const editId = document.getElementById("item-edit-id").value;
    const id = document.getElementById("item-id").value.trim();
    const name = document.getElementById("item-name").value.trim();
    const value = document.getElementById("item-value").value;

    if (!id || !name || value === "") {
      alert("请填写完整信息");
      return;
    }

    if (editId) {
      const ok = ItemsManager.update(editId, { name, value: Number(value) });
      if (!ok) {
        alert("更新失败");
        return;
      }
    } else {
      const ok = ItemsManager.add({ id, name, value: Number(value) });
      if (!ok) {
        alert("道具 ID 已存在");
        return;
      }
    }
    closeItemModal();
    renderItems();
  }

  function deleteItem(id) {
    if (!confirm("确定删除该道具？")) return;
    ItemsManager.remove(id);
    renderItems();
    renderSignIn();
  }

  document.getElementById("btn-add-item").addEventListener("click", () => openItemModal(null));

  document.getElementById("btn-import-excel").addEventListener("click", () => {
    document.getElementById("file-excel").click();
  });
  document.getElementById("file-excel").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        if (!rows || rows.length < 2) {
          alert("Excel 格式有误：请确保第一行为表头（道具ID、道具名称、钻石价值），第二行起为数据");
          return;
        }
        const header = rows[0];
        const items = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.every((c) => c === undefined || c === null || c === "")) continue;
          const id = String(row[0] ?? "").trim();
          const name = String(row[1] ?? "").trim();
          const value = Number(row[2] ?? 0);
          if (id) items.push({ id, name, value: isNaN(value) ? 0 : value });
        }
        if (items.length === 0) {
          alert("未解析到有效数据，请检查 Excel 格式");
          return;
        }
        if (!confirm(`将导入 ${items.length} 条道具数据，会覆盖当前数据。是否继续？`)) return;
        ItemsManager.importFromArray(items);
        renderItems();
        renderSignIn();
        alert("导入成功");
      } catch (err) {
        console.error(err);
        alert("导入失败：" + (err.message || "未知错误"));
      }
    };
    reader.readAsArrayBuffer(file);
  });

  document.getElementById("btn-reload-config").addEventListener("click", () => {
    if (!confirm("将用配置文件覆盖当前数据，是否继续？")) return;
    ItemsManager.reloadFromConfig();
    renderItems();
    renderSignIn();
  });

  document.getElementById("item-form").addEventListener("submit", saveItem);
  document.getElementById("modal-close").addEventListener("click", closeItemModal);
  document.getElementById("modal-cancel").addEventListener("click", closeItemModal);
  document.getElementById("item-modal").addEventListener("click", (e) => {
    if (e.target.id === "item-modal") closeItemModal();
  });

  // ========== 页签2: 签到奖励规划 ==========
  function renderSignIn() {
    const tbody = document.getElementById("signin-tbody");
    const totalEl = document.getElementById("signin-total-value");
    const items = ItemsManager.getAll();
    const rewards = SignInPlanner.getDailyRewards();
    const groupSize = parseInt(document.getElementById("signin-group-size").value, 10) || 7;

    tbody.innerHTML = rewards
      .map(
        (r, i) => {
          const dayValue = SignInPlanner.getDayValue(i);
          const options = items
            .map(
              (it) =>
                `<option value="${escapeHtml(it.id)}" ${r.itemId === it.id ? "selected" : ""}>${escapeHtml(it.name)}</option>`
            )
            .join("");
          const isFirstInGroup = i % groupSize === 0;
          const groupIndex = Math.floor(i / groupSize) + 1;
          const rowsInGroup = Math.min(groupSize, rewards.length - i);
          const groupCell = isFirstInGroup
            ? `<td class="signin-group-cell" rowspan="${rowsInGroup}">第${groupIndex}组</td>`
            : "";
          return `
        <tr>
          ${groupCell}
          <td>第${r.day}天</td>
          <td class="signin-reward-preview" data-day-index="${i}"></td>
          <td>
            <select data-day-index="${i}" data-field="itemId">
              <option value="">-- 选择道具 --</option>
              ${options}
            </select>
          </td>
          <td>
            <input type="number" min="0" value="${r.quantity}" data-day-index="${i}" data-field="quantity">
          </td>
          <td class="day-value">${dayValue}</td>
        </tr>
      `;
        }
      )
      .join("");

    tbody.querySelectorAll(".signin-reward-preview").forEach((cell) => {
      const i = parseInt(cell.dataset.dayIndex, 10);
      const r = rewards[i];
      loadSignInItemImage(cell, r?.itemId || "", r?.quantity || 0);
    });

    totalEl.textContent = SignInPlanner.getTotalValue();

    tbody.querySelectorAll("select[data-day-index]").forEach((el) => {
      el.addEventListener("change", () => onSignInChange(parseInt(el.dataset.dayIndex, 10), "itemId", el.value));
    });
    tbody.querySelectorAll("input[data-day-index]").forEach((el) => {
      el.addEventListener("input", () => onSignInChange(parseInt(el.dataset.dayIndex, 10), "quantity", el.value));
    });
  }

  function onSignInChange(dayIndex, field, value) {
    const rewards = SignInPlanner.getDailyRewards();
    const r = rewards[dayIndex];
    if (!r) return;
    if (field === "itemId") {
      SignInPlanner.setDayReward(dayIndex, value, r.quantity);
    } else {
      SignInPlanner.setDayReward(dayIndex, r.itemId, value);
    }
    const dayValue = SignInPlanner.getDayValue(dayIndex);
    const row = document.querySelector(`#signin-tbody tr:nth-child(${dayIndex + 1})`);
    if (row) {
      row.querySelector(".day-value").textContent = dayValue;
      const previewCell = row.querySelector(".signin-reward-preview");
      if (previewCell) {
        const updated = SignInPlanner.getDailyRewards()[dayIndex];
        loadSignInItemImage(previewCell, updated?.itemId || "", updated?.quantity || 0);
      }
    }
    document.getElementById("signin-total-value").textContent = SignInPlanner.getTotalValue();
  }

  document.getElementById("btn-apply-days").addEventListener("click", () => {
    const days = parseInt(document.getElementById("signin-days-select").value, 10);
    SignInPlanner.setDays(days);
    renderSignIn();
  });

  document.getElementById("signin-group-size").addEventListener("change", renderSignIn);

  document.getElementById("btn-export-signin").addEventListener("click", () => {
    const rewards = SignInPlanner.getDailyRewards();
    const data = [["天数", "奖励"]];
    rewards.forEach((r) => {
      const reward = r.itemId && r.quantity > 0 ? `${r.itemId}*${r.quantity}` : "";
      data.push([r.day, reward]);
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = [{ wch: 8 }, { wch: 25 }];
    XLSX.utils.book_append_sheet(wb, ws, "签到奖励");
    XLSX.writeFile(wb, "签到奖励.xlsx");
  });

  // ========== 初始化 ==========
  function init() {
    ItemsManager.init();
    SignInPlanner.init();

    const savedDays = SignInPlanner.getDays();
    const select = document.getElementById("signin-days-select");
    const opt = select.querySelector(`option[value="${savedDays}"]`);
    if (opt) opt.selected = true;

    renderItems();
    renderSignIn();
  }

  init();
})();
