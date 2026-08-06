import { Router } from 'express';
import * as productController from '../controllers/product.controller';

const router = Router();

// Define routes for products
// Using the same endpoint structures generally expected for product browsing
router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

export default router;
