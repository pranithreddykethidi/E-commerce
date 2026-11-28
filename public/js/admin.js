// ========================================================
// ShopSphere Admin Management Portal Logic
// ========================================================

let adminData = {
  stats: null,
  orders: [],
  products: [],
  activeTab: 'orders'
};

async function initAdminPortal() {
  await loadAdminAnalytics();
  await loadAdminOrders();
  await loadAdminProducts();
}

async function loadAdminAnalytics() {
  try {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    if (data.success) {
      adminData.stats = data.stats;
      renderAdminKPIs(data.stats);
    }
  } catch (err) {
    console.error('Failed to load admin analytics:', err);
  }
}

function renderAdminKPIs(stats) {
  if (!stats) return;

  const revEl = document.getElementById('kpi-revenue');
  const ordEl = document.getElementById('kpi-orders');
  const prodEl = document.getElementById('kpi-products');
  const aovEl = document.getElementById('kpi-aov');
  const lowStockSub = document.getElementById('kpi-lowstock-sub');

  if (revEl) revEl.textContent = `$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (ordEl) ordEl.textContent = stats.totalOrders;
  if (prodEl) prodEl.textContent = stats.totalProducts;
  if (aovEl) aovEl.textContent = `$${stats.averageOrderValue.toFixed(2)}`;
  if (lowStockSub) lowStockSub.textContent = `${stats.lowStockCount} low stock, ${stats.outOfStockCount} out`;
}

// ================= ADMIN ORDERS =================
async function loadAdminOrders() {
  try {
    const res = await fetch('/api/orders');
    const data = await res.json();
    if (data.success) {
      adminData.orders = data.orders;
      const countEl = document.getElementById('admin-orders-count');
      if (countEl) countEl.textContent = data.orders.length;
      renderAdminOrdersTable(data.orders);
    }
  } catch (err) {
    console.error('Failed to load admin orders:', err);
  }
}

function renderAdminOrdersTable(orders) {
  const tbody = document.getElementById('admin-orders-table-body');
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 24px;" class="text-muted">No orders found in database</td></tr>`;
    return;
  }

  tbody.innerHTML = orders.map(o => {
    const dateStr = new Date(o.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    const itemsPreview = o.items.map(i => `${escapeHtml(i.title)} (×${i.quantity})`).join(', ');

    return `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td class="text-muted" style="white-space:nowrap;">${dateStr}</td>
        <td>
          <div style="font-weight:700;">${escapeHtml(o.customer.fullName)}</div>
          <div class="text-muted" style="font-size:0.75rem;">${escapeHtml(o.customer.email)}</div>
        </td>
        <td style="max-width:280px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${itemsPreview}">
          ${itemsPreview}
        </td>
        <td><strong>$${o.total.toFixed(2)}</strong></td>
        <td>
          <span class="status-pill status-${o.status.toLowerCase()}">${o.status}</span>
        </td>
        <td>
          <select class="status-select" onchange="updateOrderStatus('${o.id}', this.value)">
            <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Processing" ${o.status === 'Processing' ? 'selected' : ''}>Processing</option>
            <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
            <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
            <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');
}

async function updateOrderStatus(orderId, newStatus) {
  try {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Order ${orderId} updated to ${newStatus}`, 'success');
      loadAdminOrders();
      loadAdminAnalytics();
    } else {
      showToast(data.error || 'Failed to update order status', 'warning');
    }
  } catch (err) {
    showToast('Failed to update order status', 'warning');
  }
}

// ================= ADMIN PRODUCTS =================
async function loadAdminProducts() {
  try {
    const res = await fetch('/api/products');
    const data = await res.json();
    if (data.success) {
      adminData.products = data.products;
      const countEl = document.getElementById('admin-products-count');
      if (countEl) countEl.textContent = data.products.length;
      renderAdminProductsTable(data.products);
    }
  } catch (err) {
    console.error('Failed to load admin products:', err);
  }
}

