import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { markAsRead, markAllAsRead } from '../services/notificationService.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .populate('sender', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  });

  res.json({ success: true, notifications, unreadCount });
});

export const readNotification = asyncHandler(async (req, res) => {
  const notification = await markAsRead(req.params.id, req.user._id);
  if (!notification) throw new AppError('Notification not found.', 404);
  res.json({ success: true, notification });
});

export const readAllNotifications = asyncHandler(async (req, res) => {
  await markAllAsRead(req.user._id);
  res.json({ success: true, message: 'All notifications marked as read.' });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });
  if (!notification) throw new AppError('Notification not found.', 404);
  res.json({ success: true, message: 'Notification deleted.' });
});
