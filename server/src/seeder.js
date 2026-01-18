import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Lead from '../models/Lead.js';
import AuditLog from '../models/AuditLog.js';
import Interaction from '../models/Interaction.js';

class SeederService {
  constructor() {
    this.createdUsers = [];
  }

  async deleteAll() {
    await Promise.all([
      Lead.deleteMany({}),
      AuditLog.deleteMany({}),
      Interaction.deleteMany({}),
    ]);
  }

  async seed() {
    this.createdUsers = await this.seedUsers();
    await this.seedLeads();
    await this.seedAuditLogs();
    await this.seedInteractions();
  }

  async seedUsers() {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const users = [
      {
        email: 'admin@example.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        isEmailVerified: true,
      },
      {
        email: 'sales.rep@example.com',
        password: hashedPassword,
        firstName: 'Sales',
        lastName: 'Rep',
        role: 'sales_rep',
        isEmailVerified: true,
      },
      {
        email: 'sales.manager@example.com',
        password: hashedPassword,
        firstName: 'Sales',
        lastName: 'Manager',
        role: 'sales_manager',
        isEmailVerified: true,
      },
      {
        email: 'marketing@example.com',
        password: hashedPassword,
        firstName: 'Marketing',
        lastName: 'Specialist',
        role: 'marketing_specialist',
        isEmailVerified: true,
      },
      {
        email: 'data.analyst@example.com',
        password: hashedPassword,
        firstName: 'Data',
        lastName: 'Analyst',
        role: 'data_analyst',
        isEmailVerified: true,
      },
      {
        email: 'customer@example.com',
        password: hashedPassword,
        firstName: 'John',
        lastName: 'Customer',
        role: 'customer',
        isEmailVerified: true,
      },
    ];
    const createdUsers = await User.insertMany(users);
    return createdUsers;
  }