function renderAdminProductsTable(products) {
  const tbody = document.getElementById('admin-products-table-body');
  if (!tbody) return;

  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 24px;" class="text-muted">No products in catalog</td></tr>`;
    return;
  }

  tbody.innerHTML = products.map(p => {
    const isOut = p.stock <= 0;
    const isLow = p.stock > 0 && p.stock <= 10;
    const stockStatusClass = isOut ? 'stock-out' : isLow ? 'stock-low' : 'stock-in';
    const stockStatusText = isOut ? 'Out of Stock' : isLow ? `Low (${p.stock})` : `In Stock (${p.stock})`;

    return `
      <tr>
        <td>
          <div class="admin-prod-cell">
            <img src="${p.image}" alt="${escapeHtml(p.title)}" class="admin-prod-thumb">
            <div>
              <div style="font-weight:700;">${escapeHtml(p.title)}</div>
              <div class="text-muted" style="font-size:0.75rem;">ID: ${p.id}</div>
            </div>
          </div>
        </td>
        <td><span style="text-transform:capitalize;">${escapeHtml(p.categoryName || p.category)}</span></td>
        <td><strong>$${p.price.toFixed(2)}</strong></td>
        <td>${p.stock} units</td>
        <td>
          <span style="color:#f59e0b; font-weight:700;">★ ${p.rating || 5.0}</span>
          <span class="text-muted" style="font-size:0.75rem;">(${p.reviewsCount || 0})</span>
        </td>
        <td>
          <span class="modal-stock-badge ${stockStatusClass}">${stockStatusText}</span>
        </td>
        <td>
          <div style="display:flex; gap: 8px;">
            <button class="btn btn-sm btn-outline" onclick="editProduct('${p.id}')">Edit</button>
            <button class="btn btn-sm" style="color:var(--danger); border:1px solid #fee2e2; background:#fef2f2;" onclick="deleteProduct('${p.id}', '${escapeHtml(p.title)}')">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Add / Edit Product Modals
function openAddProductModal() {
  document.getElementById('edit-prod-id').value = '';
  document.getElementById('product-form-modal-title').textContent = 'Add New Product';
  document.getElementById('save-product-submit-btn').textContent = 'Create Product';
  document.getElementById('add-product-form').reset();
  document.getElementById('new-prod-image').value = 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80';
  document.getElementById('add-product-modal').classList.remove('hidden');
}

function closeAddProductModal() {
  document.getElementById('add-product-modal').classList.add('hidden');
}

function editProduct(prodId) {
  const p = adminData.products.find(item => item.id === prodId);
  if (!p) return;

  document.getElementById('edit-prod-id').value = p.id;
  document.getElementById('product-form-modal-title').textContent = 'Edit Product';
  document.getElementById('save-product-submit-btn').textContent = 'Update Product';

  document.getElementById('new-prod-title').value = p.title;
  document.getElementById('new-prod-category').value = p.category;
  document.getElementById('new-prod-price').value = p.price;
  document.getElementById('new-prod-original-price').value = p.originalPrice || '';
  document.getElementById('new-prod-stock').value = p.stock;
  document.getElementById('new-prod-image').value = p.image;
  document.getElementById('new-prod-desc').value = p.description || '';
  document.getElementById('new-prod-bestseller').checked = Boolean(p.isBestSeller);
  document.getElementById('new-prod-featured').checked = Boolean(p.isFeatured);

  document.getElementById('add-product-modal').classList.remove('hidden');
}

async function handleProductFormSubmit(e) {
  e.preventDefault();
  const prodId = document.getElementById('edit-prod-id').value;
  const isEditing = Boolean(prodId);

  const payload = {
    title: document.getElementById('new-prod-title').value.trim(),
    category: document.getElementById('new-prod-category').value,
    price: parseFloat(document.getElementById('new-prod-price').value),
    originalPrice: parseFloat(document.getElementById('new-prod-original-price').value) || null,
    stock: parseInt(document.getElementById('new-prod-stock').value, 10),
    image: document.getElementById('new-prod-image').value.trim(),
    description: document.getElementById('new-prod-desc').value.trim(),
    isBestSeller: document.getElementById('new-prod-bestseller').checked,
    isFeatured: document.getElementById('new-prod-featured').checked
  };

  try {
    const url = isEditing ? `/api/products/${prodId}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      showToast(isEditing ? 'Product updated successfully' : 'Product created successfully', 'success');
      closeAddProductModal();
      loadAdminProducts();
      loadAdminAnalytics();
    } else {
      showToast(data.error || 'Failed to save product', 'warning');
    }
  } catch (err) {
    showToast('Failed to save product to server', 'warning');
  }
}

async function deleteProduct(prodId, title) {
  if (!confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
    return;
  }

  try {
    const res = await fetch(`/api/products/${prodId}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Product "${title}" deleted`, 'info');
      loadAdminProducts();
      loadAdminAnalytics();
    } else {
      showToast(data.error || 'Failed to delete product', 'warning');
    }
  } catch (err) {
    showToast('Failed to delete product', 'warning');
  }
}

// Admin Tab switcher
function switchAdminTab(tab) {
  adminData.activeTab = tab;
  const ordersTabBtn = document.getElementById('admin-tab-orders');
  const prodsTabBtn = document.getElementById('admin-tab-products');
  const ordersPanel = document.getElementById('admin-orders-panel');
  const prodsPanel = document.getElementById('admin-products-panel');

  if (tab === 'orders') {
    ordersTabBtn.classList.add('active');
    prodsTabBtn.classList.remove('active');
    ordersPanel.classList.add('active');
    prodsPanel.classList.remove('active');
    loadAdminOrders();
  } else {
    prodsTabBtn.classList.add('active');
    ordersTabBtn.classList.remove('active');
    prodsPanel.classList.add('active');
    ordersPanel.classList.remove('active');
    loadAdminProducts();
  }
}

// Reset Database to Seed
async function resetDatabase() {
  if (!confirm('Are you sure you want to reset the database to demo defaults? All custom edits and new orders will be restored to initial sample data.')) {
    return;
  }

  try {
    const res = await fetch('/api/reset', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast('Database successfully reset to demo data!', 'success');
      initAdminPortal();
    } else {
      showToast('Failed to reset database', 'warning');
    }
  } catch (err) {
    showToast('Failed to reset database', 'warning');
  }
}
