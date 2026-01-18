import express from 'express';
import mongoose from 'mongoose';
import Lead from '../models/Lead.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';

const router = express.Router();

const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
const LEAD_SOURCES = ['website', 'email', 'phone', 'social_media', 'referral', 'linkedin', 'trade_show', 'other'];

const STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  closed_won: 'Won',
  closed_lost: 'Lost',
};

router.use(requireAuth);
router.use(requireRoles('sales_rep', 'sales_manager', 'admin'));

function sanitizeLead(lead) {
  if (!lead) return null;
  const doc = lead.toObject ? lead.toObject() : lead;
  const {
    _id,
    ownerId,
    createdAt,
    updatedAt,
    ...rest
  } = doc;

  return {
    _id: _id?.toString(),
    ownerId: ownerId?.toString(),
    ...rest,
    createdAt,
    updatedAt,
  };
}

function countByStatus(leads) {
  return leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});
}

function calculateMetrics(leads) {
  const totalLeads = leads.length;
  const qualifiedLeads = leads.filter((lead) => ['qualified', 'proposal', 'negotiation', 'closed_won'].includes(lead.status)).length;
  const closedWon = leads.filter((lead) => lead.status === 'closed_won').length;
  const pipelineValue = leads.reduce((sum, lead) => sum + (lead.leadScore || 0) * 100, 0);
  const conversionRate = totalLeads ? Math.round((closedWon / totalLeads) * 100) : 0;
  const avgCycleTime = leads.length ? 15 : 0;
  const winRate = totalLeads ? Math.round((closedWon / totalLeads) * 100) : 0;
  const activeLeads = leads.filter((lead) => !['closed_won', 'closed_lost'].includes(lead.status)).length;
  const lastWeekThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const lastWeekLeads = leads.filter((lead) => lead.createdAt >= lastWeekThreshold).length;
  const leadStatusBreakdown = countByStatus(leads);

  return {
    totalLeads,
    qualifiedLeads,
    closedWon,
    pipelineValue,
    conversionRate,
    weightedConversionRate: conversionRate,
    avgCycleTime,
    winRate,
    activeLeads,
    lastWeekLeads,
    lastMonthConversionRate: conversionRate,
    leadStatusBreakdown,
  };
}

function buildPipelineFlow(metrics) {
  return LEAD_STATUSES.map((status) => ({
    name: STATUS_LABELS[status] ?? status,
    count: metrics.leadStatusBreakdown[status] || 0,
  }));
}

