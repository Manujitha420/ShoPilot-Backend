import jwt from 'jsonwebtoken';

const accessSecret =
  process.env.JWT_ACCESS_SECRET || 'shopilot_super_secret_access_token_key_2026';

export interface JwtPayload {
  id: string;
  email: string;
  name?: string;
}

export const verifyAccessToken = (token: string): JwtPayload =>
  jwt.verify(token, accessSecret) as JwtPayload;
