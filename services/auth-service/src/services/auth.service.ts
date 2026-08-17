import bcrypt from 'bcryptjs';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import * as authRepo from '../repositories/auth.repository';

export const register = async (dto: { email: string; password: string; name: string }) => {
  const existing = await authRepo.findUserByEmail(dto.email);
  if (existing) throw new AppError(400, 'User with this email already exists.');

  const hashedPassword = await bcrypt.hash(dto.password, 10);
  const user = await authRepo.createUser({
    email: dto.email,
    password: hashedPassword,
    name: dto.name,
  });

  const accessToken = signAccessToken({ id: user.id, email: user.email, name: user.name });
  const refreshToken = signRefreshToken({ id: user.id, email: user.email });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await authRepo.createRefreshToken({ token: refreshToken, userId: user.id, expiresAt });

  return {
    user: { id: user.id, email: user.email, name: user.name },
    accessToken,
    refreshToken,
  };
};

export const login = async (dto: { email: string; password: string }) => {
  const user = await authRepo.findUserByEmail(dto.email);
  if (!user) throw new AppError(401, 'Invalid credentials.');

  const isMatch = await bcrypt.compare(dto.password, user.password);
  if (!isMatch) throw new AppError(401, 'Invalid credentials.');

  const accessToken = signAccessToken({ id: user.id, email: user.email, name: user.name });
  const refreshToken = signRefreshToken({ id: user.id, email: user.email });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await authRepo.createRefreshToken({ token: refreshToken, userId: user.id, expiresAt });

  return {
    user: { id: user.id, email: user.email, name: user.name },
    accessToken,
    refreshToken,
  };
};

export const refreshAccessToken = async (token: string) => {
  const storedToken = await authRepo.findRefreshToken(token);

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new AppError(401, 'Invalid or expired refresh token.');
  }

  const decoded = verifyRefreshToken(token);
  const user = await authRepo.findUserById(decoded.id);
  if (!user) throw new AppError(401, 'User not found.');

  const newAccessToken = signAccessToken({ id: user.id, email: user.email, name: user.name });
  return { accessToken: newAccessToken };
};

export const getMe = async (userId: string) => {
  const user = await authRepo.findUserByIdSelect(userId);
  if (!user) throw new AppError(404, 'User not found.');
  return user;
};
