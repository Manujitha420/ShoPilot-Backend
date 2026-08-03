/**
 * wishlist.validator.ts — Zod validation schemas for wishlist routes.
 * Moved here from wishlist.controller.ts.
 */
import { z } from 'zod';

export const addWishlistSchema = z.object({
  productId: z.number().int().positive('Product ID must be a positive integer'),
});
