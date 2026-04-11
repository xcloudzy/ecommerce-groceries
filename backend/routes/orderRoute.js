import express from "express"
import { placeOrder, placeOrderStripe, allOrders, updateStatus, userOrders, verifyStripe, cancelOrder, getOrderById, getAdminOrderDetail, addOrderNote } from "../controllers/orderController.js"
import adminAuth from "../middleware/adminAuth.js"
import authUser from "../middleware/auth.js"
const orderRouter = express.Router()

// Admin
orderRouter.post('/list',         adminAuth, allOrders)
orderRouter.post('/status',       adminAuth, updateStatus)
orderRouter.post('/admin-detail', adminAuth, getAdminOrderDetail)
orderRouter.post('/note',         adminAuth, addOrderNote)

// Payment
orderRouter.post('/place',        authUser, placeOrder)
orderRouter.post('/stripe',       authUser, placeOrderStripe)

// User
orderRouter.post('/userorders',   authUser, userOrders)
orderRouter.post('/cancel',       authUser, cancelOrder)
orderRouter.post('/detail',       authUser, getOrderById)

// Verify payment
orderRouter.post('/verifyStripe', authUser, verifyStripe)

export default orderRouter