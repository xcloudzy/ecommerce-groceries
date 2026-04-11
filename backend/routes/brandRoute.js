import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import { listBrands, createBrand, updateBrand, deleteBrand } from '../controllers/brandController.js';

const brandRouter = express.Router();
brandRouter.get('/list',    listBrands);
brandRouter.post('/create', adminAuth, createBrand);
brandRouter.post('/update', adminAuth, updateBrand);
brandRouter.post('/delete', adminAuth, deleteBrand);
export default brandRouter;
