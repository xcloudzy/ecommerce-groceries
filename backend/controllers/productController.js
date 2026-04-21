import { v2 as cloudinary } from 'cloudinary';
import productModel from '../models/productModel.js';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// ─── Add product with variants ────────────────────────────────
const addProduct = async (req, res) => {
  try {
    const { name, description, category, subCategory, brand, tags, bestseller, variants } = req.body;

    const images = ['image1','image2','image3','image4']
      .map(k => req.files?.[k]?.[0])
      .filter(Boolean);

    const imagesUrl = await Promise.all(
      images.map(f => cloudinary.uploader.upload(f.path, { resource_type: 'image' }).then(r => r.secure_url))
    );

    const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : (variants || []);
    if (!parsedVariants.length) return res.json({ success: false, message: 'At least one variant is required' });

    const product = new productModel({
      name,
      slug: slugify(name),
      description,
      category,
      subCategory,
      brand: brand || '',
      tags: tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [],
      bestseller: bestseller === 'true' || bestseller === true,
      image: imagesUrl,
      isActive: true,
      moderationStatus: 'approved',
      date: Date.now(),
      variants: parsedVariants.map(v => ({
        label: v.label,
        sku: v.sku || '',
        barcode: v.barcode || '',
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        stock: Number(v.stock) || 0,
        lowStockThreshold: Number(v.lowStockThreshold) || 10,
        isActive: v.isActive !== false,
      })),
    });

    await product.save();
    res.json({ success: true, message: 'Product added', product });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// ─── Edit product ─────────────────────────────────────────────
const editProduct = async (req, res) => {
  try {
    const { id, name, description, category, subCategory, brand, tags, bestseller, isActive, existingImages, variants } = req.body;

    const updates = {};
    if (name !== undefined)        { updates.name = name; updates.slug = slugify(name); }
    if (description !== undefined) updates.description = description;
    if (category !== undefined)    updates.category = category;
    if (subCategory !== undefined) updates.subCategory = subCategory;
    if (brand !== undefined)       updates.brand = brand;
    if (tags !== undefined)        updates.tags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    if (bestseller !== undefined)  updates.bestseller = bestseller === 'true' || bestseller === true;
    if (isActive !== undefined)    updates.isActive = isActive === 'true' || isActive === true;

    if (variants !== undefined) {
      const parsed = typeof variants === 'string' ? JSON.parse(variants) : variants;
      updates.variants = parsed.map(v => ({
        _id: v._id || undefined,
        label: v.label,
        sku: v.sku || '',
        barcode: v.barcode || '',
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        stock: Number(v.stock) || 0,
        lowStockThreshold: Number(v.lowStockThreshold) || 10,
        isActive: v.isActive !== false,
      }));
    }

    // Images
    const newImages = [];
    for (const key of ['image1','image2','image3','image4']) {
      if (req.files?.[key]?.[0]) {
        const result = await cloudinary.uploader.upload(req.files[key][0].path, { resource_type: 'image' });
        newImages.push(result.secure_url);
      }
    }
    if (newImages.length > 0) {
      updates.image = newImages;
    } else if (existingImages !== undefined) {
      const parsed = typeof existingImages === 'string' ? JSON.parse(existingImages) : existingImages;
      if (Array.isArray(parsed) && parsed.length > 0) updates.image = parsed;
    }

    const product = await productModel.findByIdAndUpdate(id, updates, { new: true });
    if (!product) return res.json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product updated', product });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// ─── List products ────────────────────────────────────────────
const listProduct = async (req, res) => {
  try {
    const { category } = req.query;
    const query = {};
    if (category) query.category = category;

    if (!req.query.adminAll) {
      query.isActive = true;
      query.$or = [
        { moderationStatus: 'approved' },
        { moderationStatus: { $exists: false } },
        { moderationStatus: null },
      ];
    }

    const products = await productModel.find(query).sort({ date: -1 });

    // Normalize: ensure every product has a variants array (migrate legacy flat products)
    const normalized = products.map(p => {
      const obj = p.toObject();
      if (!obj.variants || obj.variants.length === 0) {
        // stock field may be null (schema default) — treat null as "in stock" for legacy products
        const legacyStock = obj.stock != null ? obj.stock : 999;
        if (obj.sizes && obj.sizes.length > 1) {
          obj.variants = obj.sizes.map((s, i) => ({
            _id: `${obj._id}_${i}`,
            label: s,
            sku: obj.sku ? `${obj.sku}-${i}` : '',
            price: obj.price || 0,
            compareAtPrice: obj.salePrice || null,
            stock: i === 0 ? legacyStock : legacyStock,
            lowStockThreshold: obj.lowStockThreshold || 10,
            isActive: true,
          }));
        } else {
          obj.variants = [{
            _id: `${obj._id}_default`,
            label: obj.sizes?.[0] || '1 Unit',
            sku: obj.sku || '',
            price: obj.price || 0,
            compareAtPrice: obj.salePrice || null,
            stock: legacyStock,
            lowStockThreshold: obj.lowStockThreshold || 10,
            isActive: true,
          }];
        }
      }
      return obj;
    });

    res.json({ success: true, products: normalized });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// ─── Single product ───────────────────────────────────────────
const singleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const p = await productModel.findById(productId);
    if (!p) return res.json({ success: false, message: 'Product not found' });

    const obj = p.toObject();
    // Normalize legacy products
    if (!obj.variants || obj.variants.length === 0) {
      const legacyStock = obj.stock != null ? obj.stock : 999;
      obj.variants = (obj.sizes || ['1 Unit']).map((s, i) => ({
        _id: `${obj._id}_${i}`,
        label: s,
        sku: obj.sku ? `${obj.sku}-${i}` : '',
        price: obj.price || 0,
        compareAtPrice: obj.salePrice || null,
        stock: legacyStock,
        lowStockThreshold: obj.lowStockThreshold || 10,
        isActive: true,
      }));
    }

    res.json({ success: true, product: obj });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// ─── Remove product ───────────────────────────────────────────
const removeProduct = async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: 'Product Removed' });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// ─── Toggle active ────────────────────────────────────────────
const toggleProductActive = async (req, res) => {
  try {
    const { id } = req.body;
    const product = await productModel.findById(id);
    if (!product) return res.json({ success: false, message: 'Product not found' });
    product.isActive = !product.isActive;
    await product.save();
    res.json({ success: true, isActive: product.isActive });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export { addProduct, editProduct, singleProduct, listProduct, removeProduct, toggleProductActive };
