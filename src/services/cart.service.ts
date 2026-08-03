/**
 * cart.service.ts — business logic for the shopping cart.
 *
 * This file knows NOTHING about HTTP (no req, res, next).
 * KEY RULE THAT LIVES HERE: "if the item already exists, increase quantity.
 * Otherwise create a new cart item." — that's a business rule, not HTTP logic.
 */
import { AppError } from '../utils/AppError';
import * as cartRepo from '../repositories/cart.repository';

/** Return all items in a user's cart */
export const getCartItems = (userId: string) => cartRepo.findCartItems(userId);

/**
 * Add a product to the cart.
 * Business rule: if the product is already in the cart, increase quantity.
 * If not, create a new entry.
 */
export const addItem = async (
  userId: string,
  dto: { productId: number; quantity: number; variant: string }
) => {
  const existing = await cartRepo.findCartItemByComposite(userId, dto.productId);

  if (existing) {
    // Already in cart — just add to the quantity
    return cartRepo.updateCartItemQuantity(existing.id, existing.quantity + dto.quantity);
  }

  // Not in cart yet — create a new entry
  return cartRepo.createCartItem({ userId, ...dto });
};

/**
 * Update the quantity of an existing cart item.
 * Throws 404 if the item doesn't belong to this user.
 */
export const updateItem = async (userId: string, id: string, quantity: number) => {
  const item = await cartRepo.findCartItemById(id, userId);
  if (!item) throw new AppError(404, 'Cart item not found.');
  return cartRepo.updateCartItemQuantity(id, quantity);
};

/**
 * Remove a cart item.
 * Throws 404 if the item doesn't belong to this user.
 */
export const removeItem = async (userId: string, id: string) => {
  const item = await cartRepo.findCartItemById(id, userId);
  if (!item) throw new AppError(404, 'Cart item not found.');
  return cartRepo.deleteCartItem(id);
};

/** Remove ALL items from a user's cart */
export const clearCart = (userId: string) => cartRepo.clearCartByUser(userId);
