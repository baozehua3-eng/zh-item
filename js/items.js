/**
 * 道具数据管理 - CRUD、价值计算、与 config 同步
 */
const ItemsManager = (function () {
  const STORAGE_KEY = "season_items";
  let items = [];

  function loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        items = JSON.parse(stored);
        return true;
      }
    } catch (e) {
      console.warn("读取本地道具数据失败", e);
    }
    return false;
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn("保存道具数据失败", e);
    }
  }

  function loadFromConfig() {
    if (typeof ITEMS_CONFIG !== "undefined" && Array.isArray(ITEMS_CONFIG)) {
      items = ITEMS_CONFIG.map((i) => ({ ...i }));
      saveToStorage();
      return true;
    }
    return false;
  }

  function init() {
    if (!loadFromStorage()) {
      loadFromConfig();
    }
  }

  function getAll() {
    return [...items];
  }

  function getById(id) {
    return items.find((i) => i.id === id) || null;
  }

  function add(item) {
    if (items.some((i) => i.id === item.id)) {
      return false;
    }
    items.push({ id: item.id, name: item.name, value: Number(item.value) });
    saveToStorage();
    return true;
  }

  function update(id, updates) {
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return false;
    const old = items[idx];
    if (updates.id !== undefined && updates.id !== id) {
      if (items.some((i) => i.id === updates.id)) return false;
    }
    items[idx] = { ...old, ...updates };
    if (updates.value !== undefined) items[idx].value = Number(updates.value);
    saveToStorage();
    return true;
  }

  function remove(id) {
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return false;
    items.splice(idx, 1);
    saveToStorage();
    return true;
  }

  function reloadFromConfig() {
    loadFromConfig();
    return getAll();
  }

  function importFromArray(arr) {
    const valid = [];
    const seen = new Set();
    for (const row of arr) {
      const id = String(row.id || row[0] || "").trim();
      const name = String(row.name || row[1] || "").trim();
      const value = Number(row.value ?? row[2] ?? 0);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      valid.push({ id, name, value: isNaN(value) ? 0 : value });
    }
    items = valid;
    saveToStorage();
    return true;
  }

  return {
    init,
    getAll,
    getById,
    add,
    update,
    remove,
    reloadFromConfig,
    loadFromConfig,
    importFromArray
  };
})();
