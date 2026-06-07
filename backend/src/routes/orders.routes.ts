// ============================================================
// routes/orders.routes.ts  —  Surmuk API
// ============================================================

import { Router } from 'express';
import {
  placeOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  createRazorpayQr,
  verifyRazorpayQr,
  createRazorpayOrder,
  verifyRazorpaySignature,
} from '../controllers/orders.controller';

const router = Router();

// Public route — storefront checkout
router.post('/', placeOrder);

// Razorpay routes
router.post('/razorpay-qr', createRazorpayQr);
router.get('/razorpay-qr/:qrCodeId/verify', verifyRazorpayQr);
router.post('/razorpay-order', createRazorpayOrder);
router.post('/razorpay-verify', verifyRazorpaySignature);

// Admin routes
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);

export default router;
