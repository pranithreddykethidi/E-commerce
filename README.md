# 🛒 ShopSphere - Modern Full-Stack E-Commerce Platform

A production-grade, fast, and responsive e-commerce web application featuring an interactive customer storefront, dynamic shopping cart and coupon engine, multi-step checkout with simulated payments, package delivery tracking, and a comprehensive executive Admin Management Portal.

Built with **Zero External Dependencies** using high-performance native Node.js APIs (`http`, `fs`, `path`, `crypto`, `url`), ensuring immediate startup anywhere with zero npm installation delays, network restrictions, or broken dependencies.

---

## ✨ Key Features

### 🛍️ 1. Customer Storefront & Product Discovery
- **Hero & Curated Collections**: Dynamic hero banner showcasing active promo codes, perks (Free shipping, 30-day returns), and product highlights.
- **Product Catalog**: 16+ pre-seeded realistic items spanning **Electronics**, **Fashion & Apparel**, **Home & Living**, and **Accessories** with high-resolution photography.
- **Real-Time Live Search**: Debounced instant search across titles, categories, and descriptions.
- **Faceted Filters & Sorting**:
  - Category selector with live badge counts
  - Interactive price range slider ($0 – $1,500)
  - Star rating thresholds (4.8★, 4.6★, 4.0★+)
  - In-stock availability toggle
  - Sort by Featured / Best Sellers, Price (Low to High / High to Low), Customer Rating, or Newest Arrivals.
- **Wishlist & Favorites**: Persistent wishlist toggle with badge indicator and dedicated slide-over view.

### 🔍 2. Interactive Product Details & Customer Reviews
- **Image Gallery**: Multi-image preview with active thumbnail selector.
- **Specifications & Highlights**: Detailed specs table and bulleted key features.
- **Variant Selectors**: Colorway and sizing options.
- **Inventory Stock Badges**: Dynamically alerts when stock is plentiful, low (e.g. "Only 3 left"), or out of stock.
- **Customer Reviews Engine**: Star breakdown and verified buyer testimonials, with an interactive form allowing customers to submit real-time product reviews.

### 🛒 3. Slide-Out Shopping Cart & Discount Engine
- **Slide-In Drawer with Backdrop**: Non-intrusive cart access from any screen.
- **Quantity Management**: Incremental quantity controls with stock cap protection.
- **Free Shipping Meter**: Visual progress bar tracking progress toward free shipping ($50 threshold).
- **Promo Coupon System**:
  - `SAVE10`: 10% off any order
  - `SUPER20`: 20% off orders over $100
  - `FREESHIP`: 100% Free standard shipping
  - `WELCOME50`: $50 off orders over $250
- **Dynamic Price Breakdown**: Real-time recalculation of Subtotal, Promo Discount, Shipping, 8% Tax, and Grand Total.

### 💳 4. Multi-Step Checkout & Simulated Payment
- **Step 1: Shipping Address**: Name, email, phone, street address, city, state, postal code with form validation.
- **Step 2: Shipping Options**: Standard (Free over $50), Express Priority ($15), Overnight Rush ($25).
- **Step 3: Payment Methods**:
  - **Interactive Credit/Debit Card**: Live card preview simulating card chip, number formatting, cardholder name, and expiration date.
  - **UPI / QR Code**: Instant scan simulation for mobile UPI payments.
  - **Cash on Delivery (COD)**: Courier cash payment option.
- **Step 4: Order Review & Placement**: Instant atomic order creation with inventory decrementing and receipt generation.

### 📦 5. Real-Time Order Tracking & Digital Invoice
- **Order Confirmation & Tracking**: Search any order ID (e.g., `ORD-9281`) to inspect shipping progress.
- **Milestone Stepper**: Visual stages for `Order Placed` ➔ `Processing` ➔ `Shipped` ➔ `Delivered`.
- **Printable Invoices**: Native browser print formatting for downloadable digital receipts.

### 📊 6. Executive Admin Management Portal
- **One-Click Portal Switch**: Toggle instantly between Storefront and Admin views from the navigation bar.
- **KPI Metrics Dashboard**:
  - Total Revenue ($)
  - Total Orders Count
  - Active Catalog Count & Low-Stock Alerts
  - Average Order Value (AOV)
