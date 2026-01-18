import express from 'express';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import { nanoid } from 'nanoid';
import User, { UserRole } from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { requireAuth } from '../middleware/auth.js';
import { signAccessToken, signRefreshToken, verifyToken, TOKEN_TYPES } from '../utils/tokens.js';

const router = express.Router();

async function logAction({ user, action, entityId, ipAddress, userAgent, metadata = {} }) {
  await AuditLog.create({
    userId: user?._id,
    userEmail: user?.email,
    action,
    entityType: 'user',
    entityId: entityId ?? user?._id,
    ipAddress,
    userAgent,
    metadata,
  });
}

function toLoginResponse(user) {
  return {
    access_token: signAccessToken(user),
    refresh_token: signRefreshToken(user),
    user,
  };
}

router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const emailVerificationToken = nanoid();
    const emailVerificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await User.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: UserRole.CUSTOMER,
      emailVerificationToken,
      emailVerificationTokenExpires,
      isEmailVerified: false,
    });

    await logAction({
      user,
      action: 'register',
      entityId: user._id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { user: user.toSafeUser() } });
  } catch (error) {
    console.error('Register error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/verify-email', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Verification token is required' });
    }

    const userDoc = await User.findOne({
      emailVerificationToken: token,
      emailVerificationTokenExpires: { $gt: new Date() },
    });

    if (!userDoc) {
      return res.status(400).json({ error: 'Invalid or expired verification token' });
    }

    userDoc.isEmailVerified = true;
    userDoc.emailVerificationToken = null;
    userDoc.emailVerificationTokenExpires = null;
    await userDoc.save();

    await logAction({
      user: userDoc,
      action: 'verify_email',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: toLoginResponse(userDoc.toSafeUser()) });
  } catch (error) {
    console.error('Verify email error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/mfa/generate', requireAuth, async (req, res) => {
  try {
    const user = req.user;

    const secret = speakeasy.generateSecret({ length: 20, name: 'AI CRM' });
    user.mfaSecret = secret.base32;
    await user.save();

    return res.json({
      data: {
        secret: secret.base32,
        qrCode: secret.otpauth_url,
      },
    });
  } catch (error) {
    console.error('MFA generate error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/mfa/verify', requireAuth, async (req, res) => {
  try {
    const { token } = req.body;
    const user = req.user;

    if (!user.mfaSecret) {
      return res.status(400).json({ error: 'MFA not set up' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 1,
    });

    if (!verified) {
      return res.status(401).json({ error: 'Invalid MFA token' });
    }

    user.isMfaEnabled = true;
    await user.save();

    await logAction({
      user,
      action: 'mfa_enable',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('MFA verify error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/mfa/enable', requireAuth, async (req, res) => {
  try {
    const { token } = req.body;
    const user = req.user;

    if (!user.mfaSecret) {
      return res.status(400).json({ error: 'MFA secret not generated' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 1,
    });

    if (!verified) {
      return res.status(401).json({ error: 'Invalid MFA token' });
    }

    user.isMfaEnabled = true;
    await user.save();

    await logAction({
      user,
      action: 'mfa_enable',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('MFA enable error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/mfa/disable', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    user.isMfaEnabled = false;
    user.mfaSecret = null;
    await user.save();

    await logAction({
      user,
      action: 'mfa_disable',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('MFA disable error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const userDoc = await User.findOne({ email });
    if (!userDoc) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatches = await bcrypt.compare(password, userDoc.password);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userDoc.toSafeUser();
    const tokens = toLoginResponse(user);

    if (userDoc.isMfaEnabled) {
      await logAction({
        user: userDoc,
        action: 'login_mfa_challenge',
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      return res.json({
        data: {
          user,
          refresh_token: tokens.refresh_token,
          requiresMfa: true,
        },
      });
    }

    if (!userDoc.isEmailVerified) {
      return res.status(401).json({ error: 'Please verify your email before logging in' });
    }

    userDoc.lastLoginAt = new Date();
    await userDoc.save();

    await logAction({
      user: userDoc,
      action: 'login',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { ...tokens, requiresMfa: false } });
  } catch (error) {
    console.error('Login error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/logout', async (req, res) => {
  try {
    const authHeader = req.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    const userDoc = await User.findById(payload.sub);
    if (!userDoc) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await logAction({
      user: userDoc,
      action: 'logout',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('Logout error', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const authHeader = req.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const token = authHeader.split(' ')[1];
      const payload = verifyToken(token);
      const userDoc = await User.findById(payload.sub);
      if (!userDoc) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      return res.json({ data: { user: userDoc.toSafeUser() } });
    } catch (error) {
      console.error('Auth me error', error);
      return res.status(401).json({ error: 'Unauthorized' });
    }
  } catch (error) {
    console.error('Me route error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refresh_token: refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token is required' });
    }

    let payload;
    try {
      payload = verifyToken(refreshToken);
      if (payload?.type !== 'refresh') {
        throw new Error('Invalid token type');
      }
    } catch (error) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const userDoc = await User.findById(payload.sub);
    if (!userDoc) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const user = userDoc.toSafeUser();
    const tokens = {
      access_token: signAccessToken(user),
      refresh_token: signRefreshToken(user),
    };

    await logAction({
      user: userDoc,
      action: 'refresh_token',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: tokens });
  } catch (error) {
    console.error('Refresh error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/request-password-reset', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const userDoc = await User.findOne({ email });
    if (!userDoc) {
      return res.json({ data: { success: true } });
    }

    const token = nanoid();
    userDoc.passwordResetToken = token;
    userDoc.passwordResetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    await userDoc.save();

    await logAction({
      user: userDoc,
      action: 'request_password_reset',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('Request password reset error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const userDoc = await User.findOne({
      passwordResetToken: token,
      passwordResetTokenExpires: { $gt: new Date() },
    });

    if (!userDoc) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    userDoc.password = await bcrypt.hash(newPassword, 10);
    userDoc.passwordResetToken = null;
    userDoc.passwordResetTokenExpires = null;
    await userDoc.save();

    await logAction({
      user: userDoc,
      action: 'reset_password',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ data: { success: true } });
  } catch (error) {
    console.error('Reset password error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
