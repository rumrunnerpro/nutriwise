/* ============================================================
   NutriWise — recipes.js
   Recipe box view
   ============================================================ */

'use strict';

(function RecipesModule() {

  let editingRecipe = null;   // null = new, object = editing
  let drawerMode = 'view';    // 'view' | 'edit' | 'nutrients'
  let viewingRecipe = null;

  /* ---------------------------------------------------------------- */
  function render() {
    const el = document.getElementById('main-content');
    el.innerHTML = buildHTML();
    attachEvents();
  }

  /* ---------------------------------------------------------------- */
  function buildHTML() {
    const recipes = NW.getRecipes();
    return `
      <div class="section-header">
        <h1>🍽️ Recipes</h1>
        <button class="btn btn-primary btn-sm" id="new-recipe-btn">+ New</button>
      </div>
      <div class="section-body">
        ${recipes.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">📖</div>
            <h3>No recipes yet</h3>
            <p>Build your recipe box to easily log meals and plan your nutrition.</p>
          </div>` : recipes.map(r => buildRecipeCard(r)).join('')}
      </div>

      <!-- Recipe detail/edit drawer -->
      <div class="overlay" id="recipe-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title" id="recipe-drawer-title">Recipe</span>
            <button class="btn btn-ghost btn-sm" id="close-recipe-overlay">✕</button>
          </div>
          <div class="drawer-body" id="recipe-drawer-body"></div>
          <div class="drawer-footer" id="recipe-drawer-footer"></div>
        </div>
      </div>

      <!-- Shopping list picker overlay -->
      <div class="overlay" id="sl-picker-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title">Add to Shopping List</span>
            <button class="btn btn-ghost btn-sm" id="close-sl-picker">✕</button>
          </div>
          <div class="drawer-body" id="sl-picker-body"></div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Recipe card                                                     */
  /* ---------------------------------------------------------------- */
  function buildRecipeCard(r) {
    const n    = NW.recipeNutrients(r);
    const gaps = topGaps();
    const bestGap = gaps[0];
    const helpsPct = bestGap ? (n[bestGap.key] || 0) / bestGap.target : 0;
    const nudgeBadge = helpsPct > 0.15
      ? `<span class="nudge-badge">💡 Fills ${Math.round(helpsPct*100)}% of your ${bestGap.name} gap</span>` : '';

    return `
      <div class="recipe-card" data-recipe-id="${r.id}">
        <div class="recipe-header">
          <div>
            <div class="recipe-title">${r.name}</div>
            <div class="recipe-desc">${r.description || ''}</div>
            ${nudgeBadge ? `<div style="margin-top:6px;">${nudgeBadge}</div>` : ''}
          </div>
        </div>
        <div class="recipe-meta-row">
          <span class="recipe-meta-pill">🍽 ${r.servings} serving${r.servings > 1 ? 's' : ''}</span>
          <span class="recipe-meta-pill">🔥 ${Math.round(n.calories)} kcal/serving</span>
          <span class="recipe-meta-pill">💪 ${fmt(n.protein)}g protein</span>
          <span class="recipe-meta-pill">📦 ${r.ingredients?.length || 0} ingredients</span>
        </div>
        <div class="recipe-actions">
          <button class="btn btn-primary btn-sm view-recipe-btn" data-id="${r.id}">View</button>
          <button class="btn btn-secondary btn-sm log-recipe-btn" data-id="${r.id}">Log This</button>
          <button class="btn btn-secondary btn-sm add-to-shop-btn" data-id="${r.id}">🛒 Shop</button>
          <button class="btn btn-ghost btn-sm edit-recipe-btn" data-id="${r.id}">Edit</button>
          <button class="btn btn-danger btn-sm delete-recipe-btn" data-id="${r.id}">🗑</button>
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Drawer bodies                                                   */
  /* ---------------------------------------------------------------- */
  function buildViewBody(r) {
    const n = NW.recipeNutrients(r);
    const ingredients = (r.ingredients || []).map(ing => {
      const f = NW.getFoodById(ing.foodId);
      return f ? `<li style="padding:4px 0;font-size:.88rem;">${ing.quantity}× ${f.name} <span style="color:var(--text-muted);">(${f.servingSize}${f.servingUnit} ea.)</span></li>` : '';
    }).join('');

    return `
      <h3 style="font-size:.85rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);margin-bottom:8px;">Ingredients</h3>
      <ul style="margin-bottom:16px;padding-left:4px;">${ingredients}</ul>
      <h3 style="font-size:.85rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);margin-bottom:8px;">Per Serving Nutrition</h3>
      <div class="macro-chips" style="margin-bottom:12px;">
        <div class="macro-chip protein"><div class="mc-val">${fmt(n.protein)}<span class="mc-unit">g</span></div><div class="mc-label">Protein</div></div>
        <div class="macro-chip carbs">  <div class="mc-val">${fmt(n.carbs)}<span class="mc-unit">g</span></div>  <div class="mc-label">Carbs</div></div>
        <div class="macro-chip fat">    <div class="mc-val">${fmt(n.fat)}<span class="mc-unit">g</span></div>    <div class="mc-label">Fat</div></div>
        <div class="macro-chip">        <div class="mc-val">${Math.round(n.calories)}<span class="mc-unit">kcal</span></div><div class="mc-label">Calories</div></div>
      </div>
      ${buildNutrientMiniTable(n)}
    `;
  }

  function buildNutrientMiniTable(n) {
    const targets = NW.getTargets();
    const rows = NW.NUTRIENTS.map(nm => {
      const val = n[nm.key] || 0;
      const t   = targets[nm.key]?.value || nm.dv;
      const pct = Math.min(val / t, 1) * 100;
      const cls = nm.dir === 'more'
        ? (pct >= 80 ? 'pb-green' : pct >= 40 ? 'pb-yellow' : 'pb-red')
        : (pct <= 60 ? 'pb-good'  : pct <= 90 ? 'pb-warn'   : 'pb-over');
      return `
        <div class="progress-wrap">
          <div class="progress-meta">
            <span class="progress-name">${nm.name}</span>
            <span class="progress-val">${fmt(val)} ${nm.unit}</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill ${cls}" style="width:${pct}%"></div>
          </div>
        </div>`;
    }).join('');
    return `<div style="max-height:300px;overflow-y:auto;">${rows}</div>`;
  }

  function buildEditBody(r) {
    const foods = NW.getFoods();
    const name  = r?.name || '';
    const desc  = r?.description || '';
    const servings = r?.servings || 1;
    const ings  = r?.ingredients || [];

    const ingRows = ings.map((ing, i) => buildIngRow(ing, i, foods)).join('');

    return `
      <div class="form-group">
        <label class="form-label">Recipe Name</label>
        <input type="text" class="form-control" id="recipe-name" value="${esc(name)}" placeholder="e.g. Power Bowl">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-control" id="recipe-desc" rows="2" placeholder="Brief description…">${esc(desc)}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Number of Servings</label>
        <input type="number" class="form-control" id="recipe-servings" value="${servings}" min="1" step="1">
      </div>
      <h3 style="font-size:.82rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);margin:12px 0 8px;">Ingredients</h3>
      <div id="ingredient-rows">${ingRows}</div>
      <button class="btn btn-secondary btn-sm btn-full" id="add-ingredient-btn" style="margin-top:6px;">+ Add Ingredient</button>
    `;
  }

  function buildIngRow(ing, i, foods) {
    const opts = foods.map(f =>
      `<option value="${f.id}" ${f.id === ing.foodId ? 'selected' : ''}>${f.name}</option>`
    ).join('');
    return `
      <div class="form-row ing-row" data-index="${i}" style="align-items:center;margin-bottom:8px;">
        <select class="form-control ing-food" style="flex:3;">${opts}</select>
        <input type="number" class="form-control ing-qty" value="${ing.quantity || 1}" min="0.1" step="0.25" style="flex:1;text-align:center;" placeholder="Qty">
        <button class="btn btn-danger btn-sm btn-icon remove-ing" data-index="${i}">✕</button>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Events                                                          */
  /* ---------------------------------------------------------------- */
  function attachEvents() {
    document.getElementById('new-recipe-btn')?.addEventListener('click', () => openEditDrawer(null));
    document.getElementById('close-recipe-overlay')?.addEventListener('click', closeRecipeOverlay);
    document.getElementById('recipe-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('recipe-overlay')) closeRecipeOverlay();
    });
    document.getElementById('close-sl-picker')?.addEventListener('click', () =>
      document.getElementById('sl-picker-overlay')?.classList.remove('open'));
    document.getElementById('sl-picker-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('sl-picker-overlay'))
        document.getElementById('sl-picker-overlay').classList.remove('open');
    });

    document.querySelectorAll('.view-recipe-btn').forEach(b =>
      b.addEventListener('click', () => openViewDrawer(b.dataset.id)));
    document.querySelectorAll('.log-recipe-btn').forEach(b =>
      b.addEventListener('click', () => logRecipe(b.dataset.id)));
    document.querySelectorAll('.add-to-shop-btn').forEach(b =>
      b.addEventListener('click', () => openShoppingPicker(b.dataset.id)));
    document.querySelectorAll('.edit-recipe-btn').forEach(b =>
      b.addEventListener('click', () => openEditDrawer(b.dataset.id)));
    document.querySelectorAll('.delete-recipe-btn').forEach(b =>
      b.addEventListener('click', () => deleteRecipe(b.dataset.id)));
  }

  function openViewDrawer(id) {
    const r = NW.getRecipes().find(x => x.id === id);
    if (!r) return;
    viewingRecipe = r;
    document.getElementById('recipe-drawer-title').textContent = r.name;
    document.getElementById('recipe-drawer-body').innerHTML = buildViewBody(r);
    document.getElementById('recipe-drawer-footer').innerHTML = `
      <button class="btn btn-primary" id="log-from-view">Log This Recipe</button>
      <button class="btn btn-secondary" id="shop-from-view">🛒 Add to List</button>`;
    document.getElementById('log-from-view').addEventListener('click', () => {
      closeRecipeOverlay();
      logRecipe(id);
    });
    document.getElementById('shop-from-view').addEventListener('click', () => {
      closeRecipeOverlay();
      openShoppingPicker(id);
    });
    document.getElementById('recipe-overlay').classList.add('open');
  }

  function openEditDrawer(id) {
    const r = id ? NW.getRecipes().find(x => x.id === id) : null;
    editingRecipe = r ? { ...r, ingredients: [...(r.ingredients || [])] } : { id: NW.genId(), name: '', description: '', servings: 1, ingredients: [] };
    document.getElementById('recipe-drawer-title').textContent = r ? 'Edit Recipe' : 'New Recipe';
    document.getElementById('recipe-drawer-body').innerHTML = buildEditBody(editingRecipe);
    document.getElementById('recipe-drawer-footer').innerHTML = `
      <button class="btn btn-primary" id="save-recipe-btn">Save Recipe</button>
      ${id ? `<button class="btn btn-danger btn-sm" id="del-recipe-in-drawer" data-id="${id}">Delete</button>` : ''}`;

    attachIngredientEvents();
    document.getElementById('save-recipe-btn').addEventListener('click', saveRecipe);
    document.getElementById('del-recipe-in-drawer')?.addEventListener('click', e => {
      deleteRecipe(e.target.dataset.id);
    });
    document.getElementById('recipe-overlay').classList.add('open');
  }

  function attachIngredientEvents() {
    document.getElementById('add-ingredient-btn')?.addEventListener('click', () => {
      const foods = NW.getFoods();
      if (!foods.length) return;
      editingRecipe.ingredients.push({ foodId: foods[0].id, quantity: 1 });
      document.getElementById('recipe-drawer-body').innerHTML = buildEditBody(editingRecipe);
      attachIngredientEvents();
      document.getElementById('save-recipe-btn')?.removeEventListener('click', saveRecipe);
      document.getElementById('save-recipe-btn')?.addEventListener('click', saveRecipe);
    });
    document.querySelectorAll('.remove-ing').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.index);
        editingRecipe.ingredients.splice(i, 1);
        document.getElementById('recipe-drawer-body').innerHTML = buildEditBody(editingRecipe);
        attachIngredientEvents();
        document.getElementById('save-recipe-btn')?.removeEventListener('click', saveRecipe);
        document.getElementById('save-recipe-btn')?.addEventListener('click', saveRecipe);
      });
    });
    // keep editingRecipe in sync with selects/inputs as user types
    document.querySelectorAll('.ing-food').forEach((sel, i) => {
      sel.addEventListener('change', () => { editingRecipe.ingredients[i].foodId = sel.value; });
    });
    document.querySelectorAll('.ing-qty').forEach((inp, i) => {
      inp.addEventListener('input', () => { editingRecipe.ingredients[i].quantity = parseFloat(inp.value) || 1; });
    });
  }

  function saveRecipe() {
    const name = document.getElementById('recipe-name')?.value.trim();
    if (!name) { NW.showToast('Please enter a recipe name', 'error'); return; }
    editingRecipe.name     = name;
    editingRecipe.description = document.getElementById('recipe-desc')?.value.trim() || '';
    editingRecipe.servings = parseInt(document.getElementById('recipe-servings')?.value) || 1;
    // Collect current ingredient values
    document.querySelectorAll('.ing-row').forEach((row, i) => {
      const foodSel = row.querySelector('.ing-food');
      const qtyInp  = row.querySelector('.ing-qty');
      if (foodSel && editingRecipe.ingredients[i]) {
        editingRecipe.ingredients[i].foodId   = foodSel.value;
        editingRecipe.ingredients[i].quantity = parseFloat(qtyInp?.value) || 1;
      }
    });
    NW.saveRecipe(editingRecipe);
    NW.showToast('Recipe saved! 🍳', 'success');
    closeRecipeOverlay();
    render();
  }

  function deleteRecipe(id) {
    if (!confirm('Delete this recipe?')) return;
    NW.deleteRecipe(id);
    NW.showToast('Recipe deleted');
    closeRecipeOverlay();
    render();
  }

  function logRecipe(id) {
    const r = NW.getRecipes().find(x => x.id === id);
    if (!r) return;
    // Create a synthetic "recipe" food entry for each ingredient scaled to 1 serving
    const n = NW.recipeNutrients(r);
    // Use a recipe-level log via a virtual food ID — we create a temporary food
    // so the log stores a single entry. If food already exists, reuse.
    const virtualId = `recipe_${r.id}`;
    let vFood = NW.getFoodById(virtualId);
    if (!vFood) {
      vFood = {
        id: virtualId,
        name: r.name + ' (Recipe)',
        category: 'other',
        servingSize: 1,
        servingUnit: 'serving',
        nutrients: n,
      };
      NW.saveFood(vFood);
    } else {
      // Update nutrients in case recipe changed
      vFood.nutrients = n;
      NW.saveFood(vFood);
    }
    NW.addLogEntry({ date: NW.today(), meal: 'lunch', foodId: virtualId, servings: 1 });
    NW.showToast(`${r.name} logged! 🎉`, 'success');
  }

  function openShoppingPicker(recipeId) {
    const lists = NW.getShoppingLists();
    const body  = document.getElementById('sl-picker-body');
    if (!lists.length) {
      body.innerHTML = `<p class="text-muted text-sm">No shopping lists yet. Create one in the Shopping tab first.</p>`;
    } else {
      body.innerHTML = lists.map(l => {
        const store = NW.getStoreById(l.storeId);
        return `<button class="btn btn-secondary btn-full" style="margin-bottom:8px;justify-content:space-between;" data-list-id="${l.id}" data-recipe-id="${recipeId}">
          <span>${l.name}</span>
          <span class="text-muted text-sm">${store?.name || 'No store'}</span>
        </button>`;
      }).join('');
      body.querySelectorAll('[data-list-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          addRecipeToShoppingList(btn.dataset.recipeId, btn.dataset.listId);
          document.getElementById('sl-picker-overlay').classList.remove('open');
        });
      });
    }
    document.getElementById('sl-picker-overlay').classList.add('open');
  }

  function addRecipeToShoppingList(recipeId, listId) {
    const r = NW.getRecipes().find(x => x.id === recipeId);
    if (!r) return;
    const lists = NW.getShoppingLists();
    const list  = lists.find(l => l.id === listId);
    if (!list) return;
    let added = 0;
    for (const ing of (r.ingredients || [])) {
      const already = list.items.find(i => i.foodId === ing.foodId);
      if (!already) {
        list.items.push({ id: NW.genId(), foodId: ing.foodId, quantity: ing.quantity, checked: false, note: `From ${r.name}` });
        added++;
      }
    }
    NW.saveShoppingList(list);
    NW.showToast(`${added} items added to ${list.name} 🛒`, 'success');
  }

  function closeRecipeOverlay() {
    document.getElementById('recipe-overlay')?.classList.remove('open');
    editingRecipe = null;
    viewingRecipe = null;
  }

  /* ---------------------------------------------------------------- */
  /*  Helpers                                                         */
  /* ---------------------------------------------------------------- */
  function fmt(n) { return Number.isInteger(n) ? n : Math.round(n * 10) / 10; }
  function esc(s) { return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function topGaps() {
    const totals  = NW.dailyTotals(NW.today());
    const targets = NW.getTargets();
    return NW.MORE_KEYS.filter(k => k !== 'calories').map(k => {
      const t   = targets[k]?.value || NW.NUTRIENT_MAP[k]?.dv || 1;
      const pct = Math.min((totals[k] || 0) / t, 1);
      return { key: k, name: NW.NUTRIENT_MAP[k]?.name, target: t, pct };
    }).sort((a, b) => a.pct - b.pct);
  }

  /* ---------------------------------------------------------------- */
  window.RecipesModule = { render };
})();
