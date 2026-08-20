import { prisma } from '../lib/prisma';

export const findCartItems = (userId: string) =>
  prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

export const findCartItemById = (id: string, userId: string) =>
  prisma.cartItem.findFirst({
    where: { id, userId },
  });

export const findCartItemByComposite = (userId: string, productId: number) =>
  prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

export const createCartItem = (data: {
  userId: string;
  productId: number;
  quantity: number;
  variant?: string;
}) => prisma.cartItem.create({ data });

export const updateCartItemQuantity = (id: string, quantity: number) =>
  prisma.cartItem.update({
    where: { id },
    data: { quantity },
  });

export const deleteCartItem = (id: string) =>
  prisma.cartItem.delete({ where: { id } });

export const clearCartByUser = (userId: string) =>
  prisma.cartItem.deleteMany({ where: { userId } });
