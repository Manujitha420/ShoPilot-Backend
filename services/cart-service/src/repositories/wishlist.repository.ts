import { prisma } from '../lib/prisma';

export const findWishlistItems = (userId: string) =>
  prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

export const findWishlistItemByComposite = (userId: string, productId: number) =>
  prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

export const createWishlistItem = (userId: string, productId: number) =>
  prisma.wishlistItem.create({
    data: { userId, productId },
  });

export const deleteWishlistItem = (userId: string, productId: number) =>
  prisma.wishlistItem.delete({
    where: { userId_productId: { userId, productId } },
  });
