/**
 * order.repository.ts — all Prisma (database) calls for orders.
 *
 * Rule: ZERO business logic. Just raw database operations.
 */
import { prisma } from '../lib/prisma';

/** Create a full order with all its line items in one transaction */
export const createOrder = (data: Parameters<typeof prisma.order.create>[0]['data']) =>
  prisma.order.create({ data, include: { items: true } });

/** Get paginated list of orders for a user */
export const findOrdersByUser = (userId: string, skip: number, take: number) =>
  prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

/** Count total orders for a user (used for pagination maths) */
export const countOrdersByUser = (userId: string) =>
  prisma.order.count({ where: { userId } });

/** Find a single order, scoped to the user */
export const findOrderByIdAndUser = (id: string, userId: string) =>
  prisma.order.findFirst({
    where: { id, userId },
    include: { items: true },
  });
