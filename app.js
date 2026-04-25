/* ============================================================
   NutriWise — app.js
   Shared data layer, storage helpers, TDEE, nudge engine
   ============================================================ */

'use strict';

/* ------------------------------------------------------------------ */
/*  localStorage keys                                                   */
/* ------------------------------------------------------------------ */
const NW_KEYS = {
  profile:        'nwt_profile',
  foods:          'nwt_foods',
  logs:           'nwt_logs',
  recipes:        'nwt_recipes',
  stores:         'nwt_stores',
  prices:         'nwt_prices',
  shoppingLists:  'nwt_shopping_lists',
  targets:        'nwt_targets',
  seeded:         'nwt_seeded_v2',
};

/* ------------------------------------------------------------------ */
/*  Nutrient metadata (33 nutrients)                                   */
/* ------------------------------------------------------------------ */
const NUTRIENTS = [
  // key, display name, unit, fdaDV, direction ('more'|'less')
  { key: 'calories',     name: 'Calories',        unit: 'kcal', dv: 2000,  dir: 'more' },
  { key: 'protein',      name: 'Protein',          unit: 'g',    dv: 50,    dir: 'more' },
  { key: 'carbs',        name: 'Carbohydrates',    unit: 'g',    dv: 275,   dir: 'more' },
  { key: 'fat',          name: 'Total Fat',        unit: 'g',    dv: 78,    dir: 'more' },
  { key: 'saturatedFat', name: 'Saturated Fat',    unit: 'g',    dv: 20,    dir: 'less' },
  { key: 'transFat',     name: 'Trans Fat',        unit: 'g',    dv: 2,     dir: 'less' },
  { key: 'cholesterol',  name: 'Cholesterol',      unit: 'mg',   dv: 300,   dir: 'less' },
  { key: 'sodium',       name: 'Sodium',           unit: 'mg',   dv: 2300,  dir: 'less' },
  { key: 'fiber',        name: 'Dietary Fiber',    unit: 'g',    dv: 28,    dir: 'more' },
  { key: 'sugar',        name: 'Added Sugars',     unit: 'g',    dv: 50,    dir: 'less' },
  { key: 'vitaminA',     name: 'Vitamin A',        unit: 'mcg',  dv: 900,   dir: 'more' },
  { key: 'vitaminC',     name: 'Vitamin C',        unit: 'mg',   dv: 90,    dir: 'more' },
  { key: 'vitaminD',     name: 'Vitamin D',        unit: 'mcg',  dv: 20,    dir: 'more' },
  { key: 'vitaminE',     name: 'Vitamin E',        unit: 'mg',   dv: 15,    dir: 'more' },
  { key: 'vitaminK',     name: 'Vitamin K',        unit: 'mcg',  dv: 120,   dir: 'more' },
  { key: 'thiamin',      name: 'Thiamin (B1)',     unit: 'mg',   dv: 1.2,   dir: 'more' },
  { key: 'riboflavin',   name: 'Riboflavin (B2)',  unit: 'mg',   dv: 1.3,   dir: 'more' },
  { key: 'niacin',       name: 'Niacin (B3)',      unit: 'mg',   dv: 16,    dir: 'more' },
  { key: 'b6',           name: 'Vitamin B6',       unit: 'mg',   dv: 1.7,   dir: 'more' },
  { key: 'folate',       name: 'Folate',           unit: 'mcg',  dv: 400,   dir: 'more' },
  { key: 'b12',          name: 'Vitamin B12',      unit: 'mcg',  dv: 2.4,   dir: 'more' },
  { key: 'calcium',      name: 'Calcium',          unit: 'mg',   dv: 1300,  dir: 'more' },
  { key: 'iron',         name: 'Iron',             unit: 'mg',   dv: 18,    dir: 'more' },
  { key: 'magnesium',    name: 'Magnesium',        unit: 'mg',   dv: 420,   dir: 'more' },
  { key: 'zinc',         name: 'Zinc',             unit: 'mg',   dv: 11,    dir: 'more' },
  { key: 'potassium',    name: 'Potassium',        unit: 'mg',   dv: 4700,  dir: 'more' },
  { key: 'phosphorus',   name: 'Phosphorus',       unit: 'mg',   dv: 1250,  dir: 'more' },
  { key: 'selenium',     name: 'Selenium',         unit: 'mcg',  dv: 55,    dir: 'more' },
  { key: 'copper',       name: 'Copper',           unit: 'mg',   dv: 0.9,   dir: 'more' },
  { key: 'manganese',    name: 'Manganese',        unit: 'mg',   dv: 2.3,   dir: 'more' },
  { key: 'chromium',     name: 'Chromium',         unit: 'mcg',  dv: 35,    dir: 'more' },
  { key: 'molybdenum',   name: 'Molybdenum',       unit: 'mcg',  dv: 45,    dir: 'more' },
  { key: 'iodine',       name: 'Iodine',           unit: 'mcg',  dv: 150,   dir: 'more' },
];