- **Order Fulfillment Manager**:
  - View all customer orders with customer details and line items.
  - Status Dropdown (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) with instant live API update.
- **Product Catalog Management**:
  - Create new products with title, category, pricing, stock, description, and images.
  - Edit existing products.
  - Delete products with confirmation.
- **Database Reset**: One-click demo database restoration to default seed state.

---

## 🛠️ Architecture & Technology Stack

```
shopsphere/
├── data/
│   ├── seed.js         # Initial data generator and reset utility
│   └── db.json         # File-backed JSON database (atomic file writes)
├── public/
│   ├── css/
│   │   └── styles.css  # Modern CSS design system, variables & animations
│   ├── js/
│   │   ├── app.js      # Customer storefront state, cart, checkout & router
│   │   └── admin.js    # Admin portal logic, KPIs & CRUD handlers
│   └── index.html      # Responsive Single Page Application shell
├── server.js           # Native Node.js HTTP server & RESTful API endpoints
├── package.json        # NPM scripts and project metadata
└── README.md           # Documentation
```

### Technology Highlights
- **Backend**: Native Node.js `http`, `fs`, `url`, `crypto`, `path`
- **Database**: Local JSON Document Store (`data/db.json`)
- **Frontend**: Clean Vanilla JavaScript (ES6+), Modern Semantic HTML5
- **Styling**: Pure CSS3 with CSS Custom Properties, Flexbox, CSS Grid, Glassmorphism, and responsive breakpoints
- **Typography**: Plus Jakarta Sans

---

## 🚀 Getting Started

### Prerequisites
- Node.js (version 14.x, 16.x, 18.x, 20.x, or higher)

### Installation & Run

1. Navigate to the project directory:
   ```bash
   cd C:\Users\chith\.gemini\antigravity\scratch\shopsphere
   ```

2. (Optional) Initialize or reset the database:
   ```bash
   node data/seed.js
   ```

3. Launch the server:
   ```bash
   node server.js
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🔌 RESTful API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and server status |
| `GET` | `/api/categories` | List categories with live product counts |
| `GET` | `/api/products` | Query products with filters (`category`, `search`, `minPrice`, `maxPrice`, `rating`, `inStock`, `sort`) |
| `GET` | `/api/products/:id` | Get product details, specifications, and customer reviews |
| `POST` | `/api/products` | Create a new product (Admin) |
| `PUT` | `/api/products/:id` | Update product details and inventory (Admin) |
| `DELETE` | `/api/products/:id` | Delete product (Admin) |
| `POST` | `/api/products/:id/reviews` | Submit verified customer review & recalculate rating |
| `POST` | `/api/coupons/validate` | Validate coupon code against subtotal |
| `GET` | `/api/orders` | Retrieve list of all orders |
| `GET` | `/api/orders/:id` | Retrieve single order details & tracking timeline |
| `POST` | `/api/orders` | Create order, decrement inventory, and generate invoice |
| `PATCH` | `/api/orders/:id/status` | Update fulfillment status (`Pending`, `Processing`, `Shipped`, `Delivered`) |
| `GET` | `/api/analytics` | Executive KPI analytics (Revenue, Orders, AOV, Low-Stock) |
| `POST` | `/api/reset` | Reset database to initial seed data |

---

## 🧪 Testing the Application

1. **Browse Catalog**: Select different categories (Electronics, Fashion, Home, Accessories) or adjust the price slider.
2. **Add to Cart**: Click "Add" on any product, adjust quantities in the drawer, and enter coupon code `SAVE10` to see instant 10% discount.
3. **Checkout Experience**: Proceed to checkout, fill shipping details, explore payment tabs, and confirm the order. Notice that stock decreases automatically.
4. **Order Tracking**: Use the "Track Order" link in the top bar to track your new order or test pre-seeded orders (`ORD-9281`, `ORD-9282`, `ORD-9283`).
5. **Admin Portal**: Click "Admin" in the navbar, view executive revenue KPIs, update order status to `Shipped` or `Delivered`, and create a new custom product.
