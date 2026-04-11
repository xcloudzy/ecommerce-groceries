import mongoose from 'mongoose';

const inventoryMovementSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true },
  productName: { type: String, default: '' },
  type:        { type: String, required: true }, // manual_increase | manual_decrease | order_deduction | return | damaged | correction | restock
  delta:       { type: Number, required: true }, // positive = increase, negative = decrease
  oldStock:    { type: Number, required: true },
  newStock:    { type: Number, required: true },
  reason:      { type: String, default: '' },
  actorId:     { type: String, default: '' },
  actorType:   { type: String, default: 'admin' }, // admin | user | system
  createdAt:   { type: Date, default: Date.now },
});

const inventoryMovementModel = mongoose.models.inventorymovement ||
  mongoose.model('inventorymovement', inventoryMovementSchema);

export default inventoryMovementModel;
