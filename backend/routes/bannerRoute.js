import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import upload from '../middleware/multer.js';
import { listBanners, createBanner, updateBanner, deleteBanner, getActiveBanners } from '../controllers/bannerController.js';

const bannerRouter = express.Router();
bannerRouter.get('/active',  getActiveBanners);
bannerRouter.get('/list',    adminAuth, listBanners);
bannerRouter.post('/create', adminAuth, upload.single('image'), createBanner);
bannerRouter.post('/update', adminAuth, upload.single('image'), updateBanner);
bannerRouter.post('/delete', adminAuth, deleteBanner);
export default bannerRouter;
