/* ============================================================
   NutriWise — log.js
   Daily nutrition log view
   ============================================================ */

'use strict';

(function LogModule() {

  let currentDate = NW.today();
  let addOverlayOpen = false;
  let selectedFoodId = null;

  /* ---------------------------------------------------------------- */
  /*  Render entry point                                              */
  /* ---------------------------------------------------------------- */
  function render() {
    const el = document.getElementById('main-content');
    el.innerHTML = buildHTML();
    attachEvents();
    renderNudges();
  }

  /* ---------------------------------------------------------------- */
  /*  Build HTML                                                      */
  /* ---------------------------------------------------------------- */
  function buildHTML() {
    const logs    = NW.getLogsForDate(currentDate);
    const totals  = NW.dailyTotals(currentDate);
    const targets = NW.getTargets();
    const calTarget = targets.calories?.value || 2000;
    const calPct    = Math.min(totals.calories / calTarget, 1);

    return `
      <div class="section-header">
        <div class="date-nav">
          <button class="btn-icon btn" id="prev-day" aria-label="Previous day">&#8249;</button>
          <span class="date-label">${NW.formatDate(currentDate)}</span>
          <button class="btn-icon btn" id="next-day" ${currentDate >= NW.today() ? 'disabled' : ''} aria-label="Next day">&#8250;</button>
        </div>
      </div>

      <div class="section-body">
        <!-- Nudge banners injected here -->
        <div id="nudge-area"></div>

        <!-- Calorie ring + macros -->
        <div class="card summary-card">
          <div class="summary-ring">
            ${buildCalorieRing(totals.calories, calTarget, calPct)}
          </div>
          <div class="summary-macros">
            <div class="macro-chips">
              ${macroChip('P', totals.protein, 'g', 'protein', targets.protein?.value)}
              ${macroChip('C', totals.carbs,   'g', 'carbs',   targets.carbs?.value)}
              ${macroChip('F', totals.fat,     'g', 'fat',     targets.fat?.value)}
              ${macroChip('Fi', totals.fiber,  'g', 'fiber',   targets.fiber?.value)}
            </div>
          </div>
        </div>

        <!-- Full nutrient progress bars -->
        <div class="card">
          <div class="card-title">Nutrients — More is Better</div>
          <div class="nutrient-group-title"><span class="dot dot-green"></span> Vitamins &amp; Minerals</div>
          ${buildMoreBars(totals, targets)}
          <div class="divider"></div>
          <div class="card-title">Nutrients — Less is Better</div>
          <div class="nutrient-group-title"><span class="dot dot-amber"></span> Limit These</div>
          ${buildLessBars(totals, targets)}
        </div>

        <!-- Meal groups -->
        <div class="log-entries">
          ${buildMealGroups(logs, totals)}
        </div>

        ${logs.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">🍽️</div>
            <h3>No entries yet</h3>
            <p>Tap <strong>+</strong> below to log your first meal today.</p>
          </div>` : ''}
      </div>

      <!-- FAB -->
      <button class="fab" id="add-log-fab" aria-label="Add food entry">+</button>

      <!-- Add entry drawer -->
      <div class="overlay" id="add-overlay">
        <div class="drawer" id="add-drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title">Log Food</span>
            <button class="btn btn-ghost btn-sm" id="close-add-overlay">✕</button>
          </div>
          <div class="drawer-body">
            <div class="form-group">
              <label class="form-label">Meal</label>
              <select class="form-control" id="log-meal">
                ${NW.MEAL_TYPES.map(m => `<option value="${m}">${cap(m)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Search Food</label>
              <div class="search-wrap">
                <span class="search-icon">🔍</span>
                <input type="search" class="form-control" id="food-search" placeholder="e.g. chicken, oats…" autocomplete="off">
              </div>
              <div class="food-picker-list" id="food-picker-list">
                ${buildFoodPickerItems('', null)}
              </div>
            </div>

            <div id="selected-food-info" style="display:none;">
              <div class="form-group">
                <label class="form-label">Servings</label>
                <input type="number" class="form-control" id="log-servings" value="1" min="0.1" step="0.25">
                <div class="form-hint" id="serving-hint"></div>
              </div>
              <div id="preview-macros" class="macro-chips" style="margin-bottom:12px;"></div>
            </div>
          </div>
          <div class="drawer-footer">
            <button class="btn btn-primary btn-full" id="confirm-log-entry" disabled>Add to Log</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Build calorie ring SVG                                          */
  /* ---------------------------------------------------------------- */
  function buildCalorieRing(current, target, pct) {
    const r   = 42;
    const circ = 2 * Math.PI * r;
    const dash  = circ * Math.min(pct, 1);
    const color = pct < 0.5 ? '#fd7e14' : pct < 0.9 ? '#40916c' : '#2d6a4f';
    return `
      <div class="ring-container">
        <svg class="ring-svg" width="100" height="100" viewBox="0 0 100 100">
          <circle class="ring-bg" cx="50" cy="50" r="${r}"/>
          <circle class="ring-fill" cx="50" cy="50" r="${r}"
            stroke="${color}"
            stroke-dasharray="${circ}"
            stroke-dashoffset="${circ - dash}"/>
          <text class="ring-text" x="50" y="46" transform="rotate(90 50 50)">${Math.round(current)}</text>
          <text class="ring-sub"  x="50" y="56" transform="rotate(90 50 50)">of ${target}</text>
        </svg>
        <span style="font-size:.75rem;color:var(--text-muted);font-weight:600;">kcal</span>
      </div>`;
  }

  function macroChip(label, val, unit, cls, target) {
    const t   = target || 1;
    const pct = Math.min(val / t, 1);
    const pctStr = target ? ` ${Math.round(pct*100)}%` : '';
    return `
      <div class="macro-chip ${cls}">
        <div class="mc-val">${fmt(val)}<span class="mc-unit">${unit}</span></div>
        <div class="mc-label">${label}${pctStr}</div>
      </div>`;
  }

  function buildMoreBars(totals, targets) {
    return NW.MORE_KEYS.filter(k => k !== 'calories').map(k => {
      const meta = NW.NUTRIENT_MAP[k];
      const t    = targets[k]?.value || meta.dv;
      const cur  = totals[k] || 0;
      const pct  = Math.min(cur / t, 1) * 100;
      const cls  = pct >= 80 ? 'pb-green' : pct >= 40 ? 'pb-yellow' : 'pb-red';
      return progressBar(meta.name, `${fmt(cur)} / ${t} ${meta.unit}`, pct, cls);
    }).join('');
  }

  function buildLessBars(totals, targets) {
    return NW.LESS_KEYS.map(k => {
      const meta = NW.NUTRIENT_MAP[k];
      const t    = targets[k]?.value || meta.dv;
      const cur  = totals[k] || 0;
      const pct  = Math.min(cur / t, 1) * 100;
      const cls  = pct <= 60 ? 'pb-good' : pct <= 90 ? 'pb-warn' : 'pb-over';
      return progressBar(meta.name, `${fmt(cur)} / ${t} ${meta.unit}`, pct, cls);
    }).join('');
  }

  function progressBar(name, valStr, pct, cls) {
    return `
      <div class="progress-wrap">
        <div class="progress-meta">
          <span class="progress-name">${name}</span>
          <span class="progress-val">${valStr}</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill ${cls}" style="width:${pct}%"></div>
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Meal groups                                                     */
  /* ---------------------------------------------------------------- */
  function buildMealGroups(logs, totals) {
    const byMeal = {};
    for (const m of NW.MEAL_TYPES) byMeal[m] = [];
    for (const l of logs) {
      if (!byMeal[l.meal]) byMeal[l.meal] = [];
      byMeal[l.meal].push(l);
    }
    return NW.MEAL_TYPES
      .filter(m => byMeal[m].length > 0)
      .map(m => buildMealGroup(m, byMeal[m]))
      .join('');
  }

  function buildMealGroup(meal, entries) {
    let mealCal = 0;
    const items = entries.map(e => {
      const f = NW.getFoodById(e.foodId);
      if (!f) return '';
      const n   = NW.scaledNutrients(f, e.servings);
      mealCal  += n.calories;
      return `
        <div class="log-item" data-entry-id="${e.id}">
          <div class="log-item-info">
            <div class="log-item-name">${f.name}</div>
            <div class="log-item-sub">${e.servings}× serving · ${fmt(n.protein)}g P · ${fmt(n.carbs)}g C · ${fmt(n.fat)}g F</div>
          </div>
          <span class="log-item-kcal">${Math.round(n.calories)}</span>
          <button class="log-item-del btn" data-del="${e.id}" aria-label="Delete entry">✕</button>
        </div>`;
    }).join('');
    return `
      <div class="meal-group">
        <div class="meal-title">
          <span>${mealEmoji(meal)} ${cap(meal)}</span>
          <span class="meal-kcal">${Math.round(mealCal)} kcal</span>
        </div>
        ${items}
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Food picker list                                                */
  /* ---------------------------------------------------------------- */
  function buildFoodPickerItems(query, selectedId) {
    const foods = NW.getFoods();
    const q     = query.trim().toLowerCase();
    const filtered = q
      ? foods.filter(f => f.name.toLowerCase().includes(q) || f.category.includes(q))
      : foods;
    if (!filtered.length) return `<div class="empty-state" style="padding:20px;"><p>No foods found for "${q}"</p></div>`;
    return filtered.slice(0, 30).map(f => `
      <div class="food-pick-item ${f.id === selectedId ? 'selected' : ''}" data-food-id="${f.id}">
        <div>
          <div class="food-pick-name">${f.name}</div>
          <div class="food-pick-sub">${f.servingSize}${f.servingUnit} · <span class="food-pick-cal">${Math.round(f.nutrients.calories)} kcal</span></div>
        </div>
        <span class="category-badge cat-${f.category}">${f.category}</span>
      </div>`).join('');
  }

  /* ---------------------------------------------------------------- */
  /*  Nudge rendering                                                 */
  /* ---------------------------------------------------------------- */
  function renderNudges() {
    const area   = document.getElementById('nudge-area');
    if (!area) return;
    const nudges = NW.buildNudges(currentDate);
    if (!nudges.length) { area.innerHTML = ''; return; }
    area.innerHTML = nudges.map(n => {
      const foodLinks = n.foods.map(f =>
        `<strong>${f.name}</strong> (${Math.round(f.nutrients.calories)} kcal)`
      ).join(', ');
      const extra = foodLinks ? ` Try: ${foodLinks}.` : '';
      return `
        <div class="nudge-banner">
          <span class="nudge-icon">💡</span>
          <div class="nudge-body">
            <div class="nudge-title">Nutrition Nudge</div>
            <div class="nudge-text">${n.message}${extra}</div>
          </div>
        </div>`;
    }).join('');
  }

  /* ---------------------------------------------------------------- */
  /*  Events                                                          */
  /* ---------------------------------------------------------------- */
  function attachEvents() {
    // Date navigation
    document.getElementById('prev-day')?.addEventListener('click', () => {
      currentDate = NW.addDays(currentDate, -1);
      render();
    });
    document.getElementById('next-day')?.addEventListener('click', () => {
      if (currentDate < NW.today()) {
        currentDate = NW.addDays(currentDate, 1);
        render();
      }
    });

    // Open add drawer
    document.getElementById('add-log-fab')?.addEventListener('click', openAddOverlay);

    // Close overlay
    document.getElementById('close-add-overlay')?.addEventListener('click', closeAddOverlay);
    document.getElementById('add-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('add-overlay')) closeAddOverlay();
    });

    // Food search
    const searchEl = document.getElementById('food-search');
    searchEl?.addEventListener('input', () => {
      document.getElementById('food-picker-list').innerHTML =
        buildFoodPickerItems(searchEl.value, selectedFoodId);
      attachFoodPickEvents();
    });

    attachFoodPickEvents();
    attachDeleteEvents();

    // Confirm log
    document.getElementById('confirm-log-entry')?.addEventListener('click', confirmLog);
  }

  function attachFoodPickEvents() {
    document.querySelectorAll('.food-pick-item').forEach(el => {
      el.addEventListener('click', () => selectFood(el.dataset.foodId));
    });
  }

  function attachDeleteEvents() {
    document.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        NW.deleteLogEntry(btn.dataset.del);
        NW.showToast('Entry removed', 'success');
        render();
      });
    });
  }

  function openAddOverlay() {
    selectedFoodId = null;
    document.getElementById('selected-food-info').style.display = 'none';
    document.getElementById('confirm-log-entry').disabled = true;
    document.getElementById('food-search').value = '';
    document.getElementById('food-picker-list').innerHTML = buildFoodPickerItems('', null);
    attachFoodPickEvents();
    const ov = document.getElementById('add-overlay');
    ov.classList.add('open');
    addOverlayOpen = true;
    setTimeout(() => document.getElementById('food-search')?.focus(), 300);
  }

  function closeAddOverlay() {
    document.getElementById('add-overlay')?.classList.remove('open');
    addOverlayOpen = false;
  }

  function selectFood(foodId) {
    selectedFoodId = foodId;
    const f = NW.getFoodById(foodId);
    if (!f) return;

    // Refresh list to highlight selection
    const q = document.getElementById('food-search')?.value || '';
    document.getElementById('food-picker-list').innerHTML =
      buildFoodPickerItems(q, foodId);
    attachFoodPickEvents();

    document.getElementById('selected-food-info').style.display = 'block';
    document.getElementById('serving-hint').textContent =
      `1 serving = ${f.servingSize} ${f.servingUnit}`;
    document.getElementById('confirm-log-entry').disabled = false;
    updatePreview(f, 1);

    document.getElementById('log-servings')?.removeEventListener('input', onServingsInput);
    document.getElementById('log-servings')?.addEventListener('input', onServingsInput);
  }

  function onServingsInput() {
    if (!selectedFoodId) return;
    const f = NW.getFoodById(selectedFoodId);
    const s = parseFloat(document.getElementById('log-servings')?.value) || 1;
    updatePreview(f, s);
  }

  function updatePreview(f, servings) {
    const n = NW.scaledNutrients(f, servings);
    document.getElementById('preview-macros').innerHTML = `
      <div class="macro-chip protein"><div class="mc-val">${fmt(n.protein)}<span class="mc-unit">g</span></div><div class="mc-label">Protein</div></div>
      <div class="macro-chip carbs">  <div class="mc-val">${fmt(n.carbs)}<span class="mc-unit">g</span></div>  <div class="mc-label">Carbs</div></div>
      <div class="macro-chip fat">    <div class="mc-val">${fmt(n.fat)}<span class="mc-unit">g</span></div>    <div class="mc-label">Fat</div></div>
      <div class="macro-chip"><div class="mc-val">${Math.round(n.calories)}<span class="mc-unit">kcal</span></div><div class="mc-label">Cal</div></div>
    `;
  }

  function confirmLog() {
    if (!selectedFoodId) return;
    const meal     = document.getElementById('log-meal')?.value || 'snack';
    const servings = parseFloat(document.getElementById('log-servings')?.value) || 1;
    NW.addLogEntry({ date: currentDate, meal, foodId: selectedFoodId, servings });
    NW.showToast('Logged! 🎉', 'success');
    closeAddOverlay();
    render();
  }

  /* ---------------------------------------------------------------- */
  /*  Helpers                                                         */
  /* ---------------------------------------------------------------- */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function fmt(n) { return Number.isInteger(n) ? n : Math.round(n * 10) / 10; }
  function mealEmoji(m) {
    return { breakfast:'🌅', lunch:'☀️', dinner:'🌙', snack:'🍎' }[m] || '🍽️';
  }

  /* ---------------------------------------------------------------- */
  /*  Public API                                                      */
  /* ---------------------------------------------------------------- */
  window.LogModule = { render };

})();
