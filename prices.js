/* ============================================================
   NutriWise — prices.js
   Grocery price tracking view
   ============================================================ */

'use strict';

(function PricesModule() {

  let viewMode      = 'food';   // 'food' | 'store'
  let editingStore  = null;
  let editingPrice  = null;
  let filterFoodId  = null;
  let filterStoreId = null;

  /* ---------------------------------------------------------------- */
  function render() {
    const el = document.getElementById('main-content');
    el.innerHTML = buildHTML();
    attachEvents();
  }

  /* ---------------------------------------------------------------- */
  function buildHTML() {
    return `
      <div class="section-header">
        <h1>💰 Prices</h1>
        <button class="btn btn-secondary btn-sm" id="add-price-btn">+ Price</button>
        <button class="btn btn-ghost btn-sm" id="manage-stores-btn">Stores</button>
      </div>
      <div class="section-body">

        <!-- View toggle -->
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <button class="btn ${viewMode==='food'?'btn-primary':'btn-ghost'} btn-sm" id="view-by-food">By Food</button>
          <button class="btn ${viewMode==='store'?'btn-primary':'btn-ghost'} btn-sm" id="view-by-store">By Store</button>
        </div>

        ${viewMode === 'food'  ? buildByFoodView()  : buildByStoreView()}
      </div>

      <!-- Add/Edit Price drawer -->
      <div class="overlay" id="price-edit-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title" id="price-edit-title">Add Price</span>
            <button class="btn btn-ghost btn-sm" id="close-price-edit">✕</button>
          </div>
          <div class="drawer-body" id="price-edit-body">
            ${buildPriceEditForm(null)}
          </div>
          <div class="drawer-footer">
            <button class="btn btn-primary btn-full" id="save-price-btn">Save Price</button>
          </div>
        </div>
      </div>

      <!-- Manage Stores drawer -->
      <div class="overlay" id="stores-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title">Manage Stores</span>
            <button class="btn btn-ghost btn-sm" id="close-stores-overlay">✕</button>
          </div>
          <div class="drawer-body" id="stores-body">
            ${buildStoresBody()}
          </div>
        </div>
      </div>

      <!-- Add/Edit Store drawer -->
      <div class="overlay" id="store-edit-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title" id="store-edit-title">Add Store</span>
            <button class="btn btn-ghost btn-sm" id="close-store-edit">✕</button>
          </div>
          <div class="drawer-body">
            <div class="form-group">
              <label class="form-label">Store Name</label>
              <input type="text" class="form-control" id="store-name-input" placeholder="e.g. Whole Foods">
            </div>
            <div class="form-group">
              <label class="form-label">Address (optional)</label>
              <input type="text" class="form-control" id="store-address-input" placeholder="123 Main St">
            </div>
          </div>
          <div class="drawer-footer">
            <button class="btn btn-primary btn-full" id="save-store-btn">Save Store</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Views                                                           */
  /* ---------------------------------------------------------------- */
  function buildByFoodView() {
    const foods  = NW.getFoods();
    const prices = NW.getPrices();
    const foodsWithPrices = foods.filter(f => prices.some(p => p.foodId === f.id));

    if (!foodsWithPrices.length) {
      return `<div class="empty-state">
        <div class="empty-icon">💰</div>
        <h3>No prices yet</h3>
        <p>Tap "+ Price" to record store prices for your foods.</p>
      </div>`;
    }

    return foodsWithPrices.map(f => buildFoodPriceCard(f)).join('');
  }

  function buildFoodPriceCard(f) {
    const pList  = NW.getPricesForFood(f.id).sort((a, b) => NW.pricePerOz(a) - NW.pricePerOz(b));
    const best   = pList[0];
    const rows   = pList.map(p => {
      const store   = NW.getStoreById(p.storeId);
      const perOz   = NW.pricePerOz(p);
      const isBest  = p.id === best?.id;
      return `
        <div class="price-row">
          <div>
            <div class="price-store">${isBest ? '⭐ ' : ''}${store?.name || 'Unknown'}</div>
            <div class="price-date">${p.date}</div>
          </div>
          <div style="text-align:right;">
            <div class="price-amount">$${p.price.toFixed(2)}</div>
            <div class="price-per-oz">$${perOz.toFixed(3)}/oz</div>
            <div style="display:flex;gap:4px;margin-top:3px;justify-content:flex-end;">
              <button class="btn btn-ghost btn-sm btn-icon edit-price-btn" data-id="${p.id}" style="font-size:.7rem;width:28px;height:28px;">✏️</button>
              <button class="btn btn-danger btn-sm btn-icon del-price-btn" data-id="${p.id}" style="font-size:.7rem;width:28px;height:28px;">✕</button>
            </div>
          </div>
        </div>`;
    }).join('');

    return `
      <div class="price-card">
        <div class="price-food-header">
          <div>
            <div class="price-food-name">${f.name}</div>
            <div style="font-size:.73rem;color:var(--text-muted);">${f.servingSize} ${f.servingUnit}</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="PricesModule.addPriceForFood('${f.id}')">+ Price</button>
        </div>
        ${rows}
      </div>`;
  }

  function buildByStoreView() {
    const stores = NW.getStores();
    const prices = NW.getPrices();
    const storesWithPrices = stores.filter(s => prices.some(p => p.storeId === s.id));

    if (!storesWithPrices.length) {
      return `<div class="empty-state">
        <div class="empty-icon">🏪</div>
        <h3>No store prices yet</h3>
        <p>Add prices in "By Food" view or tap "+ Price".</p>
      </div>`;
    }

    return storesWithPrices.map(s => {
      const ps = NW.getPricesForStore(s.id);
      const rows = ps.map(p => {
        const f     = NW.getFoodById(p.foodId);
        const best  = NW.bestPrice(p.foodId);
        const isBest = best?.id === p.id;
        return `
          <div class="price-row">
            <div>
              <div class="price-store">${isBest ? '⭐ ' : ''}${f?.name || 'Unknown'}</div>
              <div class="price-date">${p.date}</div>
            </div>
            <div style="text-align:right;">
              <div class="price-amount">$${p.price.toFixed(2)}</div>
              <div class="price-per-oz">$${NW.pricePerOz(p).toFixed(3)}/oz</div>
              <div style="display:flex;gap:4px;margin-top:3px;justify-content:flex-end;">
                <button class="btn btn-ghost btn-sm btn-icon edit-price-btn" data-id="${p.id}" style="font-size:.7rem;width:28px;height:28px;">✏️</button>
                <button class="btn btn-danger btn-sm btn-icon del-price-btn" data-id="${p.id}" style="font-size:.7rem;width:28px;height:28px;">✕</button>
              </div>
            </div>
          </div>`;
      }).join('');
      return `
        <div class="price-card">
          <div class="price-food-header">
            <div>
              <div class="price-food-name">${s.name}</div>
              ${s.address ? `<div style="font-size:.73rem;color:var(--text-muted);">${s.address}</div>` : ''}
            </div>
            <span class="tag tag-green">${ps.length} items</span>
          </div>
          ${rows}
        </div>`;
    }).join('');
  }

  /* ---------------------------------------------------------------- */
  /*  Price edit form                                                 */
  /* ---------------------------------------------------------------- */
  function buildPriceEditForm(p) {
    const foods  = NW.getFoods();
    const stores = NW.getStores();
    const units  = [
      { value: 'per_item', label: 'Per Item / Package' },
      { value: 'per_lb',   label: 'Per Pound (lb)' },
      { value: 'per_oz',   label: 'Per Ounce (oz)' },
      { value: 'per_100g', label: 'Per 100g' },
    ];
    return `
      <div class="form-group">
        <label class="form-label">Food</label>
        <select class="form-control" id="price-food-sel">
          ${foods.map(f => `<option value="${f.id}" ${p?.foodId===f.id?'selected':''}>${f.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Store</label>
        <select class="form-control" id="price-store-sel">
          ${stores.map(s => `<option value="${s.id}" ${p?.storeId===s.id?'selected':''}>${s.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Price ($)</label>
          <input type="number" class="form-control" id="price-amount-inp" value="${p?.price||''}" min="0" step="0.01" placeholder="0.00">
        </div>
        <div class="form-group">
          <label class="form-label">Package Size</label>
          <input type="number" class="form-control" id="price-pkg-inp" value="${p?.packageSize||1}" min="0.01" step="0.01" placeholder="1">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Unit</label>
        <select class="form-control" id="price-unit-sel">
          ${units.map(u => `<option value="${u.value}" ${p?.unit===u.value?'selected':''}>${u.label}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Date</label>
        <input type="date" class="form-control" id="price-date-inp" value="${p?.date || NW.today()}">
      </div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Stores body                                                     */
  /* ---------------------------------------------------------------- */
  function buildStoresBody() {
    const stores = NW.getStores();
    if (!stores.length) return `<div class="empty-state"><p>No stores yet.</p></div>`;
    return stores.map(s => `
      <div class="food-list-item">
        <div class="food-list-info" style="flex:1;">
          <div class="food-list-name">${s.name}</div>
          ${s.address ? `<div class="food-list-sub">${s.address}</div>` : ''}
        </div>
        <button class="btn btn-ghost btn-sm edit-store-btn" data-id="${s.id}">✏️</button>
        <button class="btn btn-danger btn-sm del-store-btn" data-id="${s.id}">✕</button>
      </div>`).join('')
    + `<button class="btn btn-secondary btn-full" id="add-new-store-btn" style="margin-top:10px;">+ Add Store</button>`;
  }

  /* ---------------------------------------------------------------- */
  /*  Events                                                          */
  /* ---------------------------------------------------------------- */
  function attachEvents() {
    document.getElementById('view-by-food')?.addEventListener('click',  () => { viewMode='food';  render(); });
    document.getElementById('view-by-store')?.addEventListener('click', () => { viewMode='store'; render(); });

    document.getElementById('add-price-btn')?.addEventListener('click', () => openPriceEditDrawer(null));
    document.getElementById('close-price-edit')?.addEventListener('click', () =>
      document.getElementById('price-edit-overlay').classList.remove('open'));
    document.getElementById('price-edit-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('price-edit-overlay'))
        document.getElementById('price-edit-overlay').classList.remove('open');
    });
    document.getElementById('save-price-btn')?.addEventListener('click', savePrice);

    document.getElementById('manage-stores-btn')?.addEventListener('click', openStoresDrawer);
    document.getElementById('close-stores-overlay')?.addEventListener('click', () =>
      document.getElementById('stores-overlay').classList.remove('open'));
    document.getElementById('stores-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('stores-overlay'))
        document.getElementById('stores-overlay').classList.remove('open');
    });

    document.getElementById('close-store-edit')?.addEventListener('click', () =>
      document.getElementById('store-edit-overlay').classList.remove('open'));
    document.getElementById('store-edit-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('store-edit-overlay'))
        document.getElementById('store-edit-overlay').classList.remove('open');
    });
    document.getElementById('save-store-btn')?.addEventListener('click', saveStore);

    // delegated events for edit/delete price buttons
    document.querySelectorAll('.edit-price-btn').forEach(btn => btn.addEventListener('click', () => openPriceEditDrawer(btn.dataset.id)));
    document.querySelectorAll('.del-price-btn').forEach(btn  => btn.addEventListener('click', () => confirmDeletePrice(btn.dataset.id)));
  }

  function openStoresDrawer() {
    document.getElementById('stores-body').innerHTML = buildStoresBody();
    document.getElementById('stores-overlay').classList.add('open');
    attachStoreEvents();
  }

  function attachStoreEvents() {
    document.querySelectorAll('.edit-store-btn').forEach(btn => {
      btn.addEventListener('click', () => openStoreEditDrawer(btn.dataset.id));
    });
    document.querySelectorAll('.del-store-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!confirm('Delete this store?')) return;
        NW.deleteStore(btn.dataset.id);
        document.getElementById('stores-body').innerHTML = buildStoresBody();
        attachStoreEvents();
        render();
      });
    });
    document.getElementById('add-new-store-btn')?.addEventListener('click', () => openStoreEditDrawer(null));
  }

  function openStoreEditDrawer(id) {
    const s = id ? NW.getStores().find(x => x.id === id) : null;
    editingStore = s || { id: NW.genId(), name: '', address: '' };
    document.getElementById('store-edit-title').textContent = s ? 'Edit Store' : 'Add Store';
    document.getElementById('store-name-input').value    = editingStore.name;
    document.getElementById('store-address-input').value = editingStore.address || '';
    document.getElementById('store-edit-overlay').classList.add('open');
  }

  function saveStore() {
    const name = document.getElementById('store-name-input')?.value.trim();
    if (!name) { NW.showToast('Enter a store name', 'error'); return; }
    editingStore.name    = name;
    editingStore.address = document.getElementById('store-address-input')?.value.trim() || '';
    NW.saveStore(editingStore);
    NW.showToast('Store saved ✓', 'success');
    document.getElementById('store-edit-overlay').classList.remove('open');
    document.getElementById('stores-body').innerHTML = buildStoresBody();
    attachStoreEvents();
    render();
  }

  function openPriceEditDrawer(id) {
    const p = id ? NW.getPrices().find(x => x.id === id) : null;
    editingPrice = p || { id: NW.genId() };
    document.getElementById('price-edit-title').textContent = p ? 'Edit Price' : 'Add Price';
    document.getElementById('price-edit-body').innerHTML = buildPriceEditForm(p);
    // Pre-select if set
    if (filterFoodId && !p) {
      const sel = document.getElementById('price-food-sel');
      if (sel) sel.value = filterFoodId;
    }
    document.getElementById('price-edit-overlay').classList.add('open');
  }

  function savePrice() {
    const food  = document.getElementById('price-food-sel')?.value;
    const store = document.getElementById('price-store-sel')?.value;
    const price = parseFloat(document.getElementById('price-amount-inp')?.value);
    if (!food || !store || isNaN(price)) {
      NW.showToast('Please fill in all required fields', 'error'); return;
    }
    editingPrice.foodId      = food;
    editingPrice.storeId     = store;
    editingPrice.price       = price;
    editingPrice.packageSize = parseFloat(document.getElementById('price-pkg-inp')?.value) || 1;
    editingPrice.unit        = document.getElementById('price-unit-sel')?.value || 'per_item';
    editingPrice.date        = document.getElementById('price-date-inp')?.value || NW.today();
    NW.savePrice(editingPrice);
    NW.showToast('Price saved ✓', 'success');
    document.getElementById('price-edit-overlay').classList.remove('open');
    render();
  }

  function confirmDeletePrice(id) {
    if (!confirm('Delete this price entry?')) return;
    NW.deletePrice(id);
    NW.showToast('Price deleted');
    render();
  }

  /* ---------------------------------------------------------------- */
  /*  Public API (called from onclick in buildFoodPriceCard)          */
  /* ---------------------------------------------------------------- */
  function addPriceForFood(foodId) {
    filterFoodId = foodId;
    openPriceEditDrawer(null);
  }

  /* ---------------------------------------------------------------- */
  window.PricesModule = { render, addPriceForFood };
})();
