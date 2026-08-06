import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/product.service';
import { AppError } from '../utils/AppError';

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;

    const result = await productService.getProducts({ page, limit, category, search });
    
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid product ID');
    }

    const product = await productService.getProductById(id);
    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    return res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await productService.getCategories();
    return res.status(200).json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};
