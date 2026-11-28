const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');
const { seedDatabase } = require('./data/seed');

const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Initialize database if missing
seedDatabase(false);

function readDb() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading db.json, reseeding...', err);
    return seedDatabase(true);
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing to db.json:', err);
    return false;
  }
}

// MIME types dictionary
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 5 * 1024 * 1024) { // 5MB limit
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        resolve(body);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { success: false, error: message });
}

// HTTP request handler
const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;
  const query = parsedUrl.query;

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400'
    });
    res.end();
    return;
  }

  // API Endpoints
  if (pathname.startsWith('/api/')) {
    try {
      // 1. Health check
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, { status: 'healthy', timestamp: new Date().toISOString() });
      }

      // 2. Categories
      if (pathname === '/api/categories' && method === 'GET') {
        const db = readDb();
        const categories = (db.categories || []).map(cat => {
          if (cat.id === 'all') {
            return { ...cat, count: db.products.length };
          }
          const count = db.products.filter(p => p.category === cat.id).length;
          return { ...cat, count };
        });
        return sendJson(res, 200, { success: true, categories });
      }

      // 3. Products List
      if (pathname === '/api/products' && method === 'GET') {
        const db = readDb();
        let products = [...db.products];

        // Filter by category
        if (query.category && query.category !== 'all') {
          products = products.filter(p => p.category.toLowerCase() === query.category.toLowerCase());
        }

        // Filter by search query
        if (query.search) {
          const s = query.search.toLowerCase().trim();
          products = products.filter(p => 
            p.title.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s) ||
            (p.categoryName && p.categoryName.toLowerCase().includes(s))
          );
        }

        // Filter by price range
        if (query.minPrice) {
          const min = parseFloat(query.minPrice);
          if (!isNaN(min)) products = products.filter(p => p.price >= min);
        }
        if (query.maxPrice) {
          const max = parseFloat(query.maxPrice);
          if (!isNaN(max)) products = products.filter(p => p.price <= max);
        }

        // Filter by rating
        if (query.rating) {
          const minRating = parseFloat(query.rating);
          if (!isNaN(minRating)) products = products.filter(p => (p.rating || 0) >= minRating);
        }

        // Filter by inStock
        if (query.inStock === 'true') {
          products = products.filter(p => p.stock > 0);
        }

        // Filter by featured
        if (query.featured === 'true') {
          products = products.filter(p => p.isFeatured);
        }

        // Sorting
        const sort = query.sort || 'featured';
        if (sort === 'price-asc') {
          products.sort((a, b) => a.price - b.price);
        } else if (sort === 'price-desc') {
          products.sort((a, b) => b.price - a.price);
        } else if (sort === 'rating-desc') {
          products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        } else if (sort === 'newest') {
          products.reverse();
        } else {
          // featured / default
          products.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
        }

        return sendJson(res, 200, {
          success: true,
          total: products.length,
          products
        });
      }

      // 4. Single Product Details
      if (pathname.match(/^\/api\/products\/[a-zA-Z0-9_-]+$/) && method === 'GET') {
        const prodId = pathname.replace('/api/products/', '');
        const db = readDb();
        const product = db.products.find(p => p.id === prodId || p.slug === prodId);

        if (!product) {
          return sendError(res, 404, 'Product not found');
        }

        const reviews = (db.reviews && db.reviews[product.id]) || [];
        const related = db.products
          .filter(p => p.category === product.category && p.id !== product.id)
          .slice(0, 4);

        return sendJson(res, 200, {
          success: true,
          product,
          reviews,
          related
        });
      }

      // 5. Create Product (Admin)
      if (pathname === '/api/products' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.title || !body.price || !body.category) {
          return sendError(res, 400, 'Title, price, and category are required');
        }

        const db = readDb();
        const newProduct = {
          id: `prod-${Date.now()}`,
          title: String(body.title).trim(),
          slug: String(body.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
          category: String(body.category).toLowerCase(),
          categoryName: body.categoryName || (body.category.charAt(0).toUpperCase() + body.category.slice(1)),
          price: parseFloat(body.price) || 0,
          originalPrice: body.originalPrice ? parseFloat(body.originalPrice) : parseFloat(body.price) * 1.2,
          rating: 5.0,
          reviewsCount: 0,
          stock: parseInt(body.stock, 10) || 10,
          isBestSeller: Boolean(body.isBestSeller),
          isFeatured: Boolean(body.isFeatured),
          image: body.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
          images: body.images && body.images.length ? body.images : [body.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
          description: body.description || 'High quality modern product designed for exceptional performance and daily life.',
          features: body.features || ['Premium materials', 'Modern aesthetic design', 'Full manufacturer guarantee'],
          specs: body.specs || { "Warranty": "1 Year", "In The Box": "Product, Guide" },
          colors: body.colors || ["Classic Black", "Pure White"]
        };

        db.products.unshift(newProduct);
        writeDb(db);
        return sendJson(res, 201, { success: true, product: newProduct });
      }

      // 6. Update Product (Admin)
      if (pathname.match(/^\/api\/products\/[a-zA-Z0-9_-]+$/) && method === 'PUT') {
        const prodId = pathname.replace('/api/products/', '');
        const body = await parseBody(req);
        const db = readDb();
        const index = db.products.findIndex(p => p.id === prodId);

        if (index === -1) {
          return sendError(res, 404, 'Product not found');
        }

        const existing = db.products[index];
        db.products[index] = {
          ...existing,
          title: body.title !== undefined ? body.title : existing.title,
          category: body.category !== undefined ? body.category : existing.category,
          categoryName: body.categoryName !== undefined ? body.categoryName : existing.categoryName,
          price: body.price !== undefined ? parseFloat(body.price) : existing.price,
          originalPrice: body.originalPrice !== undefined ? parseFloat(body.originalPrice) : existing.originalPrice,
          stock: body.stock !== undefined ? parseInt(body.stock, 10) : existing.stock,
          isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
          isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
          image: body.image !== undefined ? body.image : existing.image,
          description: body.description !== undefined ? body.description : existing.description
        };

        writeDb(db);
        return sendJson(res, 200, { success: true, product: db.products[index] });
      }

      // 7. Delete Product (Admin)
      if (pathname.match(/^\/api\/products\/[a-zA-Z0-9_-]+$/) && method === 'DELETE') {
        const prodId = pathname.replace('/api/products/', '');
        const db = readDb();
        const index = db.products.findIndex(p => p.id === prodId);

        if (index === -1) {
          return sendError(res, 404, 'Product not found');
        }

        const removed = db.products.splice(index, 1)[0];
        writeDb(db);
        return sendJson(res, 200, { success: true, message: 'Product deleted', product: removed });
      }

      // 8. Submit Customer Review
      if (pathname.match(/^\/api\/products\/[a-zA-Z0-9_-]+\/reviews$/) && method === 'POST') {
        const prodId = pathname.replace('/api/products/', '').replace('/reviews', '');
        const body = await parseBody(req);
        const db = readDb();
        const product = db.products.find(p => p.id === prodId);

        if (!product) {
          return sendError(res, 404, 'Product not found');
        }

        if (!body.name || !body.rating || !body.comment) {
          return sendError(res, 400, 'Name, rating, and comment are required');
        }

        const ratingNum = Math.min(5, Math.max(1, parseInt(body.rating, 10) || 5));
        const newReview = {
          id: `rev-${Date.now()}`,
          name: body.name.trim(),
          rating: ratingNum,
          date: new Date().toISOString().split('T')[0],
          title: body.title ? body.title.trim() : 'Great product!',
          comment: body.comment.trim(),
          verified: true
        };

        if (!db.reviews) db.reviews = {};
        if (!db.reviews[product.id]) db.reviews[product.id] = [];
        db.reviews[product.id].unshift(newReview);

        // Update product average rating and count
        const allReviews = db.reviews[product.id];
        const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
        product.reviewsCount = (product.reviewsCount || 0) + 1;
        product.rating = parseFloat((sum / allReviews.length).toFixed(1));

        writeDb(db);
        return sendJson(res, 201, { success: true, review: newReview, product });
      }

      // 9. Validate Coupon
      if (pathname === '/api/coupons/validate' && method === 'POST') {
        const body = await parseBody(req);
        const code = (body.code || '').trim().toUpperCase();
        const subtotal = parseFloat(body.subtotal) || 0;

        const db = readDb();
        const coupon = (db.coupons || []).find(c => c.code === code);

        if (!coupon) {
          return sendError(res, 404, 'Invalid coupon code');
        }

        if (subtotal < (coupon.minSpend || 0)) {
          return sendError(res, 400, `Minimum spend of $${coupon.minSpend} required for this coupon`);
        }

        let discount = 0;
        let freeShipping = false;

        if (coupon.discountPercent) {
          discount = parseFloat(((subtotal * coupon.discountPercent) / 100).toFixed(2));
        } else if (coupon.discountFixed) {
          discount = Math.min(subtotal, coupon.discountFixed);
        } else if (coupon.freeShipping) {
          freeShipping = true;
        }

        return sendJson(res, 200, {
          success: true,
          code: coupon.code,
          description: coupon.description,
          discount,
          freeShipping
        });
      }

      // 10. List Orders (Customer & Admin)
      if (pathname === '/api/orders' && method === 'GET') {
        const db = readDb();
        const orders = [...(db.orders || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return sendJson(res, 200, { success: true, total: orders.length, orders });
      }

      // 11. Single Order / Order Tracking
      if (pathname.match(/^\/api\/orders\/[a-zA-Z0-9_-]+$/) && method === 'GET') {
        const orderId = pathname.replace('/api/orders/', '');
        const db = readDb();
        const order = (db.orders || []).find(o => o.id.toLowerCase() === orderId.toLowerCase());

        if (!order) {
          return sendError(res, 404, 'Order not found');
        }
        return sendJson(res, 200, { success: true, order });
      }

      // 12. Create Order (Checkout)
      if (pathname === '/api/orders' && method === 'POST') {
        const body = await parseBody(req);
        const { customer, items, shippingMethod, paymentMethod, couponCode } = body;

        if (!customer || !customer.fullName || !customer.email || !customer.address) {
          return sendError(res, 400, 'Customer shipping information is required');
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
          return sendError(res, 400, 'Order must contain at least one item');
        }

        const db = readDb();

        // Calculate totals and decrement stock
        let subtotal = 0;
        const processedItems = [];

        for (const item of items) {
          const product = db.products.find(p => p.id === item.id);
          if (!product) {
            return sendError(res, 400, `Product not found: ${item.id}`);
          }
          const qty = parseInt(item.quantity, 10) || 1;
          if (product.stock < qty) {
            return sendError(res, 400, `Insufficient stock for "${product.title}" (${product.stock} remaining)`);
          }

          // Decrement stock
          product.stock -= qty;

          const itemTotal = product.price * qty;
          subtotal += itemTotal;

          processedItems.push({
            id: product.id,
            title: product.title,
            price: product.price,
            quantity: qty,
            selectedColor: item.selectedColor || (product.colors && product.colors[0]) || 'Standard',
            selectedSize: item.selectedSize || null,
            image: product.image
          });
        }

        // Apply coupon if valid
        let discount = 0;
        let isFreeShipping = subtotal >= 50; // free standard shipping over $50
        if (couponCode) {
          const coupon = (db.coupons || []).find(c => c.code === couponCode.toUpperCase());
          if (coupon && subtotal >= (coupon.minSpend || 0)) {
            if (coupon.discountPercent) {
              discount = parseFloat(((subtotal * coupon.discountPercent) / 100).toFixed(2));
            } else if (coupon.discountFixed) {
              discount = Math.min(subtotal, coupon.discountFixed);
            } else if (coupon.freeShipping) {
              isFreeShipping = true;
            }
          }
        }

        // Shipping calculation
        let shippingCost = isFreeShipping ? 0 : 9.99;
        if (shippingMethod === 'Express Priority ($15)') shippingCost = 15.00;
        if (shippingMethod === 'Overnight Rush ($25)') shippingCost = 25.00;

        const tax = parseFloat(((subtotal - discount) * 0.08).toFixed(2));
        const total = parseFloat((subtotal - discount + shippingCost + tax).toFixed(2));

        const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
        const nowIso = new Date().toISOString();

        const newOrder = {
          id: orderId,
          createdAt: nowIso,
          customer: {
            fullName: customer.fullName.trim(),
            email: customer.email.trim(),
            phone: customer.phone ? customer.phone.trim() : '',
            address: customer.address.trim(),
            city: customer.city ? customer.city.trim() : '',
            state: customer.state ? customer.state.trim() : '',
            zip: customer.zip ? customer.zip.trim() : '',
            country: customer.country ? customer.country.trim() : 'United States'
          },
          items: processedItems,
          subtotal: parseFloat(subtotal.toFixed(2)),
          shipping: shippingCost,
          tax,
          discount,
          couponCode: couponCode ? couponCode.toUpperCase() : null,
          total,
          shippingMethod: shippingMethod || (shippingCost === 0 ? 'Standard Shipping (Free)' : `Standard Shipping ($${shippingCost})`),
          paymentMethod: paymentMethod || 'Credit Card (Simulated)',
          status: 'Processing',
          timeline: [
            { status: 'Order Placed', date: nowIso, completed: true },
            { status: 'Processing', date: nowIso, completed: true },
            { status: 'Shipped', date: null, completed: false },
            { status: 'Delivered', date: null, completed: false }
          ]
        };

        if (!db.orders) db.orders = [];
        db.orders.unshift(newOrder);

        writeDb(db);
        return sendJson(res, 201, { success: true, order: newOrder });
      }

      // 13. Update Order Status (Admin)
      if (pathname.match(/^\/api\/orders\/[a-zA-Z0-9_-]+\/status$/) && method === 'PATCH') {
        const orderId = pathname.replace('/api/orders/', '').replace('/status', '');
        const body = await parseBody(req);
        const { status } = body;

        const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        if (!validStatuses.includes(status)) {
          return sendError(res, 400, `Status must be one of: ${validStatuses.join(', ')}`);
        }

        const db = readDb();
        const order = (db.orders || []).find(o => o.id.toLowerCase() === orderId.toLowerCase());

        if (!order) {
          return sendError(res, 404, 'Order not found');
        }

        order.status = status;
        const nowIso = new Date().toISOString();

        // Update timeline
        const statusOrder = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];
        const currentIdx = statusOrder.indexOf(status);

        order.timeline = statusOrder.map((step, idx) => {
          const isDone = currentIdx >= idx;
          const existingStep = order.timeline ? order.timeline.find(t => t.status === step) : null;
          return {
            status: step,
            date: isDone ? (existingStep && existingStep.date ? existingStep.date : nowIso) : null,
            completed: isDone
          };
        });

        writeDb(db);
        return sendJson(res, 200, { success: true, order });
      }

      // 14. Admin Analytics & Dashboard Data
      if (pathname === '/api/analytics' && method === 'GET') {
        const db = readDb();
        const orders = db.orders || [];
        const products = db.products || [];

        const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        const totalOrders = orders.length;
        const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;
        const lowStockProducts = products.filter(p => p.stock <= 10);
        const outOfStockProducts = products.filter(p => p.stock === 0);

        // Sales by category
        const categorySales = {};
        orders.forEach(order => {
          order.items.forEach(item => {
            const product = products.find(p => p.id === item.id);
            const cat = (product && product.categoryName) || 'Other';
            categorySales[cat] = (categorySales[cat] || 0) + (item.price * item.quantity);
          });
        });

        return sendJson(res, 200, {
          success: true,
          stats: {
            totalRevenue: parseFloat(totalRevenue.toFixed(2)),
            totalOrders,
            totalProducts: products.length,
            averageOrderValue: parseFloat(averageOrderValue.toFixed(2)),
            lowStockCount: lowStockProducts.length,
            outOfStockCount: outOfStockProducts.length
          },
          lowStockProducts: lowStockProducts.slice(0, 5),
          recentOrders: orders.slice(0, 5),
          categorySales
        });
      }

      // 15. Reset Database
      if (pathname === '/api/reset' && method === 'POST') {
        const fresh = seedDatabase(true);
        return sendJson(res, 200, { success: true, message: 'Database reset to default seed', totalProducts: fresh.products.length });
      }

      return sendError(res, 404, 'Endpoint not found');
    } catch (apiErr) {
      console.error('API Error:', apiErr);
      return sendError(res, 500, `Internal server error: ${apiErr.message}`);
    }
  }

  // Static File Serving
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

  // Path traversal safety
  const safePath = path.normalize(filePath);
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA routing if path doesn't have extension
      if (!path.extname(safePath)) {
        const indexPath = path.join(PUBLIC_DIR, 'index.html');
        return fs.readFile(indexPath, (readErr, content) => {
          if (readErr) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            return res.end('404 Not Found');
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(content);
        });
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('404 Not Found');
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(safePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        return res.end('Internal Server Error');
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache'
      });
      res.end(content);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`  ShopSphere E-Commerce Platform Server Started!    `);
  console.log(`  Storefront & Admin: http://localhost:${PORT}        `);
  console.log(`  REST API Root:      http://localhost:${PORT}/api/  `);
  console.log(`====================================================`);
});

module.exports = server;
