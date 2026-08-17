import { z } from 'zod';

export const addWishlistSchema = z.object({
  productId: z.number().int().positive('Product ID must be a positive integer'),
});
