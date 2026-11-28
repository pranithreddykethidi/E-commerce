const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

const initialData = {
  products: [
    {
      id: "prod-1",
      title: "Apex ANC Wireless Headphones",
      slug: "apex-anc-wireless-headphones",
      category: "electronics",
      categoryName: "Electronics",
      price: 249.99,
      originalPrice: 299.99,
      rating: 4.8,
      reviewsCount: 142,
      stock: 18,
      isBestSeller: true,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Experience studio-grade acoustics with our hybrid active noise-cancelling headphones. Featuring custom 40mm beryllium drivers, 45-hour battery life, and ultra-plush memory foam ear cups for all-day comfort.",
      features: [
        "Active Noise Cancellation with Transparency Mode",
        "Custom 40mm Beryllium Drivers for pristine highs & deep bass",
        "Up to 45 hours battery life with Quick Charge (10 min = 5 hours)",
        "Bluetooth 5.3 with multipoint pairing across 2 devices",
        "Built-in quad beamforming microphones for crystal-clear calls"
      ],
      specs: {
        "Driver Size": "40 mm",
        "Frequency Response": "10Hz - 40,000Hz",
        "Weight": "250g",
        "Connectivity": "Bluetooth 5.3 & 3.5mm Aux",
        "Battery": "45 Hours (ANC On)"
      },
      colors: ["Matte Black", "Silver Frost", "Midnight Blue"]
    },
    {
      id: "prod-2",
      title: "UltraSlim 32\" 4K Curved OLED Gaming Monitor",
      slug: "ultraslim-32-4k-curved-oled-gaming-monitor",
      category: "electronics",
      categoryName: "Electronics",
      price: 549.99,
      originalPrice: 649.99,
      rating: 4.9,
      reviewsCount: 89,
      stock: 8,
      isBestSeller: true,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Elevate your visual workstation and gaming rig with a breath-taking 32-inch curved Quantum OLED panel. 240Hz refresh rate, 0.03ms response time, and 99% DCI-P3 color gamut accuracy.",
      features: [
        "32-inch 4K UHD Quantum OLED 1800R Curve",
        "240Hz High Refresh Rate & 0.03ms (GtG) response time",
        "G-Sync & AMD FreeSync Premium Pro Certified",
        "99% DCI-P3 color space with factory calibration report",
        "HDMI 2.1, DisplayPort 1.4 & 90W USB-C Power Delivery"
      ],
      specs: {
        "Resolution": "3840 x 2160 (4K)",
        "Panel Type": "Quantum Dot OLED",
        "Refresh Rate": "240 Hz",
        "Response Time": "0.03 ms",
        "Ports": "2x HDMI 2.1, 1x DP 1.4, USB-C 90W"
      },
      colors: ["Obsidian Gray"]
    },
    {
      id: "prod-3",
      title: "NovaPulse Titanium Smartwatch Series 7",
      slug: "novapulse-titanium-smartwatch-series-7",
      category: "electronics",
      categoryName: "Electronics",
      price: 189.99,
      originalPrice: 229.99,
      rating: 4.7,
      reviewsCount: 215,
      stock: 25,
      isBestSeller: false,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Precision-machined aerospace titanium case with sapphire crystal display. Tracks ECG, SpO2, heart rate variability, sleep stages, and over 100 sports modes with dual-frequency GPS.",
      features: [
        "Grade 5 Titanium bezel with scratch-proof Sapphire glass",
        "Always-On Retina AMOLED display with 1000 nits peak brightness",
        "Medical-grade optical heart sensor, ECG, and blood oxygen tracking",
        "50-meter water resistance (5 ATM) with swim tracking",
        "7-day battery life with fast magnetic wireless dock"
      ],
      specs: {
        "Case Material": "Grade 5 Titanium",
        "Display": "1.43\" AMOLED 466x466",
        "Water Resistance": "50m (5 ATM)",
        "Battery": "Up to 7 days",
        "Sensors": "ECG, SpO2, Accelerometer, Barometer, GPS"
      },
      colors: ["Titanium Silver", "Space Gray", "Champagne Gold"]
    },
    {
      id: "prod-4",
      title: "AeroBook Pro 16\" M3 Silicon Laptop",
      slug: "aerobook-pro-16-m3-silicon-laptop",
      category: "electronics",
      categoryName: "Electronics",
      price: 1499.99,
      originalPrice: 1699.99,
      rating: 4.9,
      reviewsCount: 68,
      stock: 6,
      isBestSeller: true,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Engineered for creators and software engineers. Delivers mind-bending performance with 16-core CPU, 40-core GPU, 32GB unified memory, and up to 22 hours of real-world battery life.",
      features: [
        "Liquid Retina XDR display with 1600 nits peak HDR brightness",
        "32GB Unified Ultra-High Speed Memory & 1TB NVMe SSD",
        "Up to 22 hours battery endurance with intelligent power efficiency",
        "Six-speaker sound system with force-cancelling woofers and Dolby Atmos",
        "MagSafe 3, 3x Thunderbolt 4 ports, HDMI, and SDXC slot"
      ],
      specs: {
        "Processor": "16-Core M3 Silicon",
        "Memory": "32GB Unified Memory",
        "Storage": "1TB High-speed NVMe SSD",
        "Display": "16.2-inch Liquid Retina XDR",
        "Weight": "2.14 kg"
      },
      colors: ["Space Black", "Silver"]
    },
    {
      id: "prod-5",
      title: "SoundPulse Rugged Waterproof Speaker",
      slug: "soundpulse-rugged-waterproof-speaker",
      category: "electronics",
      categoryName: "Electronics",
      price: 69.99,
      originalPrice: 89.99,
      rating: 4.6,
      reviewsCount: 178,
      stock: 35,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Take 360-degree high fidelity audio anywhere. IP67 dustproof and waterproof rating means it survives being submerged in water or dropped in sand without missing a beat.",
      features: [
        "360-degree surround sound with dual passive bass radiators",
        "IP67 fully waterproof, dustproof, and shock-resistant design",
        "24 hours continuous playtime on a single charge",
        "True Wireless Stereo pairing: sync 2 speakers for stereo sound",
        "Built-in carabiner clip and ruggedized rubberized bumpers"
      ],
      specs: {
        "Output Power": "30W RMS",
        "Waterproof Rating": "IP67",
        "Battery Life": "24 Hours",
        "Bluetooth": "Version 5.3 (100ft range)"
      },
      colors: ["Forest Green", "Charcoal", "Ocean Coral"]
    },
    {
      id: "prod-6",
      title: "Urban Minimalist Waterproof Backpack",
      slug: "urban-minimalist-waterproof-backpack",
      category: "fashion",
      categoryName: "Fashion & Apparel",
      price: 79.99,
      originalPrice: 99.99,
      rating: 4.7,
      reviewsCount: 96,
      stock: 20,
      isBestSeller: true,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Crafted from recycled ballistic nylon with water-repellent coating. Features dedicated padded compartments for up to 16\" laptops, hidden anti-theft security pockets, and luggage pass-through strap.",
      features: [
        "Weatherproof matte polyurethane & recycled 1680D nylon shell",
        "Padded 16-inch laptop sleeve with suspended drop protection",
        "Expandable 20L to 26L rolltop design with magnetic Fidlock buckle",
        "Hidden passport pocket and USB pass-through port",
        "Ergonomic airflow back panel and contoured shoulder straps"
      ],
      specs: {
        "Capacity": "22 Liters",
        "Dimensions": "48 x 30 x 15 cm",
        "Weight": "850g",
        "Material": "1680D Recycled Nylon + PU Coating"
      },
      colors: ["Stealth Black", "Olive Drab", "Slate Gray"]
    },
    {
      id: "prod-7",
      title: "CloudStep Carbon Road Running Shoes",
      slug: "cloudstep-carbon-road-running-shoes",
      category: "fashion",
      categoryName: "Fashion & Apparel",
      price: 129.99,
      originalPrice: 159.99,
      rating: 4.8,
      reviewsCount: 134,
      stock: 15,
      isBestSeller: false,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Propel your marathon and 10k times with our dual-density supercritical nitrogen foam midsole embedded with a full-length carbon fiber propulsion plate.",
      features: [
        "Curved full-length carbon plate for maximum energy return",
        "Ultra-breathable engineered mono-mesh upper with targeted support",
        "Vibram Megagrip traction pads for wet and dry road surfaces",
        "Glove-like anatomical footbed reduces fatigue over long runs",
        "Featherlight construction at only 195g per shoe"
      ],
      specs: {
        "Drop": "8 mm",
        "Weight": "195g (Size 9)",
        "Stack Height": "38mm heel / 30mm forefoot",
        "Terrain": "Road / Track"
      },
      colors: ["Crimson Red", "Electric Volt", "Phantom Black"],
      sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"]
    },
    {
      id: "prod-8",
      title: "Classic Vintage Washed Denim Jacket",
      slug: "classic-vintage-washed-denim-jacket",
      category: "fashion",
      categoryName: "Fashion & Apparel",
      price: 99.99,
      originalPrice: 129.99,
      rating: 4.5,
      reviewsCount: 82,
      stock: 24,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80"
      ],
      description: "A timeless wardrobe staple made from 100% heavyweight organic cotton selvedge denim. Artfully hand-washed for a naturally worn-in look and relaxed silhouette.",
      features: [
        "100% Organic Cotton 13.5 oz Japanese Selvedge Denim",
        "Custom antique brass shank buttons with reinforced stitching",
        "Dual buttoned chest flap pockets and deep welt hand pockets",
        "Adjustable waist tabs for a tailored or relaxed fit"
      ],
      specs: {
        "Material": "100% Organic Cotton Denim",
        "Weight": "13.5 oz",
        "Care": "Machine wash cold inside out, line dry"
      },
      colors: ["Vintage Indigo", "Washed Charcoal", "Light Bleach"],
      sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
      id: "prod-9",
      title: "Polarized Aviator Titanium Sunglasses",
      slug: "polarized-aviator-titanium-sunglasses",
      category: "fashion",
      categoryName: "Fashion & Apparel",
      price: 64.99,
      originalPrice: 85.00,
      rating: 4.6,
      reviewsCount: 77,
      stock: 32,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Featherlight Japanese titanium frame with 7-layer polarized CR-39 optical lenses. Blocks 100% UVA/UVB rays while enhancing contrast and eliminating harsh glare.",
      features: [
        "100% UV400 Protection with anti-reflective back coating",
        "Super-elastic beta-titanium temples that never warp or snap",
        "Hypoallergenic medical silicone nose pads for zero slip",
        "Comes with magnetic folding leather case and microfiber cloth"
      ],
      specs: {
        "Lens Width": "58 mm",
        "Bridge": "14 mm",
        "Temple Length": "145 mm",
        "Weight": "18g"
      },
      colors: ["Gold / Green Lens", "Gunmetal / Smoke", "Rose Gold / Brown"]
    },
    {
      id: "prod-10",
      title: "BaristaCraft Espresso & Latte Machine",
      slug: "baristacraft-espresso-and-latte-machine",
      category: "home",
      categoryName: "Home & Living",
      price: 279.99,
      originalPrice: 349.99,
      rating: 4.9,
      reviewsCount: 164,
      stock: 12,
      isBestSeller: true,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Brew café-quality espresso, silky flat whites, and rich cappuccinos at home. Features a 15-bar Italian vibration pump, PID thermal temperature stability, and a commercial microfoam steam wand.",
      features: [
        "15-Bar Italian high-pressure pump for golden, velvety crema",
        "ThermoBlock rapid heating system: ready in under 45 seconds",
        "Commercial 360-degree stainless steel manual steam wand for latte art",
        "Integrated dual-wall 54mm portafilter for single & double shots",
        "Removable 1.8L BPA-free clear water tank with filtration cartridge"
      ],
      specs: {
        "Pump Pressure": "15 Bar",
        "Water Tank": "1.8 Liters",
        "Power": "1450 Watts",
        "Dimensions": "31 x 28 x 33 cm",
        "Body": "Brushed Stainless Steel"
      },
      colors: ["Stainless Steel", "Matte Truffle", "Cream White"]
    },
    {
      id: "prod-11",
      title: "ErgoPosture Pro Ergonomic Mesh Chair",
      slug: "ergoposture-pro-ergonomic-mesh-chair",
      category: "home",
      categoryName: "Home & Living",
      price: 369.99,
      originalPrice: 449.99,
      rating: 4.8,
      reviewsCount: 92,
      stock: 9,
      isBestSeller: false,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1580481077195-c3a82474c31c?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1580481077195-c3a82474c31c?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Engineered by orthopedic physical therapists to eliminate back strain during extended work sessions. Dynamic responsive lumbar support adjusts automatically as you recline.",
      features: [
        "Adaptive Lumbar Support with 4-zone spine curvature tracking",
        "CoolFlow breathable German elastomeric mesh resists sagging",
        "4D adjustable armrests (height, width, depth, and pivot angle)",
        "135-degree tilt recline with 3 lockable tension positions",
        "Heavy-duty aluminum alloy wheelbase certified up to 330 lbs"
      ],
      specs: {
        "Weight Capacity": "330 lbs (150 kg)",
        "Seat Height": "46 - 56 cm",
        "Base": "Reinforced Die-Cast Aluminum",
        "Warranty": "5-Year Structural Warranty"
      },
      colors: ["Carbon Black", "Space Gray Mesh", "Glacier White"]
    },
    {
      id: "prod-12",
      title: "AuraGlow Ambient Smart Desk Lamp",
      slug: "auraglow-ambient-smart-desk-lamp",
      category: "home",
      categoryName: "Home & Living",
      price: 59.99,
      originalPrice: 79.99,
      rating: 4.6,
      reviewsCount: 118,
      stock: 40,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Circadian-synced desk lamp that automatically shifts color temperature from crisp morning daylight to warm relaxing evening amber, reducing eye strain and boosting productivity.",
      features: [
        "Stepless dimming with CRI 95+ flicker-free high-index LEDs",
        "Dual light sources: direct glare-free work light + soft ambient back-glow",
        "Touch sensitive slider controls + smartphone app integration",
        "Built-in 15W wireless charging base for smartphones and earbuds"
      ],
      specs: {
        "Color Temp": "2700K - 6500K",
        "CRI": "Ra > 95",
        "Wireless Output": "15W Qi Fast Charging",
        "Lifespan": "50,000 Hours"
      },
      colors: ["Matte White", "Space Gray"]
    },
    {
      id: "prod-13",
      title: "Ceramic Artisan Pour-Over Coffee Set",
      slug: "ceramic-artisan-pour-over-coffee-set",
      category: "home",
      categoryName: "Home & Living",
      price: 39.99,
      originalPrice: 49.99,
      rating: 4.7,
      reviewsCount: 88,
      stock: 28,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Hand-thrown stoneware dripper paired with a 600ml borosilicate glass server. Spiral inner ridges guide water flow for optimal extraction and nuanced coffee flavor.",
      features: [
        "High-density stoneware retains heat during entire brew cycle",
        "Heat-resistant handblown borosilicate glass carafe with volume markers",
        "Includes 40 unbleached Japanese organic paper filters",
        "Dishwasher safe and BPA-free"
      ],
      specs: {
        "Capacity": "600 ml (2-4 cups)",
        "Material": "Stoneware Ceramic & Borosilicate Glass",
        "Compatibility": "Standard V60 02 Filters"
      },
      colors: ["Nordic Sandstone", "Matte Charcoal", "Sage Mist"]
    },
    {
      id: "prod-14",
      title: "KeyForge RGB Mechanical Keyboard",
      slug: "keyforge-rgb-mechanical-keyboard",
      category: "accessories",
      categoryName: "Accessories",
      price: 129.99,
      originalPrice: 159.99,
      rating: 4.8,
      reviewsCount: 204,
      stock: 17,
      isBestSeller: true,
      isFeatured: true,
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Custom hot-swappable gasket-mounted 75% wireless mechanical keyboard. Factory pre-lubed linear switches and double-shot PBT keycaps deliver an impossibly satisfying sound profile.",
      features: [
        "Gasket mount structure with 5 layers of acoustic dampening foam",
        "Hot-swappable PCB compatible with 3-pin and 5-pin MX switches",
        "Tri-mode connectivity: Low latency 2.4GHz, Bluetooth 5.2, and USB-C",
        "Multi-function programmable rotary CNC aluminum volume knob",
        "Per-key RGB illumination with south-facing LEDs and 22 lighting modes"
      ],
      specs: {
        "Layout": "75% (82 Keys)",
        "Switches": "Pre-lubed Gateron Yellow Pro Linear",
        "Battery": "4000 mAh (up to 200 hours backlight off)",
        "Weight": "980g"
      },
      colors: ["Retro Beige", "Dark Knight", "Cyberpunk Neon"]
    },
    {
      id: "prod-15",
      title: "MagSnap 3-in-1 Fast Wireless Charging Station",
      slug: "magsnap-3-in-1-fast-wireless-charging-station",
      category: "accessories",
      categoryName: "Accessories",
      price: 54.99,
      originalPrice: 69.99,
      rating: 4.7,
      reviewsCount: 153,
      stock: 31,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Simultaneously fast-charge your phone, smartwatch, and wireless earbuds in one sleek, space-saving architectural stand. Features strong magnetic alignment and foldable travel design.",
      features: [
        "Simultaneous 15W phone, 5W smartwatch, and 5W earbud charging",
        "Industrial CNC aluminum hinge folds completely flat for travel",
        "Built-in foreign object detection, surge protection, and temperature control",
        "Includes 30W GaN PD wall adapter and braided USB-C cable"
      ],
      specs: {
        "Total Output": "25 Watts",
        "Compatibility": "Qi & MagSafe enabled devices",
        "Material": "Anodized Aluminum & Soft Silicone",
        "Weight": "210g"
      },
      colors: ["Space Gray", "Silver", "Alpine White"]
    },
    {
      id: "prod-16",
      title: "Precision Aluminum Laptop Stand",
      slug: "precision-aluminum-laptop-stand",
      category: "accessories",
      categoryName: "Accessories",
      price: 34.99,
      originalPrice: 44.99,
      rating: 4.6,
      reviewsCount: 95,
      stock: 45,
      isBestSeller: false,
      isFeatured: false,
      image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80"
      ],
      description: "Ergonomically raises your laptop screen by 6 inches to eye level, preventing neck strain and improving posture. Crafted from a single piece of sandblasted aircraft-grade aluminum.",
      features: [
        "Raises screen 6 inches to optimal ergonomic eye height",
        "Open-air design maximizes laptop airflow and prevents thermal throttling",
        "Anti-skid silicone pads hold laptop securely and prevent scratches",
        "Integrated cable management loop keeps desk organized and clutter-free"
      ],
      specs: {
        "Compatibility": "All laptops 10\" to 17.3\"",
        "Material": "Sandblasted Anodized Aluminum (4mm thick)",
        "Weight": "420g"
      },
      colors: ["Silver", "Space Gray", "Midnight"]
    }
  ],
  categories: [
    { id: "all", name: "All Products", icon: "grid" },
    { id: "electronics", name: "Electronics", icon: "cpu", count: 5 },
    { id: "fashion", name: "Fashion & Apparel", icon: "tag", count: 4 },
    { id: "home", name: "Home & Living", icon: "home", count: 4 },
    { id: "accessories", name: "Accessories", icon: "watch", count: 3 }
  ],
  coupons: [
    { code: "SAVE10", discountPercent: 10, minSpend: 0, description: "10% off any order" },
    { code: "SUPER20", discountPercent: 20, minSpend: 100, description: "20% off orders over $100" },
    { code: "FREESHIP", freeShipping: true, minSpend: 0, description: "Free standard shipping" },
    { code: "WELCOME50", discountFixed: 50, minSpend: 250, description: "$50 off orders over $250" }
  ],
  orders: [
    {
      id: "ORD-9281",
      createdAt: "2026-11-10T14:32:00.000Z",
      customer: {
        fullName: "Sarah Jenkins",
        email: "sarah.j@example.com",
        phone: "+1 (555) 234-5678",
        address: "742 Evergreen Terrace",
        city: "Seattle",
        state: "WA",
        zip: "98101",
        country: "United States"
      },
      items: [
        {
          id: "prod-1",
          title: "Apex ANC Wireless Headphones",
          price: 249.99,
          quantity: 1,
          selectedColor: "Matte Black",
          image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
        },
        {
          id: "prod-15",
          title: "MagSnap 3-in-1 Fast Wireless Charging Station",
          price: 54.99,
          quantity: 1,
          selectedColor: "Space Gray",
          image: "https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=800&q=80"
        }
      ],
      subtotal: 304.98,
      shipping: 0,
      tax: 24.40,
      discount: 30.50,
      couponCode: "SAVE10",
      total: 298.88,
      shippingMethod: "Standard Express (Free)",
      paymentMethod: "Credit Card (ending in •••• 4242)",
      status: "Delivered",
      timeline: [
        { status: "Order Placed", date: "2026-11-10T14:32:00.000Z", completed: true },
        { status: "Processing", date: "2026-11-10T15:10:00.000Z", completed: true },
        { status: "Shipped", date: "2026-11-11T09:20:00.000Z", completed: true },
        { status: "Delivered", date: "2026-11-12T11:45:00.000Z", completed: true }
      ]
    },
    {
      id: "ORD-9282",
      createdAt: "2026-11-11T18:15:00.000Z",
      customer: {
        fullName: "Marcus Vance",
        email: "marcus.v@example.com",
        phone: "+1 (555) 876-5432",
        address: "120 Market Street, Suite 400",
        city: "San Francisco",
        state: "CA",
        zip: "94105",
        country: "United States"
      },
      items: [
        {
          id: "prod-10",
          title: "BaristaCraft Espresso & Latte Machine",
          price: 279.99,
          quantity: 1,
          selectedColor: "Stainless Steel",
          image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80"
        }
      ],
      subtotal: 279.99,
      shipping: 0,
      tax: 22.40,
      discount: 0,
      couponCode: null,
      total: 302.39,
      shippingMethod: "Standard Express (Free)",
      paymentMethod: "UPI / Instant Pay",
      status: "Shipped",
      timeline: [
        { status: "Order Placed", date: "2026-11-11T18:15:00.000Z", completed: true },
        { status: "Processing", date: "2026-11-11T19:00:00.000Z", completed: true },
        { status: "Shipped", date: "2026-11-12T08:30:00.000Z", completed: true },
        { status: "Delivered", date: null, completed: false }
      ]
    },
    {
      id: "ORD-9283",
      createdAt: "2026-11-12T10:05:00.000Z",
      customer: {
        fullName: "Elena Rostova",
        email: "elena.r@example.com",
        phone: "+1 (555) 432-1098",
        address: "55 Wall Street, Apt 14B",
        city: "New York",
        state: "NY",
        zip: "10005",
        country: "United States"
      },
      items: [
        {
          id: "prod-14",
          title: "KeyForge RGB Mechanical Keyboard",
          price: 129.99,
          quantity: 1,
          selectedColor: "Retro Beige",
          image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80"
        },
        {
          id: "prod-16",
          title: "Precision Aluminum Laptop Stand",
          price: 34.99,
          quantity: 1,
          selectedColor: "Space Gray",
          image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80"
        }
      ],
      subtotal: 164.98,
      shipping: 0,
      tax: 13.20,
      discount: 33.00,
      couponCode: "SUPER20",
      total: 145.18,
      shippingMethod: "Standard Express (Free)",
      paymentMethod: "Credit Card (ending in •••• 9812)",
      status: "Processing",
      timeline: [
        { status: "Order Placed", date: "2026-11-12T10:05:00.000Z", completed: true },
        { status: "Processing", date: "2026-11-12T10:45:00.000Z", completed: true },
        { status: "Shipped", date: null, completed: false },
        { status: "Delivered", date: null, completed: false }
      ]
    }
  ],
  reviews: {
    "prod-1": [
      { id: "rev-1", name: "David K.", rating: 5, date: "2026-10-14", title: "Best ANC headphones I've ever owned!", comment: "The active noise cancellation is practically magic on flights. Battery lasts all week.", verified: true },
      { id: "rev-2", name: "Jessica M.", rating: 5, date: "2026-10-28", title: "Insanely comfortable cushions", comment: "I wear these 8 hours a day for coding and Zoom meetings. No ear fatigue whatsoever.", verified: true },
      { id: "rev-3", name: "Alex R.", rating: 4, date: "2026-11-02", title: "Crisp highs and punchy bass", comment: "Sound quality is 10/10. Only minor thing is the companion app is a little simple, but headphones themselves are top tier.", verified: true }
    ],
    "prod-2": [
      { id: "rev-4", name: "Liam B.", rating: 5, date: "2026-10-22", title: "Mind-blowing colors and zero lag", comment: "The OLED contrast is unbelievable. Once you game at 240Hz on an OLED you can never go back.", verified: true }
    ],
    "prod-10": [
      { id: "rev-5", name: "Claire T.", rating: 5, date: "2026-11-05", title: "Saved me hundreds on coffee shops", comment: "Makes authentic creamy espresso and the steam wand whips up silky microfoam easily. Worth every penny.", verified: true }
    ]
  }
};

function seedDatabase(force = false) {
  if (!fs.existsSync(DB_PATH) || force) {
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
    console.log(`[Seed] Database initialized at ${DB_PATH}`);
  } else {
    console.log(`[Seed] Database already exists at ${DB_PATH}`);
  }
  return initialData;
}

if (require.main === module) {
  seedDatabase(true);
}

module.exports = { seedDatabase, initialData };
