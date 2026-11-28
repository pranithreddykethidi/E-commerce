/**
 * ====================================================================
 * ShopSphere - Main JavaScript File
 * Technologies Used: HTML5, CSS3, Vanilla JavaScript (ES6+), REST API
 * 
 * Key Concepts Demonstrated:
 * 1. REST API Calls using fetch() with async/await
 * 2. DOM Selection & Dynamic Rendering (innerHTML, template strings)
 * 3. Event Listeners & User Input Handling (click, input, submit)
 * 4. State Management & Browser LocalStorage persistence
 * 5. JavaScript Array Methods: map(), filter(), reduce(), find(), sort()
 * ====================================================================
 */

// ==========================================
// 1. GLOBAL STATE (Data Store)
// ==========================================
let allProducts = [];       // Holds all products fetched from the REST API
let filteredProducts = [];  // Holds currently filtered products to display
let categories = [];        // Unique product categories from REST API
let cart = JSON.parse(localStorage.getItem('shopsphere_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('shopsphere_wishlist')) || [];
let appliedCoupon = null;   // Active discount coupon
let searchTimer = null;     // Timer for debounced search

// Available Coupon Codes
const COUPONS = {
  'SAVE10': { type: 'percent', value: 10, desc: '10% discount on any order' },
  'SUPER20': { type: 'percent', value: 20, minSpend: 100, desc: '20% discount on orders over $100' },
  'FREESHIP': { type: 'shipping', value: 0, desc: '100% Free Shipping' }
};

// REST API Configuration
// We use the popular public DummyJSON REST API, with fallback to local mock data
const API_URL = 'https://dummyjson.com/products?limit=24';

// ==========================================
// 2. INITIALIZATION ON PAGE LOAD
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('[ShopSphere] Initializing application...');
  setupEventListeners();
  loadProductsFromAPI();
  updateCartBadge();
  updateWishlistBadge();
});

// ==========================================
// 3. REST API: FETCHING PRODUCTS (GET)
// ==========================================
/**
 * Fetches products from REST API using asynchronous fetch()
 * Explaining in an interview:
 * "We use fetch() which returns a Promise. With async/await, we pause execution
 * until the response arrives, convert it to JSON via response.json(), and handle errors with try/catch."
 */
async function loadProductsFromAPI() {
  showLoading(true);

  try {
    const response = await fetch(API_URL);
    
    // Check if HTTP status code is OK (200-299)
    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status}`);
    }

    const data = await response.json();
    console.log('[REST API] Successfully received data:', data);

    // Normalize API products to standard format
    allProducts = data.products.map(item => ({
      id: item.id,
      title: item.title,
      category: item.category,
      price: item.price,
      originalPrice: (item.price * (1 + (item.discountPercentage || 15) / 100)).toFixed(2),
      discountPercentage: Math.round(item.discountPercentage || 15),
      rating: item.rating,
      stock: item.stock,
      description: item.description,
      image: item.thumbnail,
      brand: item.brand || 'Premium'
    }));

  } catch (error) {
    console.warn('[REST API] Public API failed or offline. Using built-in resilient fallback data.', error);
    // Built-in fallback so the store ALWAYS renders even without internet
    allProducts = getFallbackProducts();
  } finally {
    showLoading(false);
    filteredProducts = [...allProducts];
    extractCategories();
    renderCategories();
    renderProducts(filteredProducts);
  }
}

// ==========================================
// 4. RENDERING FUNCTIONS (DOM MANIPULATION)
// ==========================================
/**
 * Renders the product cards into #products-grid
 */
function renderProducts(productsToDisplay) {
  const grid = document.getElementById('products-grid');
  const emptyView = document.getElementById('no-products');
  const countLabel = document.getElementById('product-count');

  if (countLabel) countLabel.textContent = productsToDisplay.length;

  if (productsToDisplay.length === 0) {
    grid.innerHTML = '';
    emptyView.classList.remove('hidden');
    return;
  }

  emptyView.classList.add('hidden');

  // Use array.map() to transform each product object into HTML
  grid.innerHTML = productsToDisplay.map(product => {
    const isWishlisted = wishlist.includes(product.id);
    const hasDiscount = product.discountPercentage > 0;

    return `
      <div class="product-card">
        <div class="card-img" onclick="openQuickView(${product.id})">
          <img src="${product.image}" alt="${escapeHtml(product.title)}" loading="lazy">
          ${hasDiscount ? `<span class="card-badge">-${product.discountPercentage}% OFF</span>` : ''}
          <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist(${product.id})" title="Wishlist">
            ${isWishlisted ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="card-info">
          <span class="card-cat">${escapeHtml(product.category)}</span>
          <h4 class="card-title" onclick="openQuickView(${product.id})">${escapeHtml(product.title)}</h4>
          <div class="card-rating">
            ★ ${product.rating} <span>(${product.stock} in stock)</span>
          </div>
          <div class="card-bottom">
            <div class="card-price">
              $${product.price}
              <del>$${product.originalPrice}</del>
            </div>
            <button class="add-btn" onclick="addToCart(${product.id})">+ Add</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Extracts distinct categories from all products
 */
function extractCategories() {
  const uniqueCats = new Set(allProducts.map(p => p.category));
  categories = ['all', ...Array.from(uniqueCats)];
}

/**
 * Renders category filter pills dynamically
 */
function renderCategories() {
  const container = document.getElementById('categories-container');
  if (!container) return;

  container.innerHTML = categories.map(cat => `
    <button class="cat-btn ${cat === 'all' ? 'active' : ''}" data-category="${cat}" onclick="filterByCategory('${cat}', this)">
      ${cat === 'all' ? 'All Products' : capitalize(cat)}
    </button>
  `).join('');
}

// ==========================================
// 5. SEARCH & FILTERING LOGIC
// ==========================================
/**
 * Debounced search: waits 250ms after user stops typing
 */
function handleSearch(query) {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    applyAllFilters();
  }, 250);
}

