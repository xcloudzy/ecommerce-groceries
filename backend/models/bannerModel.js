import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  subtitle:  { type: String, default: '' },
  imageUrl:  { type: String, required: true },
  link:      { type: String, default: '' },
  position:  { type: String, default: 'hero' }, // hero | category | promo
  sortOrder: { type: Number, default: 0 },
  isActive:  { type: Boolean, default: true },
  startsAt:  { type: Date, default: null },
  endsAt:    { type: Date, default: null },
}, { timestamps: true });

const bannerModel = mongoose.models.banner || mongoose.model('banner', bannerSchema);
export default bannerModel;
