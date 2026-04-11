import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
    code:            { type: String, required: true, unique: true, uppercase: true },
    description:     { type: String, default: '' },
    type:            { type: String, enum: ['fixed', 'percentage'], required: true },
    value:           { type: Number, required: true },
    minOrderAmount:  { type: Number, default: 0 },
    maxDiscount:     { type: Number, default: null },  // cap for percentage coupons
    usageLimit:      { type: Number, default: null },  // null = unlimited
    usagePerUser:    { type: Number, default: 1 },
    usedCount:       { type: Number, default: 0 },
    usedBy:          [{ type: String }],               // array of userIds
    startsAt:        { type: Date, default: null },
    endsAt:          { type: Date, default: null },
    isActive:        { type: Boolean, default: true },
}, { timestamps: true });

const couponModel = mongoose.models.coupon || mongoose.model('coupon', couponSchema);

export default couponModel;
