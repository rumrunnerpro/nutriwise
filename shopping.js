/* ============================================================
   NutriWise — shopping.js
   Shopping lists view
   ============================================================ */

'use strict';

(function ShoppingModule() {

  let activeListId = null;

  /* ---------------------------------------------------------------- */
  function render() {
    const el = document.getElementById('main-content');
    el.innerHTML = buildHTML();
    // activate first list by default
    const lists = NW.getShoppingLists();
    if (!activeListId && lists.length) activeListId = lists[0].id;
    attachEvents();
    if (activeListId) renderActiveList();
  }

  /* ---------------------------------------------------------------- */
  function buildHTML() {
    const lists  = NW.getShoppingLists();
    const stores = NW.getStores();

    const tabs = lists.map(l => {
      const store = NW.getStoreById(l.storeId);
      return `<button class="list-tab-pill ${l.id === activeListId ? 'active' : ''}" data-tab="${l.id}">${l.name}</button>`;
    });
    tabs.push(`<button class="list-tab-pill" id="new-list-btn">+ New</button>`);

    return `
      <div class="section-header">
        <h1>🛒 Shopping</h1>
      </div>
      <div class="section-body">
        <div class="list-tabs">${tabs.join('')}</div>
        <div id="active-list-area">
          ${lists.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">🛒</div>
              <h3>No shopping lists</h3>
              <p>Create a list to track what you need to buy, with price comparisons.</p>
            </div>` : ''}
        </div>
      </div>

      <!-- New / Edit list drawer -->
      <div class="overlay" id="list-edit-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title" id="list-edit-title">New List</span>
            <button class="btn btn-ghost btn-sm" id="close-list-edit">✕</button>
          </div>
          <div class="drawer-body" id="list-edit-body">
            <div class="form-group">
              <label class="form-label">List Name</label>
              <input type="text" class="form-control" id="new-list-name" placeholder="e.g. Weekly Groceries">
            </div>
            <div class="form-group">
              <label class="form-label">Store (optional)</label>
              <select class="form-control" id="new-list-store">
                <option value="">— No store —</option>
                ${stores.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="drawer-footer">
            <button class="btn btn-primary btn-full" id="save-new-list">Create List</button>
          </div>
        </div>
      </div>

      <!-- Add item drawer -->
      <div class="overlay" id="add-item-overlay">
        <div class="drawer">
          <div class="drawer-handle"></div>
          <div class="drawer-header">
            <span class="drawer-title">Add Item</span>
            <button class="btn btn-ghost btn-sm" id="close-add-item">✕</button>
          </div>
          <div class="drawer-body">
            <div class="form-group">
              <label class="form-label">Search Food</label>
              <div class="search-wrap">
                <span class="search-icon">🔍</span>
                <input type="search" class="form-control" id="shop-food-search" placeholder="Search foods…" autocomplete="off">
              </div>
              <div id="shop-food-list" style="max-height:250px;overflow-y:auto;margin-top:6px;">
                ${buildShopFoodList('', null)}
              </div>
            </div>
            <div id="shop-selected-area" style="display:none;">
              <div class="form-group">
                <label class="form-label">Quantity</label>
                <input type="number" class="form-control" id="shop-item-qty" value="1" min="1" step="1">
              </div>
              <div id="shop-price-info" style="font-size:.82rem;color:var(--text-muted);margin-bottom:8px;"></div>
            </div>
          </div>
          <div class="drawer-footer">
            <button class="btn btn-primary btn-full" id="confirm-add-item" disabled>Add to List</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- */
  /*  Render active list                                              */
  /* ---------------------------------------------------------------- */
  function renderActiveList() {
    const area = document.getElementById('active-list-area');
    if (!area || !activeListId) return;
    const lists = NW.getShoppingLists();
    const list  = lists.find(l => l.id === activeListId);
    if (!list) { area.innerHTML = ''; return; }
    const store  = NW.getStoreById(list.storeId);
    const items  = list.items || [];
    const unchecked = items.filter(i => !i.checked);
    const checked   = items.filter(i =>  i.checked);

    let totalEst = 0;
    const renderItem = (item) => {
      const f = NW.getFoodById(item.foodId);
      if (!f) return '';
      const pricesForFood = NW.getPricesForFood(f.id);
      const storePrice    = list.storeId ? pricesForFood.find(p => p.storeId === list.storeId) : null;
      const best          = NW.bestPrice(f.id);
      const isBest        = best && storePrice && best.id === storePrice.id;
      const cheaperStore  = best && storePrice && !isBest ? NW.getStoreById(best.storeId) : null;

      let priceStr = '', priceNote = '';
      if (storePrice) {
        const lineTotal = storePrice.price * item.quantity;
        totalEst += lineTotal;
        priceStr = `$${lineTotal.toFixed(2)}`;
        if (isBest) priceStr += ' ⭐';
      } else if (best) {
        const bs = NW.getStoreById(best.storeId);
        priceStr = `$${(best.price * item.quantity).toFixed(2)} at ${bs?.name || '?'}`;
        priceNote = 'price at another store';
      }

      const nudge = cheaperStore
        ? `<div class="nudge-banner" style="padding:7px 10px;margin-top:4px;">
            <span>💡</span>
            <div class="nudge-body">
              <span class="nudge-text" style="font-size:.75rem;">Cheaper at ${cheaperStore.name}! $${best.price.toFixed(2)}/unit
              <button class="btn btn-ghost btn-sm add-to-other-list" data-food="${f.id}" data-store="${best.storeId}" style="padding:2px 8px;font-size:.72rem;">Add there</button></span>
            </div>
          </div>` : '';

      return `
        <div class="shop-item ${item.checked ? 'checked' : ''}" data-item-id="${item.id}">
          <div class="shop-check ${item.checked ? 'checked' : ''}" data-toggle="${item.id}">
            ${item.checked ? '✓' : ''}
          </div>
          <div class="shop-info">
            <div class="shop-name">${f.name}</div>
            <div class="shop-sub">Qty: ${item.quantity}${item.note ? ' · ' + item.note : ''}</div>
            ${nudge}
          </div>
          <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:2px;">
            <span class="shop-price ${isBest ? 'price-best' : ''}">${priceStr}</span>
            ${priceNote ? `<span style="font-size:.68rem;color:var(--text-light);">${priceNote}</span>` : ''}
            <button class="btn btn-danger btn-sm btn-icon remove-shop-item" data-item="${item.id}" style="margin-top:2px;">✕</button>
          </div>
        </div>`;
    };

    area.innerHTML = `
      <div class="card" style="padding-bottom:8px;">
        <div class="card-row" style="margin-bottom:10px;">
          <span class="card-title" style="margin-bottom:0;">${list.name} ${store ? `· ${store.name}` : ''}</span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-ghost btn-sm" id="edit-list-btn">✏️</button>
            <button class="btn btn-danger btn-sm" id="delete-list-btn">🗑</button>
          </div>
        </div>
        ${totalEst > 0 ? `<div style="font-size:.82rem;color:var(--text-muted);margin-bottom:8px;">Est. total: <strong>$${totalEst.toFixed(2)}</strong></div>` : ''}
        ${unchecked.map(renderItem).join('')}
        ${checked.length > 0 ? `
          <div class="divider"></div>
          <div class="card-title" style="margin-bottom:6px;">Purchased</div>
          ${checked.map(renderItem).join('')}
          <button class="btn btn-ghost btn-sm" id="clear-purchased-btn" style="margin-top:6px;color:var(--danger);">Clear Purchased</button>
        ` : ''}
        ${items.length === 0 ? `<div class="empty-state" style="padding:20px 0;"><p>No items yet. Tap + Add to get started.</p></div>` : ''}
      </div>
      <button class="btn btn-primary btn-full" id="add-item-btn">+ Add Item</button>
    `;

    // Attach events on the list
    attachListEvents();
  }

  function buildShopFoodList(query, selectedId) {
    const foods = NW.getFoods();
    const q     = query.trim().toLowerCase();
    const f2    = q ? foods.filter(f => f.name.toLowerCase().includes(q)) : foods;
    return f2.slice(0, 25).map(f => `
      <div class="food-pick-item ${f.id === selectedId ? 'selected' : ''}" data-food-id="${f.id}" style="cursor:pointer;">
        <div>
          <div class="food-pick-name">${f.name}</div>
          <div class="food-pick-sub">${f.servingSize}${f.servingUnit}</div>
        </div>
        <span class="category-badge cat-${f.category}">${f.category}</span>
      </div>`).join('');
  }

  /* ---------------------------------------------------------------- */
  /*  Event wiring                                                    */
  /* ---------------------------------------------------------------- */
  function attachEvents() {
    // Tab switching
    document.querySelectorAll('.list-tab-pill[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeListId = btn.dataset.tab;
        document.querySelectorAll('.list-tab-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderActiveList();
      });
    });
    // New list
    document.getElementById('new-list-btn')?.addEventListener('click', () => {
      document.getElementById('list-edit-title').textContent = 'New List';
      document.getElementById('new-list-name').value = '';
      document.getElementById('list-edit-overlay').classList.add('open');
    });
    document.getElementById('close-list-edit')?.addEventListener('click', () =>
      document.getElementById('list-edit-overlay').classList.remove('open'));
    document.getElementById('list-edit-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('list-edit-overlay'))
        document.getElementById('list-edit-overlay').classList.remove('open');
    });
    document.getElementById('save-new-list')?.addEventListener('click', createList);

    // Add item overlay
    document.getElementById('close-add-item')?.addEventListener('click', () =>
      document.getElementById('add-item-overlay').classList.remove('open'));
    document.getElementById('add-item-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('add-item-overlay'))
        document.getElementById('add-item-overlay').classList.remove('open');
    });
  }

  function attachListEvents() {
    // Check/uncheck
    document.querySelectorAll('[data-toggle]').forEach(el => {
      el.addEventListener('click', () => toggleItem(el.dataset.toggle));
    });
    // Remove item
    document.querySelectorAll('.remove-shop-item').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        removeItem(btn.dataset.item);
      });
    });
    // Clear purchased
    document.getElementById('clear-purchased-btn')?.addEventListener('click', clearPurchased);
    // Edit list
    document.getElementById('edit-list-btn')?.addEventListener('click', editList);
    // Delete list
    document.getElementById('delete-list-btn')?.addEventListener('click', deleteList);
    // Add item button
    document.getElementById('add-item-btn')?.addEventListener('click', openAddItemDrawer);
    // "Add to other list" nudge
    document.querySelectorAll('.add-to-other-list').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        addFoodToStoreList(btn.dataset.food, btn.dataset.store);
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /*  Actions                                                         */
  /* ---------------------------------------------------------------- */
  let addItemSelectedFoodId = null;

  function openAddItemDrawer() {
    addItemSelectedFoodId = null;
    document.getElementById('shop-food-search').value = '';
    document.getElementById('shop-food-list').innerHTML = buildShopFoodList('', null);
    document.getElementById('shop-selected-area').style.display = 'none';
    document.getElementById('confirm-add-item').disabled = true;
    document.getElementById('add-item-overlay').classList.add('open');

    document.getElementById('shop-food-search').addEventListener('input', function() {
      document.getElementById('shop-food-list').innerHTML =
        buildShopFoodList(this.value, addItemSelectedFoodId);
      attachShopFoodPickEvents();
    });
    attachShopFoodPickEvents();

    document.getElementById('confirm-add-item').addEventListener('click', confirmAddItem);
  }

  function attachShopFoodPickEvents() {
    document.querySelectorAll('#shop-food-list .food-pick-item').forEach(el => {
      el.addEventListener('click', () => {
        addItemSelectedFoodId = el.dataset.foodId;
        const q = document.getElementById('shop-food-search')?.value || '';
        document.getElementById('shop-food-list').innerHTML =
          buildShopFoodList(q, addItemSelectedFoodId);
        attachShopFoodPickEvents();
        document.getElementById('shop-selected-area').style.display = 'block';
        document.getElementById('confirm-add-item').disabled = false;
        // Show price info
        const list   = NW.getShoppingLists().find(l => l.id === activeListId);
        const prices = NW.getPricesForFood(addItemSelectedFoodId);
        const storeP = list?.storeId ? prices.find(p => p.storeId === list.storeId) : null;
        const best   = NW.bestPrice(addItemSelectedFoodId);
        let info = '';
        if (storeP) info = `Price at ${NW.getStoreById(storeP.storeId)?.name}: $${storeP.price.toFixed(2)}`;
        else if (best) info = `Best price: $${best.price.toFixed(2)} at ${NW.getStoreById(best.storeId)?.name || '?'}`;
        document.getElementById('shop-price-info').textContent = info;
      });
    });
  }

  function confirmAddItem() {
    if (!addItemSelectedFoodId || !activeListId) return;
    const qty = parseInt(document.getElementById('shop-item-qty')?.value) || 1;
    const lists = NW.getShoppingLists();
    const list  = lists.find(l => l.id === activeListId);
    if (!list) return;
    list.items.push({ id: NW.genId(), foodId: addItemSelectedFoodId, quantity: qty, checked: false, note: '' });
    NW.saveShoppingList(list);
    document.getElementById('add-item-overlay').classList.remove('open');
    NW.showToast('Item added 🛒', 'success');
    renderActiveList();
  }

  function toggleItem(itemId) {
    const lists = NW.getShoppingLists();
    const list  = lists.find(l => l.id === activeListId);
    if (!list) return;
    const item = list.items.find(i => i.id === itemId);
    if (item) item.checked = !item.checked;
    NW.saveShoppingList(list);
    renderActiveList();
  }

  function removeItem(itemId) {
    const lists = NW.getShoppingLists();
    const list  = lists.find(l => l.id === activeListId);
    if (!list) return;
    list.items = list.items.filter(i => i.id !== itemId);
    NW.saveShoppingList(list);
    renderActiveList();
  }

  function clearPurchased() {
    const lists = NW.getShoppingLists();
    const list  = lists.find(l => l.id === activeListId);
    if (!list) return;
    list.items = list.items.filter(i => !i.checked);
    NW.saveShoppingList(list);
    NW.showToast('Cleared purchased items', 'success');
    renderActiveList();
  }

  function createList() {
    const name  = document.getElementById('new-list-name')?.value.trim();
    const store = document.getElementById('new-list-store')?.value || '';
    if (!name) { NW.showToast('Enter a list name', 'error'); return; }
    const newList = {
      id:        NW.genId(),
      name,
      storeId:   store || null,
      createdAt: Date.now(),
      items:     [],
    };
    NW.saveShoppingList(newList);
    activeListId = newList.id;
    document.getElementById('list-edit-overlay').classList.remove('open');
    NW.showToast(`${name} created 🛒`, 'success');
    render();
  }

  function editList() {
    const list = NW.getShoppingLists().find(l => l.id === activeListId);
    if (!list) return;
    document.getElementById('list-edit-title').textContent = 'Edit List';
    document.getElementById('new-list-name').value = list.name;
    const sel = document.getElementById('new-list-store');
    if (sel && list.storeId) sel.value = list.storeId;
    document.getElementById('save-new-list').onclick = () => {
      list.name    = document.getElementById('new-list-name')?.value.trim() || list.name;
      list.storeId = document.getElementById('new-list-store')?.value || null;
      NW.saveShoppingList(list);
      document.getElementById('list-edit-overlay').classList.remove('open');
      NW.showToast('List updated', 'success');
      render();
    };
    document.getElementById('list-edit-overlay').classList.add('open');
  }

  function deleteList() {
    if (!confirm('Delete this list?')) return;
    NW.deleteShoppingList(activeListId);
    activeListId = null;
    NW.showToast('List deleted');
    render();
  }

  function addFoodToStoreList(foodId, storeId) {
    // Find or create a list for that store
    const lists = NW.getShoppingLists();
    const store = NW.getStoreById(storeId);
    let target  = lists.find(l => l.storeId === storeId);
    if (!target) {
      target = {
        id: NW.genId(),
        name: store?.name || 'New List',
        storeId,
        createdAt: Date.now(),
        items: [],
      };
      NW.saveShoppingList(target);
    }
    target.items.push({ id: NW.genId(), foodId, quantity: 1, checked: false, note: 'Best price here' });
    NW.saveShoppingList(target);
    NW.showToast(`Added to ${target.name} ⭐`, 'success');
    activeListId = target.id;
    render();
  }

  /* ---------------------------------------------------------------- */
  window.ShoppingModule = { render };
})();
