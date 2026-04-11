import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';

const categoryRouter = express.Router();
categoryRouter.get('/list',    listCategories);
categoryRouter.post('/create', adminAuth, createCategory);
categoryRouter.post('/update', adminAuth, updateCategory);
categoryRouter.post('/delete', adminAuth, deleteCategory);
export default categoryRouter;
