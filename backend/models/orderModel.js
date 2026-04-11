import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    userId:        { type: String, required: true },
    items:         { type: Array, required: true },
    amount:        { type: Number, required: true },
    address:       { type: Object, required: true },
    status:        { type: String, required: true, default: "Order Placed" },
    paymentMethod: { type: String, required: true },
    payment:       { type: Boolean, required: true, default: false },
    date:          { type: Number, required: true },
    couponCode:    { type: String, default: null },
    discount:      { type: Number, default: 0 },
    cancelledAt:   { type: Date, default: null },
    deliveredAt:   { type: Date, default: null },
    notes:         { type: String, default: '' },
    internalNotes: [{
      text:      { type: String, required: true },
      author:    { type: String, default: 'Admin' },
      createdAt: { type: Date, default: Date.now },
    }],
});

const orderModel = mongoose.models.order || mongoose.model('order', orderSchema);

export default orderModel;