const NUTRIENT_MAP = Object.fromEntries(NUTRIENTS.map(n => [n.key, n]));

const MACRO_KEYS    = ['calories', 'protein', 'carbs', 'fat'];
const MORE_KEYS     = NUTRIENTS.filter(n => n.dir === 'more').map(n => n.key);
const LESS_KEYS     = NUTRIENTS.filter(n => n.dir === 'less').map(n => n.key);

const MEAL_TYPES    = ['breakfast', 'lunch', 'dinner', 'snack'];
const CATEGORIES    = ['protein', 'grain', 'dairy', 'fruit', 'vegetable', 'fat', 'beverage', 'snack', 'other'];
const ACTIVITY_LEVELS = [
  { value: 'sedentary',     label: 'Sedentary (desk job, no exercise)',      factor: 1.2   },
  { value: 'light',         label: 'Lightly active (light exercise 1–3×/wk)', factor: 1.375 },
  { value: 'moderate',      label: 'Moderately active (exercise 3–5×/wk)',   factor: 1.55  },
  { value: 'active',        label: 'Very active (hard exercise 6–7×/wk)',    factor: 1.725 },
  { value: 'extraActive',   label: 'Extra active (physical job + training)', factor: 1.9   },
];

/* ------------------------------------------------------------------ */
/*  localStorage helpers                                               */
/* ------------------------------------------------------------------ */
const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { console.error('NW storage error', e); return false; }
  },
  update(key, updater, fallback = {}) {
    const cur = this.get(key, fallback);
    const next = updater(cur);
    this.set(key, next);
    return next;
  },
  estimateUsageBytes() {
    let bytes = 0;
    for (const k in localStorage) {
      if (!localStorage.hasOwnProperty(k)) continue;
      bytes += (localStorage.getItem(k) || '').length * 2;
    }
    return bytes;
  },
};

