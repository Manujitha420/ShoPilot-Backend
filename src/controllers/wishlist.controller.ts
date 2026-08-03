/**
 * wishlist.controller.ts — HTTP layer for the wishlist.
 *
 * No business logic. No database calls. Just HTTP in → service → HTTP out.
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { addWishlistSchema } from '../validators/wishlist.validator';
import * as wishlistService from '../services/wishlist.service';

export const getWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const items = await wishlistService.getWishlistItems(req.user!.id);
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
};

export const addWishlistItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = addWishlistSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const item = await wishlistService.addWishlistItem(req.user!.id, parsed.data.productId);
    return res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
};

export const removeWishlistItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const productId = parseInt(req.params.productId, 10);
    if (isNaN(productId))
      return res.status(400).json({ success: false, message: 'Invalid product ID' });

    await wishlistService.removeWishlistItem(req.user!.id, productId);
    return res.json({ success: true, message: 'Item removed from wishlist.' });
  } catch (err) {
    next(err);
  }
};

