/**
 * wishlist.repository.ts — all Prisma (database) calls for wishlist items.
 *
 * Rule: ZERO business logic. Just raw database operations.
 */
import { prisma } from '../lib/prisma';

/** Get all wishlist items for a user, newest first */
export const findWishlistItems = (userId: string) =>
  prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

/** Find a specific item using the combined userId + productId unique key */
export const findWishlistItemByComposite = (userId: string, productId: number) =>
  prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

/** Create a new wishlist item */
export const createWishlistItem = (userId: string, productId: number) =>
  prisma.wishlistItem.create({ data: { userId, productId } });

/** Delete a wishlist item by userId + productId */
export const deleteWishlistItem = (userId: string, productId: number) =>
  prisma.wishlistItem.deleteMany({ where: { userId, productId } });
