import express from "express"
import { listProduct, addProduct, editProduct, removeProduct, singleProduct, toggleProductActive } from "../controllers/productController.js"
import upload from "../middleware/multer.js"
import adminAuth from "../middleware/adminAuth.js"

const productRouter = express.Router()

const imgUpload = upload.fields([
  {name:'image1',maxCount:1},{name:'image2',maxCount:1},
  {name:'image3',maxCount:1},{name:'image4',maxCount:1}
]);

productRouter.post('/add',    adminAuth, imgUpload, addProduct)
productRouter.post('/edit',   adminAuth, imgUpload, editProduct)
productRouter.post('/remove', adminAuth, removeProduct)
productRouter.post('/toggle', adminAuth, toggleProductActive)
productRouter.post('/single', singleProduct)
productRouter.get('/list',    listProduct)

export default productRouter
