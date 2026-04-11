import auditLogModel from '../models/auditLogModel.js';

export const logAction = async ({ actorId, actorName, actorRole, action, entityType = '', entityId = '', oldValue = null, newValue = null, ip = '' }) => {
  try {
    await auditLogModel.create({ actorId, actorName, actorRole, action, entityType, entityId, oldValue, newValue, ip });
  } catch (e) {
    console.error('Audit log error:', e.message);
  }
};
