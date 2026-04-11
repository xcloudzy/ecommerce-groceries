import express from 'express';
import adminAuth, { requireSuperAdmin } from '../middleware/adminAuth.js';
import {
  loginAdmin, getAdminProfile, getDashboardStats, getTopProducts,
  getAllAdmins, createAdmin, updateAdmin, deleteAdmin,
  getAllUsers, getUserDetail, toggleBanUser,
  exportProducts,
  getInventory, adjustStock, getInventoryMovements,
  getReports, getAuditLogs,
  getModerationQueue, moderateProduct,
  getSettings, saveSettings,
} from '../controllers/adminController.js';

const adminRouter = express.Router();

// Public
adminRouter.post('/login', loginAdmin);

// All admins
adminRouter.get('/profile',       adminAuth, getAdminProfile);
adminRouter.get('/dashboard',     adminAuth, getDashboardStats);
adminRouter.get('/top-products',  adminAuth, getTopProducts);

// Inventory
adminRouter.get('/inventory',              adminAuth, getInventory);
adminRouter.post('/inventory/adjust',      adminAuth, adjustStock);
adminRouter.get('/inventory/movements',    adminAuth, getInventoryMovements);

// Moderation
adminRouter.get('/moderation',         adminAuth, getModerationQueue);
adminRouter.post('/moderation/action', adminAuth, moderateProduct);

// Reports
adminRouter.get('/reports', adminAuth, getReports);

// Audit logs (superadmin only)
adminRouter.get('/audit-logs', adminAuth, requireSuperAdmin, getAuditLogs);

// SuperAdmin: admin management
adminRouter.get('/admins',           adminAuth, requireSuperAdmin, getAllAdmins);
adminRouter.post('/admins/create',   adminAuth, requireSuperAdmin, createAdmin);
adminRouter.post('/admins/update',   adminAuth, requireSuperAdmin, updateAdmin);
adminRouter.post('/admins/delete',   adminAuth, requireSuperAdmin, deleteAdmin);

// SuperAdmin: user management
adminRouter.get('/users',            adminAuth, requireSuperAdmin, getAllUsers);
adminRouter.post('/users/detail',    adminAuth, requireSuperAdmin, getUserDetail);
adminRouter.post('/users/ban',       adminAuth, requireSuperAdmin, toggleBanUser);

// Settings (superadmin only)
adminRouter.get('/settings',  adminAuth, requireSuperAdmin, getSettings);
adminRouter.post('/settings', adminAuth, requireSuperAdmin, saveSettings);

// Backup
adminRouter.get('/backup/products',  adminAuth, exportProducts);

export default adminRouter;
