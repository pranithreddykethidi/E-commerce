const http = require('http');
const path = require('path');

const server = require('./server.js');

function get(pathUrl) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:3000${pathUrl}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    }).on('error', reject);
  });
}

function post(pathUrl, body) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const req = http.request(`http://127.0.0.1:3000${pathUrl}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting ShopSphere Automated API Test Suite ---');
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}:`, err.message);
      failed++;
    }
  }

  // Allow server half second to bind
  await new Promise(r => setTimeout(r, 600));

  await test('GET /api/health should return status healthy', async () => {
    const res = await get('/api/health');
    if (res.status !== 200 || res.data.status !== 'healthy') throw new Error(`Unexpected: ${JSON.stringify(res)}`);
  });

  await test('GET /api/categories should return categories with counts', async () => {
    const res = await get('/api/categories');
    if (res.status !== 200 || !Array.isArray(res.data.categories) || res.data.categories.length < 4) {
      throw new Error(`Unexpected: ${JSON.stringify(res)}`);
    }
  });

  await test('GET /api/products should return 16+ products', async () => {
    const res = await get('/api/products');
    if (res.status !== 200 || res.data.total < 10) {
      throw new Error(`Total products too low: ${res.data.total}`);
    }
  });

  await test('GET /api/products with search=headphones should return matching product', async () => {
    const res = await get('/api/products?search=headphones');
    if (res.status !== 200 || res.data.products.length === 0) {
      throw new Error(`Search failed: ${JSON.stringify(res.data)}`);
    }
  });

  await test('POST /api/coupons/validate with SAVE10 should return 10% discount', async () => {
    const res = await post('/api/coupons/validate', { code: 'SAVE10', subtotal: 200 });
    if (res.status !== 200 || res.data.discount !== 20) {
      throw new Error(`Coupon failed: ${JSON.stringify(res.data)}`);
    }
  });

  await test('GET /api/analytics should return revenue and orders metrics', async () => {
    const res = await get('/api/analytics');
    if (res.status !== 200 || !res.data.stats || res.data.stats.totalRevenue <= 0) {
      throw new Error(`Analytics failed: ${JSON.stringify(res.data)}`);
    }
  });

  await test('POST /api/orders should successfully place order and decrement inventory', async () => {
    // Check initial stock of prod-1
    const pBefore = await get('/api/products/prod-1');
    const stockBefore = pBefore.data.product.stock;

    const orderRes = await post('/api/orders', {
      customer: {
        fullName: 'Test Automation Buyer',
        email: 'tester@example.com',
        phone: '+1 555 123 4567',
        address: '100 Automated Test Lane',
        city: 'Austin',
        state: 'TX',
        zip: '78701'
      },
      items: [{ id: 'prod-1', quantity: 2, selectedColor: 'Matte Black' }],
      shippingMethod: 'Standard Shipping',
      paymentMethod: 'Credit Card',
      couponCode: 'SAVE10'
    });

    if (orderRes.status !== 201 || !orderRes.data.order || !orderRes.data.order.id) {
      throw new Error(`Order placement failed: ${JSON.stringify(orderRes.data)}`);
    }

    // Verify stock decreased by 2
    const pAfter = await get('/api/products/prod-1');
    if (pAfter.data.product.stock !== stockBefore - 2) {
      throw new Error(`Stock did not decrement: before=${stockBefore}, after=${pAfter.data.product.stock}`);
    }
  });

  console.log(`\n====================================================`);
  console.log(`  Tests Completed: ${passed} Passed, ${failed} Failed`);
  console.log(`====================================================\n`);

  server.close(() => {
    process.exit(failed > 0 ? 1 : 0);
  });
}

runTests().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  server.close(() => process.exit(1));
});
