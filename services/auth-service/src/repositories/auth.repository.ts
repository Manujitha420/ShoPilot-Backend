import { prisma } from '../lib/prisma';

export const findUserByEmail = (email: string) =>
  prisma.user.findUnique({ where: { email } });

export const findUserById = (id: string) =>
  prisma.user.findUnique({ where: { id } });

export const findUserByIdSelect = (id: string) =>
  prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, createdAt: true },
  });

export const createUser = (data: { email: string; password: string; name: string }) =>
  prisma.user.create({ data });

export const createRefreshToken = (data: { token: string; userId: string; expiresAt: Date }) =>
  prisma.refreshToken.create({ data });

export const findRefreshToken = (token: string) =>
  prisma.refreshToken.findUnique({ where: { token } });

export const deleteRefreshToken = (token: string) =>
  prisma.refreshToken.delete({ where: { token } });
