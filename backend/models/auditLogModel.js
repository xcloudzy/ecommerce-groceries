import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actorId:    { type: String, required: true },
  actorName:  { type: String, default: '' },
  actorRole:  { type: String, default: '' },
  action:     { type: String, required: true },
  entityType: { type: String, default: '' },
  entityId:   { type: String, default: '' },
  oldValue:   { type: mongoose.Schema.Types.Mixed, default: null },
  newValue:   { type: mongoose.Schema.Types.Mixed, default: null },
  ip:         { type: String, default: '' },
  createdAt:  { type: Date, default: Date.now },
});

// Immutable — no updates allowed
auditLogSchema.set('strict', true);

const auditLogModel = mongoose.models.auditlog || mongoose.model('auditlog', auditLogSchema);
export default auditLogModel;
