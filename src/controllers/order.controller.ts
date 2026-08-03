/**
 * order.controller.ts — HTTP layer for orders.
 *
 * No business logic. No database calls. Just HTTP in → service → HTTP out.
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { createOrderSchema } from '../validators/order.validator';
import * as orderService from '../services/order.service';

export const createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });

    const order = await orderService.createOrder(req.user!.id, parsed.data);
    return res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const getOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;
    const result = await orderService.getOrders(req.user!.id, page, limit);
    return res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.getOrderById(req.user!.id, req.params.id);
    return res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
