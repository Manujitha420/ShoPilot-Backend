/**
 * auth.middleware.ts — protects routes that require a logged-in user.
 *
 * HOW IT WORKS:
 *  1. Reads the JWT from the Authorization header (Bearer <token>)
 *  2. Verifies it using our centralised jwt utility
 *  3. Attaches the decoded user to req.user so controllers can access it
 *  4. Rejects the request with 401 if no token or invalid token
 *
 * WHY centralized JWT utils? Previously this file duplicated the same
 * jwt.verify logic that auth.controller.ts had. Now both use verifyAccessToken
 * from utils/jwt.ts — one place to change if we ever rotate secrets.
 */
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : (req.cookies?.shopilot_token as string | undefined);

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: 'Authentication token is required.' });
  }

  try {
    const user = verifyAccessToken(token);
    req.user = user;
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: 'Invalid or expired authentication token.' });
  }
};

