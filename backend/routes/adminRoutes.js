import express from 'express';
import {
  getAdminStats,
  getUsers,
  updateUserStatus,
  getAdminGigs,
  moderateGig,
  getAdminOrders,
  getAdminPayments,
  getReports,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.patch('/users/:id', updateUserStatus);
router.get('/gigs', getAdminGigs);
router.patch('/gigs/:id', moderateGig);
router.get('/orders', getAdminOrders);
router.get('/payments', getAdminPayments);
router.get('/reports', getReports);

export default router;
