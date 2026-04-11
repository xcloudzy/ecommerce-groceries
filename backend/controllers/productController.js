import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

// Add product
const addProduct = async (req, res) => {
  try {
    const { name, description, price, salePrice, category, subCategory, sizes, bestseller, stock, sku } = req.body;

    const image1 = req.files?.image1?.[0];
    const image2 = req.files?.image2?.[0];
    const image3 = req.files?.image3?.[0];
    const image4 = req.files?.image4?.[0];

    const images = [image1, image2, image3, image4].filter(Boolean);

    let imagesUrl = await Promise.all(
      images.map(item => cloudinary.uploader.upload(item.path, { resource_type: "image" }).then(r => r.secure_url))
    );

    const product = new productModel({
      name, description, category, subCategory,
      price: Number(price),
      salePrice: salePrice ? Number(salePrice) : null,
      bestseller: bestseller === "true",
      sizes: JSON.parse(sizes),
      image: imagesUrl,
      stock: Number(stock) || 0,
      sku: sku || '',
      isActive: true,
      moderationStatus: 'approved', // admin-added products are auto-approved
      date: Date.now(),
    });

    await product.save();
    res.json({ success: true, message: "Product added", product });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Edit product
const editProduct = async (req, res) => {
  try {
    const { id, name, description, price, salePrice, category, subCategory, sizes, bestseller, stock, sku, isActive, existingImages } = req.body;

    const updates = {};
    if (name !== undefined)        updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined)       updates.price = Number(price);
    if (salePrice !== undefined)   updates.salePrice = salePrice ? Number(salePrice) : null;
    if (category !== undefined)    updates.category = category;
    if (subCategory !== undefined) updates.subCategory = subCategory;
    if (sizes !== undefined)       updates.sizes = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
    if (bestseller !== undefined)  updates.bestseller = bestseller === 'true' || bestseller === true;
    if (stock !== undefined)       updates.stock = Number(stock);
    if (sku !== undefined)         updates.sku = sku;
    if (isActive !== undefined)    updates.isActive = isActive === 'true' || isActive === true;

    // Build final image array: new uploads take priority, fill remaining from existingImages
    const newImages = [];
    for (const key of ['image1','image2','image3','image4']) {
      if (req.files?.[key]?.[0]) {
        const result = await cloudinary.uploader.upload(req.files[key][0].path, { resource_type: 'image' });
        newImages.push(result.secure_url);
      }
    }

    if (newImages.length > 0) {
      // New files uploaded — use them as the image array
      updates.image = newImages;
    } else if (existingImages !== undefined) {
      // No new files — use the existing URLs sent from frontend
      const parsed = typeof existingImages === 'string' ? JSON.parse(existingImages) : existingImages;
      if (Array.isArray(parsed) && parsed.length > 0) updates.image = parsed;
    }

    const product = await productModel.findByIdAndUpdate(id, updates, { new: true });
    if (!product) return res.json({ success: false, message: 'Product not found' });

    res.json({ success: true, message: "Product updated", product });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// List products (with optional filters)
const listProduct = async (req, res) => {
  try {
    const { category, activeOnly } = req.query;
    const query = {};
    if (category) query.category = category;
    // Public listing: only show active products that are approved OR have no moderation status (legacy/seeded)
    if (!req.query.adminAll) {
      query.isActive = true;
      query.$or = [
        { moderationStatus: 'approved' },
        { moderationStatus: { $exists: false } },
        { moderationStatus: null },
      ];
    }
    const products = await productModel.find(query).sort({ date: -1 });
    res.json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Remove product
const removeProduct = async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: "Product Removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Single product info
const singleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await productModel.findById(productId);
    res.json({ success: true, product });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Toggle active status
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
