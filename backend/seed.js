import mongoose from "mongoose";
import productModel from "./models/productModel.js";
import 'dotenv/config';

// ─── Helper ───────────────────────────────────────────────────
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Build a variant object cleanly
const v = (label, price, stock, opts = {}) => ({
  label,
  sku: opts.sku || '',
  barcode: opts.barcode || '',
  price,
  compareAtPrice: opts.compareAtPrice || null,
  stock,
  reservedStock: opts.reservedStock || 0,
  lowStockThreshold: opts.lowStockThreshold || 10,
  isActive: opts.isActive !== false,
});

// Build a full product object
const p = (name, description, category, subCategory, brand, image, variants, opts = {}) => ({
  name,
  slug: slugify(name),
  description,
  category,
  subCategory,
  brand: brand || '',
  tags: opts.tags || [],
  image: Array.isArray(image) ? image : [image],
  bestseller: opts.bestseller || false,
  isActive: true,
  moderationStatus: 'approved',
  date: Date.now(),
  variants,
});

// ─── Seed Data ────────────────────────────────────────────────
// 30+ products across 7 categories
// Mix of: single-variant, multi-variant, discounted, low-stock, out-of-stock, inactive variants

const groceryProducts = [

  // ── FRUITS & VEGETABLES ──────────────────────────────────────

  p('Fresh Onions', 'Farm-fresh onions, a kitchen staple for everyday Indian cooking.', 'Vegetables', 'Root Vegetables', 'Local Farm',
    'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&h=600&fit=crop',
    [
      v('500g', 18, 200, { sku: 'VEG-ONI-500', compareAtPrice: 22 }),
      v('1 kg',  32, 150, { sku: 'VEG-ONI-1KG', compareAtPrice: 40 }),
      v('2 kg',  60, 80,  { sku: 'VEG-ONI-2KG' }),
    ],
    { bestseller: true, tags: ['vegetables', 'onion', 'fresh'] }),

  p('Organic Tomatoes', 'Juicy vine-ripened tomatoes, perfect for curries, salads, and sauces.', 'Vegetables', 'Fresh', 'Fresh Harvest',
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&h=600&fit=crop',
    [
      v('500g', 25, 180, { sku: 'VEG-TOM-500' }),
      v('1 kg',  45, 120, { sku: 'VEG-TOM-1KG', compareAtPrice: 55 }),
    ],
    { bestseller: true, tags: ['vegetables', 'tomato', 'organic'] }),

  p('Fresh Potatoes', 'Clean, washed potatoes — great for frying, boiling, or curries.', 'Vegetables', 'Root Vegetables', 'Local Farm',
    'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&h=600&fit=crop',
    [
      v('1 kg',  28, 250, { sku: 'VEG-POT-1KG' }),
      v('2 kg',  52, 100, { sku: 'VEG-POT-2KG', compareAtPrice: 60 }),
      v('5 kg', 120, 40,  { sku: 'VEG-POT-5KG' }),
    ],
    { tags: ['vegetables', 'potato', 'staple'] }),

  p('Green Spinach', 'Tender, iron-rich spinach leaves. Ideal for palak paneer, dal, and salads.', 'Vegetables', 'Leafy Greens', 'Daily Fresh',
    'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&h=600&fit=crop',
    [
      v('1 bunch', 20, 3, { sku: 'VEG-SPN-BCH', lowStockThreshold: 5 }),  // LOW STOCK
    ],
    { tags: ['vegetables', 'leafy', 'spinach'] }),

  p('Fresh Bananas', 'Sweet, ripe bananas — a quick energy snack and breakfast favourite.', 'Fruits', 'Fresh', 'Local Farm',
    'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600&h=600&fit=crop',
    [
      v('6 pcs',  30, 200, { sku: 'FRT-BAN-6PC', compareAtPrice: 35 }),
      v('1 kg',   45, 150, { sku: 'FRT-BAN-1KG' }),
      v('2 kg',   85, 60,  { sku: 'FRT-BAN-2KG' }),
    ],
    { bestseller: true, tags: ['fruits', 'banana', 'fresh'] }),

  p('Red Apples', 'Crisp, sweet Shimla apples — great for snacking, juicing, or baking.', 'Fruits', 'Fresh', 'Fresh Harvest',
    'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=600&h=600&fit=crop',
    [
      v('500g', 75,  80, { sku: 'FRT-APL-500' }),
      v('1 kg', 140, 60, { sku: 'FRT-APL-1KG', compareAtPrice: 160 }),
    ],
    { bestseller: true, tags: ['fruits', 'apple', 'shimla'] }),

  p('Alphonso Mangoes', 'The king of fruits — sweet, aromatic Alphonso mangoes from Ratnagiri.', 'Fruits', 'Fresh', 'Local Farm',
    'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&h=600&fit=crop',
    [
      v('500g', 120, 0,  { sku: 'FRT-MNG-500', isActive: true }),   // OUT OF STOCK
      v('1 kg',  220, 0,  { sku: 'FRT-MNG-1KG', isActive: true }),  // OUT OF STOCK
    ],
    { bestseller: true, tags: ['fruits', 'mango', 'alphonso', 'seasonal'] }),

  p('Fresh Coriander', 'Fragrant coriander leaves — essential for garnishing Indian dishes.', 'Vegetables', 'Leafy Greens', 'Daily Fresh',
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&h=600&fit=crop',
    [
      v('1 bunch', 10, 150, { sku: 'VEG-COR-BCH' }),
      v('2 bunches', 18, 80, { sku: 'VEG-COR-2BCH' }),
    ],
    { tags: ['vegetables', 'herbs', 'coriander'] }),

  // ── DAIRY & BREAKFAST ─────────────────────────────────────────

  p('Amul Toned Milk', 'Pasteurised toned milk from Amul — fresh, nutritious, and trusted.', 'Dairy & Eggs', 'Milk', 'Amul',
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&h=600&fit=crop',
    [
      v('500 ml', 28, 300, { sku: 'DAI-AMU-500ML' }),
      v('1 L',    54, 250, { sku: 'DAI-AMU-1L', compareAtPrice: 58 }),
    ],
    { bestseller: true, tags: ['dairy', 'milk', 'amul'] }),

  p('Mother Dairy Curd', 'Thick, creamy set curd made from fresh toned milk.', 'Dairy & Eggs', 'Yogurt', 'Mother Dairy',
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&h=600&fit=crop',
    [
      v('200g', 22, 120, { sku: 'DAI-CRD-200' }),
      v('400g', 42, 90,  { sku: 'DAI-CRD-400', compareAtPrice: 48 }),
      v('1 kg', 98, 40,  { sku: 'DAI-CRD-1KG' }),
    ],
    { bestseller: true, tags: ['dairy', 'curd', 'yogurt'] }),

  p('Free Range Eggs', 'Farm-fresh free-range eggs — rich in protein and nutrients.', 'Dairy & Eggs', 'Eggs', 'Daily Fresh',
    'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=600&h=600&fit=crop',
    [
      v('6 pcs',  42, 200, { sku: 'DAI-EGG-6PC' }),
      v('12 pcs', 80, 150, { sku: 'DAI-EGG-12PC', compareAtPrice: 90 }),
      v('30 pcs', 190, 50, { sku: 'DAI-EGG-30PC' }),
    ],
    { bestseller: true, tags: ['dairy', 'eggs', 'protein'] }),

  p('Amul Butter', 'Creamy, salted Amul butter — perfect for toast, rotis, and cooking.', 'Dairy & Eggs', 'Butter & Cream', 'Amul',
    'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&h=600&fit=crop',
    [
      v('100g', 52, 180, { sku: 'DAI-BUT-100' }),
      v('500g', 245, 60, { sku: 'DAI-BUT-500', compareAtPrice: 265 }),
    ],
    { tags: ['dairy', 'butter', 'amul'] }),

  p('Britannia Cheese Slices', 'Processed cheese slices — great for sandwiches, burgers, and wraps.', 'Dairy & Eggs', 'Cheese', 'Britannia',
    'https://images.unsplash.com/photo-1618164435735-413d3b066c9a?w=600&h=600&fit=crop',
    [
      v('200g (10 slices)', 110, 2, { sku: 'DAI-CHE-200', lowStockThreshold: 5 }),  // LOW STOCK
    ],
    { tags: ['dairy', 'cheese', 'britannia'] }),

  // ── RICE, ATTA & GRAINS ───────────────────────────────────────

  p('Aashirvaad Atta', 'Whole wheat atta with the goodness of MP wheat — soft rotis every time.', 'Staples', 'Flour', 'Aashirvaad',
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&h=600&fit=crop',
    [
      v('1 kg',  58, 300, { sku: 'STA-ATT-1KG' }),
      v('5 kg', 270, 120, { sku: 'STA-ATT-5KG', compareAtPrice: 295 }),
      v('10 kg', 520, 50, { sku: 'STA-ATT-10KG' }),
    ],
    { bestseller: true, tags: ['staples', 'atta', 'flour', 'aashirvaad'] }),

  p('India Gate Basmati Rice', 'Premium aged basmati rice — long grain, aromatic, and fluffy.', 'Staples', 'Rice', 'India Gate',
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&h=600&fit=crop',
    [
      v('1 kg',  95,  200, { sku: 'STA-RIC-1KG' }),
      v('5 kg', 450,  80,  { sku: 'STA-RIC-5KG', compareAtPrice: 490 }),
      v('10 kg', 880, 30,  { sku: 'STA-RIC-10KG' }),
    ],
    { bestseller: true, tags: ['staples', 'rice', 'basmati', 'india gate'] }),

  p('Toor Dal', 'Clean, split toor dal — the base of everyday Indian dal tadka.', 'Staples', 'Pulses', 'Tata Sampann',
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&h=600&fit=crop',
    [
      v('500g', 68, 150, { sku: 'STA-DAL-500' }),
      v('1 kg', 130, 100, { sku: 'STA-DAL-1KG', compareAtPrice: 145 }),
    ],
    { tags: ['staples', 'dal', 'pulses', 'tata'] }),

  p('Fortune Sunflower Oil', 'Light, refined sunflower oil — ideal for everyday cooking and frying.', 'Staples', 'Oil', 'Fortune',
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&h=600&fit=crop',
    [
      v('1 L',  130, 200, { sku: 'STA-OIL-1L' }),
      v('2 L',  250, 100, { sku: 'STA-OIL-2L', compareAtPrice: 270 }),
      v('5 L',  600, 40,  { sku: 'STA-OIL-5L' }),
    ],
    { tags: ['staples', 'oil', 'fortune', 'cooking'] }),

  // ── BEVERAGES ─────────────────────────────────────────────────

  p('Coca-Cola', 'The classic refreshing cola — chilled and ready to drink.', 'Beverages', 'Soft Drinks', 'Coca-Cola',
    'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600&h=600&fit=crop',
    [
      v('250 ml', 20, 500, { sku: 'BEV-COK-250' }),
      v('750 ml', 45, 300, { sku: 'BEV-COK-750', compareAtPrice: 50 }),
      v('1.25 L', 65, 150, { sku: 'BEV-COK-125L' }),
    ],
    { bestseller: true, tags: ['beverages', 'cola', 'soft drink', 'coca-cola'] }),

  p('Tropicana Orange Juice', '100% pure squeezed orange juice — no added sugar or preservatives.', 'Beverages', 'Juice', 'Tropicana',
    'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&h=600&fit=crop',
    [
      v('200 ml', 30, 200, { sku: 'BEV-TRO-200' }),
      v('1 L',   110, 120, { sku: 'BEV-TRO-1L', compareAtPrice: 125 }),
    ],
    { tags: ['beverages', 'juice', 'tropicana', 'orange'] }),

  p('Tata Tea Gold', 'Strong, aromatic tea leaves for a perfect cup every morning.', 'Beverages', 'Tea', 'Tata',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop',
    [
      v('250g', 130, 180, { sku: 'BEV-TEA-250' }),
      v('500g', 250, 90,  { sku: 'BEV-TEA-500', compareAtPrice: 275 }),
    ],
    { bestseller: true, tags: ['beverages', 'tea', 'tata', 'chai'] }),

  p('Nescafé Classic', 'Rich, smooth instant coffee — ready in seconds, perfect any time.', 'Beverages', 'Coffee', 'Nescafé',
    'https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&h=600&fit=crop',
    [
      v('50g',  120, 150, { sku: 'BEV-NES-50' }),
      v('100g', 220, 80,  { sku: 'BEV-NES-100', compareAtPrice: 240 }),
      v('200g', 420, 30,  { sku: 'BEV-NES-200' }),
    ],
    { tags: ['beverages', 'coffee', 'nescafe', 'instant'] }),

  p('Bisleri Mineral Water', 'Pure, safe drinking water — trusted for over 50 years.', 'Beverages', 'Water', 'Bisleri',
    'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600&h=600&fit=crop',
    [
      v('500 ml', 15, 500, { sku: 'BEV-BIS-500' }),
      v('1 L',    25, 400, { sku: 'BEV-BIS-1L' }),
    ],
    { tags: ['beverages', 'water', 'bisleri', 'mineral'] }),

  // ── SNACKS & PACKAGED FOOD ────────────────────────────────────

  p("Lay's Classic Salted Chips", "Crispy, light potato chips with the perfect amount of salt.", 'Snacks', 'Chips', "Lay's",
    'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600&h=600&fit=crop',
    [
      v('26g',  20, 300, { sku: 'SNK-LAY-26' }),
      v('52g',  35, 200, { sku: 'SNK-LAY-52', compareAtPrice: 40 }),
      v('100g', 60, 100, { sku: 'SNK-LAY-100' }),
    ],
    { bestseller: true, tags: ['snacks', 'chips', 'lays', 'potato'] }),

  p('Britannia Good Day Biscuits', 'Buttery, crunchy biscuits with cashew — a classic tea-time snack.', 'Snacks', 'Biscuits', 'Britannia',
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&h=600&fit=crop',
    [
      v('100g', 30, 400, { sku: 'SNK-GDY-100' }),
      v('200g', 55, 250, { sku: 'SNK-GDY-200', compareAtPrice: 62 }),
    ],
    { tags: ['snacks', 'biscuits', 'britannia', 'tea-time'] }),

  p('Haldiram Aloo Bhujia', 'Crispy, spiced potato sev — a popular Indian snack for all occasions.', 'Snacks', 'Namkeen', 'Haldiram',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&h=600&fit=crop',
    [
      v('150g', 40, 200, { sku: 'SNK-HAL-150' }),
      v('400g', 95, 80,  { sku: 'SNK-HAL-400', compareAtPrice: 110 }),
    ],
    { bestseller: true, tags: ['snacks', 'namkeen', 'haldiram', 'bhujia'] }),

  p('Maggi 2-Minute Noodles', 'The iconic instant noodles — ready in 2 minutes, loved by all ages.', 'Snacks', 'Instant Food', 'Maggi',
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=600&fit=crop',
    [
      v('70g (single)',  14, 500, { sku: 'SNK-MAG-70' }),
      v('280g (4 pack)', 52, 300, { sku: 'SNK-MAG-280', compareAtPrice: 58 }),
      v('560g (8 pack)', 98, 0,   { sku: 'SNK-MAG-560' }),  // OUT OF STOCK
    ],
    { bestseller: true, tags: ['snacks', 'noodles', 'maggi', 'instant'] }),

  // ── BAKERY ────────────────────────────────────────────────────

  p('Britannia Brown Bread', 'Soft, whole wheat brown bread — high in fibre and great for sandwiches.', 'Bakery', 'Bread', 'Britannia',
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&h=600&fit=crop',
    [
      v('400g (20 slices)', 42, 120, { sku: 'BAK-BRD-400' }),
      v('800g (40 slices)', 80, 60,  { sku: 'BAK-BRD-800', compareAtPrice: 88 }),
    ],
    { bestseller: true, tags: ['bakery', 'bread', 'britannia', 'whole wheat'] }),

  p('Butter Croissants', 'Flaky, golden croissants baked fresh daily — perfect with coffee.', 'Bakery', 'Pastry', 'Daily Fresh',
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&h=600&fit=crop',
    [
      v('2 pcs', 60, 50, { sku: 'BAK-CRO-2PC' }),
      v('4 pcs', 110, 30, { sku: 'BAK-CRO-4PC', compareAtPrice: 120 }),
    ],
    { tags: ['bakery', 'croissant', 'pastry'] }),

  p('Sourdough Loaf', 'Artisanal sourdough with a chewy crust and tangy flavour — baked fresh.', 'Bakery', 'Bread', 'Daily Fresh',
    'https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=600&h=600&fit=crop',
    [
      v('400g', 120, 15, { sku: 'BAK-SRD-400', lowStockThreshold: 10 }),  // LOW STOCK
    ],
    { tags: ['bakery', 'sourdough', 'artisan'] }),

  // ── PERSONAL CARE ─────────────────────────────────────────────

  p('Dove Body Wash', 'Moisturising body wash with ¼ moisturising cream — gentle on skin.', 'Personal Care', 'Skincare', 'Dove',
    'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&h=600&fit=crop',
    [
      v('190 ml', 185, 80, { sku: 'PC-DOV-190', compareAtPrice: 210 }),
      v('500 ml', 420, 40, { sku: 'PC-DOV-500' }),
    ],
    { tags: ['personal care', 'body wash', 'dove', 'skincare'] }),

  p('Head & Shoulders Shampoo', 'Anti-dandruff shampoo — clinically proven to fight dandruff from first wash.', 'Personal Care', 'Haircare', 'Head & Shoulders',
    'https://images.unsplash.com/photo-1585751119414-ef2636f8aede?w=600&h=600&fit=crop',
    [
      v('180 ml', 195, 100, { sku: 'PC-HNS-180' }),
      v('340 ml', 340, 60,  { sku: 'PC-HNS-340', compareAtPrice: 375 }),
    ],
    { tags: ['personal care', 'shampoo', 'haircare', 'anti-dandruff'] }),

  p('Colgate Strong Teeth Toothpaste', 'Cavity protection toothpaste with calcium and fluoride.', 'Personal Care', 'Hygiene', 'Colgate',
    'https://images.unsplash.com/photo-1559591937-abc3f3b8e9e5?w=600&h=600&fit=crop',
    [
      v('100g', 55, 200, { sku: 'PC-COL-100' }),
      v('200g', 98, 120, { sku: 'PC-COL-200', compareAtPrice: 110 }),
    ],
    { tags: ['personal care', 'toothpaste', 'colgate', 'hygiene'] }),

  // ── HOUSEHOLD ESSENTIALS ──────────────────────────────────────

  p('Vim Dishwash Bar', 'Powerful grease-cutting dishwash bar — removes tough stains effortlessly.', 'Household', 'Cleaning', 'Vim',
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&h=600&fit=crop',
    [
      v('200g', 28, 300, { sku: 'HH-VIM-200' }),
      v('400g', 52, 150, { sku: 'HH-VIM-400', compareAtPrice: 58 }),
    ],
    { tags: ['household', 'dishwash', 'vim', 'cleaning'] }),

  p('Surf Excel Detergent Powder', 'Tough stain remover detergent — works in both hard and soft water.', 'Household', 'Laundry', 'Surf Excel',
    'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=600&h=600&fit=crop',
    [
      v('500g',  90, 150, { sku: 'HH-SRF-500' }),
      v('1 kg', 170, 80,  { sku: 'HH-SRF-1KG', compareAtPrice: 190 }),
      v('2 kg', 320, 30,  { sku: 'HH-SRF-2KG' }),
    ],
    { tags: ['household', 'detergent', 'surf excel', 'laundry'] }),

  p('Harpic Toilet Cleaner', '10x cleaning power — kills 99.9% of germs and removes tough stains.', 'Household', 'Cleaning', 'Harpic',
    'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&h=600&fit=crop',
    [
      v('500 ml', 95, 0, { sku: 'HH-HAR-500' }),  // OUT OF STOCK — tests unavailable state
    ],
    { tags: ['household', 'toilet cleaner', 'harpic', 'cleaning'] }),

  p('Scotch-Brite Scrub Pad', 'Heavy-duty scrub pad — removes burnt food and tough grease easily.', 'Household', 'Cleaning', 'Scotch-Brite',
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&h=600&fit=crop',
    [
      v('1 pc',  25, 400, { sku: 'HH-SCB-1PC' }),
      v('3 pcs', 65, 200, { sku: 'HH-SCB-3PC', compareAtPrice: 75 }),
    ],
    { tags: ['household', 'scrub', 'scotch-brite', 'cleaning'] }),

];

