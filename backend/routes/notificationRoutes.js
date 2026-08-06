import express from 'express';
import {
  getNotifications,
  readNotification,
  readAllNotifications,
  deleteNotification,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getNotifications);
router.patch('/read-all', protect, readAllNotifications);
router.patch('/:id/read', protect, readNotification);
router.delete('/:id', protect, deleteNotification);

export default router;
