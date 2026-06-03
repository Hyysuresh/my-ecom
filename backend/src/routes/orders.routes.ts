// ============================================================
// routes/orders.routes.ts  —  Surmuk API
// ============================================================

import { Router } from 'express';
import {
  placeOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/orders.controller';

const router = Router();

// Public route — storefront checkout
router.post('/', placeOrder);

// Admin routes
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);

export default router;
