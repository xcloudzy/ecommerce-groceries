import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  label:            { type: String, required: true },  // "500g", "1 kg", "6 pcs"
  sku:              { type: String, default: '' },
  barcode:          { type: String, default: '' },
  price:            { type: Number, required: true },
  compareAtPrice:   { type: Number, default: null },   // original/strikethrough price
  stock:            { type: Number, default: 0 },
  reservedStock:    { type: Number, default: 0 },
  lowStockThreshold:{ type: Number, default: 10 },
  isActive:         { type: Boolean, default: true },
}, { _id: true });

const productSchema = new mongoose.Schema({
  name:             { type: String, required: true },
  slug:             { type: String, default: '' },
  description:      { type: String, required: true },
  category:         { type: String, required: true },
  subCategory:      { type: String, required: true },
  brand:            { type: String, default: '' },
  tags:             { type: [String], default: [] },
  image:            { type: Array, required: true },
  bestseller:       { type: Boolean, default: false },
  isActive:         { type: Boolean, default: true },
  date:             { type: Number, required: true },
  moderationStatus: { type: String, enum: ['approved','pending_review','changes_requested','rejected','draft'], default: 'approved' },
  moderationNote:   { type: String, default: '' },
  submittedBy:      { type: String, default: 'admin' },
  variants:         { type: [variantSchema], default: [] },

  // Legacy flat fields — kept for backward compat with seeded data, not used for new products
  price:            { type: Number, default: null },
  salePrice:        { type: Number, default: null },
  stock:            { type: Number, default: null },
  sku:              { type: String, default: '' },
  sizes:            { type: Array, default: [] },
  lowStockThreshold:{ type: Number, default: 10 },
}, { timestamps: true });

const productModel = mongoose.models.product || mongoose.model('product', productSchema);
export default productModel;
