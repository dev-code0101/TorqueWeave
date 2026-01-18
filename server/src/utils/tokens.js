import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';

export const TOKEN_TYPES = {
  ACCESS: 'access',
  REFRESH: 'refresh',
};

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      type: TOKEN_TYPES.ACCESS,
    },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL },
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      type: TOKEN_TYPES.REFRESH,
    },
    JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_TTL },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

