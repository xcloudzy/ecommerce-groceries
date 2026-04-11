import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name:             { type: String, required: true },
    description:      { type: String, required: true },
    price:            { type: Number, required: true },
    salePrice:        { type: Number, default: null },
    image:            { type: Array, required: true },
    category:         { type: String, required: true },
    subCategory:      { type: String, required: true },
    sizes:            { type: Array, required: true },
    bestseller:       { type: Boolean, default: false },
    isActive:         { type: Boolean, default: true },
    stock:            { type: Number, default: 0 },
    lowStockThreshold:{ type: Number, default: 10 },
    sku:              { type: String, default: '' },
    date:             { type: Number, required: true },
    // Moderation
    moderationStatus: { type: String, enum: ['approved', 'pending_review', 'changes_requested', 'rejected', 'draft'], default: 'approved' },
    moderationNote:   { type: String, default: '' },
    submittedBy:      { type: String, default: 'admin' },
}, { timestamps: true });

const productModel = mongoose.models.product || mongoose.model("product", productSchema);

export default productModel;
