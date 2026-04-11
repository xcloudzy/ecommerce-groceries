import jwt from 'jsonwebtoken';
import adminModel from '../models/adminModel.js';

// Core admin auth — attaches req.admin = { id, role }
const adminAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) return res.json({ success: false, message: 'Not authorized. Please log in.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await adminModel.findById(decoded.adminId).select('-password');

    if (!admin || !admin.isActive) {
      return res.json({ success: false, message: 'Admin account not found or deactivated.' });
    }

    req.admin = admin;
    next();
  } catch (err) {
    res.json({ success: false, message: 'Invalid or expired token.' });
  }
};

// Superadmin-only guard (use after adminAuth)
export const requireSuperAdmin = (req, res, next) => {
  if (req.admin?.role !== 'superadmin') {
    return res.json({ success: false, message: 'SuperAdmin access required.' });
  }
  next();
};

export default adminAuth;
