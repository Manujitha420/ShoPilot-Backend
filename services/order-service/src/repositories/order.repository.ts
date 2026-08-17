import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export const createOrder = (data: Prisma.OrderCreateInput) =>
  prisma.order.create({
    data,
    include: { items: true },
  });

export const findOrdersByUser = (userId: string, skip: number, limit: number) =>
  prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    skip,
    take: limit,
  });

export const countOrdersByUser = (userId: string) =>
  prisma.order.count({ where: { userId } });

export const findOrderByIdAndUser = (id: string, userId: string) =>
  prisma.order.findFirst({
    where: { id, userId },
    include: { items: true },
  });
