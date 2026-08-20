import { AppError } from '../utils/AppError';
import * as cartRepo from '../repositories/cart.repository';

export const getCartItems = (userId: string) => cartRepo.findCartItems(userId);

export const addItem = async (
  userId: string,
  dto: { productId: number; quantity: number; variant: string }
) => {
  const existing = await cartRepo.findCartItemByComposite(userId, dto.productId);

  if (existing) {
    return cartRepo.updateCartItemQuantity(existing.id, existing.quantity + dto.quantity);
  }

  return cartRepo.createCartItem({ userId, ...dto });
};

export const updateItem = async (userId: string, id: string, quantity: number) => {
  const item = await cartRepo.findCartItemById(id, userId);
  if (!item) throw new AppError(404, 'Cart item not found.');
  return cartRepo.updateCartItemQuantity(id, quantity);
};

export const removeItem = async (userId: string, id: string) => {
  const item = await cartRepo.findCartItemById(id, userId);
  if (!item) throw new AppError(404, 'Cart item not found.');
  return cartRepo.deleteCartItem(id);
};

export const clearCart = (userId: string) => cartRepo.clearCartByUser(userId);
