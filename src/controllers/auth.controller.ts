/**
 * auth.controller.ts — HTTP layer for authentication.
 *
 * This controller's ONLY job:
 *  1. Validate the incoming request with Zod
 *  2. Call the appropriate auth service function
 *  3. Send an HTTP response back
 *  4. Pass errors to next() so the global error handler deals with them
 *
 * No business logic. No database calls. Just HTTP in → service → HTTP out.
 */
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { registerSchema, loginSchema, refreshSchema } from '../validators/auth.validator';
import * as authService from '../services/auth.service';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const result = await authService.register(parsed.data);
    return res.status(201).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const result = await authService.login(parsed.data);
    return res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const result = await authService.refreshAccessToken(parsed.data.refreshToken);
    return res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const me = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getMe(req.user!.id);
    return res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
