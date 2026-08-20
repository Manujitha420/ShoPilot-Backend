import jwt from 'jsonwebtoken';

const accessSecret =
  process.env.JWT_ACCESS_SECRET || 'shopilot_super_secret_access_token_key_2026';
const refreshSecret =
  process.env.JWT_REFRESH_SECRET || 'shopilot_super_secret_refresh_token_key_2026';

export interface JwtPayload {
  id: string;
  email: string;
  name?: string;
}

export const signAccessToken = (payload: JwtPayload): string =>
  jwt.sign(payload, accessSecret, { expiresIn: '15m' });

export const signRefreshToken = (payload: Pick<JwtPayload, 'id' | 'email'>): string =>
  jwt.sign(payload, refreshSecret, { expiresIn: '7d' });

export const verifyAccessToken = (token: string): JwtPayload =>
  jwt.verify(token, accessSecret) as JwtPayload;

export const verifyRefreshToken = (token: string): Pick<JwtPayload, 'id' | 'email'> =>
  jwt.verify(token, refreshSecret) as Pick<JwtPayload, 'id' | 'email'>;
