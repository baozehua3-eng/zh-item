/**
 * 签到奖励规划 - 天数配置、每日奖励、价值计算
 */
const SignInPlanner = (function () {
  const STORAGE_KEY = "season_signin";
  const DEFAULT_DAYS = 7;
  let days = DEFAULT_DAYS;
  let dailyRewards = [];

  function loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        days = data.days || DEFAULT_DAYS;
        dailyRewards = data.dailyRewards || [];
        return true;
      }
    } catch (e) {
      console.warn("读取签到配置失败", e);
    }
    return false;
  }

  function saveToStorage() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ days, dailyRewards })
      );
    } catch (e) {
      console.warn("保存签到配置失败", e);
    }
  }

  function init() {
    if (!loadFromStorage()) {
      setDays(DEFAULT_DAYS);
    }
  }

  function setDays(n) {
    n = Math.max(1, Math.min(365, parseInt(n, 10) || DEFAULT_DAYS));
    days = n;
    const items = ItemsManager.getAll();
    const defaultItemId = items.length ? items[0].id : "";

    const newRewards = [];
    for (let i = 0; i < days; i++) {
      if (dailyRewards[i]) {
        newRewards.push(dailyRewards[i]);
      } else {
        newRewards.push({
          day: i + 1,
          itemId: defaultItemId,
          quantity: 1
        });
      }
    }
    dailyRewards = newRewards;
    saveToStorage();
  }

  function getDays() {
    return days;
  }

  function getDailyRewards() {
    return [...dailyRewards];
  }

  function setDayReward(dayIndex, itemId, quantity) {
    if (dayIndex < 0 || dayIndex >= dailyRewards.length) return false;
    dailyRewards[dayIndex] = {
      day: dayIndex + 1,
      itemId: itemId || "",
      quantity: Math.max(0, parseInt(quantity, 10) || 0)
    };
    saveToStorage();
    return true;
  }

  function getDayValue(dayIndex) {
    const r = dailyRewards[dayIndex];
    if (!r || !r.itemId) return 0;
    const item = ItemsManager.getById(r.itemId);
    if (!item) return 0;
    return item.value * (r.quantity || 0);
  }

  function getTotalValue() {
    let total = 0;
    for (let i = 0; i < dailyRewards.length; i++) {
      total += getDayValue(i);
    }
    return total;
  }

  return {
    init,
    setDays,
    getDays,
    getDailyRewards,
    setDayReward,
    getDayValue,
    getTotalValue
  };
})();
