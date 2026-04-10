import express from 'express'
import { loginUser, registerUser, adminLogin, getUserProfile, googleAuth, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../controllers/userController.js'
import authUser from '../middleware/auth.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.post('/admin', adminLogin)
userRouter.post('/profile', authUser, getUserProfile)
userRouter.post('/google', googleAuth)
userRouter.post('/google-login', googleAuth)

// Address management
userRouter.post('/address/add', authUser, addAddress)
userRouter.post('/address/update', authUser, updateAddress)
userRouter.post('/address/delete', authUser, deleteAddress)
userRouter.post('/address/set-default', authUser, setDefaultAddress)

export default userRouter