function filterByCategory(cat, btnEl) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  applyAllFilters(cat);
}

function applyAllFilters(selectedCategory = null) {
  const searchQuery = (document.getElementById('search-input').value || '').toLowerCase().trim();
  const maxPrice = parseFloat(document.getElementById('price-slider').value) || 1500;
  const minRating = parseFloat(document.querySelector('input[name="rating-filter"]:checked')?.value || 0);
  const inStockOnly = document.getElementById('instock-checkbox').checked;

  const activeCatBtn = document.querySelector('.cat-btn.active');
  const currentCat = selectedCategory || (activeCatBtn ? activeCatBtn.dataset.category : 'all');

  // Filter the master array using Array.filter()
  filteredProducts = allProducts.filter(p => {
    // 1. Category check
    const matchesCat = currentCat === 'all' || p.category === currentCat;
    // 2. Search check
    const matchesSearch = !searchQuery || 
                          p.title.toLowerCase().includes(searchQuery) || 
                          p.description.toLowerCase().includes(searchQuery) ||
                          p.category.toLowerCase().includes(searchQuery);
    // 3. Price check
    const matchesPrice = p.price <= maxPrice;
    // 4. Rating check
    const matchesRating = p.rating >= minRating;
    // 5. Stock check
    const matchesStock = !inStockOnly || p.stock > 0;

    return matchesCat && matchesSearch && matchesPrice && matchesRating && matchesStock;
  });

  // Apply sorting
  applySorting();
  renderProducts(filteredProducts);
}

function applySorting() {
  const sortMode = document.getElementById('sort-dropdown').value;
  if (sortMode === 'price-low') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortMode === 'price-high') {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortMode === 'rating') {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  } else if (sortMode === 'discount') {
    filteredProducts.sort((a, b) => b.discountPercentage - a.discountPercentage);
  }
}

function resetAllFilters() {
  document.getElementById('search-input').value = '';
  document.getElementById('price-slider').value = 1500;
  document.getElementById('price-val-label').textContent = '$1500';
  document.querySelector('input[name="rating-filter"][value="0"]').checked = true;
  document.getElementById('instock-checkbox').checked = false;
  document.getElementById('sort-dropdown').value = 'default';

  document.querySelectorAll('.cat-btn').forEach((b, i) => b.classList.toggle('active', i === 0));

  filteredProducts = [...allProducts];
  renderProducts(filteredProducts);
  showToast('Filters reset to default');
}

