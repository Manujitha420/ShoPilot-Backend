/**
 * wishlist.service.ts — business logic for the wishlist.
 *
 * This file knows NOTHING about HTTP (no req, res, next).
 */
import * as wishlistRepo from '../repositories/wishlist.repository';

/** Return all items in a user's wishlist */
export const getWishlistItems = (userId: string) =>
  wishlistRepo.findWishlistItems(userId);

/**
 * Add a product to the wishlist.
 * Business rule: if it's already there, just return it (no duplicates).
 */
export const addWishlistItem = async (userId: string, productId: number) => {
  const existing = await wishlistRepo.findWishlistItemByComposite(userId, productId);
  if (existing) return existing; // already in wishlist — silently return it
  return wishlistRepo.createWishlistItem(userId, productId);
};

/** Remove a product from the wishlist */
export const removeWishlistItem = (userId: string, productId: number) =>
  wishlistRepo.deleteWishlistItem(userId, productId);
