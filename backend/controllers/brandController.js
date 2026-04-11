import brandModel from '../models/brandModel.js';
import productModel from '../models/productModel.js';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const listBrands = async (req, res) => {
  try {
    const brands = await brandModel.find().sort({ name: 1 });
    // attach product counts
    const counts = await productModel.aggregate([{ $group: { _id: '$brand', count: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map(c => [c._id, c.count]));
    const enriched = brands.map(b => ({ ...b.toObject(), productCount: countMap[b.name] || 0 }));
    res.json({ success: true, brands: enriched });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const createBrand = async (req, res) => {
  try {
    const { name, logoUrl } = req.body;
    const slug = slugify(name);
    const existing = await brandModel.findOne({ slug });
    if (existing) return res.json({ success: false, message: 'Brand already exists' });
    const brand = await brandModel.create({ name, slug, logoUrl: logoUrl || '' });
    res.json({ success: true, brand });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const updateBrand = async (req, res) => {
  try {
    const { brandId, name, logoUrl, isActive } = req.body;
    const updates = {};
    if (name !== undefined) { updates.name = name; updates.slug = slugify(name); }
    if (logoUrl !== undefined) updates.logoUrl = logoUrl;
    if (isActive !== undefined) updates.isActive = isActive;
    const brand = await brandModel.findByIdAndUpdate(brandId, updates, { new: true });
    if (!brand) return res.json({ success: false, message: 'Brand not found' });
    res.json({ success: true, brand });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const deleteBrand = async (req, res) => {
  try {
    await brandModel.findByIdAndDelete(req.body.brandId);
    res.json({ success: true });
  } catch (e) { res.json({ success: false, message: e.message }); }
};