// ==========================================
// 6. SHOPPING CART & LOCALSTORAGE
// ==========================================
/**
 * Adds an item to the cart or increments quantity if already present
 */
function addToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    if (existingItem.quantity >= product.stock) {
      showToast(`Only ${product.stock} units available in stock!`, 'warning');
      return;
    }
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
      stock: product.stock
    });
  }

  saveCart();
  updateCartBadge();
  renderCartDrawer();
  showToast(`Added "${product.title}" to cart!`);
}

function updateCartQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }

  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  showToast('Item removed from cart');
}

function saveCart() {
  localStorage.setItem('shopsphere_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-badge');
  const drawerCount = document.getElementById('drawer-count');
  const navTotal = document.getElementById('nav-cart-total');

  if (badge) badge.textContent = totalCount;
  if (drawerCount) drawerCount.textContent = totalCount;

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (navTotal) navTotal.textContent = `$${subtotal.toFixed(2)}`;
}

function renderCartDrawer() {
  const listContainer = document.getElementById('cart-items-list');
  const emptyView = document.getElementById('cart-empty-view');
  const footer = document.getElementById('cart-footer');
  const progressFill = document.getElementById('shipping-progress-fill');
  const progressText = document.getElementById('shipping-bar-text');

  if (cart.length === 0) {
    listContainer.innerHTML = '';
    emptyView.classList.remove('hidden');
    footer.classList.add('hidden');
    progressFill.style.width = '0%';
    progressText.textContent = 'Add $50 more for FREE shipping!';
    return;
  }

  emptyView.classList.add('hidden');
  footer.classList.remove('hidden');

  // Render items using array.map()
  listContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHtml(item.title)}">
      <div class="cart-item-details">
        <h5 class="cart-item-title">${escapeHtml(item.title)}</h5>
        <div class="cart-item-price">$${item.price} each</div>
        <div class="cart-item-stepper">
          <button onclick="updateCartQty(${item.id}, -1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="updateCartQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="remove-item-btn" onclick="removeFromCart(${item.id})">&times;</button>
    </div>
  `).join('');

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Free Shipping Calculation ($50 threshold)
  const freeThreshold = 50;
  const pct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
  progressFill.style.width = `${pct}%`;

  let isFreeShipping = subtotal >= freeThreshold;
  if (isFreeShipping) {
    progressText.innerHTML = '🎉 You qualify for <strong>FREE Shipping!</strong>';
  } else {
    const diff = (freeThreshold - subtotal).toFixed(2);
    progressText.innerHTML = `Add <strong>$${diff}</strong> more for FREE shipping!`;
  }

  // Coupon Discount
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percent') {
      discount = (subtotal * appliedCoupon.value) / 100;
    } else if (appliedCoupon.type === 'shipping') {
      isFreeShipping = true;
    }
  }

  const shippingCost = isFreeShipping ? 0 : 9.99;
  const tax = (subtotal - discount) * 0.08;
  const grandTotal = Math.max(0, subtotal - discount + shippingCost + tax);

  document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  
  const discountRow = document.getElementById('discount-row');
  if (discount > 0) {
    discountRow.classList.remove('hidden');
    document.getElementById('cart-discount').textContent = `-$${discount.toFixed(2)}`;
  } else {
    discountRow.classList.add('hidden');
  }

  document.getElementById('cart-shipping').textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`;
  document.getElementById('cart-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('cart-grand-total').textContent = `$${grandTotal.toFixed(2)}`;
}

