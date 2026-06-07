// ============================================================
// routes/products.routes.ts  —  Surmuk API
// ============================================================

import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  tryOnProduct,
} from '../controllers/products.controller';

const router = Router();

// Public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/tryon', tryOnProduct);

// Admin routes (protected in production by auth middleware)
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
