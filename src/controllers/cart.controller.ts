/**
 * cart.controller.ts — HTTP layer for the shopping cart.
 *
 * This controller's ONLY job:
 *  1. Validate the incoming request with Zod
 *  2. Call the appropriate cart service function
 *  3. Send an HTTP response back
 *  4. Pass errors to next() so the global error handler deals with them
 *
 * No business logic. No database calls. Just HTTP in → service → HTTP out.
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { addItemSchema, updateItemSchema } from '../validators/cart.validator';
import * as cartService from '../services/cart.service';

export const getCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const items = await cartService.getCartItems(req.user!.id);
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
};

export const addItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = addItemSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const item = await cartService.addItem(req.user!.id, parsed.data);
    return res.status(200).json({ success: true, item });
  } catch (err) {
    next(err);
  }
};

export const updateItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = updateItemSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const item = await cartService.updateItem(req.user!.id, req.params.id, parsed.data.quantity);
    return res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
};

export const removeItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await cartService.removeItem(req.user!.id, req.params.id);
    return res.json({ success: true, message: 'Item removed from cart.' });
  } catch (err) {
    next(err);
  }
};

export const clearCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await cartService.clearCart(req.user!.id);
    return res.json({ success: true, message: 'Cart cleared successfully.' });
  } catch (err) {
    next(err);
  }
};

