import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import { seedDatabase } from './seed.js'
import { seedSuperAdmin } from './models/adminModel.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import adminRouter from './routes/adminRoute.js'
import couponRouter from './routes/couponRoute.js'
import bannerRouter from './routes/bannerRoute.js'
import brandRouter from './routes/brandRoute.js'
import categoryRouter from './routes/categoryRoute.js'
import zoneRouter from './routes/deliveryZoneRoute.js'

const app = express()
const port = process.env.PORT || 4000

connectDB().then(async () => {
  await seedDatabase();
  await seedSuperAdmin();
});
connectCloudinary()

// Security headers
app.use(helmet({ crossOriginResourcePolicy: false }))

// Rate limiting
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { success: false, message: 'Too many attempts, please try again later.' } })
const apiLimiter  = rateLimit({ windowMs: 60 * 1000, max: 200 })

app.use(express.json())
app.use(cors())

// Apply rate limits to sensitive routes
app.use('/api/user/login',           authLimiter)
app.use('/api/user/register',        authLimiter)
app.use('/api/user/forgot-password', authLimiter)
app.use('/api/admin/login',          authLimiter)
app.use('/api/coupon/validate',      rateLimit({ windowMs: 60 * 1000, max: 10 }))
app.use('/api',                      apiLimiter)

app.use('/api/user',     userRouter)
app.use('/api/product',  productRouter)
app.use('/api/cart',     cartRouter)
app.use('/api/order',    orderRouter)
app.use('/api/admin',    adminRouter)
app.use('/api/coupon',   couponRouter)
app.use('/api/banner',   bannerRouter)
app.use('/api/brand',    brandRouter)
app.use('/api/category', categoryRouter)
app.use('/api/zone',     zoneRouter)

app.get('/', (req, res) => res.send('API Working'))

app.listen(port, () => console.log('Server started on PORT: ' + port))
