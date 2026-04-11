import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  label:     { type: String, default: "Home" },  // Home, Work, Other
  firstName: { type: String, default: "" },
  lastName:  { type: String, default: "" },
  street:    { type: String, default: "" },
  city:      { type: String, default: "" },
  state:     { type: String, default: "" },
  zipcode:   { type: String, default: "" },
  country:   { type: String, default: "India" },
  phone:     { type: String, default: "" },
  lat:       { type: Number },
  lng:       { type: Number },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema({
    name:      { type: String, required: true },
    email:     { type: String, required: true, unique: true },
    password:  { type: String, required: true },
    cartData:  { type: Object, default: {} },
    address:   { type: Object, default: {} },   // legacy single address
    addresses: { type: [addressSchema], default: [] },
    isBanned:  { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
}, { minimize: false });

const userModel = mongoose.models.user || mongoose.model('user', userSchema);

export default userModel;