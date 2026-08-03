/**
 * order.validator.ts — Zod validation schemas for order routes.
 * Moved here from order.controller.ts.
 */
import { z } from 'zod';

export const createOrderSchema = z.object({
  shippingAddress: z.string().min(5, 'Shipping address is required'),
  items: z
    .array(
      z.object({
        productId: z.number().int(),
        title: z.string(),
        price: z.number().positive(),
        quantity: z.number().int().positive(),
        thumbnail: z.string().optional(),
      })
    )
    .min(1, 'Order must contain at least one item'),
});
