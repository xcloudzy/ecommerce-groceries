import express from 'express'
import { loginUser, registerUser, adminLogin, getUserProfile, googleAuth } from '../controllers/userController.js'
import authUser from '../middleware/auth.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.post('/admin', adminLogin)
userRouter.post('/profile', authUser, getUserProfile)
userRouter.post('/google', googleAuth)
userRouter.post('/google-login', googleAuth)

export default userRouter