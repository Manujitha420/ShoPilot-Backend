/**
 * cart.validator.ts — Zod validation schemas for cart routes.
 * Moved here from cart.controller.ts.
 */
import { z } from 'zod';

export const addItemSchema = z.object({
  productId: z.number().int().positive('Product ID must be a positive integer'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').default(1),
  variant: z.string().optional().default('Standard / Default'),
});

export const updateItemSchema = z.object({
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});
