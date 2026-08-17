import { Router } from 'express';
import { getWishlist, addWishlistItem, removeWishlistItem } from '../controllers/wishlist.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getWishlist);
router.post('/items', addWishlistItem);
router.delete('/items/:productId', removeWishlistItem);

export default router;
