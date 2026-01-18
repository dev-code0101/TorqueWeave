import mongoose from 'mongoose';

const { Schema } = mongoose;

export const UserRole = {
  CUSTOMER: 'customer',
  SALES_REP: 'sales_rep',
  SALES_MANAGER: 'sales_manager',
  MARKETING_SPECIALIST: 'marketing_specialist',
  DATA_ANALYST: 'data_analyst',
  ADMIN: 'admin',
};

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: Object.values(UserRole), default: UserRole.CUSTOMER },
  isMfaEnabled: { type: Boolean, default: false },
  mfaSecret: { type: String, default: null },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String, default: null },
  emailVerificationTokenExpires: { type: Date, default: null },
  passwordResetToken: { type: String, default: null },
  passwordResetTokenExpires: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
  lastLoginAt: { type: Date, default: null },
  lastMfaVerifiedAt: { type: Date, default: null },
}, { timestamps: true });

UserSchema.methods.toSafeUser = function toSafeUser() {
  return {
    id: this._id.toString(),
    email: this.email,
    firstName: this.firstName,
    lastName: this.lastName,
    role: this.role,
    isMfaEnabled: this.isMfaEnabled,
    isEmailVerified: this.isEmailVerified,
    isActive: this.isActive,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', UserSchema);

export default User;
