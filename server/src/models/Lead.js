import mongoose from 'mongoose';

const { Schema } = mongoose;

const LeadSchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  company: { type: String, default: '' },
  jobTitle: { type: String, default: '' },
  source: {
    type: String,
    enum: ['website', 'email', 'phone', 'social_media', 'referral', 'linkedin', 'trade_show', 'other'],
    default: 'website',
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'],
    default: 'new',
  },
  leadScore: { type: Number, default: 25 },
  notes: { type: String, default: '' },
  interactions: { type: [Schema.Types.Mixed], default: [] },
  preferences: {
    preferredContactMethod: { type: String, default: 'email' },
    preferredContactTime: { type: String, default: 'morning' },
    interests: { type: [String], default: [] },
    timeline: { type: String, default: '' },
    painPoints: { type: [String], default: [] },
    decisionMaker: { type: Boolean, default: false },
  },
  channelHistory: { type: [Schema.Types.Mixed], default: [] },
  demographics: {
    industry: { type: String, default: '' },
    companySize: { type: String, default: '' },
    location: { type: String, default: '' },
    annualRevenue: { type: Number, default: 0 },
    employeeCount: { type: Number, default: 0 },
  },
  purchaseHistory: {
    products: { type: [Schema.Types.Mixed], default: [] },
    totalValue: { type: Number, default: 0 },
    lastPurchaseDate: { type: Date, default: null },
    averageOrderValue: { type: Number, default: 0 },
    purchaseFrequency: { type: Number, default: 0 },
    lifetimeValue: { type: Number, default: 0 },
  },
  aiInsights: {
    engagementScore: { type: Number, default: 0 },
    conversionProbability: { type: Number, default: 0 },
    nextBestAction: { type: String, default: '' },
    riskFactors: { type: [String], default: [] },
    opportunityAreas: { type: [String], default: [] },
    lastScoredAt: { type: Date, default: null },
  },
}, {
  timestamps: true,
});

const Lead = mongoose.model('Lead', LeadSchema);

export default Lead;
