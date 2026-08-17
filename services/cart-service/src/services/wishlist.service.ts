import * as wishlistRepo from '../repositories/wishlist.repository';

export const getWishlistItems = (userId: string) =>
  wishlistRepo.findWishlistItems(userId);

export const addWishlistItem = async (userId: string, productId: number) => {
  const existing = await wishlistRepo.findWishlistItemByComposite(userId, productId);
  if (existing) return existing;
  return wishlistRepo.createWishlistItem(userId, productId);
};

export const removeWishlistItem = (userId: string, productId: number) =>
  wishlistRepo.deleteWishlistItem(userId, productId);
