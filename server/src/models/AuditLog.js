import mongoose from 'mongoose';

const { Schema } = mongoose;

const AuditLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  userEmail: { type: String },
  action: { type: String, required: true },
  entityType: { type: String, required: true },
  entityId: { type: Schema.Types.Mixed },
  metadata: { type: Schema.Types.Mixed, default: {} },
  ipAddress: { type: String, default: null },
  userAgent: { type: String, default: null },
}, {
  timestamps: true,
});

const AuditLog = mongoose.model('AuditLog', AuditLogSchema);

export default AuditLog;
