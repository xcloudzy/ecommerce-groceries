import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name:       { type: String, required: true },
  slug:       { type: String, required: true, unique: true },
  description:{ type: String, default: '' },
  imageUrl:   { type: String, default: '' },
  parentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'category', default: null },
  sortOrder:  { type: Number, default: 0 },
  isActive:   { type: Boolean, default: true },
  showOnHome: { type: Boolean, default: false },
}, { timestamps: true });

const categoryModel = mongoose.models.category || mongoose.model('category', categorySchema);
export default categoryModel;
