/**
 * jwt.ts — centralised JWT helpers.
 *
 * WHY? Right now the JWT secret and jwt.sign/verify calls are copy-pasted
 * in both auth.controller.ts AND auth.middleware.ts. If the secret name
 * ever changes, you'd have to find and fix it in two places. Centralising
 * it here means there's ONE place to look.
 *
 * Exported helpers:
 *  signAccessToken  — creates a short-lived token (15 min) for API calls
 *  signRefreshToken — creates a long-lived token (7 days) to get new access tokens
 *  verifyAccessToken  — decodes & validates an access token
 *  verifyRefreshToken — decodes & validates a refresh token
 */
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
