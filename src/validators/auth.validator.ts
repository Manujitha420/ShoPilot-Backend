/**
 * auth.validator.ts — Zod validation schemas for auth routes.
 *
 * These were previously defined inside auth.controller.ts.
 * They live here now so: controllers stay small, schemas are reusable,
 * and validation rules are easy to find in one dedicated place.
 */
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});
