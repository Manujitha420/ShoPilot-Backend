/**
 * auth.repository.ts — all Prisma (database) calls related to users and tokens.
 *
 * WHY a separate file? If we ever switch from Prisma to a different DB tool,
 * we only change THIS file. Services and controllers stay untouched.
 *
 * Rule: ZERO business logic here. Just raw database read/write operations.
 */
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

export const createRefreshToken = (data: {
  token: string;
  userId: string;
  expiresAt: Date;
}) => prisma.refreshToken.create({ data });

export const findRefreshToken = (token: string) =>
  prisma.refreshToken.findUnique({ where: { token } });
