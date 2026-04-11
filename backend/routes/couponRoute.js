import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import authUser from '../middleware/auth.js';
import { validateCoupon, listCoupons, createCoupon, updateCoupon, deleteCoupon } from '../controllers/couponController.js';

const couponRouter = express.Router();

// Customer: validate coupon
couponRouter.post('/validate', authUser, validateCoupon);

// Admin: manage coupons
couponRouter.get('/list',   adminAuth, listCoupons);
couponRouter.post('/create', adminAuth, createCoupon);
couponRouter.post('/update', adminAuth, updateCoupon);
couponRouter.post('/delete', adminAuth, deleteCoupon);

export default couponRouter;