// Coupons
function applyCoupon() {
  const input = document.getElementById('coupon-input');
  const code = (input.value || '').trim().toUpperCase();

  if (!code) return;

  const coupon = COUPONS[code];
  if (!coupon) {
    showToast('Invalid coupon code!', 'error');
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (coupon.minSpend && subtotal < coupon.minSpend) {
    showToast(`Order must be at least $${coupon.minSpend} for ${code}`, 'warning');
    return;
  }

  appliedCoupon = { code, ...coupon };
  input.value = '';

  const msgBox = document.getElementById('applied-coupon-msg');
  document.getElementById('coupon-label').textContent = `Applied: ${code} (${coupon.desc})`;
  msgBox.classList.remove('hidden');

  renderCartDrawer();
  showToast(`Coupon ${code} applied!`);
}

function removeCoupon() {
  appliedCoupon = null;
  document.getElementById('applied-coupon-msg').classList.add('hidden');
  renderCartDrawer();
  showToast('Coupon removed');
}

function applyCouponShortcut(code) {
  document.getElementById('coupon-input').value = code;
  toggleCart(true);
  applyCoupon();
}

// ==========================================
// 7. WISHLIST MANAGEMENT
// ==========================================
function toggleWishlist(productId) {
  const idx = wishlist.indexOf(productId);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist');
  } else {
    wishlist.push(productId);
    showToast('Saved to wishlist ❤️');
  }

  localStorage.setItem('shopsphere_wishlist', JSON.stringify(wishlist));
  updateWishlistBadge();
  renderProducts(filteredProducts);
}

function updateWishlistBadge() {
  const count = wishlist.length;
  document.getElementById('wishlist-badge').textContent = count;
  document.getElementById('top-wishlist-count').textContent = count;
}

function openWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  const countLabel = document.getElementById('wishlist-total-count');
  const box = document.getElementById('wishlist-items-box');

  countLabel.textContent = wishlist.length;
  const items = allProducts.filter(p => wishlist.includes(p.id));

  if (items.length === 0) {
    box.innerHTML = '<p style="text-align:center; padding: 20px; color:var(--text-muted);">No items in your wishlist yet.</p>';
  } else {
    box.innerHTML = items.map(p => `
      <div style="display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid var(--border);">
        <img src="${p.image}" style="width:50px; height:50px; object-fit:cover; border-radius:var(--radius-sm);">
        <div style="flex:1;">
          <strong>${escapeHtml(p.title)}</strong>
          <div style="font-size:0.85rem; color:var(--text-muted);">$${p.price}</div>
        </div>
        <button class="btn btn-sm btn-primary" onclick="addToCart(${p.id}); closeModals(); toggleCart(true);">Add to Cart</button>
        <button style="background:none; border:none; color:var(--red); font-size:1.2rem; cursor:pointer;" onclick="toggleWishlist(${p.id}); openWishlistModal();">&times;</button>
      </div>
    `).join('');
  }

  modal.classList.remove('hidden');
}

// ==========================================
// 8. QUICK VIEW MODAL
// ==========================================
function openQuickView(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const content = document.getElementById('quickview-content');
  content.innerHTML = `
    <img src="${product.image}" alt="${escapeHtml(product.title)}" class="quickview-img">
    <div class="quickview-info">
      <span class="card-cat">${escapeHtml(product.category)}</span>
      <h2>${escapeHtml(product.title)}</h2>
      <div class="card-rating">★ ${product.rating} | Brand: <strong>${escapeHtml(product.brand)}</strong></div>
      <div class="quickview-price">
        $${product.price}
        <del style="color:var(--text-muted); font-size:1rem; margin-left:8px;">$${product.originalPrice}</del>
      </div>
      <p class="quickview-desc">${escapeHtml(product.description)}</p>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-primary btn-block" onclick="addToCart(${product.id}); closeModals(); toggleCart(true);">Add to Shopping Cart</button>
      </div>
    </div>
  `;

  document.getElementById('quickview-modal').classList.remove('hidden');
}

// ==========================================
// 9. CHECKOUT & ORDER SIMULATION (REST API POST)
// ==========================================
function openCheckout() {
  if (cart.length === 0) {
    showToast('Your cart is empty!', 'warning');
    return;
  }
  toggleCart(false);

  // Update total in checkout
  const total = document.getElementById('cart-grand-total').textContent;
  document.getElementById('checkout-summary-total').textContent = total;

  document.getElementById('checkout-modal').classList.remove('hidden');
}

/**
 * Simulates REST API POST /api/orders
 * Explaining in an interview:
 * "We package the customer data and cart payload into a JSON object and simulate
 * a POST transaction, returning a unique tracking ID and resetting the cart."
 */
