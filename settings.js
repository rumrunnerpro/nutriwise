/* ============================================================
   NutriWise — settings.js
   Profile, nutrition targets, food DB management, export/import
   ============================================================ */

'use strict';

(function SettingsModule() {

  let activeTab = 'profile';  // 'profile' | 'targets' | 'foods' | 'export'
  let editingFood = null;

  /* ---------------------------------------------------------------- */
  function render() {
    const el = document.getElementById('main-content');
    el.innerHTML = buildHTML();
    attachEvents();
  }

  /* ---------------------------------------------------------------- */
  function buildHTML() {
    const tabs = [
      { id: 'profile', label: '👤 Profile' },
      { id: 'targets', label: '🎯 Targets' },
      { id: 'foods',   label: '🥦 Foods'   },
      { id: 'export',  label: '📤 Export'  },
    ];
    const tabHtml = `
      <div class="list-tabs" style="margin-bottom:0;padding-bottom:0;">
        ${tabs.map(t => `<button class="list-tab-pill ${t.id===activeTab?'active':''}" data-settings-tab="${t.id}">${t.label}</button>`).join('')}
      </div>`;

    let bodyHtml = '';
    if (activeTab === 'profile') bodyHtml = buildProfileTab();
    else if (activeTab === 'targets') bodyHtml = buildTargetsTab();
    else if (activeTab === 'foods')   bodyHtml = buildFoodsTab();
    else if (activeTab === 'export')  bodyHtml = buildExportTab();

    return `
      <div class="section-header" style="flex-direction:column;align-items:stretch;gap:10px;">
        <h1>⚙️ Settings</h1>
        ${tabHtml}
      </div>
      <div class="section-body">
        ${bodyHtml}
      </div>

      <!-- Food edit drawer -->
      <div class="overlay" id="food-edit-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title" id="food-edit-title">Add Food</span>
            <button class="btn btn-ghost btn-sm" id="close-food-edit">✕</button>
          </div>
          <div class="drawer-body" id="food-edit-body">
            ${buildFoodEditForm(null)}
          </div>
          <div class="drawer-footer">
            <button class="btn btn-primary btn-full" id="save-food-btn">Save Food</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Profile Tab                                                     */
  /* ---------------------------------------------------------------- */
  function buildProfileTab() {
    const p = NW.getProfile();
    const tdee = NW.calcTDEE(p);
    return `
      <div class="settings-section">
        <div class="settings-section-title">Your Profile</div>
        <div class="form-group">
          <label class="form-label">Name</label>
          <input type="text" class="form-control" id="pf-name" value="${esc(p.name || '')}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Age</label>
            <input type="number" class="form-control" id="pf-age" value="${p.age||30}" min="13" max="120">
          </div>
          <div class="form-group">
            <label class="form-label">Sex</label>
            <select class="form-control" id="pf-sex">
              <option value="male"   ${p.sex==='male'  ?'selected':''}>Male</option>
              <option value="female" ${p.sex==='female'?'selected':''}>Female</option>
              <option value="other"  ${p.sex==='other' ?'selected':''}>Other</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Height</label>
          <div class="form-row">
            <div style="position:relative;">
              <input type="number" class="form-control" id="pf-ht-ft" value="${p.heightFt||5}" min="3" max="8">
              <span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);color:var(--text-muted);font-size:.8rem;">ft</span>
            </div>
            <div style="position:relative;">
              <input type="number" class="form-control" id="pf-ht-in" value="${p.heightIn||10}" min="0" max="11">
              <span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);color:var(--text-muted);font-size:.8rem;">in</span>
            </div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Weight (lbs)</label>
          <input type="number" class="form-control" id="pf-weight" value="${p.weight||175}" min="50" max="700">
        </div>
        <div class="form-group">
          <label class="form-label">Activity Level</label>
          <select class="form-control" id="pf-activity">
            ${NW.ACTIVITY_LEVELS.map(a => `<option value="${a.value}" ${p.activityLevel===a.value?'selected':''}>${a.label}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Goal</label>
          <select class="form-control" id="pf-goal">
            <option value="lose"     ${p.goal==='lose'    ?'selected':''}>Lose Weight</option>
            <option value="maintain" ${p.goal==='maintain'?'selected':''}>Maintain Weight</option>
            <option value="gain"     ${p.goal==='gain'    ?'selected':''}>Gain Weight</option>
          </select>
        </div>
        <div class="form-group" id="weekly-target-group">
          <label class="form-label">Weekly Change (lbs/week)</label>
          <input type="number" class="form-control" id="pf-weekly-target" value="${p.weeklyTarget||0.5}" min="0.1" max="2" step="0.1">
        </div>
      </div>

      <div class="card" style="background:var(--accent-lt);border:1px solid var(--accent);">
        <div class="card-row">
          <span style="font-weight:700;color:var(--primary-dk);">Estimated Daily Calories (TDEE)</span>
          <span id="tdee-display" style="font-size:1.3rem;font-weight:800;color:var(--primary);">${tdee} kcal</span>
        </div>
        <div style="font-size:.75rem;color:var(--primary-dk);margin-top:4px;">Mifflin-St Jeor formula · Updates as you edit fields</div>
      </div>

      <button class="btn btn-primary btn-full" id="save-profile-btn">Save Profile</button>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Targets Tab                                                     */
  /* ---------------------------------------------------------------- */
  function buildTargetsTab() {
    const targets = NW.getTargets();
    const rows = NW.NUTRIENTS.map(n => {
      const t = targets[n.key] || { value: n.dv, note: '' };
      return `
        <div class="target-row">
          <div class="target-name">${n.name}</div>
          <input type="number" class="target-input" id="tgt-${n.key}" value="${t.value}" min="0" step="any">
          <span class="target-unit">${n.unit}</span>
        </div>`;
    }).join('');

    return `
      <div class="settings-section">
        <div class="settings-section-title">Daily Nutrition Targets</div>
        <p style="font-size:.8rem;color:var(--text-muted);margin-bottom:12px;">Defaults from FDA Daily Values. Calorie target auto-calculated from your profile.</p>
        <div id="targets-container">${rows}</div>
        <button class="btn btn-primary btn-full" id="save-targets-btn" style="margin-top:14px;">Save Targets</button>
        <button class="btn btn-ghost btn-full" id="reset-targets-btn" style="margin-top:8px;color:var(--text-muted);">Reset to FDA Defaults</button>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Foods Tab                                                       */
  /* ---------------------------------------------------------------- */
  function buildFoodsTab() {
    const foods = NW.getFoods().filter(f => !f.id.startsWith('recipe_'));
    return `
      <div class="settings-section">
        <div class="card-row" style="margin-bottom:10px;">
          <div class="settings-section-title" style="margin:0;">Food Database (${foods.length})</div>
          <button class="btn btn-primary btn-sm" id="add-food-btn">+ Add Food</button>
        </div>
        <div class="search-wrap">
          <span class="search-icon">🔍</span>
          <input type="search" class="form-control" id="foods-search" placeholder="Search foods…">
        </div>
        <div id="foods-list">
          ${buildFoodsList(foods, '')}
        </div>
      </div>`;
  }

  function buildFoodsList(foods, query) {
    const q = query.trim().toLowerCase();
    const f2 = q ? foods.filter(f => f.name.toLowerCase().includes(q)) : foods;
    if (!f2.length) return `<div class="empty-state" style="padding:16px;"><p>No foods found.</p></div>`;
    return f2.map(f => `
      <div class="food-list-item">
        <div style="flex:1;">
          <div class="food-list-name">${f.name}</div>
          <div class="food-list-sub">${f.servingSize}${f.servingUnit} · ${Math.round(f.nutrients.calories)} kcal · <span class="category-badge cat-${f.category}">${f.category}</span></div>
        </div>
        <button class="btn btn-ghost btn-sm edit-food-btn" data-id="${f.id}">✏️</button>
        <button class="btn btn-danger btn-sm del-food-btn" data-id="${f.id}">✕</button>
      </div>`).join('');
  }

  /* ---------------------------------------------------------------- */
  /*  Export Tab                                                      */
  /* ---------------------------------------------------------------- */
  function buildExportTab() {
    const usedBytes = NW.store.estimateUsageBytes();
    const maxBytes  = 5 * 1024 * 1024;  // 5MB estimate
    const pct       = Math.min(usedBytes / maxBytes, 1) * 100;
    const barCls    = pct > 70 ? (pct > 90 ? 'danger' : 'warn') : '';
    const usedKB    = (usedBytes / 1024).toFixed(1);
    const maxKB     = (maxBytes  / 1024).toFixed(0);

    return `
      <div class="settings-section">
        <div class="settings-section-title">Storage</div>
        <div class="storage-bar-wrap">
          <div class="storage-label">
            <span>Used: ~${usedKB} KB</span>
            <span>Est. max: ~${maxKB} KB</span>
          </div>
          <div class="storage-bar-bg">
            <div class="storage-bar-fill ${barCls}" style="width:${pct}%"></div>
          </div>
        </div>
        ${pct > 70 ? `<div class="nudge-banner" style="margin-top:8px;">
          <span>⚠️</span>
          <div class="nudge-body"><div class="nudge-text">Storage above 70% — consider exporting a backup.</div></div>
        </div>` : ''}
      </div>

      <div class="settings-section">
        <div class="settings-section-title">Export Data</div>
        <div class="export-btn-row">
          <button class="btn btn-secondary btn-full" id="export-log-csv">📄 Food Log CSV</button>
          <button class="btn btn-secondary btn-full" id="export-prices-csv">📄 Price History CSV</button>
          <button class="btn btn-primary btn-full"   id="export-backup-json">💾 Full Backup (JSON)</button>
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-section-title">Import Data</div>
        <p style="font-size:.8rem;color:var(--text-muted);margin-bottom:10px;">Restoring a backup will overwrite your current data.</p>
        <input type="file" id="import-json-input" accept=".json" style="display:none;">
        <button class="btn btn-ghost btn-full" id="import-json-btn" style="border:1.5px dashed var(--border);">📂 Import Backup JSON</button>
        <div id="import-result" style="margin-top:8px;font-size:.8rem;"></div>
      </div>

      <div class="settings-section">
        <div class="settings-section-title">Data Management</div>
        <button class="btn btn-danger btn-full" id="clear-all-data-btn">🗑 Clear All Data</button>
        <p style="font-size:.72rem;color:var(--text-muted);margin-top:6px;">This permanently deletes all logs, foods, recipes and settings.</p>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Food edit form                                                  */
  /* ---------------------------------------------------------------- */
  function buildFoodEditForm(food) {
    const f = food || { id: NW.genId(), name: '', category: 'other', servingSize: 100, servingUnit: 'g', nutrients: {} };
    const n = f.nutrients || {};

    const catOpts = NW.CATEGORIES.map(c =>
      `<option value="${c}" ${f.category===c?'selected':''}>${c.charAt(0).toUpperCase()+c.slice(1)}</option>`
    ).join('');

    const nutrientRows = NW.NUTRIENTS.map(nm => `
      <div class="target-row">
        <div class="target-name" style="font-size:.8rem;">${nm.name}</div>
        <input type="number" class="target-input" id="fn-${nm.key}" value="${n[nm.key]??0}" min="0" step="any" style="width:68px;">
        <span class="target-unit">${nm.unit}</span>
      </div>`).join('');

    return `
      <div class="form-group">
        <label class="form-label">Food Name *</label>
        <input type="text" class="form-control" id="fn-name" value="${esc(f.name)}" placeholder="e.g. Chicken Breast">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Category</label>
          <select class="form-control" id="fn-category">${catOpts}</select>
        </div>
        <div class="form-group">
          <label class="form-label">Serving Size</label>
          <input type="number" class="form-control" id="fn-serving-size" value="${f.servingSize}" min="1">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Serving Unit</label>
        <input type="text" class="form-control" id="fn-serving-unit" value="${esc(f.servingUnit)}" placeholder="g, oz, cup, etc.">
      </div>
      <div class="settings-section-title" style="margin-top:12px;">Nutrition per Serving</div>
      <div style="max-height:340px;overflow-y:auto;">${nutrientRows}</div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Events                                                          */
  /* ---------------------------------------------------------------- */
  function attachEvents() {
    // Tab switching
    document.querySelectorAll('[data-settings-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.settingsTab;
        render();
      });
    });

    // Profile
    document.getElementById('save-profile-btn')?.addEventListener('click', saveProfile);
    // Live TDEE update
    ['pf-age','pf-sex','pf-ht-ft','pf-ht-in','pf-weight','pf-activity','pf-goal','pf-weekly-target'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', updateTDEEPreview);
    });

    // Targets
    document.getElementById('save-targets-btn')?.addEventListener('click', saveTargets);
    document.getElementById('reset-targets-btn')?.addEventListener('click', () => {
      if (!confirm('Reset all targets to FDA defaults?')) return;
      NW.saveTargets({});
      NW.showToast('Targets reset to FDA defaults', 'success');
      render();
    });

    // Foods
    document.getElementById('add-food-btn')?.addEventListener('click', () => openFoodEdit(null));
    document.getElementById('foods-search')?.addEventListener('input', function() {
      const foods = NW.getFoods().filter(f => !f.id.startsWith('recipe_'));
      document.getElementById('foods-list').innerHTML = buildFoodsList(foods, this.value);
      attachFoodListEvents();
    });
    attachFoodListEvents();

    // Food drawer
    document.getElementById('close-food-edit')?.addEventListener('click', () =>
      document.getElementById('food-edit-overlay').classList.remove('open'));
    document.getElementById('food-edit-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('food-edit-overlay'))
        document.getElementById('food-edit-overlay').classList.remove('open');
    });
    document.getElementById('save-food-btn')?.addEventListener('click', saveFood);

    // Export
    document.getElementById('export-log-csv')?.addEventListener('click',     NW.exportFoodLogCSV);
    document.getElementById('export-prices-csv')?.addEventListener('click',  NW.exportPriceHistoryCSV);
    document.getElementById('export-backup-json')?.addEventListener('click', NW.exportFullBackup);
    document.getElementById('import-json-btn')?.addEventListener('click', () =>
      document.getElementById('import-json-input')?.click());
    document.getElementById('import-json-input')?.addEventListener('change', function() {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        const ok = NW.importBackup(e.target.result);
        const res = document.getElementById('import-result');
        if (ok) {
          NW.showToast('Backup restored! 🎉', 'success');
          if (res) res.textContent = '✅ Backup imported successfully.';
          setTimeout(() => location.reload(), 1500);
        } else {
          NW.showToast('Import failed — invalid file', 'error');
          if (res) res.textContent = '❌ Invalid backup file.';
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('clear-all-data-btn')?.addEventListener('click', () => {
      if (!confirm('⚠️ This will permanently delete ALL your data. Are you sure?')) return;
      if (!confirm('Really sure? This cannot be undone.')) return;
      for (const k of Object.values(NW.KEYS)) localStorage.removeItem(k);
      NW.showToast('All data cleared. Refreshing…', 'error');
      setTimeout(() => location.reload(), 1500);
    });
  }

  function attachFoodListEvents() {
    document.querySelectorAll('.edit-food-btn').forEach(btn => {
      btn.addEventListener('click', () => openFoodEdit(btn.dataset.id));
    });
    document.querySelectorAll('.del-food-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!confirm('Delete this food?')) return;
        NW.deleteFood(btn.dataset.id);
        NW.showToast('Food deleted');
        const foods = NW.getFoods().filter(f => !f.id.startsWith('recipe_'));
        const q = document.getElementById('foods-search')?.value || '';
        document.getElementById('foods-list').innerHTML = buildFoodsList(foods, q);
        attachFoodListEvents();
      });
    });
  }

  function openFoodEdit(id) {
    const f = id ? NW.getFoodById(id) : null;
    editingFood = f ? JSON.parse(JSON.stringify(f)) : { id: NW.genId(), name: '', category: 'other', servingSize: 100, servingUnit: 'g', nutrients: {} };
    document.getElementById('food-edit-title').textContent = f ? 'Edit Food' : 'Add Food';
    document.getElementById('food-edit-body').innerHTML = buildFoodEditForm(editingFood);
    document.getElementById('food-edit-overlay').classList.add('open');
    // Re-attach save button since we re-render the body
    document.getElementById('save-food-btn').onclick = saveFood;
  }

  function saveFood() {
    const name = document.getElementById('fn-name')?.value.trim();
    if (!name) { NW.showToast('Enter a food name', 'error'); return; }
    editingFood.name        = name;
    editingFood.category    = document.getElementById('fn-category')?.value || 'other';
    editingFood.servingSize = parseFloat(document.getElementById('fn-serving-size')?.value) || 100;
    editingFood.servingUnit = document.getElementById('fn-serving-unit')?.value.trim() || 'g';
    if (!editingFood.nutrients) editingFood.nutrients = {};
    for (const n of NW.NUTRIENTS) {
      const inp = document.getElementById(`fn-${n.key}`);
      if (inp) editingFood.nutrients[n.key] = parseFloat(inp.value) || 0;
    }
    NW.saveFood(editingFood);
    NW.showToast('Food saved ✓', 'success');
    document.getElementById('food-edit-overlay').classList.remove('open');
    const foods = NW.getFoods().filter(f => !f.id.startsWith('recipe_'));
    const q = document.getElementById('foods-search')?.value || '';
    if (document.getElementById('foods-list')) {
      document.getElementById('foods-list').innerHTML = buildFoodsList(foods, q);
      attachFoodListEvents();
    }
  }

  function saveProfile() {
    const p = NW.getProfile();
    p.name         = document.getElementById('pf-name')?.value.trim() || p.name;
    p.age          = parseInt(document.getElementById('pf-age')?.value) || p.age;
    p.sex          = document.getElementById('pf-sex')?.value || p.sex;
    p.heightFt     = parseInt(document.getElementById('pf-ht-ft')?.value) || p.heightFt;
    p.heightIn     = parseInt(document.getElementById('pf-ht-in')?.value) || 0;
    p.weight       = parseFloat(document.getElementById('pf-weight')?.value) || p.weight;
    p.activityLevel= document.getElementById('pf-activity')?.value || p.activityLevel;
    p.goal         = document.getElementById('pf-goal')?.value || p.goal;
    p.weeklyTarget = parseFloat(document.getElementById('pf-weekly-target')?.value) || 0.5;
    NW.saveProfile(p);
    // Update calorie target automatically
    const targets   = NW.getTargets();
    const newCalTgt = NW.calcTDEE(p);
    targets.calories = { value: newCalTgt, note: 'Auto from TDEE' };
    NW.saveTargets(targets);
    NW.showToast(`Profile saved — ${newCalTgt} kcal target set ✓`, 'success');
  }

  function saveTargets() {
    const current = NW.getTargets();
    for (const n of NW.NUTRIENTS) {
      const inp = document.getElementById(`tgt-${n.key}`);
      if (inp) current[n.key] = { value: parseFloat(inp.value) || 0, note: current[n.key]?.note || '' };
    }
    NW.saveTargets(current);
    NW.showToast('Targets saved ✓', 'success');
  }

  function updateTDEEPreview() {
    const p = {
      age:           parseInt(document.getElementById('pf-age')?.value) || 30,
      sex:           document.getElementById('pf-sex')?.value || 'male',
      heightFt:      parseInt(document.getElementById('pf-ht-ft')?.value) || 5,
      heightIn:      parseInt(document.getElementById('pf-ht-in')?.value) || 10,
      weight:        parseFloat(document.getElementById('pf-weight')?.value) || 175,
      activityLevel: document.getElementById('pf-activity')?.value || 'moderate',
      goal:          document.getElementById('pf-goal')?.value || 'maintain',
      weeklyTarget:  parseFloat(document.getElementById('pf-weekly-target')?.value) || 0.5,
    };
    const tdee = NW.calcTDEE(p);
    const el = document.getElementById('tdee-display');
    if (el) el.textContent = `${tdee} kcal`;
  }

  /* ---------------------------------------------------------------- */
  function esc(s) { return String(s).replace(/"/g,'&quot;').replace(/</g,'&lt;'); }

  /* ---------------------------------------------------------------- */
  window.SettingsModule = { render };
})();