/* ------------------------------------------------------------------ */
/*  ID generator                                                       */
/* ------------------------------------------------------------------ */
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ------------------------------------------------------------------ */
/*  Date helpers                                                       */
/* ------------------------------------------------------------------ */
function today()           { return toDateStr(new Date()); }
function toDateStr(d)      { return d.toISOString().slice(0, 10); }
function addDays(ds, n)    {
  const d = new Date(ds + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}
function formatDate(ds) {
  const d = new Date(ds + 'T12:00:00');
  const diff = (new Date(today() + 'T12:00:00') - d) / 86400000;
  if (diff === 0)  return 'Today';
  if (diff === 1)  return 'Yesterday';
  if (diff === -1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
function last7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(addDays(today(), -i));
  return days;
}

/* ------------------------------------------------------------------ */
/*  Profile & TDEE                                                     */
/* ------------------------------------------------------------------ */
function getProfile() {
  return store.get(NW_KEYS.profile, {
    name: 'Detlef',
    age: 35,
    sex: 'male',
    heightFt: 5, heightIn: 10,
    weight: 175,
    activityLevel: 'moderate',
    goal: 'maintain',
    weeklyTarget: 0.5,
  });
}
function saveProfile(p) { store.set(NW_KEYS.profile, p); }

/** Mifflin-St Jeor TDEE */
function calcTDEE(profile) {
  const { age, sex, heightFt, heightIn, weight, activityLevel, goal, weeklyTarget } = profile;
  const cm  = ((heightFt || 5) * 12 + (heightIn || 10)) * 2.54;
  const kg  = (weight || 175) * 0.453592;
  let bmr = sex === 'female'
    ? 10 * kg + 6.25 * cm - 5 * (age || 35) - 161
    : 10 * kg + 6.25 * cm - 5 * (age || 35) + 5;
  const af = ACTIVITY_LEVELS.find(a => a.value === activityLevel) || ACTIVITY_LEVELS[2];
  let tdee = bmr * af.factor;
  if (goal === 'lose')   tdee -= (weeklyTarget || 0.5) * 500;
  if (goal === 'gain')   tdee += (weeklyTarget || 0.5) * 500;
  return Math.round(tdee);
}

/* ------------------------------------------------------------------ */
/*  Nutrition targets                                                  */
/* ------------------------------------------------------------------ */
function getTargets() {
  const saved = store.get(NW_KEYS.targets, {});
  const profile = getProfile();
  const calTarget = calcTDEE(profile);
  const out = {};
  for (const n of NUTRIENTS) {
    const dv = n.key === 'calories' ? calTarget : n.dv;
    out[n.key] = saved[n.key] ?? { value: dv, note: '' };
  }
  return out;
}
function saveTargets(t) { store.set(NW_KEYS.targets, t); }

/* ------------------------------------------------------------------ */
/*  Food database                                                      */
/* ------------------------------------------------------------------ */
function getFoods()          { return store.get(NW_KEYS.foods, []); }
function saveFood(food)      {
  store.update(NW_KEYS.foods, foods => {
    const idx = foods.findIndex(f => f.id === food.id);
    if (idx >= 0) foods[idx] = food; else foods.push(food);
    return foods;
  }, []);
}
function deleteFood(id)      {
  store.update(NW_KEYS.foods, foods => foods.filter(f => f.id !== id), []);
}
function getFoodById(id)     { return getFoods().find(f => f.id === id) || null; }

/** Scale nutrients by servings */
function scaledNutrients(food, servings = 1) {
  const out = {};
  for (const k of Object.keys(food.nutrients || {})) {
    out[k] = (food.nutrients[k] || 0) * servings;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/*  Daily logs                                                         */
/* ------------------------------------------------------------------ */
function getLogs()           { return store.get(NW_KEYS.logs, []); }
function getLogsForDate(ds)  { return getLogs().filter(l => l.date === ds); }

function addLogEntry(entry) {
  const e = { id: genId(), timestamp: Date.now(), ...entry };
  store.update(NW_KEYS.logs, logs => { logs.push(e); return logs; }, []);
  return e;
}
function deleteLogEntry(id) {
  store.update(NW_KEYS.logs, logs => logs.filter(l => l.id !== id), []);
}

/** Sum all nutrients for a given date */
function dailyTotals(ds) {
  const entries = getLogsForDate(ds);
  const totals = {};
  for (const n of NUTRIENTS) totals[n.key] = 0;
  for (const e of entries) {
    const food = getFoodById(e.foodId);
    if (!food) continue;
    const scaled = scaledNutrients(food, e.servings || 1);
    for (const k of Object.keys(scaled)) {
      if (totals[k] !== undefined) totals[k] += scaled[k];
    }
  }
  return totals;
}

/** Weekly calorie array (last 7 days) */
function weeklyCalories() {
  return last7Days().map(ds => ({
    date: ds,
    calories: dailyTotals(ds).calories,
  }));
}

/** Logging streak (consecutive days with ≥ 1 entry) */
function loggingStreak() {
  let streak = 0;
  let ds = today();
  while (true) {
    if (getLogsForDate(ds).length === 0 && ds !== today()) break;
    if (getLogsForDate(ds).length === 0) { ds = addDays(ds, -1); break; }
    streak++;
    ds = addDays(ds, -1);
  }
  return streak;
}

/* ------------------------------------------------------------------ */
/*  Recipes                                                            */
/* ------------------------------------------------------------------ */
function getRecipes()    { return store.get(NW_KEYS.recipes, []); }
function saveRecipe(r)   {
  store.update(NW_KEYS.recipes, rs => {
    const i = rs.findIndex(x => x.id === r.id);
    if (i >= 0) rs[i] = r; else rs.push(r);
    return rs;
  }, []);
}
function deleteRecipe(id) {
  store.update(NW_KEYS.recipes, rs => rs.filter(r => r.id !== id), []);
}

/** Compute per-serving nutrients for a recipe */
function recipeNutrients(recipe) {
  const totals = {};
  for (const n of NUTRIENTS) totals[n.key] = 0;
  for (const ing of (recipe.ingredients || [])) {
    const food = getFoodById(ing.foodId);
    if (!food) continue;
    const scaled = scaledNutrients(food, ing.quantity || 1);
    for (const k of Object.keys(scaled)) {
      if (totals[k] !== undefined) totals[k] += scaled[k];
    }
  }
  const servings = recipe.servings || 1;
  for (const k of Object.keys(totals)) totals[k] = totals[k] / servings;
  return totals;
}

/* ------------------------------------------------------------------ */
/*  Stores & Prices                                                    */
/* ------------------------------------------------------------------ */
function getStores()         { return store.get(NW_KEYS.stores, []); }
function saveStore(s)        {
  store.update(NW_KEYS.stores, ss => {
    const i = ss.findIndex(x => x.id === s.id);
    if (i >= 0) ss[i] = s; else ss.push(s);
    return ss;
  }, []);
}
function deleteStore(id) {
  store.update(NW_KEYS.stores, ss => ss.filter(s => s.id !== id), []);
}
function getStoreById(id)    { return getStores().find(s => s.id === id) || null; }

function getPrices()         { return store.get(NW_KEYS.prices, []); }
function savePrice(p)        {
  store.update(NW_KEYS.prices, ps => {
    const i = ps.findIndex(x => x.id === p.id);
    if (i >= 0) ps[i] = p; else ps.push(p);
    return ps;
  }, []);
}
function deletePrice(id) {
  store.update(NW_KEYS.prices, ps => ps.filter(p => p.id !== id), []);
}
function getPricesForFood(foodId)  { return getPrices().filter(p => p.foodId === foodId); }
function getPricesForStore(storeId){ return getPrices().filter(p => p.storeId === storeId); }

/** Normalize price to per-oz for comparison */
function pricePerOz(p) {
  const size = p.packageSize || 1;
  let ozSize = size;
  if (p.unit === 'per_item') return p.price / size;
  if (p.unit === 'per_lb')   return p.price / (size * 16);
  if (p.unit === 'per_oz')   return p.price / size;
  if (p.unit === 'per_100g') return p.price / (size * 3.52740);
  return p.price;
}

/** Find best price entry for a food */
function bestPrice(foodId) {
  const ps = getPricesForFood(foodId);
  if (!ps.length) return null;
  return ps.reduce((best, p) => pricePerOz(p) < pricePerOz(best) ? p : best, ps[0]);
}

/* ------------------------------------------------------------------ */
/*  Shopping Lists                                                     */
/* ------------------------------------------------------------------ */
function getShoppingLists()       { return store.get(NW_KEYS.shoppingLists, []); }
function saveShoppingList(list)   {
  store.update(NW_KEYS.shoppingLists, ls => {
    const i = ls.findIndex(x => x.id === list.id);
    if (i >= 0) ls[i] = list; else ls.push(list);
    return ls;
  }, []);
}
function deleteShoppingList(id) {
  store.update(NW_KEYS.shoppingLists, ls => ls.filter(l => l.id !== id), []);
}

/* ------------------------------------------------------------------ */
/*  Nudge Engine                                                       */
/* ------------------------------------------------------------------ */
/**
 * Returns nudge suggestions for the current day.
 * Returns array of { type, message, foods, recipes }
 */
function buildNudges(dateStr) {
  const nudges = [];
  const totals  = dailyTotals(dateStr);
  const targets = getTargets();
  const foods   = getFoods();
  const recipes = getRecipes();
  const hour    = new Date().getHours();

  // 1. After 2pm, if < 50% calories → meal suggestion nudge
  const calTarget = targets.calories?.value || 2000;
  const calPct    = totals.calories / calTarget;
  if (hour >= 14 && calPct < 0.5) {
    const calNeeded = calTarget - totals.calories;
    // find foods that could help
    const helpful = foods
      .filter(f => f.nutrients.calories > 100 && f.nutrients.calories < calNeeded)
      .slice(0, 3);
    const helpRecipes = recipes
      .filter(r => {
        const rn = recipeNutrients(r);
        return rn.calories > 100 && rn.calories < calNeeded;
      })
      .slice(0, 2);
    nudges.push({
      type: 'calories',
      message: `You've only had ${Math.round(totals.calories)} of your ${calTarget} kcal goal today. Time to fuel up!`,
      foods: helpful,
      recipes: helpRecipes,
    });
  }

  // 2. Biggest nutritional gap (more-is-better nutrients only, excluding calories)
  const gaps = MORE_KEYS
    .filter(k => k !== 'calories')
    .map(k => {
      const target = targets[k]?.value || NUTRIENT_MAP[k]?.dv || 1;
      const pct    = Math.min((totals[k] || 0) / target, 1);
      return { key: k, pct, target, current: totals[k] || 0 };
    })
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  if (gaps[0] && gaps[0].pct < 0.3) {
    const n = NUTRIENT_MAP[gaps[0].key];
    const helpful = foods
      .filter(f => (f.nutrients[gaps[0].key] || 0) > 0)
      .sort((a, b) => (b.nutrients[gaps[0].key] || 0) - (a.nutrients[gaps[0].key] || 0))
      .slice(0, 3);
    nudges.push({
      type: 'gap',
      key: gaps[0].key,
      message: `Low on ${n.name} today (${Math.round(gaps[0].current)}${n.unit} of ${gaps[0].target}${n.unit} goal). Add some:`,
      foods: helpful,
      recipes: [],
    });
  }

  return nudges;
}

/** Top 3 nutrient gaps for stats page */
function topNutrientGaps() {
  const totals  = dailyTotals(today());
  const targets = getTargets();
  return MORE_KEYS
    .filter(k => k !== 'calories')
    .map(k => {
      const t   = targets[k]?.value || NUTRIENT_MAP[k]?.dv || 1;
      const cur = totals[k] || 0;
      const pct = Math.min(cur / t, 1);
      return { key: k, name: NUTRIENT_MAP[k]?.name, unit: NUTRIENT_MAP[k]?.unit, current: cur, target: t, pct };
    })
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);
}

/* ------------------------------------------------------------------ */
/*  Weight Projection                                                  */
/* ------------------------------------------------------------------ */
function weightProjection() {
  const wc    = weeklyCalories();
  const total = wc.reduce((s, d) => s + d.calories, 0);
  const target = (getTargets().calories?.value || 2000) * 7;
  const surplus = total - target;
  const lbs   = surplus / 3500;
  return { surplus: Math.round(surplus), lbs: Math.round(lbs * 10) / 10 };
}

/* ------------------------------------------------------------------ */
/*  Export / Import helpers                                            */
/* ------------------------------------------------------------------ */
function exportCSV(rows, filename) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  downloadText(csv, filename, 'text/csv');
}
function exportJSON(obj, filename) {
  downloadText(JSON.stringify(obj, null, 2), filename, 'application/json');
}
function downloadText(text, filename, type) {
  const blob = new Blob([text], { type });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 300);
}

function exportFoodLogCSV() {
  const logs  = getLogs().sort((a, b) => a.date.localeCompare(b.date));
  const rows  = [['Date', 'Meal', 'Food', 'Servings', 'Calories', 'Protein(g)', 'Carbs(g)', 'Fat(g)', 'Fiber(g)']];
  for (const l of logs) {
    const f = getFoodById(l.foodId);
    if (!f) continue;
    const n = scaledNutrients(f, l.servings);
    rows.push([l.date, l.meal, f.name, l.servings, Math.round(n.calories), Math.round(n.protein), Math.round(n.carbs), Math.round(n.fat), Math.round(n.fiber)]);
  }
  exportCSV(rows, 'nutriwise_food_log.csv');
}

function exportPriceHistoryCSV() {
  const prices = getPrices();
  const rows   = [['Food', 'Store', 'Price', 'Unit', 'Package Size', 'Date']];
  for (const p of prices) {
    const f = getFoodById(p.foodId);
    const s = getStoreById(p.storeId);
    rows.push([f?.name || p.foodId, s?.name || p.storeId, p.price, p.unit, p.packageSize, p.date]);
  }
  exportCSV(rows, 'nutriwise_price_history.csv');
}

function exportFullBackup() {
  const backup = {};
  for (const k of Object.values(NW_KEYS)) {
    backup[k] = store.get(k);
  }
  backup._exportedAt = new Date().toISOString();
  backup._version    = '1.0';
  exportJSON(backup, 'nutriwise_backup.json');
}

function importBackup(jsonText) {
  try {
    const data = JSON.parse(jsonText);
    for (const k of Object.values(NW_KEYS)) {
      if (data[k] !== undefined) store.set(k, data[k]);
    }
    return true;
  } catch { return false; }
}

/* ------------------------------------------------------------------ */
/*  Toast notification                                                 */
/* ------------------------------------------------------------------ */
function showToast(msg, type = '') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  container.appendChild(t);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => t.classList.add('show'));
  });
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 250);
  }, 2800);
}

