import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  key:   { type: String, required: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true });

const settingsModel = mongoose.models.settings || mongoose.model('settings', settingsSchema);

// Helper to get all settings as a flat object
settingsModel.getAll = async () => {
  const docs = await settingsModel.find();
  return Object.fromEntries(docs.map(d => [d.key, d.value]));
};

export default settingsModel;
