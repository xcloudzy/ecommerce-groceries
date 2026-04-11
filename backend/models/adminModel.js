import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const adminSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  role:      { type: String, enum: ['admin', 'superadmin'], default: 'admin' },
  isActive:  { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', default: null },
  lastLogin: { type: Date },
  permissions: { type: [String], default: [] }, // fine-grained future use
}, { timestamps: true });

// Auto-hash password
adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

adminSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

const adminModel = mongoose.models.admin || mongoose.model('admin', adminSchema);

// Seed superadmin from env on first run
export const seedSuperAdmin = async () => {
  try {
    const count = await adminModel.countDocuments({ role: 'superadmin' });
    if (count === 0) {
      const email = process.env.ADMIN_EMAIL || 'superadmin@freshcart.com';
      const password = process.env.ADMIN_PASSWORD || 'SuperAdmin@123';
      const admin = new adminModel({ name: 'Super Admin', email, password, role: 'superadmin', isActive: true });
      await admin.save();
      console.log(`✅ SuperAdmin seeded → ${email}`);
    }
  } catch (e) {
    console.log('Seed error:', e.message);
  }
};

export default adminModel;