function handlePlaceOrder(e) {
  e.preventDefault();

  const name = document.getElementById('cust-name').value;
  const email = document.getElementById('cust-email').value;
  const address = document.getElementById('cust-address').value;
  const city = document.getElementById('cust-city').value;
  const payMethod = document.querySelector('input[name="pay-method"]:checked').value;

  const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
  const total = document.getElementById('cart-grand-total').textContent;

  console.log('[REST API POST Simulation] Submitting Order:', {
    orderId,
    customer: { name, email, address, city },
    payment: payMethod,
    items: cart,
    total
  });

  // Render Confirmation Receipt
  document.getElementById('confirmed-order-id').textContent = orderId;
  document.getElementById('receipt-details').innerHTML = `
    <p><strong>Deliver To:</strong> ${escapeHtml(name)}</p>
    <p><strong>Address:</strong> ${escapeHtml(address)}, ${escapeHtml(city)}</p>
    <p><strong>Payment Method:</strong> ${escapeHtml(payMethod)}</p>
    <p><strong>Total Paid:</strong> ${escapeHtml(total)}</p>
    <p style="margin-top:6px; color:var(--text-muted); font-size:0.75rem;">A confirmation email has been sent to ${escapeHtml(email)}.</p>
  `;

  // Clear Cart
  cart = [];
  appliedCoupon = null;
  saveCart();
  updateCartBadge();

  closeModals();
  document.getElementById('order-confirm-modal').classList.remove('hidden');
}

// Track Order
function handleTrackOrder() {
  const id = document.getElementById('track-input').value.trim();
  const box = document.getElementById('track-results-box');

  if (!id) return;

  box.classList.remove('hidden');
  box.innerHTML = `
    <div style="border-left:3px solid var(--green); padding-left:10px;">
      <strong>Order ID: ${escapeHtml(id)}</strong>
      <div style="color:var(--green); font-weight:700; margin:4px 0;">Status: Out for Delivery 🚚</div>
      <p style="color:var(--text-muted); font-size:0.8rem;">Carrier: Express Priority Logistics • Estimated: Tomorrow by 5:00 PM</p>
    </div>
  `;
}

// ==========================================
// 10. EVENT LISTENERS SETUP
// ==========================================
function setupEventListeners() {
  // Navigation / Drawer triggers
  document.getElementById('open-cart-btn')?.addEventListener('click', () => toggleCart(true));
  document.getElementById('close-cart-btn')?.addEventListener('click', () => toggleCart(false));
  document.getElementById('cart-overlay')?.addEventListener('click', () => toggleCart(false));
  document.getElementById('open-wishlist-btn')?.addEventListener('click', openWishlistModal);
  document.getElementById('top-wishlist-link')?.addEventListener('click', (e) => { e.preventDefault(); openWishlistModal(); });
  document.getElementById('top-track-link')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('track-modal').classList.remove('hidden'); });

  // Modal Closers
  document.getElementById('close-modal-btn')?.addEventListener('click', closeModals);
  document.getElementById('close-checkout-btn')?.addEventListener('click', closeModals);
  document.getElementById('cancel-checkout-btn')?.addEventListener('click', closeModals);
  document.getElementById('close-confirm-btn')?.addEventListener('click', closeModals);
  document.getElementById('close-wishlist-btn')?.addEventListener('click', closeModals);
  document.getElementById('close-track-btn')?.addEventListener('click', closeModals);

  // Search & Filter Inputs
  const searchInput = document.getElementById('search-input');
  searchInput?.addEventListener('input', (e) => {
    document.getElementById('clear-search-btn').classList.toggle('hidden', !e.target.value);
    handleSearch(e.target.value);
  });

  document.getElementById('clear-search-btn')?.addEventListener('click', () => {
    searchInput.value = '';
    document.getElementById('clear-search-btn').classList.add('hidden');
    applyAllFilters();
  });

  // Slider
  const priceSlider = document.getElementById('price-slider');
  priceSlider?.addEventListener('input', (e) => {
    document.getElementById('price-val-label').textContent = `$${e.target.value}`;
    applyAllFilters();
  });

  // Radio ratings
  document.querySelectorAll('input[name="rating-filter"]').forEach(radio => {
    radio.addEventListener('change', () => applyAllFilters());
  });

  // In stock
  document.getElementById('instock-checkbox')?.addEventListener('change', () => applyAllFilters());

  // Sort dropdown
  document.getElementById('sort-dropdown')?.addEventListener('change', () => {
    applySorting();
    renderProducts(filteredProducts);
  });

  // Buttons
  document.getElementById('reset-filters-btn')?.addEventListener('click', resetAllFilters);
  document.getElementById('apply-coupon-btn')?.addEventListener('click', applyCoupon);
  document.getElementById('remove-coupon-btn')?.addEventListener('click', removeCoupon);
  document.getElementById('proceed-checkout-btn')?.addEventListener('click', openCheckout);
  document.getElementById('track-submit-btn')?.addEventListener('click', handleTrackOrder);
  document.getElementById('shop-now-btn')?.addEventListener('click', () => {
    document.querySelector('.store-section').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('deal-shortcut-btn')?.addEventListener('click', () => applyCouponShortcut('SAVE10'));
  document.getElementById('logo-btn')?.addEventListener('click', resetAllFilters);
}

// ==========================================
// 11. HELPER & UTILITY FUNCTIONS
// ==========================================
function toggleCart(open) {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (open) {
    renderCartDrawer();
    drawer.classList.add('open');
    overlay.classList.remove('hidden');
  } else {
    drawer.classList.remove('open');
    overlay.classList.add('hidden');
  }
}

function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
}

