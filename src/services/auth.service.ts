/**
 * auth.service.ts — business logic for authentication.
 *
 * This file knows NOTHING about HTTP (no req, res, next).
 * It takes plain data in, applies rules, and returns plain data out.
 * Controllers call these functions and turn the result into an HTTP response.
 */
import bcrypt from 'bcryptjs';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import * as authRepo from '../repositories/auth.repository';

/** Register a new user and return tokens */
export const register = async (dto: {
  email: string;
  password: string;
  name: string;
}) => {
  // Business rule: email must be unique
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

/** Log in an existing user and return tokens */
export const login = async (dto: { email: string; password: string }) => {
  const user = await authRepo.findUserByEmail(dto.email);

  // Business rule: use the same error for "user not found" and "wrong password"
  // so attackers can't tell which one it was (security best practice)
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

/** Use a valid refresh token to get a new access token */
export const refreshAccessToken = async (token: string) => {
  const storedToken = await authRepo.findRefreshToken(token);

  // Business rule: token must exist AND not be expired
  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new AppError(401, 'Invalid or expired refresh token.');
  }

  const decoded = verifyRefreshToken(token);
  const user = await authRepo.findUserById(decoded.id);
  if (!user) throw new AppError(401, 'User not found.');

  const newAccessToken = signAccessToken({ id: user.id, email: user.email, name: user.name });
  return { accessToken: newAccessToken };
};

/** Get the currently authenticated user's profile */
export const getMe = async (userId: string) => {
  const user = await authRepo.findUserByIdSelect(userId);
  if (!user) throw new AppError(404, 'User not found.');
  return user;
};