/* ------------------------------------------------------------------ */
/*  Mini event bus                                                     */
/* ------------------------------------------------------------------ */
const bus = {
  _handlers: {},
  on(evt, fn) { (this._handlers[evt] = this._handlers[evt] || []).push(fn); },
  off(evt, fn){ this._handlers[evt] = (this._handlers[evt] || []).filter(h => h !== fn); },
  emit(evt, data) { (this._handlers[evt] || []).forEach(fn => fn(data)); },
};

/* ------------------------------------------------------------------ */
/*  Expose global API                                                  */
/* ------------------------------------------------------------------ */
window.NW = {
  KEYS: NW_KEYS,
  NUTRIENTS,
  NUTRIENT_MAP,
  MACRO_KEYS,
  MORE_KEYS,
  LESS_KEYS,
  MEAL_TYPES,
  CATEGORIES,
  ACTIVITY_LEVELS,
  store,
  genId,
  today, toDateStr, addDays, formatDate, last7Days,
  getProfile, saveProfile, calcTDEE,
  getTargets, saveTargets,
  getFoods, saveFood, deleteFood, getFoodById, scaledNutrients,
  getLogs, getLogsForDate, addLogEntry, deleteLogEntry, dailyTotals, weeklyCalories, loggingStreak,
  getRecipes, saveRecipe, deleteRecipe, recipeNutrients,
  getStores, saveStore, deleteStore, getStoreById,
  getPrices, savePrice, deletePrice, getPricesForFood, getPricesForStore, pricePerOz, bestPrice,
  getShoppingLists, saveShoppingList, deleteShoppingList,
  buildNudges, topNutrientGaps, weightProjection,
  exportFoodLogCSV, exportPriceHistoryCSV, exportFullBackup, importBackup,
  showToast,
  bus,
};

console.log('NutriWise app.js loaded ✓');
