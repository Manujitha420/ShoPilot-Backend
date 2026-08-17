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
