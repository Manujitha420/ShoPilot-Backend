/**
 * cart.repository.ts — all Prisma (database) calls for cart items.
 *
 * Rule: ZERO business logic. Just raw database operations.
 * The service layer decides WHAT to do; this file decides HOW to store it.
 */
import { prisma } from '../lib/prisma';

/** Get all cart items for a user, newest first */
export const findCartItems = (userId: string) =>
  prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

/** Find a specific item using the combined userId + productId unique key */
export const findCartItemByComposite = (userId: string, productId: number) =>
  prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

/** Find a specific item by its own ID, scoped to the user (security: prevents accessing other users' items) */
export const findCartItemById = (id: string, userId: string) =>
  prisma.cartItem.findFirst({ where: { id, userId } });

/** Create a brand new cart item */
export const createCartItem = (data: {
  userId: string;
  productId: number;
  quantity: number;
  variant: string;
}) => prisma.cartItem.create({ data });

/** Update the quantity of an existing cart item */
export const updateCartItemQuantity = (id: string, quantity: number) =>
  prisma.cartItem.update({ where: { id }, data: { quantity } });

/** Delete a single cart item */
export const deleteCartItem = (id: string) =>
  prisma.cartItem.delete({ where: { id } });

/** Delete ALL cart items for a user (used after checkout) */
export const clearCartByUser = (userId: string) =>
  prisma.cartItem.deleteMany({ where: { userId } });