function buildFunnelVelocity(metrics) {
  const stages = [
    { stage: 'Visitors', value: metrics.totalLeads * 4 || 1000 },
    { stage: 'Leads', value: metrics.totalLeads },
    { stage: 'Qualified', value: metrics.qualifiedLeads },
    { stage: 'Opportunity', value: metrics.qualifiedLeads * 0.6 },
    { stage: 'Customers', value: metrics.closedWon },
  ];

  return {
    funnelStages: stages.map((entry, index) => {
      const prev = index === 0 ? entry.value : stages[index - 1].value || 1;
      const percentage = prev ? Math.round((entry.value / prev) * 100) : 0;
      const dropoff = index === 0 ? null : 100 - percentage;
      return {
        stage: entry.stage,
        value: Math.round(entry.value),
        percentage,
        dropoff,
      };
    }),
    dailyData: Array.from({ length: 7 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - offset));
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        new: Math.floor(Math.random() * 20) + 5,
        qualified: Math.floor(Math.random() * 15) + 3,
        won: Math.floor(Math.random() * 6),
      };
    }),
    velocityData: [
      { stage: 'New → Contacted', days: 1.2 },
      { stage: 'Contacted → Qualified', days: 3.5 },
      { stage: 'Qualified → Proposal', days: 5.8 },
      { stage: 'Proposal → Negotiation', days: 7.2 },
      { stage: 'Negotiation → Won', days: 4.1 },
    ],
  };
}

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function generateRandomLead(ownerId) {
  const firstNames = ['Alex', 'Jamie', 'Taylor', 'Jordan', 'Casey', 'Morgan'];
  const lastNames = ['Smith', 'Johnson', 'Brown', 'Davis', 'Miller'];
  const companies = ['Nova Systems', 'Acme Labs', 'BluePeak Solutions', 'OrbitWorks'];

  const firstName = randomItem(firstNames);
  const lastName = randomItem(lastNames);
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}+${Date.now()}@example.com`;

  return {
    ownerId,
    firstName,
    lastName,
    email,
    phone: `+1-555-${Math.floor(1000000 + Math.random() * 9000000)}`,
    company: randomItem(companies),
    jobTitle: randomItem(['CTO', 'CEO', 'VP of Sales', 'Marketing Director']),
    source: randomItem(LEAD_SOURCES),
    status: randomItem(LEAD_STATUSES),
    leadScore: Math.floor(Math.random() * 100),
    notes: 'Generated lead for testing',
    interactions: [],
    preferences: {
      preferredContactMethod: randomItem(['email', 'phone', 'linkedin']),
      preferredContactTime: randomItem(['morning', 'afternoon', 'evening']),
      interests: ['crm', 'automation'],
      timeline: '3 months',
      painPoints: ['manual processes'],
      decisionMaker: Math.random() > 0.5,
    },
    demographics: {
      industry: randomItem(['Technology', 'Finance', 'Healthcare']),
      companySize: randomItem(['1-10', '11-50', '51-200']),
      location: randomItem(['Remote', 'US', 'EU']),
      annualRevenue: Math.floor(Math.random() * 500000),
      employeeCount: Math.floor(Math.random() * 200),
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
      engagementScore: Math.floor(Math.random() * 100),
      conversionProbability: Math.floor(Math.random() * 100),
      nextBestAction: randomItem(['Call', 'Send email', 'Schedule demo']),
      riskFactors: [],
      opportunityAreas: [],
      lastScoredAt: new Date(),
    },
    channelHistory: [],
  };
}

router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id;
    const leads = await Lead.find({ ownerId: userId }).lean();
    const metrics = calculateMetrics(leads);
    const activeLeads = leads.filter((lead) => !['closed_won', 'closed_lost'].includes(lead.status)).length;
    const lastWeekThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const lastWeekLeads = leads.filter((lead) => lead.createdAt >= lastWeekThreshold).length;

    const result = {
      activeLeads,
      lastWeekLeads,
      conversionRate: metrics.conversionRate,
      lastMonthConversionRate: metrics.lastMonthConversionRate,
      leadStatusBreakdown: metrics.leadStatusBreakdown,
    };

    return res.json({ data: result });
  } catch (error) {
    console.error('Failed to fetch stats', error);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.get('/leads', async (req, res) => {
  try {
    const userId = req.user._id;
    const leads = await Lead.find({ ownerId: userId }).sort({ updatedAt: -1 }).lean();
    return res.json({ data: leads.map(sanitizeLead) });
  } catch (error) {
    console.error('Failed to fetch leads', error);
    return res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

router.post('/leads', async (req, res) => {
  try {
    const payload = { ...req.body };

    if (!payload.firstName || !payload.lastName || !payload.email) {
      return res.status(400).json({ error: 'Missing required lead fields' });
    }

    payload.ownerId = req.user._id;
    payload.status = payload.status && LEAD_STATUSES.includes(payload.status)
      ? payload.status
      : 'new';

    if (!payload.source || !LEAD_SOURCES.includes(payload.source)) {
      payload.source = 'website';
    }

    const lead = await Lead.create(payload);
    return res.json({ data: sanitizeLead(lead) });
  } catch (error) {
    console.error('Failed to create lead', error);
    return res.status(500).json({ error: 'Failed to create lead' });
  }
});

router.post('/leads/bulk', async (req, res) => {
  try {
    const { count } = req.body || {};
    const requested = Math.max(0, Math.min(Number(count) || 0, 5000));
    if (requested === 0) return res.json({ data: { requested: 0, created: 0 } });

    const BATCH_SIZE = 250;
    let created = 0;
    const ownerId = req.user._id;

    const stageIncrements = {
      new: { count: 0, value: 0 },
      contacted: { count: 0, value: 0 },
      qualified: { count: 0, value: 0 },
      proposal: { count: 0, value: 0 },
      negotiation: { count: 0, value: 0 },
      closed_won: { count: 0, value: 0 },
      closed_lost: { count: 0, value: 0 },
    };

    for (let offset = 0; offset < requested; offset += BATCH_SIZE) {
      const batchCount = Math.min(BATCH_SIZE, requested - offset);
      const docs = [];

      for (let i = 0; i < batchCount; i++) {
        const doc = generateRandomLead(ownerId);
        docs.push(doc);

        const value = doc.preferences?.budget || 0;
        stageIncrements[doc.status].count += 1;
        stageIncrements[doc.status].value += value;
      }

      const inserted = await Lead.insertMany(docs, { ordered: false });
      created += inserted.length;
    }

    return res.json({ data: { requested, created } });
  } catch (error) {
    console.error('Failed to create leads in bulk', error);
    return res.status(500).json({ error: 'Failed to create leads in bulk' });
  }
});

router.delete('/leads', async (req, res) => {
  try {
    const { id } = req.query;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Lead ID is required' });
    }

    const lead = await Lead.findOneAndDelete({ _id: id, ownerId: req.user._id });
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('Failed to delete lead', error);
    return res.status(500).json({ error: 'Failed to delete lead' });
  }
});

router.get('/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid lead ID' });
    }

    const lead = await Lead.findOne({ _id: id, ownerId: req.user._id }).lean();
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    return res.json({ data: sanitizeLead(lead) });
  } catch (error) {
    console.error('Failed to fetch lead', error);
    return res.status(500).json({ error: 'Failed to fetch lead' });
  }
});

router.put('/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid lead ID' });
    }

    const updates = { ...req.body };
    if (updates.status && !LEAD_STATUSES.includes(updates.status)) {
      return res.status(400).json({ error: 'Invalid lead status' });
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: id, ownerId: req.user._id },
      updates,
      { new: true },
    );

    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    return res.json({ data: sanitizeLead(lead) });
  } catch (error) {
    console.error('Failed to update lead', error);
    return res.status(500).json({ error: 'Failed to update lead' });
  }
});

async function updateLeadStatus(id, ownerId, status) {
  if (!LEAD_STATUSES.includes(status)) {
    throw new Error('Invalid lead status');
  }

  const lead = await Lead.findOneAndUpdate(
    { _id: id, ownerId },
    { status },
    { new: true },
  );

  if (!lead) {
    const error = new Error('Lead not found');
    error.statusCode = 404;
    throw error;
  }

  return lead;
}

router.patch('/leads/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid lead ID' });
    }

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const lead = await updateLeadStatus(id, req.user._id, status);
    return res.json({ data: sanitizeLead(lead) });
  } catch (error) {
    console.error('Failed to update lead status', error);
    return res.status(error.statusCode || 500).json({ error: error.message || 'Failed to update lead status' });
  }
});

router.put('/leads/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid lead ID' });
    }

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const lead = await updateLeadStatus(id, req.user._id, status);
    return res.json({ data: sanitizeLead(lead) });
  } catch (error) {
    console.error('Failed to update lead status', error);
    return res.status(error.statusCode || 500).json({ error: error.message || 'Failed to update lead status' });
  }
});

router.post('/leads/:id/email', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid lead ID' });
    }

    const lead = await Lead.findOne({ _id: id, ownerId: req.user._id }).lean();
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const { subject, body, recipient } = req.body || {};
    if (!subject || !body || !recipient) {
      return res.status(400).json({ error: 'Subject, body, and recipient are required' });
    }

    // In a real system this would enqueue an email. Here we just acknowledge the request.
    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('Failed to send lead email', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
});

router.get('/performance', async (req, res) => {
  try {
    const userId = req.user._id;
    const leads = await Lead.find({ ownerId: userId }).sort({ leadScore: -1 }).lean();
    const topLeads = leads.slice(0, 10).map(sanitizeLead);

    const metrics = [
      { title: 'Win Rate', value: `${calculateMetrics(leads).conversionRate}%`, change: 5 },
      { title: 'Avg Cycle Time', value: '15 days', change: -3 },
      { title: 'Pipeline Value', value: `$${calculateMetrics(leads).pipelineValue.toLocaleString()}`, change: 12 },
      { title: 'Qualified Leads', value: `${calculateMetrics(leads).qualifiedLeads}`, change: 8 },
    ];

    return res.json({ data: { metrics, topLeads } });
  } catch (error) {
    console.error('Failed to fetch performance data', error);
    return res.status(500).json({ error: 'Failed to fetch performance data' });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [metricsResult] = await Lead.aggregate([
      { $match: { ownerId: userId } },
      {
        $facet: {
          totalLeads: [{ $count: 'count' }],
          qualifiedLeads: [
            {
              $match: {
                status: { $in: ['qualified', 'proposal', 'negotiation'] },
              },
            },
            { $count: 'count' },
          ],
          closedWon: [
            { $match: { status: 'closed_won' } },
            { $count: 'count' },
          ],
          lastWeekLeads: [
            {
              $match: {
                createdAt: { $gte: lastWeek },
              },
            },
            { $count: 'count' },
          ],
          lastMonthLeads: [
            {
              $match: {
                createdAt: { $gte: lastMonth },
              },
            },
          ],
          statusBreakdown: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          pipelineValue: [
            {
              $group: {
                _id: null,
                total: {
                  $sum: {
                    $ifNull: ['$preferences.budget', { $multiply: ['$leadScore', 10] }],
                  },
                },
              },
            },
          ],
          weightedSum: [
            {
              $group: {
                _id: null,
                total: {
                  $sum: {
                    $switch: {
                      branches: [
                        { case: { $eq: ['$status', 'new'] }, then: 0 },
                        { case: { $eq: ['$status', 'contacted'] }, then: 0.2 },
                        { case: { $eq: ['$status', 'qualified'] }, then: 0.4 },
                        { case: { $eq: ['$status', 'proposal'] }, then: 0.6 },
                        { case: { $eq: ['$status', 'negotiation'] }, then: 0.8 },
                        { case: { $eq: ['$status', 'closed_won'] }, then: 1 },
                        { case: { $eq: ['$status', 'closed_lost'] }, then: 0 },
                      ],
                      default: 0,
                    },
                  },
                },
              },
            },
          ],
          lastMonthClosedWon: [
            {
              $match: {
                createdAt: { $gte: lastMonth },
                status: 'closed_won',
              },
            },
            { $count: 'count' },
          ],
        },
      },
    ]);

    const totalLeads = metricsResult.totalLeads[0]?.count || 0;
    const qualifiedLeads = metricsResult.qualifiedLeads[0]?.count || 0;
    const closedWon = metricsResult.closedWon[0]?.count || 0;
    const lastWeekLeads = metricsResult.lastWeekLeads[0]?.count || 0;
    const pipelineValue = metricsResult.pipelineValue[0]?.total || 0;
    const weightedSum = metricsResult.weightedSum[0]?.total || 0;
    const lastMonthLeadsCount = metricsResult.lastMonthLeads.length;
    const lastMonthClosedWon = metricsResult.lastMonthClosedWon[0]?.count || 0;

    const leadStatusBreakdown = {};
    metricsResult.statusBreakdown.forEach((item) => {
      leadStatusBreakdown[item._id] = item.count;
    });

    const conversionRate = totalLeads > 0 ? Math.round((closedWon / totalLeads) * 100) : 0;
    const weightedConversionRate = totalLeads > 0 ? Math.round((weightedSum / totalLeads) * 100) : 0;
    const lastMonthConversionRate = lastMonthLeadsCount > 0
      ? Math.round((lastMonthClosedWon / lastMonthLeadsCount) * 100)
      : 0;

    const activeLeads = Object.entries(leadStatusBreakdown)
      .filter(([status]) => ['contacted', 'qualified', 'proposal', 'negotiation'].includes(status))
      .reduce((sum, [, count]) => sum + count, 0);

    const metrics = {
      totalLeads,
      qualifiedLeads,
      closedWon,
      pipelineValue,
      conversionRate,
      weightedConversionRate,
      avgCycleTime: 15,
      winRate: conversionRate,
      activeLeads,
      lastWeekLeads,
      lastMonthConversionRate,
      leadStatusBreakdown,
    };

    const stageDefinitions = [
      { name: 'New', status: 'new' },
      { name: 'Contacted', status: 'contacted' },
      { name: 'Qualified', status: 'qualified' },
      { name: 'Proposal', status: 'proposal' },
      { name: 'Negotiation', status: 'negotiation' },
      { name: 'Won', status: 'closed_won' },
    ];

    const [statusCounts] = await Lead.aggregate([
      { $match: { ownerId: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(statusCounts.map((r) => [r._id, r.count]));
    const pipelineFlow = stageDefinitions.map(({ name, status }) => ({
      name,
      count: countMap.get(status) || 0,
    }));

    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [funnelResult] = await Lead.aggregate([
      { $match: { ownerId: userId } },
      {
        $facet: {
          totalLeads: [{ $count: 'count' }],
          qualified: [
            { $match: { status: { $in: ['qualified', 'proposal'] } } },
            { $count: 'count' },
          ],
          opportunities: [
            { $match: { status: { $in: ['proposal', 'negotiation'] } } },
            { $count: 'count' },
          ],
          customers: [
            { $match: { status: 'closed_won' } },
            { $count: 'count' },
          ],
        },
      },
    ]);

    const { totalLeads: totalLeadsFacet, qualified, opportunities, customers } = funnelResult[0];
    const totalVisitors = 1000;
    const totalLeadsCount = totalLeadsFacet[0]?.count || 0;
    const qualifiedCount = qualified[0]?.count || 0;
    const opportunitiesCount = opportunities[0]?.count || 0;
    const customersCount = customers[0]?.count || 0;

    const funnelStages = [
      {
        stage: 'Visitors',
        value: totalVisitors,
        percentage: 100,
        dropoff: null,
      },
      {
        stage: 'Leads',
        value: totalLeadsCount,
        percentage: totalVisitors > 0 ? Math.round((totalLeadsCount / totalVisitors) * 100) : 0,
        dropoff: totalVisitors > 0 ? 100 - Math.round((totalLeadsCount / totalVisitors) * 100) : null,
      },
      {
        stage: 'Qualified',
        value: qualifiedCount,
        percentage: totalLeadsCount > 0 ? Math.round((qualifiedCount / totalLeadsCount) * 100) : 0,
        dropoff: totalLeadsCount > 0 ? 100 - Math.round((qualifiedCount / totalLeadsCount) * 100) : null,
      },
      {
        stage: 'Opportunity',
        value: opportunitiesCount,
        percentage: qualifiedCount > 0 ? Math.round((opportunitiesCount / qualifiedCount) * 100) : 0,
        dropoff: qualifiedCount > 0 ? 100 - Math.round((opportunitiesCount / qualifiedCount) * 100) : null,
      },
      {
        stage: 'Customers',
        value: customersCount,
        percentage: opportunitiesCount > 0 ? Math.round((customersCount / opportunitiesCount) * 100) : 0,
        dropoff: opportunitiesCount > 0 ? 100 - Math.round((customersCount / opportunitiesCount) * 100) : null,
      },
    ];

    const [dailyResult] = await Lead.aggregate([
      {
        $match: {
          ownerId: userId,
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.date',
          statuses: {
            $push: {
              status: '$_id.status',
              count: '$count',
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyMap = new Map();
    dailyResult.forEach(({ _id, statuses }) => {
      const dayMap = {};
      statuses.forEach((s) => {
        dayMap[s.status] = s.count;
      });
      dailyMap.set(_id, dayMap);
    });

    const last7Days = Array.from({ length: 7 }, (_, index) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - index));
      return d.toISOString().slice(0, 10);
    });

    const dailyData = last7Days.map((date) => {
      const dayMap = dailyMap.get(date) || {};
      return {
        day: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        new: dayMap['new'] || 0,
        qualified: dayMap['qualified'] || 0,
        won: dayMap['closed_won'] || 0,
      };
    });

    const velocityData = [
      { stage: 'New → Contacted', days: 1.2 },
      { stage: 'Contacted → Qualified', days: 3.5 },
      { stage: 'Qualified → Proposal', days: 5.8 },
      { stage: 'Proposal → Negotiation', days: 7.2 },
      { stage: 'Negotiation → Won', days: 4.1 },
    ];

    const funnelVelocity = {
      funnelStages,
      dailyData,
      velocityData,
    };

    const recentLeads = await Lead.find({ ownerId: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const recentLeadSummaries = recentLeads.map((lead) => ({
      _id: lead._id?.toString?.() ?? String(lead._id),
      firstName: lead.firstName,
      lastName: lead.lastName,
      company: lead.company,
      status: lead.status,
      leadScore: lead.leadScore,
      createdAt: lead.createdAt instanceof Date ? lead.createdAt.toISOString() : lead.createdAt,
      updatedAt: lead.updatedAt instanceof Date ? lead.updatedAt.toISOString() : lead.updatedAt,
    }));

    const summary = {
      totalLeads,
      activeLeads,
      conversionRate,
      pipelineValue,
    };

    const data = {
      metrics,
      pipelineFlow: {
        leadStages: pipelineFlow,
      },
      funnelVelocity,
      recentLeads: recentLeadSummaries,
      summary,
    };

    return res.json({ data });
  } catch (error) {
    console.error('Failed to fetch dashboard data', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

export default router;
