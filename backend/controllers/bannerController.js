import bannerModel from '../models/bannerModel.js';
import { v2 as cloudinary } from 'cloudinary';

export const listBanners = async (req, res) => {
  try {
    const banners = await bannerModel.find().sort({ sortOrder: 1, createdAt: -1 });
    res.json({ success: true, banners });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const createBanner = async (req, res) => {
  try {
    const { title, subtitle, imageUrl, link, position, sortOrder, startsAt, endsAt } = req.body;
    let finalImageUrl = imageUrl || '';

    // If file uploaded via multer
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, { resource_type: 'image' });
      finalImageUrl = result.secure_url;
    }

    if (!finalImageUrl) return res.json({ success: false, message: 'Image is required' });

    const banner = await bannerModel.create({
      title, subtitle: subtitle || '', imageUrl: finalImageUrl,
      link: link || '', position: position || 'hero',
      sortOrder: Number(sortOrder) || 0,
      startsAt: startsAt || null, endsAt: endsAt || null,
    });
    res.json({ success: true, banner });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const updateBanner = async (req, res) => {
  try {
    const { bannerId, title, subtitle, link, position, sortOrder, isActive, startsAt, endsAt } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (subtitle !== undefined) updates.subtitle = subtitle;
    if (link !== undefined) updates.link = link;
    if (position !== undefined) updates.position = position;
    if (sortOrder !== undefined) updates.sortOrder = Number(sortOrder);
    if (isActive !== undefined) updates.isActive = isActive;
    if (startsAt !== undefined) updates.startsAt = startsAt || null;
    if (endsAt !== undefined) updates.endsAt = endsAt || null;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, { resource_type: 'image' });
      updates.imageUrl = result.secure_url;
    }

    const banner = await bannerModel.findByIdAndUpdate(bannerId, updates, { new: true });
    if (!banner) return res.json({ success: false, message: 'Banner not found' });
    res.json({ success: true, banner });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const deleteBanner = async (req, res) => {
  try {
    await bannerModel.findByIdAndDelete(req.body.bannerId);
    res.json({ success: true });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// Public: active banners for frontend
export const getActiveBanners = async (req, res) => {
  try {
    const now = new Date();
    const banners = await bannerModel.find({
      isActive: true,
      $or: [{ startsAt: null }, { startsAt: { $lte: now } }],
      $or: [{ endsAt: null }, { endsAt: { $gte: now } }],
    }).sort({ sortOrder: 1 });
    res.json({ success: true, banners });
  } catch (e) { res.json({ success: false, message: e.message }); }
};
