import categoryModel from '../models/categoryModel.js';
import productModel from '../models/productModel.js';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const listCategories = async (req, res) => {
  try {
    const categories = await categoryModel.find().sort({ sortOrder: 1, name: 1 });
    const counts = await productModel.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map(c => [c._id, c.count]));
    const enriched = categories.map(c => ({ ...c.toObject(), productCount: countMap[c.name] || 0 }));
    res.json({ success: true, categories: enriched });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description, imageUrl, parentId, sortOrder, showOnHome } = req.body;
    const slug = slugify(name);
    const existing = await categoryModel.findOne({ slug });
    if (existing) return res.json({ success: false, message: 'Category slug already exists' });
    const cat = await categoryModel.create({ name, slug, description, imageUrl, parentId: parentId || null, sortOrder: sortOrder || 0, showOnHome: !!showOnHome });
    res.json({ success: true, category: cat });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const updateCategory = async (req, res) => {
  try {
    const { categoryId, name, description, imageUrl, isActive, sortOrder, showOnHome } = req.body;
    const updates = {};
    if (name !== undefined) { updates.name = name; updates.slug = slugify(name); }
    if (description !== undefined) updates.description = description;
    if (imageUrl !== undefined) updates.imageUrl = imageUrl;
    if (isActive !== undefined) updates.isActive = isActive;
    if (sortOrder !== undefined) updates.sortOrder = sortOrder;
    if (showOnHome !== undefined) updates.showOnHome = showOnHome;
    const cat = await categoryModel.findByIdAndUpdate(categoryId, updates, { new: true });
    if (!cat) return res.json({ success: false, message: 'Category not found' });
    res.json({ success: true, category: cat });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.body;
    const cat = await categoryModel.findById(categoryId);
    if (!cat) return res.json({ success: false, message: 'Category not found' });
    const count = await productModel.countDocuments({ category: cat.name });
    if (count > 0) return res.json({ success: false, message: `Cannot delete — ${count} products use this category` });
    await categoryModel.findByIdAndDelete(categoryId);
    res.json({ success: true });
  } catch (e) { res.json({ success: false, message: e.message }); }
};
