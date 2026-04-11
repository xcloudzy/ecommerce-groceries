import mongoose from 'mongoose';

const deliveryZoneSchema = new mongoose.Schema({
  pincode:     { type: String, required: true, unique: true },
  city:        { type: String, default: '' },
  state:       { type: String, default: '' },
  deliveryFee: { type: Number, default: 10 },
  minOrder:    { type: Number, default: 0 },
  etaMinutes:  { type: Number, default: 30 },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

const deliveryZoneModel = mongoose.models.deliveryzone || mongoose.model('deliveryzone', deliveryZoneSchema);
export default deliveryZoneModel;
