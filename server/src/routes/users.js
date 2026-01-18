import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Interaction from '../models/Interaction.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import AuditLog from '../models/AuditLog.js';

const router = express.Router();

const InteractionType = {
  CHAT: 'CHAT',
  EMAIL: 'EMAIL',
  SUPPORT_TICKET: 'SUPPORT_TICKET',
  SYSTEM: 'SYSTEM',
  LOGIN: 'LOGIN',
  SETTINGS_UPDATE: 'SETTINGS_UPDATE',
  PROFILE_UPDATE: 'PROFILE_UPDATE',
  DOCUMENT_VIEW: 'DOCUMENT_VIEW',
  FEATURE_USAGE: 'FEATURE_USAGE',
};

router.use(requireAuth);

router.get('/account', async (req, res) => {
  const user = req.user;

  const recentInteractions = await Interaction.find({ userId: user._id })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  return res.json({
    data: {
      user: user.toSafeUser(),
      supportTickets: [],
      recentInteractions: recentInteractions.map((interaction) => ({
        type: interaction.type,
        description: interaction.description,
        timestamp: interaction.createdAt,
        metadata: interaction.metadata,
      })),
      accountStatus: {
        status: user.isActive ? 'active' : 'inactive',
        lastLogin: user.lastLoginAt || user.updatedAt,
        subscriptionStatus: 'active',
      },
    },
  });
});

router.post('/interaction', async (req, res) => {
  const user = req.user;
  const { type, description, metadata } = req.body;

  if (!type || !description) {
    return res.status(400).json({ error: 'Interaction type and description are required' });
  }

  if (!Object.values(InteractionType).includes(type)) {
    return res.status(400).json({ error: 'Invalid interaction type' });
  }

  const interaction = await Interaction.create({
    userId: user._id,
    type,
    description,
    metadata: metadata || {},
  });

  return res.json({ data: interaction });
});

router.get('/', requireRoles('admin', 'sales_manager'), async (_req, res) => {
  const users = await User.find().select('-password').lean();
  return res.json({ data: users });
});

router.get('/:id', requireRoles('admin', 'sales_manager'), async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id).select('-password').lean();
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json({ data: user });
});

router.put('/:id', requireRoles('admin'), async (req, res) => {
  const { id } = req.params;
  const update = { ...req.body };

  if (update.password) {
    update.password = await bcrypt.hash(update.password, 10);
  }

  const user = await User.findByIdAndUpdate(id, update, { new: true }).select('-password');

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ data: user });
});

router.delete('/:id', requireRoles('admin'), async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndDelete(id).select('-password');
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ data: user });
});

router.put('/:id/change-password', async (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new passwords are required' });
  }

  if (req.user._id.toString() !== id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const matches = await bcrypt.compare(currentPassword, user.password);
  if (!matches) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  return res.json({ data: user.toSafeUser() });
});

router.put('/:id/profile', async (req, res) => {
  const { id } = req.params;
  if (req.user._id.toString() !== id) {
    return res.status(401).json({ error: 'You can only update your own profile' });
  }

  const { firstName, lastName, email } = req.body;
  const updates = {};
  if (firstName) updates.firstName = firstName;
  if (lastName) updates.lastName = lastName;
  if (email) updates.email = email;

  const user = await User.findByIdAndUpdate(id, updates, { new: true });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  await AuditLog.create({
    userId: user._id,
    userEmail: user.email,
    action: 'profile_update',
    entityType: 'user',
    entityId: user._id,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
  });

  return res.json({ data: { user: user.toSafeUser() } });
});

export default router;