  async seedLeads() {
    const salesRep = this.createdUsers.find(user => user.role === 'sales_rep');
    if (!salesRep) {
      throw new Error('Sales rep user not found');
    }

    const leads = [
      {
        ownerId: salesRep._id,
        firstName: 'John',
        lastName: 'Doe',
        company: 'Tech Corp',
        jobTitle: 'CEO',
        email: 'john@techcorp.com',
        phone: '+1234567890',
        status: 'new',
        source: 'website',
        leadScore: 85,
        notes: 'Interested in enterprise solution',
        preferences: {
          budget: 50000,
          preferredContactMethod: 'email',
          timeline: 'Q3 2024',
          interests: ['crm', 'automation'],
          painPoints: ['manual processes'],
          decisionMaker: true,
        },
        demographics: {
          industry: 'Technology',
          companySize: '51-200',
          location: 'US',
          annualRevenue: 1000000,
          employeeCount: 150,
        },
        purchaseHistory: {
          products: [],
          totalValue: 0,
          lastPurchaseDate: null,
          averageOrderValue: 0,
          purchaseFrequency: 0,
          lifetimeValue: 0,
        },
        aiInsights: {
          engagementScore: 85,
          conversionProbability: 75,
          nextBestAction: 'Call',
          riskFactors: [],
          opportunityAreas: ['enterprise expansion'],
          lastScoredAt: new Date(),
        },
        channelHistory: [],
      },
      {
        ownerId: salesRep._id,
        firstName: 'Jane',
        lastName: 'Smith',
        company: 'Digital Solutions',
        jobTitle: 'CTO',
        email: 'jane@digitalsolutions.com',
        phone: '+1987654321',
        status: 'contacted',
        source: 'referral',
        leadScore: 75,
        notes: 'Looking for cloud migration services',
        preferences: {
          budget: 75000,
          preferredContactMethod: 'phone',
          timeline: 'Q2 2024',
          interests: ['cloud', 'migration'],
          painPoints: ['legacy systems'],
          decisionMaker: true,
        },
        demographics: {
          industry: 'Technology',
          companySize: '201-500',
          location: 'US',
          annualRevenue: 2000000,
          employeeCount: 350,
        },
        purchaseHistory: {
          products: [],
          totalValue: 0,
          lastPurchaseDate: null,
          averageOrderValue: 0,
          purchaseFrequency: 0,
          lifetimeValue: 0,
        },
        aiInsights: {
          engagementScore: 75,
          conversionProbability: 80,
          nextBestAction: 'Schedule demo',
          riskFactors: ['budget constraints'],
          opportunityAreas: ['cloud services'],
          lastScoredAt: new Date(),
        },
        channelHistory: [
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            interactionType: 'EMAIL_SENT',
            notes: 'Initial contact email sent',
          },
        ],
      },
      {
        ownerId: salesRep._id,
        firstName: 'Mike',
        lastName: 'Johnson',
        company: 'Global Tech',
        jobTitle: 'Director',
        email: 'mike@globaltech.com',
        phone: '+1122334455',
        status: 'qualified',
        source: 'website',
        leadScore: 90,
        notes: 'Ready for proposal',
        preferences: {
          budget: 100000,
          preferredContactMethod: 'email',
          timeline: 'Q2 2024',
          interests: ['enterprise solutions'],
          painPoints: ['scalability'],
          decisionMaker: true,
        },
        demographics: {
          industry: 'Technology',
          companySize: '501-1000',
          location: 'Remote',
          annualRevenue: 5000000,
          employeeCount: 750,
        },
        purchaseHistory: {
          products: [],
          totalValue: 0,
          lastPurchaseDate: null,
          averageOrderValue: 0,
          purchaseFrequency: 0,
          lifetimeValue: 0,
        },
        aiInsights: {
          engagementScore: 90,
          conversionProbability: 85,
          nextBestAction: 'Send proposal',
          riskFactors: [],
          opportunityAreas: ['enterprise deals'],
          lastScoredAt: new Date(),
        },
        channelHistory: [
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            interactionType: 'EMAIL_SENT',
            notes: 'Follow-up email sent',
          },
          {
            channel: 'phone',
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            interactionType: 'CALL_MADE',
            notes: 'Discovery call completed',
          },
        ],
      },
      {
        ownerId: salesRep._id,
        firstName: 'Sarah',
        lastName: 'Williams',
        company: 'Innovate Inc',
        jobTitle: 'VP',
        email: 'sarah@innovate.com',
        phone: '+1555666777',
        status: 'proposal',
        source: 'referral',
        leadScore: 95,
        notes: 'Reviewing proposal',
        preferences: {
          budget: 150000,
          preferredContactMethod: 'phone',
          timeline: 'Q2 2024',
          interests: ['innovation', 'growth'],
          painPoints: ['competition'],
          decisionMaker: true,
        },
        demographics: {
          industry: 'Technology',
          companySize: '201-500',
          location: 'US',
          annualRevenue: 3000000,
          employeeCount: 400,
        },
        purchaseHistory: {
          products: [],
          totalValue: 0,
          lastPurchaseDate: null,
          averageOrderValue: 0,
          purchaseFrequency: 0,
          lifetimeValue: 0,
        },
        aiInsights: {
          engagementScore: 95,
          conversionProbability: 90,
          nextBestAction: 'Follow up on proposal',
          riskFactors: ['decision timeline'],
          opportunityAreas: ['premium services'],
          lastScoredAt: new Date(),
        },
        channelHistory: [
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            interactionType: 'PROPOSAL_SENT',
            notes: 'Detailed proposal sent',
          },
          {
            channel: 'phone',
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
            interactionType: 'CALL_MADE',
            notes: 'Proposal review call',
          },
        ],
      },
      {
        ownerId: salesRep._id,
        firstName: 'David',
        lastName: 'Brown',
        company: 'Tech Solutions',
        jobTitle: 'CEO',
        email: 'david@techsolutions.com',
        phone: '+1888999000',
        status: 'negotiation',
        source: 'website',
        leadScore: 88,
        notes: 'Finalizing terms',
        preferences: {
          budget: 200000,
          preferredContactMethod: 'email',
          timeline: 'Q2 2024',
          interests: ['growth', 'efficiency'],
          painPoints: ['operational costs'],
          decisionMaker: true,
        },
        demographics: {
          industry: 'Technology',
          companySize: '1000+',
          location: 'EU',
          annualRevenue: 10000000,
          employeeCount: 1500,
        },
        purchaseHistory: {
          products: [],
          totalValue: 0,
          lastPurchaseDate: null,
          averageOrderValue: 0,
          purchaseFrequency: 0,
          lifetimeValue: 0,
        },
        aiInsights: {
          engagementScore: 88,
          conversionProbability: 95,
          nextBestAction: 'Final negotiation meeting',
          riskFactors: ['legal review'],
          opportunityAreas: ['long-term partnership'],
          lastScoredAt: new Date(),
        },
        channelHistory: [
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            interactionType: 'PROPOSAL_SENT',
            notes: 'Initial proposal sent',
          },
          {
            channel: 'phone',
            timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
            interactionType: 'CALL_MADE',
            notes: 'Requirements gathering',
          },
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            interactionType: 'NEGOTIATION_STARTED',
            notes: 'Negotiation terms sent',
          },
        ],
      },
      {
        ownerId: salesRep._id,
        firstName: 'Lisa',
        lastName: 'Anderson',
        company: 'Digital Corp',
        jobTitle: 'CTO',
        email: 'lisa@digitalcorp.com',
        phone: '+1777888999',
        status: 'closed_won',
        source: 'referral',
        leadScore: 92,
        notes: 'Deal closed successfully',
        preferences: {
          budget: 175000,
          preferredContactMethod: 'email',
          timeline: 'Q1 2024',
          interests: ['digital transformation'],
          painPoints: ['outdated systems'],
          decisionMaker: true,
        },
        demographics: {
          industry: 'Technology',
          companySize: '501-1000',
          location: 'US',
          annualRevenue: 4000000,
          employeeCount: 600,
        },
        purchaseHistory: {
          products: ['enterprise-suite', 'premium-support'],
          totalValue: 175000,
          lastPurchaseDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          averageOrderValue: 175000,
          purchaseFrequency: 1,
          lifetimeValue: 175000,
        },
        aiInsights: {
          engagementScore: 92,
          conversionProbability: 100,
          nextBestAction: 'Onboarding call',
          riskFactors: [],
          opportunityAreas: ['expansion opportunities'],
          lastScoredAt: new Date(),
        },
        channelHistory: [
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
            interactionType: 'PROPOSAL_SENT',
            notes: 'Proposal sent',
          },
          {
            channel: 'phone',
            timestamp: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
            interactionType: 'DEMO_COMPLETED',
            notes: 'Product demo completed',
          },
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            interactionType: 'DEAL_CLOSED',
            notes: 'Contract signed - deal won',
          },
        ],
      },
      {
        ownerId: salesRep._id,
        firstName: 'Tom',
        lastName: 'Wilson',
        company: 'Tech Innovators',
        jobTitle: 'Director',
        email: 'tom@techinnovators.com',
        phone: '+1666777888',
        status: 'closed_lost',
        source: 'website',
        leadScore: 70,
        notes: 'Went with competitor',
        preferences: {
          budget: 120000,
          preferredContactMethod: 'phone',
          timeline: 'Q1 2024',
          interests: ['innovation'],
          painPoints: ['budget constraints'],
          decisionMaker: false,
        },
        demographics: {
          industry: 'Technology',
          companySize: '51-200',
          location: 'US',
          annualRevenue: 1500000,
          employeeCount: 120,
        },
        purchaseHistory: {
          products: [],
          totalValue: 0,
          lastPurchaseDate: null,
          averageOrderValue: 0,
          purchaseFrequency: 0,
          lifetimeValue: 0,
        },
        aiInsights: {
          engagementScore: 70,
          conversionProbability: 0,
          nextBestAction: 'Follow up in 6 months',
          riskFactors: ['competitor advantage'],
          opportunityAreas: [],
          lastScoredAt: new Date(),
        },
        channelHistory: [
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
            interactionType: 'EMAIL_SENT',
            notes: 'Initial contact',
          },
          {
            channel: 'phone',
            timestamp: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
            interactionType: 'CALL_MADE',
            notes: 'Discovery call',
          },
          {
            channel: 'email',
            timestamp: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
            interactionType: 'DEAL_LOST',
            notes: 'Lost to competitor',
          },
        ],
      },
    ];

    for (const lead of leads) {
      await Lead.create(lead);
    }
  }

  async seedAuditLogs() {
    const admin = this.createdUsers.find(user => user.role === 'admin');
    if (!admin) {
      throw new Error('Admin user not found');
    }

    const logs = [
      {
        userId: admin._id,
        action: 'login',
        entityType: 'user',
        entityId: admin._id,
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
      },
      {
        userId: admin._id,
        action: 'create',
        entityType: 'lead',
        entityId: new mongoose.Types.ObjectId(),
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
      },
    ];
    await AuditLog.insertMany(logs);
  }

  async seedInteractions() {
    const salesRep = this.createdUsers.find(user => user.role === 'sales_rep');
    if (!salesRep) {
      throw new Error('Sales rep user not found');
    }

    const interactions = [
      {
        userId: salesRep._id,
        type: 'email',
        description: 'Sent welcome email',
        metadata: {
          entityId: 'campaign123',
          entityType: 'campaign',
        },
      },
      {
        userId: salesRep._id,
        type: 'call',
        description: 'Discovery call with lead',
        metadata: {
          entityId: 'lead456',
          entityType: 'lead',
        },
      },
    ];
    await Interaction.insertMany(interactions);
  }
}

export default new SeederService();
