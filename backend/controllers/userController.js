import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET);
};

//Route for user login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User doesn't exists" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = createToken(user._id);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid Credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Route for user register
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    //checking user already exists or not
    const exists = await userModel.findOne({ email });
    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }

    //validating eamil fromat and strong password
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Please enter a strong password",
      });
    }

    // hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    const user = await newUser.save();

    const token = createToken(user._id);

    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Route for admin Login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(email+password, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid Credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Route for getting user profile
const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.body; // In middleware auth, userId is injected
    const user = await userModel.findById(userId).select('-password');
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
}

// Route for Google OAuth Sign-In (supports both ID token and access-token userInfo flows)
const googleAuth = async (req, res) => {
  try {
    let email, name;

    if (req.body.credential) {
      // ID token flow (Google One-Tap)
      const ticket = await googleClient.verifyIdToken({
        idToken: req.body.credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
    } else if (req.body.email && req.body.googleId) {
      // Access token userInfo flow (useGoogleLogin implicit flow)
      email = req.body.email;
      name = req.body.name;
    } else {
      return res.json({ success: false, message: "No Google credential provided" });
    }

    // Find or create user
    let user = await userModel.findOne({ email });
    if (!user) {
      const randomPassword = await bcrypt.hash(email + process.env.JWT_SECRET, 10);
      user = await new userModel({ name, email, password: randomPassword }).save();
    }

    const token = createToken(user._id);
    res.json({ success: true, token, name: user.name });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Google authentication failed" });
  }
};

// Add a new address
const addAddress = async (req, res) => {
  try {
    const { userId } = req.body;
    const { label, firstName, lastName, street, city, state, zipcode, country, phone, lat, lng, setDefault } = req.body;
    const user = await userModel.findById(userId);
    if (!user) return res.json({ success: false, message: "User not found" });

    // If setDefault or first address, mark all others as non-default
    if (setDefault || user.addresses.length === 0) {
      user.addresses.forEach(a => { a.isDefault = false; });
    }

    user.addresses.push({ label, firstName, lastName, street, city, state, zipcode, country, phone, lat, lng,
      isDefault: setDefault || user.addresses.length === 0 });
    await user.save();
    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Update an existing address
const updateAddress = async (req, res) => {
  try {
    const { userId, addressId, ...fields } = req.body;
    const user = await userModel.findById(userId);
    if (!user) return res.json({ success: false, message: "User not found" });
    const addr = user.addresses.id(addressId);
    if (!addr) return res.json({ success: false, message: "Address not found" });
    if (fields.setDefault) user.addresses.forEach(a => { a.isDefault = false; });
    Object.assign(addr, fields);
    await user.save();
    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Delete an address
const deleteAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.body;
    const user = await userModel.findById(userId);
    if (!user) return res.json({ success: false, message: "User not found" });
    user.addresses = user.addresses.filter(a => a._id.toString() !== addressId);
    // Ensure at least one default if addresses remain
    if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Set default address
const setDefaultAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.body;
    const user = await userModel.findById(userId);
    if (!user) return res.json({ success: false, message: "User not found" });
    user.addresses.forEach(a => { a.isDefault = a._id.toString() === addressId; });
    await user.save();
    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { loginUser, registerUser, adminLogin, getUserProfile, googleAuth, addAddress, updateAddress, deleteAddress, setDefaultAddress };