function showLoading(show) {
  const spinner = document.getElementById('loading-spinner');
  if (spinner) spinner.classList.toggle('hidden', !show);
}

function showToast(message, type = 'info') {
  const box = document.getElementById('toast-box');
  if (!box) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  box.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Built-in resilient fallback products (if user is offline)
function getFallbackProducts() {
  return [
    {
      id: 1,
      title: "Apex Wireless Noise-Cancelling Headphones",
      category: "electronics",
      price: 199.99,
      originalPrice: "249.99",
      discountPercentage: 20,
      rating: 4.8,
      stock: 14,
      brand: "Apex Audio",
      description: "Studio-grade acoustics with hybrid active noise cancellation and 40-hour battery life.",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 2,
      title: "NovaPulse Titanium Smart Watch",
      category: "electronics",
      price: 149.99,
      originalPrice: "189.99",
      discountPercentage: 21,
      rating: 4.7,
      stock: 22,
      brand: "NovaTech",
      description: "Aerospace titanium casing, AMOLED display, ECG monitoring and 7-day battery life.",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 3,
      title: "Minimalist Rolltop Leather Backpack",
      category: "fashion",
      price: 79.99,
      originalPrice: "99.99",
      discountPercentage: 20,
      rating: 4.6,
      stock: 18,
      brand: "UrbanCraft",
      description: "Water-repellent 1680D ballistic nylon with dedicated 16-inch suspended laptop sleeve.",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 4,
      title: "CloudStep Carbon Road Running Shoes",
      category: "fashion",
      price: 119.99,
      originalPrice: "149.99",
      discountPercentage: 20,
      rating: 4.8,
      stock: 12,
      brand: "CloudStep",
      description: "Supercritical foam midsole with full-length carbon fiber propulsion plate for speed.",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 5,
      title: "BaristaCraft Home Espresso Machine",
      category: "home-decoration",
      price: 269.99,
      originalPrice: "329.99",
      discountPercentage: 18,
      rating: 4.9,
      stock: 9,
      brand: "BaristaCraft",
      description: "15-bar Italian pump with commercial microfoam steam wand for café-quality lattes.",
      image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 6,
      title: "KeyForge 75% Mechanical RGB Keyboard",
      category: "accessories",
      price: 109.99,
      originalPrice: "139.99",
      discountPercentage: 21,
      rating: 4.8,
      stock: 15,
      brand: "KeyForge",
      description: "Gasket-mounted hot-swappable mechanical keyboard with pre-lubed switches.",
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80"
    }
  ];
}
