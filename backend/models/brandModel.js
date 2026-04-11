import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  slug:    { type: String, required: true, unique: true },
  logoUrl: { type: String, default: '' },
  isActive:{ type: Boolean, default: true },
}, { timestamps: true });

const brandModel = mongoose.models.brand || mongoose.model('brand', brandSchema);
export default brandModel;
