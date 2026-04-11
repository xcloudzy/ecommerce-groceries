import couponModel from '../models/couponModel.js';

// Validate coupon (customer-facing)
const validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount, userId } = req.body;
    if (!code) return res.json({ success: false, message: 'No coupon code provided' });

    const coupon = await couponModel.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) return res.json({ success: false, message: 'Invalid or expired coupon code' });

    const now = new Date();
    if (coupon.startsAt && now < coupon.startsAt) return res.json({ success: false, message: 'Coupon is not active yet' });
    if (coupon.endsAt && now > coupon.endsAt) return res.json({ success: false, message: 'Coupon has expired' });
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return res.json({ success: false, message: 'Coupon usage limit reached' });
    if (orderAmount < coupon.minOrderAmount) return res.json({ success: false, message: `Minimum order amount is ₹${coupon.minOrderAmount}` });

    // Per-user limit check
    if (userId) {
      const userUsage = coupon.usedBy.filter(id => id === userId).length;
      if (userUsage >= coupon.usagePerUser) return res.json({ success: false, message: 'You have already used this coupon' });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.type === 'fixed') {
      discount = coupon.value;
    } else {
      discount = (orderAmount * coupon.value) / 100;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    }
    discount = Math.min(discount, orderAmount); // can't discount more than order

    res.json({ success: true, discount: Math.round(discount), coupon: { code: coupon.code, type: coupon.type, value: coupon.value, description: coupon.description } });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// Admin: list all coupons
const listCoupons = async (req, res) => {
  try {
    const coupons = await couponModel.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// Admin: create coupon
const createCoupon = async (req, res) => {
  try {
    const { code, description, type, value, minOrderAmount, maxDiscount, usageLimit, usagePerUser, startsAt, endsAt } = req.body;
    const existing = await couponModel.findOne({ code: code.toUpperCase() });
    if (existing) return res.json({ success: false, message: 'Coupon code already exists' });

    const coupon = new couponModel({
      code: code.toUpperCase(), description, type, value: Number(value),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      usagePerUser: Number(usagePerUser) || 1,
      startsAt: startsAt || null,
      endsAt: endsAt || null,
    });
    await coupon.save();
    res.json({ success: true, coupon });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// Admin: update coupon
const updateCoupon = async (req, res) => {
  try {
    const { couponId, ...updates } = req.body;
    if (updates.code) updates.code = updates.code.toUpperCase();
    const coupon = await couponModel.findByIdAndUpdate(couponId, updates, { new: true });
    if (!coupon) return res.json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, coupon });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// Admin: delete coupon
const deleteCoupon = async (req, res) => {
  try {
    await couponModel.findByIdAndDelete(req.body.couponId);
    res.json({ success: true });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

export { validateCoupon, listCoupons, createCoupon, updateCoupon, deleteCoupon };
