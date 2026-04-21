import jwt from 'jsonwebtoken';
import adminModel from '../models/adminModel.js';
import orderModel from '../models/orderModel.js';
import userModel from '../models/userModel.js';
import productModel from '../models/productModel.js';
import couponModel from '../models/couponModel.js';
import auditLogModel from '../models/auditLogModel.js';
import { logAction } from '../utils/auditLog.js';

// ─── Auth ──────────────────────────────────────────────────────────────
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await adminModel.findOne({ email, isActive: true });
    if (!admin) return res.json({ success: false, message: 'Invalid credentials' });

    const match = await admin.comparePassword(password);
    if (!match) return res.json({ success: false, message: 'Invalid credentials' });

    admin.lastLogin = new Date();
    await admin.save();

    await logAction({ actorId: admin._id, actorName: admin.name, actorRole: admin.role, action: 'admin.login', entityType: 'admin', entityId: admin._id.toString(), ip: req.ip });

    const token = jwt.sign({ adminId: admin._id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, admin: { name: admin.name, email: admin.email, role: admin.role } });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

const getAdminProfile = async (req, res) => {
  res.json({ success: true, admin: req.admin });
};

// ─── Dashboard Stats ──────────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, totalUsers, totalProducts, orders] = await Promise.all([
      orderModel.countDocuments(),
      userModel.countDocuments(),
      productModel.countDocuments(),
      orderModel.find().select('amount status date paymentMethod payment'),
    ]);

    // An order counts as revenue only if it is NOT cancelled AND
    // either the payment was confirmed online OR it's a COD order (assumed collected on delivery)
    const isRevenue = (o) => o.status !== 'Cancelled' && (o.payment || o.paymentMethod === 'COD');

    const totalRevenue = orders.filter(isRevenue).reduce((s, o) => s + o.amount, 0);

    // Today's orders (all statuses, for activity count)
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayOrders = orders.filter(o => new Date(o.date) >= todayStart && o.status !== 'Cancelled').length;

    // Orders by status
    const statusBreakdown = {};
    for (const o of orders) statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;

    // Revenue last 7 days (exclude cancelled)
    const revenueByDay = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const dayRevenue = orders.filter(o => {
        const od = new Date(o.date);
        return od >= d && od < next && isRevenue(o);
      }).reduce((s, o) => s + o.amount, 0);
      revenueByDay.push({ date: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }), revenue: dayRevenue });
    }

    // Revenue last 30 days (exclude cancelled)
    const revenueByMonth = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const dayRevenue = orders.filter(o => {
        const od = new Date(o.date);
        return od >= d && od < next && isRevenue(o);
      }).reduce((s, o) => s + o.amount, 0);
      revenueByMonth.push({ date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: dayRevenue });
    }

    // Recent 10 orders
    const recentOrders = await orderModel.find().sort({ date: -1 }).limit(10);

    // Recent 5 products added
    const recentProducts = await productModel.find().sort({ createdAt: -1 }).limit(5).select('name image price category createdAt');

    // Low stock count
    const lowStockCount = await productModel.countDocuments({ $expr: { $lte: ['$stock', '$lowStockThreshold'] }, isActive: true });

    // Active coupons count
    const activeCoupons = await couponModel.countDocuments({ isActive: true });

    // New users today
    const newUsersToday = await userModel.countDocuments({ createdAt: { $gte: todayStart } });

    // Recently active users (logged in within last 15 min — proxy for "online")
    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentlyActive = await userModel.countDocuments({ lastLoginAt: { $gte: fifteenMinAgo } });

    // Pending orders (Order Placed status)
    const pendingOrders = orders.filter(o => o.status === 'Order Placed').length;

    res.json({ success: true, stats: {
      totalOrders, totalRevenue, totalUsers, totalProducts, todayOrders,
      statusBreakdown, revenueByDay, revenueByMonth, recentOrders, recentProducts,
      lowStockCount, activeCoupons, newUsersToday, pendingOrders, recentlyActive,
    }});
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// ─── Top Products ──────────────────────────────────────────────────────
const getTopProducts = async (req, res) => {
  try {
    // Only count items from non-cancelled orders
    const orders = await orderModel.find({ status: { $ne: 'Cancelled' } }).select('items status');
    const countMap = {};
    for (const order of orders) {
      for (const item of order.items || []) {
        const key = item._id?.toString() || item.name;
        if (!countMap[key]) countMap[key] = { name: item.name, image: item.image?.[0], count: 0, revenue: 0 };
        countMap[key].count += item.quantity || 1;
        countMap[key].revenue += (item.price || 0) * (item.quantity || 1);
      }
    }
    const top = Object.values(countMap).sort((a, b) => b.count - a.count).slice(0, 10);
    res.json({ success: true, products: top });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// ─── Admin Management (SuperAdmin only) ──────────────────────────────
const getAllAdmins = async (req, res) => {
  try {
    const admins = await adminModel.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, admins });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

const createAdmin = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await adminModel.findOne({ email });
    if (existing) return res.json({ success: false, message: 'Email already in use' });
    const admin = new adminModel({ name, email, password, role: role || 'admin', createdBy: req.admin._id });
    await admin.save();
    const safe = admin.toObject(); delete safe.password;
    res.json({ success: true, admin: safe });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

const updateAdmin = async (req, res) => {
  try {
    const { adminId, name, role, isActive, password } = req.body;
    const admin = await adminModel.findById(adminId);
    if (!admin) return res.json({ success: false, message: 'Admin not found' });
    if (name) admin.name = name;
    if (role) admin.role = role;
    if (isActive !== undefined) admin.isActive = isActive;
    if (password) admin.password = password; // will be hashed by pre-save hook
    await admin.save();
    const safe = admin.toObject(); delete safe.password;
    res.json({ success: true, admin: safe });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.body;
    if (adminId === req.admin._id.toString()) return res.json({ success: false, message: 'Cannot delete yourself' });
    await adminModel.findByIdAndDelete(adminId);
    res.json({ success: true });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// ─── User Management (SuperAdmin only) ──────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const query = search ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] } : {};
    const users = await userModel.find(query).select('-password -cartData').sort({ _id: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await userModel.countDocuments(query);
    // Attach order counts
    const userIds = users.map(u => u._id.toString());
    // Exclude cancelled orders from both count and revenue
    const orders = await orderModel.find({ userId: { $in: userIds }, status: { $ne: 'Cancelled' } }).select('userId amount status paymentMethod payment');
    const countMap = {}; const revenueMap = {};
    for (const o of orders) {
      countMap[o.userId] = (countMap[o.userId] || 0) + 1;
      // Only add to spent if payment confirmed or COD
      if (o.payment || o.paymentMethod === 'COD') {
        revenueMap[o.userId] = (revenueMap[o.userId] || 0) + o.amount;
      }
    }
    const enriched = users.map(u => ({ ...u.toObject(), orderCount: countMap[u._id] || 0, totalSpent: revenueMap[u._id] || 0 }));
    res.json({ success: true, users: enriched, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

const getUserDetail = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId).select('-password -cartData');
    if (!user) return res.json({ success: false, message: 'User not found' });
    const orders = await orderModel.find({ userId }).sort({ date: -1 });
    res.json({ success: true, user, orders });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

const toggleBanUser = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId);
    if (!user) return res.json({ success: false, message: 'User not found' });
    user.isBanned = !user.isBanned;
    await user.save();
    res.json({ success: true, isBanned: user.isBanned });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// ─── Product Backup (Export/Import) ─────────────────────────────────
const exportProducts = async (req, res) => {
  try {
    const products = await productModel.find();
    res.json({ success: true, products, exportedAt: new Date().toISOString(), count: products.length });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

export {
  loginAdmin, getAdminProfile, getDashboardStats, getTopProducts,
  getAllAdmins, createAdmin, updateAdmin, deleteAdmin,
  getAllUsers, getUserDetail, toggleBanUser,
  exportProducts,
};

// ─── Inventory Management ─────────────────────────────────────
export const getInventory = async (req, res) => {
  try {
    const products = await productModel.find().select('name sku category stock lowStockThreshold isActive image price variants').sort({ name: 1 });

    // Flatten to variant-level rows
    const rows = [];
    for (const p of products) {
      if (p.variants && p.variants.length > 0) {
        for (const v of p.variants) {
          rows.push({
            productId: p._id,
            productName: p.name,
            productImage: p.image?.[0],
            category: p.category,
            variantId: v._id,
            label: v.label,
            sku: v.sku || '',
            price: v.price,
            stock: v.stock || 0,
            reservedStock: v.reservedStock || 0,
            lowStockThreshold: v.lowStockThreshold || 10,
            isActive: v.isActive,
          });
        }
      } else {
        // Legacy flat product
        rows.push({
          productId: p._id,
          productName: p.name,
          productImage: p.image?.[0],
          category: p.category,
          variantId: null,
          label: p.sizes?.[0] || '—',
          sku: p.sku || '',
          price: p.price || 0,
          stock: p.stock || 0,
          reservedStock: 0,
          lowStockThreshold: p.lowStockThreshold || 10,
          isActive: p.isActive,
        });
      }
    }

    const lowStockCount = rows.filter(r => r.stock > 0 && r.stock <= r.lowStockThreshold && r.isActive).length;
    res.json({ success: true, products: rows, lowStockCount });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const adjustStock = async (req, res) => {
  try {
    const { productId, variantId, adjustment, reason } = req.body;
    const product = await productModel.findById(productId);
    if (!product) return res.json({ success: false, message: 'Product not found' });

    const { default: inventoryMovementModel } = await import('../models/inventoryMovementModel.js');
    const delta = Number(adjustment);

    if (variantId && product.variants?.length > 0) {
      // Variant-level adjustment
      const vIdx = product.variants.findIndex(v => v._id.toString() === variantId);
      if (vIdx < 0) return res.json({ success: false, message: 'Variant not found' });

      const oldStock = product.variants[vIdx].stock;
      const newStock = Math.max(0, oldStock + delta);
      product.variants[vIdx].stock = newStock;
      await product.save();

      await inventoryMovementModel.create({
        productId: product._id,
        productName: `${product.name} (${product.variants[vIdx].label})`,
        type: delta > 0 ? 'manual_increase' : 'manual_decrease',
        delta, oldStock, newStock,
        reason: reason || '',
        actorId: req.admin._id.toString(),
        actorType: 'admin',
      });

      res.json({ success: true, stock: newStock, variantId });
    } else {
      // Legacy flat product
      const oldStock = product.stock || 0;
      const newStock = Math.max(0, oldStock + delta);
      product.stock = newStock;
      await product.save();

      await inventoryMovementModel.create({
        productId: product._id,
        productName: product.name,
        type: delta > 0 ? 'manual_increase' : 'manual_decrease',
        delta, oldStock, newStock,
        reason: reason || '',
        actorId: req.admin._id.toString(),
        actorType: 'admin',
      });

      res.json({ success: true, stock: newStock });
    }
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const getInventoryMovements = async (req, res) => {
  try {
    const { default: inventoryMovementModel } = await import('../models/inventoryMovementModel.js');
    const { page = 1, limit = 50, productId } = req.query;
    const query = productId ? { productId } : {};
    const movements = await inventoryMovementModel.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await inventoryMovementModel.countDocuments(query);
    res.json({ success: true, movements, total, pages: Math.ceil(total / limit) });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// ─── Reports ──────────────────────────────────────────────────
export const getReports = async (req, res) => {
  try {
    const { range = '30d' } = req.query;
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
    const since = new Date(); since.setDate(since.getDate() - days); since.setHours(0,0,0,0);

    const orders = await orderModel.find({ date: { $gte: since.getTime() } });
    const isRevenue = (o) => o.status !== 'Cancelled' && (o.payment || o.paymentMethod === 'COD');

    // Sales by day
    const salesByDay = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const dayOrders = orders.filter(o => new Date(o.date) >= d && new Date(o.date) < next);
      salesByDay.push({
        date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        orders: dayOrders.length,
        revenue: dayOrders.filter(isRevenue).reduce((s, o) => s + o.amount, 0),
      });
    }

    // Orders by status
    const statusBreakdown = {};
    for (const o of orders) statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;

    // Top products
    const countMap = {};
    for (const order of orders.filter(isRevenue)) {
      for (const item of order.items || []) {
        const key = item._id?.toString() || item.name;
        if (!countMap[key]) countMap[key] = { name: item.name, count: 0, revenue: 0 };
        countMap[key].count += item.quantity || 1;
        countMap[key].revenue += (item.price || 0) * (item.quantity || 1);
      }
    }
    const topProducts = Object.values(countMap).sort((a, b) => b.revenue - a.revenue).slice(0, 10);

    // Coupon usage
    const couponUsage = {};
    for (const o of orders) {
      if (o.couponCode) couponUsage[o.couponCode] = (couponUsage[o.couponCode] || 0) + 1;
    }

    // Summary
    const totalRevenue = orders.filter(isRevenue).reduce((s, o) => s + o.amount, 0);
    const totalDiscount = orders.reduce((s, o) => s + (o.discount || 0), 0);
    const cancelledCount = orders.filter(o => o.status === 'Cancelled').length;

    res.json({ success: true, report: {
      range, salesByDay, statusBreakdown, topProducts,
      couponUsage: Object.entries(couponUsage).map(([code, count]) => ({ code, count })),
      summary: { totalOrders: orders.length, totalRevenue, totalDiscount, cancelledCount },
    }});
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// ─── Audit Logs ───────────────────────────────────────────────
export const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, action = '', actor = '' } = req.query;
    const query = {};
    if (action) query.action = { $regex: action, $options: 'i' };
    if (actor) query.actorName = { $regex: actor, $options: 'i' };
    const logs = await auditLogModel.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await auditLogModel.countDocuments(query);
    res.json({ success: true, logs, total, pages: Math.ceil(total / limit) });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// ─── Product Moderation ───────────────────────────────────────
export const getModerationQueue = async (req, res) => {
  try {
    const { status = 'pending_review' } = req.query;
    const products = await productModel.find({ moderationStatus: status }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const moderateProduct = async (req, res) => {
  try {
    const { productId, action, note } = req.body;
    // action: approve | reject | request_changes
    const statusMap = { approve: 'approved', reject: 'rejected', request_changes: 'changes_requested' };
    const newStatus = statusMap[action];
    if (!newStatus) return res.json({ success: false, message: 'Invalid action' });

    const updates = { moderationStatus: newStatus, moderationNote: note || '' };
    // Only approved products become active/visible
    if (action === 'approve') updates.isActive = true;
    if (action === 'reject')  updates.isActive = false;

    const product = await productModel.findByIdAndUpdate(productId, updates, { new: true });
    if (!product) return res.json({ success: false, message: 'Product not found' });

    await logAction({
      actorId: req.admin._id, actorName: req.admin.name, actorRole: req.admin.role,
      action: `product.${action}`, entityType: 'product', entityId: productId,
      newValue: { status: newStatus, note },
    });

    res.json({ success: true, product });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// ─── Settings ─────────────────────────────────────────────────
export const getSettings = async (req, res) => {
  try {
    const { default: settingsModel } = await import('../models/settingsModel.js');
    const settings = await settingsModel.getAll();
    res.json({ success: true, settings });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

export const saveSettings = async (req, res) => {
  try {
    const { default: settingsModel } = await import('../models/settingsModel.js');
    const updates = req.body; // { siteName, supportEmail, deliveryFee, ... }
    for (const [key, value] of Object.entries(updates)) {
      await settingsModel.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
    }
    await logAction({
      actorId: req.admin._id, actorName: req.admin.name, actorRole: req.admin.role,
      action: 'settings.update', entityType: 'settings',
      newValue: updates,
    });
    const settings = await settingsModel.getAll();
    res.json({ success: true, settings });
  } catch (e) { res.json({ success: false, message: e.message }); }
};