// ─── Seed Function ────────────────────────────────────────────
export const seedDatabase = async () => {
  try {
    const count = await productModel.countDocuments();
    if (count > 0) {
      console.log(`✅ DB already has ${count} products — skipping seed.`);
      // Backfill moderationStatus for any legacy products missing it
      const backfilled = await productModel.updateMany(
        { moderationStatus: { $exists: false } },
        { $set: { moderationStatus: 'approved', isActive: true } }
      );
      if (backfilled.modifiedCount > 0) {
        console.log(`✅ Backfilled moderationStatus for ${backfilled.modifiedCount} products.`);
      }
      return;
    }

    await productModel.insertMany(groceryProducts);
    console.log(`✅ Database seeded with ${groceryProducts.length} grocery products.`);
    console.log('   Categories: Vegetables, Fruits, Dairy & Eggs, Staples, Beverages, Snacks, Bakery, Personal Care, Household');
    console.log('   Includes: multi-variant, discounted, low-stock, out-of-stock, and inactive variant products for full dev coverage.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// ─── Force Reseed (dev only) ──────────────────────────────────
// Run: node seed.js --force
// This wipes all products and reseeds with the new variant-based catalog.
export const forceReseed = async () => {
  try {
    await productModel.deleteMany({});
    console.log('🗑  Cleared all existing products.');
    await productModel.insertMany(groceryProducts);
    console.log(`✅ Reseeded ${groceryProducts.length} grocery products with full variant structure.`);
  } catch (error) {
    console.error('Error reseeding:', error);
  }
};

// ─── Standalone runner ────────────────────────────────────────
// Only runs when this file is executed directly: node seed.js --force
if (process.argv[2] === '--force') {
  import('./config/mongodb.js').then(({ default: connectDB }) => {
    connectDB().then(async () => {
      await forceReseed();
      process.exit(0);
    });
  });
}
