import express from 'express';
import {
  createCheckoutSession,
  confirmPayment,
  getPaymentHistory,
  getInvoice,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/checkout/:orderId', protect, createCheckoutSession);
router.post('/confirm', protect, confirmPayment);
router.get('/history', protect, getPaymentHistory);
router.get('/invoice/:id', protect, getInvoice);

export default router;
