// ========================================================
// ShopSphere Core Application Logic & State Store
// ========================================================

const state = {
  products: [],
  categories: [],
  cart: JSON.parse(localStorage.getItem('shopsphere_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]'),
  appliedCoupon: null,
  currentProduct: null,
  selectedColor: null,
  selectedQuantity: 1,
  checkoutStep: 1,
  shippingSpeed: 'Standard Shipping',
  filters: {
    category: 'all',
    search: '',
    maxPrice: 1500,
    rating: '',
    inStock: false,
    sort: 'featured'
  }
};

let searchDebounceTimeout = null;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

async function initApp() {
  await fetchCategories();
  await fetchProducts();
  updateCartBadge();
  updateWishlistBadge();
}

// ================= API CALLS =================
async function fetchCategories() {
  try {
    const res = await fetch('/api/categories');
    const data = await res.json();
    if (data.success) {
      state.categories = data.categories;
      renderCategories();
    }
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
}

async function fetchProducts() {
  try {
    const params = new URLSearchParams();
    if (state.filters.category && state.filters.category !== 'all') params.append('category', state.filters.category);
    if (state.filters.search) params.append('search', state.filters.search);
    if (state.filters.maxPrice < 1500) params.append('maxPrice', state.filters.maxPrice);
    if (state.filters.rating) params.append('rating', state.filters.rating);
    if (state.filters.inStock) params.append('inStock', 'true');
    if (state.filters.sort) params.append('sort', state.filters.sort);

    const res = await fetch(`/api/products?${params.toString()}`);
    const data = await res.json();
    if (data.success) {
      state.products = data.products;
      renderProducts();
    }
  } catch (err) {
    console.error('Failed to load products:', err);
    showToast('Failed to load products from server', 'warning');
  }
}

async function fetchProductDetails(id) {
  try {
    const res = await fetch(`/api/products/${id}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('Error fetching product details:', err);
    return null;
  }
}

// ================= RENDERERS =================
function renderCategories() {
  const container = document.getElementById('category-pills');
  if (!container) return;

  container.innerHTML = state.categories.map(cat => {
    const isActive = state.filters.category === cat.id;
    return `
      <button class="cat-pill ${isActive ? 'active' : ''}" onclick="selectCategory('${cat.id}')">
        <span>${cat.name}</span>
        <span class="count">${cat.count !== undefined ? cat.count : 0}</span>
      </button>
    `;
  }).join('');
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  const empty = document.getElementById('empty-state');
  const countLabel = document.getElementById('product-count-label');
  const activeCatLabel = document.getElementById('active-category-label');

  if (countLabel) countLabel.textContent = state.products.length;
  if (activeCatLabel) {
    const currentCat = state.categories.find(c => c.id === state.filters.category);
    activeCatLabel.textContent = currentCat && currentCat.id !== 'all' ? `in ${currentCat.name}` : '';
  }

  if (!state.products || state.products.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = state.products.map(prod => {
    const isWishlisted = state.wishlist.includes(prod.id);
    const hasDiscount = prod.originalPrice && prod.originalPrice > prod.price;
    const discountPct = hasDiscount ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100) : 0;
    const isOutOfStock = prod.stock <= 0;

    return `
      <div class="product-card" data-id="${prod.id}">
        <div class="card-img-wrapper" onclick="openProductModal('${prod.id}')">
          <img src="${prod.image}" alt="${escapeHtml(prod.title)}" loading="lazy">
          <div class="card-badges">
            ${prod.isBestSeller ? '<span class="badge-tag badge-bestseller">Best Seller</span>' : ''}
            ${hasDiscount ? `<span class="badge-tag badge-discount">-${discountPct}%</span>` : ''}
            ${prod.stock > 0 && prod.stock <= 10 ? '<span class="badge-tag badge-lowstock">Low Stock</span>' : ''}
          </div>
          <button class="wishlist-heart-btn ${isWishlisted ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist('${prod.id}')" title="Save to wishlist">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>

        <div class="card-body">
          <span class="card-category">${escapeHtml(prod.categoryName || prod.category)}</span>
          <h4 class="card-title" onclick="openProductModal('${prod.id}')">${escapeHtml(prod.title)}</h4>
          
          <div class="card-rating">
            <div class="stars">${renderStars(prod.rating)}</div>
            <span class="rating-num">${prod.rating || 5.0}</span>
            <span class="rating-count">(${prod.reviewsCount || 0})</span>
          </div>

          <div class="card-footer">
            <div class="card-price-group">
              <span class="card-price">$${prod.price.toFixed(2)}</span>
              ${hasDiscount ? `<span class="card-original-price">$${prod.originalPrice.toFixed(2)}</span>` : ''}
            </div>

            ${isOutOfStock ? `
              <button class="add-cart-btn out-stock" disabled>Out of Stock</button>
            ` : `
              <button class="add-cart-btn" onclick="addToCart('${prod.id}', 1)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                </svg>
                <span>Add</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderStars(rating = 5) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.4;
  let s = '';
  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      s += '★';
    } else if (i === fullStars && hasHalf) {
      s += '★';
    } else {
      s += '☆';
    }
  }
  return s;
}

// ================= FILTER & SEARCH HANDLERS =================
function selectCategory(catId) {
  state.filters.category = catId;
  renderCategories();
  fetchProducts();
  scrollToProducts();
}

function handleSearch(val) {
  const clearBtn = document.getElementById('clear-search-btn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !val);

  clearTimeout(searchDebounceTimeout);
  searchDebounceTimeout = setTimeout(() => {
    state.filters.search = val.trim();
    fetchProducts();
  }, 250);
}

function clearSearch() {
  const input = document.getElementById('nav-search-input');
  if (input) input.value = '';
  const clearBtn = document.getElementById('clear-search-btn');
  if (clearBtn) clearBtn.classList.add('hidden');
  state.filters.search = '';
  fetchProducts();
}

function handlePriceRangeChange(val) {
  const label = document.getElementById('price-range-label');
  if (label) label.textContent = `Up to $${val}`;
  state.filters.maxPrice = parseFloat(val);
  fetchProducts();
}

function handleRatingFilter(val) {
  state.filters.rating = val;
  fetchProducts();
}

function handleInStockFilter(checked) {
  state.filters.inStock = checked;
  fetchProducts();
}

function handleSortChange(sortVal) {
  state.filters.sort = sortVal;
  fetchProducts();
}

function filterByFeatured() {
  state.filters.sort = 'featured';
  document.getElementById('sort-select').value = 'featured';
  fetchProducts();
  scrollToProducts();
}

function resetAllFilters() {
  state.filters = {
    category: 'all',
    search: '',
    maxPrice: 1500,
    rating: '',
    inStock: false,
    sort: 'featured'
  };

  const searchInput = document.getElementById('nav-search-input');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('clear-search-btn');
  if (clearBtn) clearBtn.classList.add('hidden');

  const priceSlider = document.getElementById('price-range');
  if (priceSlider) priceSlider.value = 1500;
  const priceLabel = document.getElementById('price-range-label');
  if (priceLabel) priceLabel.textContent = 'Up to $1500';

  const stockBox = document.getElementById('instock-checkbox');
  if (stockBox) stockBox.checked = false;

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) sortSelect.value = 'featured';

  const allRadio = document.querySelector('input[name="rating-filter"][value=""]');
  if (allRadio) allRadio.checked = true;

  renderCategories();
  fetchProducts();
}

function scrollToProducts() {
  const section = document.getElementById('catalog-section');
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

// ================= PRODUCT DETAILS MODAL =================
async function openProductModal(prodId) {
  const details = await fetchProductDetails(prodId);
  if (!details || !details.product) {
    showToast('Failed to load product details', 'warning');
    return;
  }

  const p = details.product;
  const reviews = details.reviews || [];
  state.currentProduct = p;
  state.selectedColor = (p.colors && p.colors[0]) || 'Standard';
  state.selectedQuantity = 1;

  const modal = document.getElementById('product-modal');
  const body = document.getElementById('product-modal-content');

  const galleryImages = p.images && p.images.length ? p.images : [p.image];
  const isOutOfStock = p.stock <= 0;
  const hasDiscount = p.originalPrice && p.originalPrice > p.price;

  body.innerHTML = `
    <div class="modal-gallery">
      <div class="modal-gallery-main">
        <img id="modal-main-img" src="${galleryImages[0]}" alt="${escapeHtml(p.title)}">
      </div>
      <div class="modal-thumbs-row">
        ${galleryImages.map((img, idx) => `
          <div class="thumb-item ${idx === 0 ? 'active' : ''}" onclick="setModalMainImg('${img}', this)">
            <img src="${img}" alt="Thumbnail ${idx + 1}">
          </div>
        `).join('')}
      </div>
    </div>

    <div class="modal-details">
      <span class="modal-cat-tag">${escapeHtml(p.categoryName || p.category)}</span>
      <h2 class="modal-prod-title">${escapeHtml(p.title)}</h2>

      <div class="card-rating">
        <div class="stars">${renderStars(p.rating)}</div>
        <span class="rating-num">${p.rating}</span>
        <span class="rating-count">(${p.reviewsCount} customer reviews)</span>
      </div>

      <div class="modal-price-row">
        <span class="modal-price">$${p.price.toFixed(2)}</span>
        ${hasDiscount ? `<span class="modal-original-price">$${p.originalPrice.toFixed(2)}</span>` : ''}
        <span class="modal-stock-badge ${isOutOfStock ? 'stock-out' : p.stock <= 10 ? 'stock-low' : 'stock-in'}">
          ${isOutOfStock ? 'Out of Stock' : p.stock <= 10 ? `Low Stock: Only ${p.stock} left!` : 'In Stock &amp; Ready to Ship'}
        </span>
      </div>

      <p class="modal-desc">${escapeHtml(p.description)}</p>

      ${p.features && p.features.length ? `
        <div class="variant-picker-section">
          <div class="variant-title">Key Highlights</div>
          <ul style="padding-left: 20px; font-size: 0.88rem; color: var(--text-muted); line-height: 1.7;">
            ${p.features.map(f => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${p.colors && p.colors.length ? `
        <div class="variant-picker-section">
          <div class="variant-title">Select Color: <strong id="selected-color-label">${escapeHtml(state.selectedColor)}</strong></div>
          <div class="color-options-row">
            ${p.colors.map(col => `
              <button class="color-pill ${col === state.selectedColor ? 'active' : ''}" onclick="selectModalColor('${escapeHtml(col)}', this)">
                ${escapeHtml(col)}
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="modal-action-row">
        <div class="qty-stepper">
          <button type="button" onclick="adjustModalQty(-1)">-</button>
          <span id="modal-qty-val">${state.selectedQuantity}</span>
          <button type="button" onclick="adjustModalQty(1)">+</button>
        </div>

        <button class="btn btn-primary btn-block" ${isOutOfStock ? 'disabled style="opacity:0.5"' : ''} onclick="addCurrentModalToCart()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>
          <span>${isOutOfStock ? 'Out of Stock' : 'Add to Shopping Cart'}</span>
        </button>
      </div>
    </div>

    <!-- Customer Reviews Section -->
    <div class="modal-reviews-section">
      <div class="reviews-header">
        <h3>Customer Reviews (${reviews.length})</h3>
        <button class="btn btn-sm btn-outline" onclick="toggleReviewForm()">Write a Review</button>
      </div>

      <!-- Add Review Form (Hidden by default) -->
      <form id="new-review-form" class="hidden mb-4 p-4 border rounded" style="background:#f8fafc; border: 1px solid var(--border-color); padding: 16px; border-radius: var(--radius-md); margin-bottom: 20px;" onsubmit="submitReview(event, '${p.id}')">
        <h4 style="margin-bottom: 12px;">Share your experience with ${escapeHtml(p.title)}</h4>
        <div class="form-row">
          <div class="form-group">
            <label>Your Name *</label>
            <input type="text" id="rev-name" required placeholder="e.g. Alex Hunter">
          </div>
          <div class="form-group">
            <label>Rating *</label>
            <select id="rev-rating" required>
              <option value="5">★★★★★ (5 - Excellent)</option>
              <option value="4">★★★★☆ (4 - Very Good)</option>
              <option value="3">★★★☆☆ (3 - Average)</option>
              <option value="2">★★☆☆☆ (2 - Fair)</option>
              <option value="1">★☆☆☆☆ (1 - Poor)</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Review Headline *</label>
          <input type="text" id="rev-title" required placeholder="e.g. Exceptional sound and battery life">
        </div>
        <div class="form-group">
          <label>Review Details *</label>
          <textarea id="rev-comment" required rows="3" placeholder="Tell other customers about performance, build quality, comfort..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-sm">Submit Customer Review</button>
      </form>

      <div class="reviews-list">
        ${reviews.length === 0 ? `
          <p class="text-muted" style="padding: 12px 0;">No reviews yet. Be the first to share your feedback!</p>
        ` : reviews.map(r => `
          <div class="review-item">
            <div class="review-meta">
              <div>
                <span class="reviewer-name">${escapeHtml(r.name)}</span>
                ${r.verified ? '<span style="font-size:0.75rem; color:#10b981; font-weight:700; margin-left:6px;">✓ Verified Purchase</span>' : ''}
              </div>
              <div class="stars">${renderStars(r.rating)}</div>
            </div>
            <strong style="display:block; font-size: 0.9rem; margin-bottom: 4px;">${escapeHtml(r.title || '')}</strong>
            <p class="review-comment">${escapeHtml(r.comment)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function setModalMainImg(src, thumbEl) {
  const mainImg = document.getElementById('modal-main-img');
  if (mainImg) mainImg.src = src;

  document.querySelectorAll('.thumb-item').forEach(el => el.classList.remove('active'));
  if (thumbEl) thumbEl.classList.add('active');
}

function selectModalColor(color, pillEl) {
  state.selectedColor = color;
  const label = document.getElementById('selected-color-label');
  if (label) label.textContent = color;

  document.querySelectorAll('.color-pill').forEach(el => el.classList.remove('active'));
  if (pillEl) pillEl.classList.add('active');
}

function adjustModalQty(delta) {
  if (!state.currentProduct) return;
  const maxStock = state.currentProduct.stock || 1;
  const next = state.selectedQuantity + delta;
  if (next >= 1 && next <= maxStock) {
    state.selectedQuantity = next;
    const valEl = document.getElementById('modal-qty-val');
    if (valEl) valEl.textContent = next;
  }
}

function addCurrentModalToCart() {
  if (!state.currentProduct) return;
  addToCart(state.currentProduct.id, state.selectedQuantity, state.selectedColor);
  closeProductModal();
  toggleCartDrawer(true);
}

function toggleReviewForm() {
  const form = document.getElementById('new-review-form');
  if (form) form.classList.toggle('hidden');
}

async function submitReview(e, prodId) {
  e.preventDefault();
  const name = document.getElementById('rev-name').value;
  const rating = document.getElementById('rev-rating').value;
  const title = document.getElementById('rev-title').value;
  const comment = document.getElementById('rev-comment').value;

  try {
    const res = await fetch(`/api/products/${prodId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, rating, title, comment })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Thank you! Review posted successfully.', 'success');
      // Refresh modal
      openProductModal(prodId);
      // Refresh main products to update rating
      fetchProducts();
    } else {
      showToast(data.error || 'Failed to submit review', 'warning');
    }
  } catch (err) {
    showToast('Failed to submit review', 'warning');
  }
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  if (modal) modal.classList.add('hidden');
}

// ================= SHOPPING CART & DRAWER =================
function addToCart(prodId, quantity = 1, selectedColor = null) {
  const prod = state.products.find(p => p.id === prodId) || state.currentProduct;
  if (!prod) return;

  const color = selectedColor || (prod.colors && prod.colors[0]) || 'Standard';
  const existingIndex = state.cart.findIndex(i => i.id === prod.id && i.selectedColor === color);

  if (existingIndex > -1) {
    const newQty = state.cart[existingIndex].quantity + quantity;
    if (newQty > prod.stock) {
      showToast(`Only ${prod.stock} available in stock`, 'warning');
      return;
    }
    state.cart[existingIndex].quantity = newQty;
  } else {
    state.cart.push({
      id: prod.id,
      title: prod.title,
      price: prod.price,
      quantity,
      selectedColor: color,
      image: prod.image,
      stock: prod.stock
    });
  }

  saveCart();
  updateCartBadge();
  renderCartDrawer();
  showToast(`Added "${prod.title}" to cart`, 'success');
}

function updateCartItemQty(index, delta) {
  if (!state.cart[index]) return;
  const item = state.cart[index];
  const nextQty = item.quantity + delta;

  if (nextQty <= 0) {
    removeFromCart(index);
    return;
  }

  if (nextQty > item.stock) {
    showToast(`Only ${item.stock} in stock`, 'warning');
    return;
  }

  item.quantity = nextQty;
  saveCart();
  renderCartDrawer();
  updateCartBadge();
}

function removeFromCart(index) {
  state.cart.splice(index, 1);
  saveCart();
  renderCartDrawer();
  updateCartBadge();
  showToast('Item removed from cart', 'info');
}

function saveCart() {
  localStorage.setItem('shopsphere_cart', JSON.stringify(state.cart));
}

function toggleCartDrawer(open) {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-drawer-overlay');
  if (open) {
    renderCartDrawer();
    drawer.classList.add('open');
    overlay.classList.add('active');
  } else {
    drawer.classList.remove('open');
    overlay.classList.remove('active');
  }
}

function updateCartBadge() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-badge');
  const navTotal = document.getElementById('cart-nav-total');
  
  if (badge) badge.textContent = totalCount;
  
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (navTotal) navTotal.textContent = `$${subtotal.toFixed(2)}`;
}

function renderCartDrawer() {
  const itemsContainer = document.getElementById('cart-items-container');
  const emptyView = document.getElementById('cart-empty-view');
  const footer = document.getElementById('cart-footer');
  const countLabel = document.getElementById('drawer-item-count');
  const shippingText = document.getElementById('shipping-progress-text');
  const shippingBar = document.getElementById('shipping-progress-bar');

  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  if (countLabel) countLabel.textContent = `${totalCount} item${totalCount === 1 ? '' : 's'}`;

  if (state.cart.length === 0) {
    itemsContainer.innerHTML = '';
    emptyView.classList.remove('hidden');
    footer.classList.add('hidden');
    if (shippingBar) shippingBar.style.width = '0%';
    if (shippingText) shippingText.textContent = 'Add $50.00 more to get FREE shipping!';
    return;
  }

  emptyView.classList.add('hidden');
  footer.classList.remove('hidden');

  itemsContainer.innerHTML = state.cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHtml(item.title)}" class="cart-item-img">
      <div class="cart-item-info">
        <h5 class="cart-item-title">${escapeHtml(item.title)}</h5>
        <span class="cart-item-meta">Color: ${escapeHtml(item.selectedColor)}</span>
        <span class="cart-item-price">$${item.price.toFixed(2)}</span>
        <div class="cart-qty-controls">
          <button class="qty-btn" onclick="updateCartItemQty(${index}, -1)">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn" onclick="updateCartItemQty(${index}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${index})" title="Remove item">&times;</button>
    </div>
  `).join('');

  // Calculations
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Shipping progress ($50 free threshold)
  const freeThreshold = 50.00;
  const pct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
  if (shippingBar) shippingBar.style.width = `${pct}%`;
  if (shippingText) {
    if (subtotal >= freeThreshold) {
      shippingText.innerHTML = '🎉 You qualify for <strong>FREE Standard Shipping</strong>!';
    } else {
      const needed = (freeThreshold - subtotal).toFixed(2);
      shippingText.innerHTML = `Add <strong>$${needed}</strong> more to get FREE shipping!`;
    }
  }

  // Coupon discount
  let discount = 0;
  if (state.appliedCoupon) {
    discount = state.appliedCoupon.discount || 0;
  }

  let shippingCost = (subtotal >= freeThreshold || (state.appliedCoupon && state.appliedCoupon.freeShipping)) ? 0 : 9.99;
  const tax = parseFloat(((subtotal - discount) * 0.08).toFixed(2));
  const total = Math.max(0, subtotal - discount + shippingCost + tax);

  document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  
  const discountRow = document.getElementById('discount-breakdown-row');
  if (discount > 0) {
    discountRow.classList.remove('hidden');
    document.getElementById('cart-discount').textContent = `-$${discount.toFixed(2)}`;
  } else {
    discountRow.classList.add('hidden');
  }

  document.getElementById('cart-shipping').textContent = shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`;
  document.getElementById('cart-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('cart-total').textContent = `$${total.toFixed(2)}`;
}

// Coupons
async function applyCouponFromCart() {
  const input = document.getElementById('coupon-code-input');
  const code = (input.value || '').trim();
  if (!code) return;

  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  try {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    const data = await res.json();
    if (data.success) {
      state.appliedCoupon = data;
      showToast(`Coupon "${data.code}" applied! ${data.description}`, 'success');
      
      const tag = document.getElementById('applied-coupon-tag');
      const label = document.getElementById('applied-coupon-label');
      label.textContent = `Promo: ${data.code} (${data.description})`;
      tag.classList.remove('hidden');
      input.value = '';
      renderCartDrawer();
    } else {
      showToast(data.error || 'Invalid coupon', 'warning');
    }
  } catch (err) {
    showToast('Failed to validate coupon', 'warning');
  }
}

function applyPromoShortcut(code) {
  const input = document.getElementById('coupon-code-input');
  if (input) input.value = code;
  toggleCartDrawer(true);
  applyCouponFromCart();
}

function removeCoupon() {
  state.appliedCoupon = null;
  const tag = document.getElementById('applied-coupon-tag');
  if (tag) tag.classList.add('hidden');
  renderCartDrawer();
  showToast('Coupon removed', 'info');
}

// ================= WISHLIST =================
function toggleWishlist(prodId) {
  const index = state.wishlist.indexOf(prodId);
  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    state.wishlist.push(prodId);
    showToast('Saved to wishlist', 'success');
  }
  localStorage.setItem('shopsphere_wishlist', JSON.stringify(state.wishlist));
  updateWishlistBadge();
  renderProducts();
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlist-badge');
  if (badge) badge.textContent = state.wishlist.length;
}

function openWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  const count = document.getElementById('wishlist-count');
  const container = document.getElementById('wishlist-items-container');

  if (count) count.textContent = state.wishlist.length;

  const items = state.products.filter(p => state.wishlist.includes(p.id));

  if (items.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 40px 0;">
        <p class="text-muted">Your wishlist is empty. Tap the heart on any product to save it here.</p>
      </div>
    `;
  } else {
    container.innerHTML = items.map(p => `
      <div class="wishlist-item-row">
        <img src="${p.image}" alt="${escapeHtml(p.title)}">
        <div class="wishlist-item-info">
          <strong>${escapeHtml(p.title)}</strong>
          <div style="font-size: 0.85rem; color: var(--text-muted);">$${p.price.toFixed(2)}</div>
        </div>
        <button class="btn btn-sm btn-primary" onclick="addToCart('${p.id}', 1); closeWishlistModal(); toggleCartDrawer(true);">Move to Cart</button>
        <button class="text-btn" style="color:var(--danger); margin-left: 8px;" onclick="toggleWishlist('${p.id}'); openWishlistModal();">&times;</button>
      </div>
    `).join('');
  }

  modal.classList.remove('hidden');
}

function closeWishlistModal() {
  document.getElementById('wishlist-modal').classList.add('hidden');
}

// ================= CHECKOUT FLOW =================
function openCheckoutModal() {
  if (state.cart.length === 0) {
    showToast('Your cart is empty', 'warning');
    return;
  }
  toggleCartDrawer(false);
  state.checkoutStep = 1;
  goToCheckoutStep(1);
  document.getElementById('checkout-modal').classList.remove('hidden');
}

function closeCheckoutModal() {
  document.getElementById('checkout-modal').classList.add('hidden');
}

function goToCheckoutStep(stepNum) {
  state.checkoutStep = stepNum;

  // Update pills
  for (let i = 1; i <= 3; i++) {
    const pill = document.getElementById(`step-pill-${i}`);
    const content = document.getElementById(`checkout-step-${i}`);
    if (pill) pill.classList.toggle('active', i === stepNum);
    if (content) content.classList.toggle('active', i === stepNum);
  }

  // Populate Review Step if step 3
  if (stepNum === 3) {
    populateReviewStep();
  }
}

function updateShippingMethod(val) {
  state.shippingSpeed = val;
}

function selectPaymentTab(tab) {
  const tabs = document.querySelectorAll('.payment-tab');
  tabs.forEach(t => t.classList.remove('active'));

  document.querySelectorAll('.payment-panel').forEach(p => p.classList.remove('active'));

  if (tab === 'card') {
    tabs[0].classList.add('active');
    document.getElementById('payment-card-panel').classList.add('active');
  } else if (tab === 'upi') {
    tabs[1].classList.add('active');
    document.getElementById('payment-upi-panel').classList.add('active');
  } else {
    tabs[2].classList.add('active');
    document.getElementById('payment-cod-panel').classList.add('active');
  }
}

function updateCardPreview() {
  const numInput = document.getElementById('pay-card-num').value || '•••• •••• •••• 4242';
  const expInput = document.getElementById('pay-card-exp').value || '12/28';
  const nameInput = document.getElementById('cust-name').value || 'SARAH JENKINS';

  document.getElementById('card-num-preview').textContent = numInput;
  document.getElementById('card-exp-preview').textContent = expInput;
  document.getElementById('card-holder-preview').textContent = nameInput.toUpperCase();
}

function populateReviewStep() {
  const name = document.getElementById('cust-name').value;
  const address = document.getElementById('cust-address').value;
  const city = document.getElementById('cust-city').value;
  const stateVal = document.getElementById('cust-state').value;
  const zip = document.getElementById('cust-zip').value;
  const email = document.getElementById('cust-email').value;

  document.getElementById('review-customer-name').textContent = name;
  document.getElementById('review-customer-address').textContent = `${address}, ${city}, ${stateVal} ${zip}`;
  document.getElementById('review-customer-email').textContent = email;
  document.getElementById('review-shipping-method').textContent = state.shippingSpeed;

  const itemsList = document.getElementById('review-items-list');
  itemsList.innerHTML = state.cart.map(item => `
    <div class="review-item-row">
      <span>${escapeHtml(item.title)} (${item.selectedColor}) &times; ${item.quantity}</span>
      <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
    </div>
  `).join('');

  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = state.appliedCoupon ? state.appliedCoupon.discount : 0;
  
  let shippingCost = 0;
  if (state.shippingSpeed.includes('Express')) shippingCost = 15.00;
  else if (state.shippingSpeed.includes('Overnight')) shippingCost = 25.00;
  else if (subtotal < 50 && (!state.appliedCoupon || !state.appliedCoupon.freeShipping)) shippingCost = 9.99;

  const tax = parseFloat(((subtotal - discount) * 0.08).toFixed(2));
  const total = Math.max(0, subtotal - discount + shippingCost + tax);

  document.getElementById('review-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  
  const discountRow = document.getElementById('review-discount-row');
  if (discount > 0) {
    discountRow.classList.remove('hidden');
    document.getElementById('review-discount').textContent = `-$${discount.toFixed(2)}`;
  } else {
    discountRow.classList.add('hidden');
  }

  document.getElementById('review-shipping').textContent = shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`;
  document.getElementById('review-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('review-total').textContent = `$${total.toFixed(2)}`;
  document.getElementById('place-order-total').textContent = total.toFixed(2);
}

async function executePlaceOrder() {
  const btn = document.getElementById('place-order-btn');
  btn.disabled = true;
  btn.innerHTML = '<span>Processing Order...</span>';

  const orderPayload = {
    customer: {
      fullName: document.getElementById('cust-name').value,
      email: document.getElementById('cust-email').value,
      phone: document.getElementById('cust-phone').value,
      address: document.getElementById('cust-address').value,
      city: document.getElementById('cust-city').value,
      state: document.getElementById('cust-state').value,
      zip: document.getElementById('cust-zip').value
    },
    items: state.cart.map(item => ({
      id: item.id,
      quantity: item.quantity,
      selectedColor: item.selectedColor
    })),
    shippingMethod: state.shippingSpeed,
    paymentMethod: document.querySelector('.payment-tab.active').textContent,
    couponCode: state.appliedCoupon ? state.appliedCoupon.code : null
  };

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    const data = await res.json();
    if (data.success) {
      // Clear cart
      state.cart = [];
      state.appliedCoupon = null;
      saveCart();
      updateCartBadge();

      // Close checkout, show success
      closeCheckoutModal();
      showOrderSuccess(data.order);
      // Refresh products to reflect decremented stock
      fetchProducts();
    } else {
      showToast(data.error || 'Failed to place order', 'warning');
      btn.disabled = false;
      btn.innerHTML = '<span>Confirm &amp; Place Order</span>';
    }
  } catch (err) {
    showToast('Server connection failed while placing order', 'warning');
    btn.disabled = false;
    btn.innerHTML = '<span>Confirm &amp; Place Order</span>';
  }
}

function showOrderSuccess(order) {
  document.getElementById('success-order-id').textContent = order.id;
  document.getElementById('success-order-status').textContent = order.status;
  
  const timeline = document.getElementById('success-timeline');
  timeline.innerHTML = (order.timeline || []).map(step => `
    <div class="timeline-step ${step.completed ? 'completed' : ''}">
      <div class="timeline-dot">${step.completed ? '✓' : '•'}</div>
      <span class="timeline-label">${escapeHtml(step.status)}</span>
    </div>
  `).join('');

  document.getElementById('order-success-modal').classList.remove('hidden');
}

function closeOrderSuccessModal() {
  document.getElementById('order-success-modal').classList.add('hidden');
}

function printReceipt() {
  window.print();
}

// ================= ORDER TRACKER =================
function openOrderTrackerModal() {
  document.getElementById('track-order-modal').classList.remove('hidden');
}

function closeOrderTrackerModal() {
  document.getElementById('track-order-modal').classList.add('hidden');
}

async function trackOrderSubmit() {
  const input = document.getElementById('track-order-id-input');
  const orderId = (input.value || '').trim();
  if (!orderId) return;

  const resultContainer = document.getElementById('track-result-container');
  resultContainer.innerHTML = '<p class="text-muted">Locating package in fulfillment network...</p>';
  resultContainer.classList.remove('hidden');

  try {
    const res = await fetch(`/api/orders/${orderId}`);
    const data = await res.json();

    if (data.success && data.order) {
      const o = data.order;
      resultContainer.innerHTML = `
        <div class="order-status-card mt-3">
          <div class="status-badge-wrap">
            <span class="status-pill status-${o.status.toLowerCase()}">${o.status}</span>
            <span>Placed: <strong>${new Date(o.createdAt).toLocaleDateString()}</strong></span>
          </div>

          <div class="timeline-stepper">
            ${(o.timeline || []).map(step => `
              <div class="timeline-step ${step.completed ? 'completed' : ''}">
                <div class="timeline-dot">${step.completed ? '✓' : '•'}</div>
                <span class="timeline-label">${escapeHtml(step.status)}</span>
              </div>
            `).join('')}
          </div>

          <div style="margin-top: 20px; font-size: 0.85rem; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <p><strong>Deliver to:</strong> ${escapeHtml(o.customer.fullName)} - ${escapeHtml(o.customer.address)}, ${escapeHtml(o.customer.city)}</p>
            <p><strong>Package contents:</strong> ${o.items.map(i => `${escapeHtml(i.title)} (×${i.quantity})`).join(', ')}</p>
            <p><strong>Total Paid:</strong> $${o.total.toFixed(2)} via ${escapeHtml(o.paymentMethod)}</p>
          </div>
        </div>
      `;
    } else {
      resultContainer.innerHTML = `
        <div class="alert alert-warning mt-3" style="color:var(--danger); padding:12px; background:var(--danger-light); border-radius:var(--radius-sm);">
          Order "${escapeHtml(orderId)}" not found. Please double-check your order ID.
        </div>
      `;
    }
  } catch (err) {
    resultContainer.innerHTML = '<p class="text-danger mt-3">Failed to connect to tracking API.</p>';
  }
}

// ================= VIEW TOGGLE (STORE vs ADMIN) =================
function switchView(viewName) {
  const storeView = document.getElementById('storefront-view');
  const adminView = document.getElementById('admin-view');
  const storeBtn = document.getElementById('view-store-btn');
  const adminBtn = document.getElementById('view-admin-btn');

  if (viewName === 'admin') {
    storeView.classList.remove('active');
    adminView.classList.add('active');
    storeBtn.classList.remove('active');
    adminBtn.classList.add('active');
    window.location.hash = 'admin';
    initAdminPortal();
  } else {
    adminView.classList.remove('active');
    storeView.classList.add('active');
    adminBtn.classList.remove('active');
    storeBtn.classList.add('active');
    window.location.hash = '';
    fetchProducts();
  }
}

// ================= UTILITIES =================
function handleModalOverlayClick(e, modalId) {
  if (e.target.id === modalId) {
    document.getElementById(modalId).classList.add('hidden');
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
